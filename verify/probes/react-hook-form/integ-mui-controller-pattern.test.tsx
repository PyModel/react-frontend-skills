import { TextField } from '@mui/material'
import { expect, test, vi } from 'vitest'
import { Controller, useForm } from 'react-hook-form'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { settle, type } from './harness'

const run = async (wiring: 'register' | 'ref' | 'inputRef') => {
  const onValid = vi.fn()
  let reset: (values: { email: string }) => void = () => {}
  function Form() {
    const form = useForm({ defaultValues: { email: '' } })
    reset = form.reset
    return (
      <form onSubmit={form.handleSubmit(onValid)}>
        {wiring === 'register' && <TextField label="Email" {...form.register('email', { required: true })} />}
        {wiring === 'ref' && <Controller control={form.control} name="email" rules={{ required: true }} render={({ field }) => <TextField label="Email" {...field} />} />}
        {wiring === 'inputRef' && <Controller control={form.control} name="email" rules={{ required: true }} render={({ field: { ref, ...field } }) => <TextField label="Email" {...field} inputRef={ref} />} />}
      </form>
    )
  }
  const view = render(<Form />)
  const input = view.container.querySelector('input')!
  await settle(() => { fireEvent.submit(view.container.querySelector('form')!) })
  const focused = document.activeElement === input
  input.blur()
  act(() => reset({ email: 'ada@example.com' }))
  const labelShrinks = screen.getByText('Email', { selector: 'label' }).getAttribute('data-shrink')
  const shown = input.value
  if (wiring === 'register') await type(input, 'x')
  else await settle(() => { fireEvent.change(input, { target: { value: 'x' } }) })
  await settle(() => { fireEvent.submit(view.container.querySelector('form')!) })
  view.unmount()
  return { focused, labelShrinks, shown, submitted: onValid.mock.calls[0]?.[0] }
}

test('register binds a TextField, but the label does not move after reset; Controller fixes that, and inputRef gives focus', async () => {
  const bound = { shown: 'ada@example.com', submitted: { email: 'x' } }
  expect(await run('register')).toEqual({ ...bound, focused: true, labelShrinks: 'false' })
  expect(await run('ref')).toEqual({ ...bound, focused: false, labelShrinks: 'true' })
  expect(await run('inputRef')).toEqual({ ...bound, focused: true, labelShrinks: 'true' })
})
