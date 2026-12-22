import { act, render } from '@testing-library/react'
import { useState } from 'react'
import { expect, test } from 'vitest'

function setup() {
  let count = 0
  let set!: (next: number | ((n: number) => number)) => void
  function Counter() {
    const [value, setValue] = useState(0)
    count = value
    set = setValue
    return null
  }
  render(<Counter />)
  return { set: (next: number | ((n: number) => number)) => set(next), count: () => count }
}

test('three direct updates add 1, three functional updates add 3', () => {
  const direct = setup()
  act(() => {
    const count = direct.count()
    direct.set(count + 1)
    direct.set(count + 1)
    direct.set(count + 1)
  })
  expect(direct.count()).toBe(1)
  const functional = setup()
  act(() => {
    for (let i = 0; i < 3; i++) functional.set((n) => n + 1)
  })
  expect(functional.count()).toBe(3)
})
