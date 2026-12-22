import { useState } from 'react'
import { expect, test } from 'vitest'
import { useController, useForm, type Control } from 'react-hook-form'
import { fireEvent, render, screen } from '@testing-library/react'
import { settle } from './harness'

test('a UI toggle stored in the form makes it dirty; local state does not', async () => {
  type Values = { phone: { number: string; showPreview: boolean } }
  let isDirty = false
  function InForm({ control }: { control: Control<Values> }) {
    const { field } = useController({ control, name: 'phone' })
    return <button onClick={() => field.onChange({ ...field.value, showPreview: true })}>form</button>
  }
  function Local() {
    const [open, setOpen] = useState(false)
    return <button onClick={() => setOpen(true)}>local {String(open)}</button>
  }
  function Form() {
    const { control, formState } = useForm<Values>({ defaultValues: { phone: { number: '', showPreview: false } } })
    isDirty = formState.isDirty
    return <><InForm control={control} /><Local /></>
  }
  render(<Form />)
  await settle(() => { fireEvent.click(screen.getByText(/local/)) })
  expect(isDirty).toBe(false)
  await settle(() => { fireEvent.click(screen.getByText('form')) })
  expect(isDirty).toBe(true)
})
