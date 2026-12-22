import { expect, test } from 'vitest'
import { useFieldArray, useForm, useWatch } from 'react-hook-form'
import { act, renderHook } from '@testing-library/react'
import './harness'

test('a second useFieldArray on the same name misses append; useWatch sees it', () => {
  const { result } = renderHook(() => {
    const { control } = useForm<{ items: { name: string }[] }>({ defaultValues: { items: [] } })
    return {
      list: useFieldArray({ control, name: 'items' }),
      summary: useFieldArray({ control, name: 'items' }),
      watched: useWatch({ control, name: 'items' }),
    }
  })
  act(() => result.current.list.append({ name: 'a' }))
  expect([result.current.list.fields.length, result.current.summary.fields.length, result.current.watched.length]).toEqual([1, 0, 1])
})
