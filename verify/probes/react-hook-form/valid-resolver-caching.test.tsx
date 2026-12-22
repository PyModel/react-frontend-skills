import { expect, test, vi } from 'vitest'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { act, renderHook } from '@testing-library/react'
import './harness'

test('a schema built in the component is rebuilt on every render', () => {
  const build = vi.fn(() => z.object({ email: z.email() }))
  const { rerender } = renderHook(() => useForm({ defaultValues: { email: '' }, resolver: zodResolver(build()) }))
  const afterMount = build.mock.calls.length
  rerender()
  rerender()
  expect(build).toHaveBeenCalledTimes(afterMount + 2)
})

test('useForm uses the resolver of the latest render, so a schema that depends on a prop works', async () => {
  const createSchema = (max: number) => z.object({ quantity: z.number().max(max) })
  const { result, rerender } = renderHook(({ max }) => useForm({ defaultValues: { quantity: 5 }, resolver: zodResolver(createSchema(max)) }), { initialProps: { max: 3 } })
  const onValid = vi.fn()
  await act(async () => { await result.current.handleSubmit(onValid)() })
  expect(onValid).not.toHaveBeenCalled()
  rerender({ max: 10 })
  await act(async () => { await result.current.handleSubmit(onValid)() })
  expect(onValid).toHaveBeenCalledTimes(1)
})
