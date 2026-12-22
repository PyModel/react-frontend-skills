import { act, render } from '@testing-library/react'
import { useState } from 'react'
import { flushSync } from 'react-dom'
import { expect, test } from 'vitest'

function setup() {
  let renders = 0
  let api!: { setA: (n: number) => void; setB: (n: number) => void }
  function Probe() {
    renders++
    const [, setA] = useState(0)
    const [, setB] = useState(0)
    api = { setA, setB }
    return null
  }
  render(<Probe />)
  renders = 0
  return { api, renders: () => renders }
}

test('updates in one callback render once, also after an await', async () => {
  const { api, renders } = setup()
  act(() => {
    api.setA(1)
    api.setB(1)
  })
  expect(renders()).toBe(1)
  await act(async () => {
    await Promise.resolve()
    api.setA(2)
    api.setB(2)
  })
  expect(renders()).toBe(2)
})

test('each flushSync call forces its own render', () => {
  const { api, renders } = setup()
  act(() => {
    flushSync(() => api.setA(1))
    flushSync(() => api.setB(1))
  })
  expect(renders()).toBe(2)
})
