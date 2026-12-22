import { expect, test, vi } from 'vitest'
import { Checkbox, Switch } from 'radix-ui'
import { Controller, useForm } from 'react-hook-form'
import { fireEvent, render, screen } from '@testing-library/react'
import { settle } from './harness'

// jsdom has no ResizeObserver, and Radix measures the control with it.
vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })

type Values = { newsletter: boolean }

const clickAndRead = async (mapped: boolean) => {
  let read: () => unknown = () => {}
  let touched = false
  function Form() {
    const { control, getValues, handleSubmit, formState: { touchedFields } } = useForm<Values>({ defaultValues: { newsletter: false } })
    read = () => getValues('newsletter')
    touched = !!touchedFields.newsletter
    return (
      <form onSubmit={handleSubmit(() => {})}>
        <Controller
          name="newsletter"
          control={control}
          render={({ field }) => {
            const { value, onChange, ...rest } = field
            // @ts-expect-error a boolean value is not a valid value prop
            return mapped ? <Switch.Root {...rest} checked={value} onCheckedChange={onChange} /> : <Switch.Root {...field} />
          }}
        />
      </form>
    )
  }
  const view = render(<Form />)
  await settle(() => { fireEvent.click(screen.getByRole('switch')) })
  await settle(() => { fireEvent.blur(screen.getByRole('switch')) })
  const result = [read(), touched]
  view.unmount()
  return result
}

test('a spread field never reaches a Radix switch; checked and onCheckedChange do', async () => {
  expect(await clickAndRead(false)).toEqual([false, true])
  expect(await clickAndRead(true)).toEqual([true, true])
})

test('Radix Checkbox uses the same prop names', async () => {
  let checked: unknown
  render(<Checkbox.Root checked={false} onCheckedChange={(value) => { checked = value }} />)
  await settle(() => { fireEvent.click(screen.getByRole('checkbox')) })
  expect(checked).toBe(true)
})
