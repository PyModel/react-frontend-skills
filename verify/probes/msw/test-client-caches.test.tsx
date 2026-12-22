import { render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query'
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
  const { data } = useSWR<{ name: string }>('/api/user', fetcher)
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

describe('TanStack Query with one client for the file', () => {
  const Profile = () => {
    const { data } = useQuery<{ name: string }>({ queryKey: ['user'], queryFn: () => fetcher('/api/user') })
    return <p>{data ? data.name : 'Loading'}</p>
  }
  const renderWith = (client: QueryClient) =>
    render(
      <QueryClientProvider client={client}>
        <Profile />
      </QueryClientProvider>
    )
  it('the second render has no loading state, but a refetch does bring the override', async () => {
    const client = new QueryClient()
    renderWith(client)
    await screen.findByText('John')
    cleanup()
    jane()
    renderWith(client)
    expect(screen.queryByText('Loading')).toBeNull()
    expect(await screen.findByText('Jane')).toBeDefined()
    cleanup()
    renderWith(new QueryClient())
    expect(screen.getByText('Loading')).toBeDefined()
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
