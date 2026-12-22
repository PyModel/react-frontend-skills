import { expect, test } from 'vitest'
import { useForm, useFormState, type Control, type UseFormGetFieldState } from 'react-hook-form'
import { fireEvent, render } from '@testing-library/react'
import { settle } from './harness'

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
