import { expect, test, vi } from 'vitest'
import { useFieldArray, useForm, type Resolver, type ResolverResult } from 'react-hook-form'
import { fireEvent, render } from '@testing-library/react'
import { settle, type } from './harness'

type Values = { rows: { value: string }[] }

const everyRowFilled: Resolver<Values> = async (values): Promise<ResolverResult<Values>> => {
  if (values.rows.every((row) => row.value)) return { values, errors: {} }
  return { values: {}, errors: { rows: { type: 'required', message: 'Fill every row' } } }
}

const scrollRowAway = async (useResolver: boolean) => {
  const onValid = vi.fn()
  const onInvalid = vi.fn()
  function Form({ visible }: { visible: number[] }) {
    const { control, register, handleSubmit } = useForm<Values>({
      defaultValues: { rows: [{ value: 'a' }, { value: 'b' }] },
      resolver: useResolver ? everyRowFilled : undefined,
    })
    const { fields } = useFieldArray({ control, name: 'rows' })
    return (
      <form onSubmit={handleSubmit(onValid, onInvalid)}>
        {visible.map((index) => <input key={fields[index].id} {...register(`rows.${index}.value`, useResolver ? {} : { required: true })} />)}
      </form>
    )
  }
  const view = render(<Form visible={[0, 1]} />)
  await type(view.container.querySelectorAll('input')[0], '')
  view.rerender(<Form visible={[1]} />)
  await settle(() => { fireEvent.submit(view.container.querySelector('form')!) })
  view.rerender(<Form visible={[0, 1]} />)
  const restored = view.container.querySelectorAll('input')[0].value
  view.unmount()
  return { valid: onValid.mock.calls.length, invalid: onInvalid.mock.calls.length, submitted: onValid.mock.calls[0]?.[0], restored }
}

test('without FormProvider an unmounted row keeps its value, but its built-in rules do not run', async () => {
  expect(await scrollRowAway(false)).toEqual({ valid: 1, invalid: 0, submitted: { rows: [{ value: '' }, { value: 'b' }] }, restored: '' })
})
test('a resolver validates unmounted rows', async () => {
  expect(await scrollRowAway(true)).toMatchObject({ valid: 0, invalid: 1 })
})
