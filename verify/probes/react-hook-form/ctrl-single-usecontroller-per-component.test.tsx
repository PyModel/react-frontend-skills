import { expect, test } from 'vitest'
import { useController, useForm, type Control, type ControllerRenderProps } from 'react-hook-form'
import { fireEvent, render } from '@testing-library/react'
import { settle } from './harness'

type Values = { startDate: string }

const run = async (spread: boolean) => {
  let touched = false
  const DatePicker = ({ label, ...field }: Partial<ControllerRenderProps<Values>> & { label: string }) => <input aria-label={label} {...field} />
  function DateInput({ control }: { control: Control<Values> }) {
    const { field, fieldState } = useController({ control, name: 'startDate', rules: { required: true } })
    touched = fieldState.isTouched
    return spread ? <DatePicker label="Start" {...field} /> : <DatePicker label="Start" value={field.value} onChange={field.onChange} />
  }
  function Form() {
    const { control, handleSubmit } = useForm<Values>({ defaultValues: { startDate: '' } })
    return <form onSubmit={handleSubmit(() => {})}><DateInput control={control} /></form>
  }
  const view = render(<Form />)
  const input = view.container.querySelector('input')!
  await settle(() => { fireEvent.submit(view.container.querySelector('form')!) })
  const focusedOnError = document.activeElement === input
  await settle(() => { fireEvent.blur(input) })
  view.unmount()
  return { focusedOnError, touched }
}

test('without onBlur and ref a controlled field is never touched and gets no focus on an error', async () => {
  expect(await run(true)).toEqual({ focusedOnError: true, touched: true })
  expect(await run(false)).toEqual({ focusedOnError: false, touched: false })
})
