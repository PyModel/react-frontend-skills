import { act, render } from '@testing-library/react'
import { useState } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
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

test('an await separates two updates of one event handler into two renders', async () => {
  const env = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  env.IS_REACT_ACT_ENVIRONMENT = false // act() would hold back the first render
  let renders = 0
  function Probe() {
    renders++
    const [, setA] = useState(0)
    const [, setB] = useState(0)
    return <button onClick={async () => { setA(1); await null; setB(1) }} />
  }
  const container = document.body.appendChild(document.createElement('div'))
  const root = createRoot(container)
  root.render(<Probe />)
  await expect.poll(() => renders).toBe(1)
  container.querySelector('button')!.click()
  await expect.poll(() => renders).toBe(3)
  root.unmount()
  env.IS_REACT_ACT_ENVIRONMENT = true
})
