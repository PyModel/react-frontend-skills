import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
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

test('fetch resolves for a 500, so the chain must check res.ok', async () => {
  const server = createServer((_, res) => res.writeHead(500).end('{}')).listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  const load = () => fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}`)
  expect(await load().then((res) => res.json())).toEqual({})
  await expect(load().then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))).rejects.toThrow('HTTP 500')
  server.close()
})
