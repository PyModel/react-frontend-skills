import { useEffect } from 'react'
import { expect, test, vi } from 'vitest'
import { useForm } from 'react-hook-form'
import { fireEvent, render, renderHook } from '@testing-library/react'
import { settle } from './harness'

test('useForm returns the same object on every render, so [form] does not loop', () => {
  const effect = vi.fn()
  const { result, rerender } = renderHook(({ email }) => {
    const form = useForm({ defaultValues: { email: '' } })
    void form.formState.isDirty
    useEffect(() => { effect(); form.reset({ email }) }, [form, email])
    return form
  }, { initialProps: { email: 'a' } })
  const first = result.current
  rerender({ email: 'a' })
  expect(result.current).toBe(first)
  expect(effect).toHaveBeenCalledTimes(1)
})

test('an effect with [form] misses formState changes; the value itself as dependency works', async () => {
  const byForm = vi.fn()
  const byValue = vi.fn()
  function Form() {
    const form = useForm({ defaultValues: { email: 'a' } })
    const { isSubmitSuccessful } = form.formState
    useEffect(() => { if (form.formState.isSubmitSuccessful) byForm() }, [form])
    useEffect(() => { if (isSubmitSuccessful) byValue() }, [isSubmitSuccessful])
    return <form onSubmit={form.handleSubmit(() => {})}><input {...form.register('email')} /></form>
  }
  const view = render(<Form />)
  await settle(() => { fireEvent.submit(view.container.querySelector('form')!) })
  expect(byForm).not.toHaveBeenCalled()
  expect(byValue).toHaveBeenCalledTimes(1)
})
