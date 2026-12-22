import { render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import useSWR, { SWRConfig } from 'swr'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { http, HttpResponse } from 'msw/http'
import { setupServer } from 'msw/node'
import { cleanup } from '@testing-library/react'

const server = setupServer(http.get('/api/user', () => HttpResponse.json({ name: 'John' })))
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => {
  vi.useRealTimers()
  cleanup()
  server.resetHandlers()
})
afterAll(() => server.close())

const fetcher = (url: string) => fetch(url).then((response) => response.json())
function UserProfile() {
  const { data } = useSWR<{ name: string }>('/api/user', fetcher, { dedupingInterval: 60_000 })
  return <p>{data ? data.name : 'Loading'}</p>
}
const jane = () => server.use(http.get('/api/user', () => HttpResponse.json({ name: 'Jane' })))

describe('SWR', () => {
  it('has no "cache" export', async () => {
    expect(await import('swr')).not.toHaveProperty('cache')
  })
  it('keeps the first response in its default cache', async () => {
    render(<UserProfile />)
    await screen.findByText('John')
    cleanup()
    jane()
    render(<UserProfile />)
    expect(screen.getByText('John')).toBeDefined()
    await expect(screen.findByText('Jane', {}, { timeout: 200 })).rejects.toThrow()
  })
  it('starts empty with a provider per render', async () => {
    const renderFresh = (ui: ReactElement) => render(<SWRConfig value={{ provider: () => new Map() }}>{ui}</SWRConfig>)
    renderFresh(<UserProfile />)
    await screen.findByText('John')
    cleanup()
    jane()
    renderFresh(<UserProfile />)
    expect(await screen.findByText('Jane')).toBeDefined()
  })
})

describe('findBy under Vitest fake timers', () => {
  const Fresh = () => <SWRConfig value={{ provider: () => new Map() }}><UserProfile /></SWRConfig>
  const realTimeout = setTimeout
  const within = (promise: Promise<unknown>, ms: number) =>
    Promise.race([promise.then(() => 'found', () => 'failed'), new Promise((resolve) => realTimeout(() => resolve('hung'), ms))])
  beforeEach(() => void vi.useRealTimers())

  it('hangs when the clock never moves', async () => {
    vi.useFakeTimers()
    render(<Fresh />)
    expect(await within(screen.findByText('Nobody'), 2_500)).toBe('hung')
  })
  it('works with shouldAdvanceTime', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    render(<Fresh />)
    expect(await within(screen.findByText('John'), 2_500)).toBe('found')
  })
})
