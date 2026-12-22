import { render } from '@testing-library/react'
import { StrictMode, useMemo } from 'react'
import { expect, test } from 'vitest'

test('a side effect in render runs more often than the component mounts', () => {
  let calls = 0
  function Card() {
    calls++
    return null
  }
  render(<Card />, { wrapper: StrictMode })
  expect(calls).toBe(2)
})

test('sort() inside useMemo mutates the prop; toSorted() does not', () => {
  const Sorted = ({ items, copy }: { items: number[]; copy: boolean }) => {
    useMemo(() => (copy ? items.toSorted() : items.sort()), [items, copy])
    return null
  }
  const mutated = [3, 1, 2]
  render(<Sorted items={mutated} copy={false} />)
  expect(mutated).toEqual([1, 2, 3])
  const kept = [3, 1, 2]
  render(<Sorted items={kept} copy />)
  expect(kept).toEqual([3, 1, 2])
})
