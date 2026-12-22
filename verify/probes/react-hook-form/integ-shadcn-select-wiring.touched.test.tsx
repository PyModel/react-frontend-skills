import { Select as BaseSelect } from '@base-ui/react/select'
import { Select } from 'radix-ui'
import { beforeAll, expect, test, vi } from 'vitest'
import { Controller, useForm, type ControllerRenderProps } from 'react-hook-form'
import { fireEvent, render, screen } from '@testing-library/react'
import { settle } from './harness'

beforeAll(() => {
  Element.prototype.scrollIntoView = () => {}
  Element.prototype.hasPointerCapture = () => false
  Element.prototype.releasePointerCapture = () => {}
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
})

type Values = { country: string }
type FieldProps = ControllerRenderProps<Values, 'country'>

const list = (
  <Select.Portal>
    <Select.Content><Select.Viewport><Select.Item value="us"><Select.ItemText>US</Select.ItemText></Select.Item></Select.Viewport></Select.Content>
  </Select.Portal>
)
const blurOnTrigger = (field: FieldProps) => (
  <Select.Root value={field.value} onValueChange={field.onChange}>
    <Select.Trigger ref={field.ref} onBlur={field.onBlur}><Select.Value /></Select.Trigger>{list}
  </Select.Root>
)
const blurOnClose = (field: FieldProps) => (
  <Select.Root value={field.value} onValueChange={field.onChange} onOpenChange={(open) => { if (!open) field.onBlur() }}>
    <Select.Trigger ref={field.ref}><Select.Value /></Select.Trigger>{list}
  </Select.Root>
)

const run = async (renderField: (field: FieldProps) => React.ReactElement, key: 'Enter' | 'Escape') => {
  function Form() {
    const { control, formState: { errors } } = useForm<Values>({ mode: 'onTouched', defaultValues: { country: '' } })
    return <><Controller control={control} name="country" rules={{ required: true }} render={({ field }) => renderField(field)} /><output>{errors.country ? 'error' : 'none'}</output></>
  }
  const view = render(<Form />)
  const state = () => view.container.querySelector('output')!.textContent
  const trigger = screen.getByRole('combobox')
  trigger.focus()
  await settle(() => { fireEvent.keyDown(trigger, { key: 'ArrowDown' }) })
  const option = await screen.findByRole('option', { name: 'US' })
  const whenOpen = state()
  await settle(() => { fireEvent.keyDown(option, { key }) })
  const whenClosed = state()
  view.unmount()
  return [whenOpen, whenClosed]
}

test('with onTouched, onBlur on the trigger shows the error while the list opens; onOpenChange waits until it closes', async () => {
  expect(await run(blurOnTrigger, 'Enter')).toEqual(['error', 'none'])
  expect(await run(blurOnClose, 'Enter')).toEqual(['none', 'none'])
  expect(await run(blurOnClose, 'Escape')).toEqual(['none', 'error'])
})

test('Base UI shows the raw value in the trigger unless Select gets items', () => {
  const show = (items?: { value: string; label: string }[]) => {
    const view = render(<BaseSelect.Root value="us" items={items}><BaseSelect.Trigger><BaseSelect.Value /></BaseSelect.Trigger></BaseSelect.Root>)
    const text = screen.getByRole('combobox').textContent
    view.unmount()
    return text
  }
  expect(show()).toBe('us')
  expect(show([{ value: 'us', label: 'United States' }])).toBe('United States')
})
