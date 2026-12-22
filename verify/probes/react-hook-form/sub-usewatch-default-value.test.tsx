import { expect, test } from 'vitest'
import { useForm, useWatch } from 'react-hook-form'
import { renderHook } from '@testing-library/react'
import './harness'

test('useForm defaultValues reach every reader; a useWatch defaultValue stays local to that hook', () => {
  const first: unknown[] = []
  const { result } = renderHook(() => {
    const { control, getValues } = useForm<{ quantity: number; price: number }>({ defaultValues: { quantity: 1 } })
    const quantity = useWatch({ control, name: 'quantity' })
    const missing = useWatch({ control, name: 'price' })
    const local = useWatch({ control, name: 'price', defaultValue: 5 })
    first.push([quantity, missing, local])
    return getValues
  })
  expect(first[0]).toEqual([1, undefined, 5])
  expect(result.current('quantity')).toBe(1)
  expect(result.current('price')).toBeUndefined()
})
