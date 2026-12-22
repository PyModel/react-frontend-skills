import { expect, test } from 'vitest'
import { Controller, useController, useForm, type Control } from 'react-hook-form'
import { render } from '@testing-library/react'
import { type } from './harness'

type Values = { email: string }

const hostRenders = async (mode: 'Controller' | 'child hook' | 'hook in form') => {
  let renders = 0
  const Field = ({ control }: { control: Control<Values> }) => <input {...useController({ control, name: 'email' }).field} />
  function WithController() {
    renders++
    const { control } = useForm<Values>({ defaultValues: { email: '' } })
    return mode === 'Controller'
      ? <Controller control={control} name="email" render={({ field }) => <input {...field} />} />
      : <Field control={control} />
  }
  function WithHook() {
    renders++
    const { control } = useForm<Values>({ defaultValues: { email: '' } })
    return <input {...useController({ control, name: 'email' }).field} />
  }
  const view = render(mode === 'hook in form' ? <WithHook /> : <WithController />)
  const before = renders
  await type(view.container.querySelector('input')!, 'a')
  view.unmount()
  return renders - before
}

test('Controller isolates like a child with useController; the hook in the form component does not', async () => {
  expect(await hostRenders('Controller')).toBe(0)
  expect(await hostRenders('child hook')).toBe(0)
  expect(await hostRenders('hook in form')).toBeGreaterThan(0)
})
