import { expect, test, vi } from 'vitest'
import { useForm, type Resolver, type ValidateForm } from 'react-hook-form'
import { act, renderHook } from '@testing-library/react'
import './harness'

type Values = { password: string; confirm: string }
const defaultValues = { password: 'a', confirm: 'b' }

const submit = async (validate: ValidateForm<Values>, resolver?: Resolver<Values>) => {
  const onValid = vi.fn()
  const { result } = renderHook(() => {
    const form = useForm<Values>({ defaultValues, validate, resolver })
    void form.formState.errors
    return form
  })
  await act(async () => { await result.current.handleSubmit(onValid)() })
  return { valid: onValid.mock.calls.length === 1, errors: result.current.formState.errors as Record<string, unknown> }
}

test('validate receives { formValues } and must return true, a string or a field map; the errors live under errors.form', async () => {
  const seen = vi.fn(() => true as const)
  expect((await submit(seen)).valid).toBe(true)
  expect(seen.mock.calls[0]).toEqual([expect.objectContaining({ formValues: defaultValues })])
  const byField = await submit(({ formValues }) => formValues.password === formValues.confirm || { confirm: { type: 'match', message: 'No match' } })
  expect(byField.valid).toBe(false)
  expect(byField.errors.form).toMatchObject({ confirm: { type: 'match', message: 'No match' } })
  expect(byField.errors.confirm).toBeUndefined()
  expect((await submit(() => 'Form error')).errors.form).toMatchObject({ message: 'Form error' })
  // @ts-expect-error undefined is not a valid result, and it blocks the submit
  expect((await submit(() => undefined)).valid).toBe(false)
})

test('with a resolver, validate does not run', async () => {
  const validate = vi.fn(() => 'never')
  expect((await submit(validate, async (values) => ({ values, errors: {} }))).valid).toBe(true)
  expect(validate).not.toHaveBeenCalled()
})

test('false blocks the submit too', async () => {
  expect((await submit(() => true)).valid).toBe(true)
  expect((await submit((() => false) as unknown as ValidateForm<Values>)).valid).toBe(false)
})
