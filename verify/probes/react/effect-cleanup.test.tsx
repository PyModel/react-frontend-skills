import { render } from '@testing-library/react'
import { useEffect, useState } from 'react'
import { afterEach, expect, test, vi } from 'vitest'

afterEach(() => vi.useRealTimers())

test('without a cleanup the interval keeps running after unmount', () => {
  vi.useFakeTimers()
  const ticks = { leak: 0, clean: 0 }
  function Timer({ kind }: { kind: 'leak' | 'clean' }) {
    const [, setSeconds] = useState(0)
    useEffect(() => {
      const id = setInterval(() => {
        ticks[kind]++
        setSeconds((s) => s + 1)
      }, 1000)
      return kind === 'clean' ? () => clearInterval(id) : undefined
    }, [kind])
    return null
  }
  render(<><Timer kind="leak" /><Timer kind="clean" /></>).unmount()
  vi.advanceTimersByTime(3000)
  expect(ticks).toEqual({ leak: 3, clean: 0 })
})

test('abort() rejects the pending fetch, so the chain needs a catch', async () => {
  const controller = new AbortController()
  const request = fetch('data:application/json,{}', { signal: controller.signal })
  controller.abort()
  await expect(request).rejects.toMatchObject({ name: 'AbortError' })
})
