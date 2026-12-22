import { expect, test } from 'vitest'
import { useForm, useFormState, type Control, type UseFormGetFieldState } from 'react-hook-form'
import { fireEvent, render } from '@testing-library/react'
import { settle, type } from './harness'

type Values = { email: string; name: string }

const rendersWhenAnotherFieldIsTouched = async (scoped: boolean) => {
  let renders = 0
  let hostRenders = 0
  function Hint({ control, getFieldState }: { control: Control<Values>; getFieldState: UseFormGetFieldState<Values> }) {
    renders++
    const { isTouched } = getFieldState('email', useFormState({ control, name: 'email', exact: true }))
    return <p>{String(isTouched)}</p>
  }
  function Form() {
    hostRenders++
    const { control, register, getFieldState, formState } = useForm<Values>({ defaultValues: { email: '', name: '' } })
    return (
      <>
        <input {...register('email')} />
        <input {...register('name')} />
        {scoped ? <Hint control={control} getFieldState={getFieldState} /> : <p>{String(getFieldState('email', formState).isTouched)}</p>}
      </>
    )
  }
  const view = render(<Form />)
  const before = renders + hostRenders
  const [email, name] = view.container.querySelectorAll('input')
  await settle(() => { fireEvent.blur(name) })
  const other = renders + hostRenders - before
  await settle(() => { fireEvent.blur(email) })
  const text = view.container.querySelector('p')!.textContent
  view.unmount()
  return [other, text]
}

test('getFieldState with the root formState subscribes the form to every field; a scoped useFormState does not', async () => {
  const [other, text] = await rendersWhenAnotherFieldIsTouched(false)
  expect(other).toBeGreaterThan(0)
  expect(text).toBe('true')
  expect(await rendersWhenAnotherFieldIsTouched(true)).toEqual([0, 'true'])
})

test('getErrors in the onBlur option returns the error of the previous validation; after trigger it is current', async () => {
  const onBlur: unknown[] = []
  let afterTrigger: unknown
  function Form() {
    const { register, trigger, getErrors } = useForm({ defaultValues: { email: '' }, mode: 'onTouched' })
    const check = async () => { await trigger('email'); afterTrigger = getErrors('email')?.type }
    return <><input {...register('email', { required: 'Required', onBlur: () => { onBlur.push(getErrors('email')?.type) } })} /><button onClick={check}>next</button></>
  }
  const view = render(<Form />)
  await settle(() => { fireEvent.blur(view.container.querySelector('input')!) })
  expect(onBlur).toEqual([undefined])
  await settle(() => { fireEvent.click(view.container.querySelector('button')!) })
  expect(afterTrigger).toBe('required')
})

test('getFieldState(name) in a handler is current although no component subscribes', async () => {
  let read: UseFormGetFieldState<{ email: string }>
  let renders = 0
  function Form() {
    renders++
    const { register, getFieldState } = useForm({ defaultValues: { email: '' }, mode: 'onChange' })
    read = getFieldState
    return <input {...register('email', { minLength: { value: 3, message: 'Too short' } })} />
  }
  const view = render(<Form />)
  const before = renders
  await type(view.container.querySelector('input')!, 'a')
  await settle(() => { fireEvent.blur(view.container.querySelector('input')!) })
  expect(read!('email')).toMatchObject({ isDirty: true, isTouched: true, invalid: true, error: { message: 'Too short' } })
  expect(renders).toBe(before)
})
