import { Select } from 'radix-ui'
import { beforeAll, expect, test, vi } from 'vitest'
import { Controller, useForm, type ControllerRenderProps } from 'react-hook-form'
import { fireEvent, render, screen } from '@testing-library/react'
import { settle } from './harness'

beforeAll(() => {
  // jsdom lacks these; Radix Select calls them when it opens.
  Element.prototype.scrollIntoView = () => {}
  Element.prototype.hasPointerCapture = () => false
  Element.prototype.releasePointerCapture = () => {}
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
})

type Values = { country: string }
type FieldProps = ControllerRenderProps<Values, 'country'>

const items = (
  <Select.Portal>
    <Select.Content><Select.Viewport><Select.Item value="us"><Select.ItemText>US</Select.ItemText></Select.Item></Select.Viewport></Select.Content>
  </Select.Portal>
)
const spread = (field: FieldProps) => <Select.Root {...field}><Select.Trigger><Select.Value /></Select.Trigger>{items}</Select.Root>
const wired = (field: FieldProps) => (
  <Select.Root name={field.name} value={field.value} onValueChange={field.onChange}>
    <Select.Trigger ref={field.ref} onBlur={field.onBlur}><Select.Value /></Select.Trigger>{items}
  </Select.Root>
)

const run = async (renderField: (field: FieldProps) => React.ReactElement) => {
  let read: () => string = () => ''
  function Form() {
    const { control, getValues, handleSubmit } = useForm<Values>({ defaultValues: { country: '' } })
    read = () => getValues('country')
    return <form onSubmit={handleSubmit(() => {})}><Controller control={control} name="country" rules={{ required: true }} render={({ field }) => renderField(field)} /></form>
  }
  const view = render(<Form />)
  await settle(() => { fireEvent.submit(view.container.querySelector('form')!) })
  const trigger = screen.getByRole('combobox')
  const focusedOnError = document.activeElement === trigger
  await settle(() => { fireEvent.keyDown(trigger, { key: 'ArrowDown' }) })
  const option = await screen.findByRole('option', { name: 'US' })
  await settle(() => { fireEvent.keyDown(option, { key: 'Enter' }) })
  const value = read()
  view.unmount()
  return { focusedOnError, value }
}

test('a spread field never receives the selected value; onValueChange does, and the trigger ref gets the focus', async () => {
  expect(await run(spread)).toEqual({ focusedOnError: false, value: '' })
  expect(await run(wired)).toEqual({ focusedOnError: true, value: 'us' })
})

test('Select.Root itself gives the user nothing to focus: only a hidden native select in a form', () => {
  const { container } = render(<form><Select.Root name="country" /></form>)
  const elements = [...container.querySelectorAll('form > *')]
  expect(elements.map((element) => [element.tagName, element.getAttribute('aria-hidden'), element.getAttribute('tabindex')])).toEqual([['SELECT', 'true', '-1']])
})
