import { Suspense } from 'react'
import { act } from '@testing-library/react'
import { expect, test, vi } from 'vitest'
import { QueryObserver, useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { mount, newClient, wait, realClock } from './harness'

realClock()

// Requests stay in flight until the test releases them, so no timer can win a race
const inFlight = () => {
  const { promise, resolve } = Promise.withResolvers<void>()
  return { promise, release: resolve }
}

const search = async (consume: boolean) => {
  const client = newClient()
  const network = inFlight()
  const started: string[] = []
  const aborted: string[] = []
  const options = (term: string) => ({
    queryKey: ['search', term],
    queryFn: async (context: { signal: AbortSignal }) => {
      if (consume) context.signal.addEventListener('abort', () => aborted.push(term))
      started.push(term)
      await network.promise
      return term
    },
  })
  const observer = new QueryObserver(client, options('a'))
  const unsubscribe = observer.subscribe(() => {})
  await vi.waitFor(() => expect(started).toEqual(['a']))
  observer.setOptions(options('ab'))
  await vi.waitFor(() => expect(started).toEqual(['a', 'ab']))
  network.release()
  await vi.waitFor(() => expect(client.getQueryData(['search', 'ab'])).toBe('ab'))
  await wait(5)
  const result = [aborted, client.getQueryData(['search', 'a']), client.getQueryData(['search', 'ab'])]
  unsubscribe()
  return result
}

test('a key change aborts the old request only when queryFn reads the signal, and nothing is cached for it', async () => {
  expect(await search(true)).toEqual([['a'], undefined, 'ab'])
  expect(await search(false)).toEqual([[], 'a', 'ab'])
})

test('a first load is aborted when the user leaves with useQuery, and not with useSuspenseQuery', async () => {
  for (const [suspense, expected] of [[false, 1], [true, 0]] as const) {
    let aborts = 0
    let started = false
    const network = inFlight()
    const options = { queryKey: ['u'], queryFn: async ({ signal }: { signal: AbortSignal }) => { started = true; signal.addEventListener('abort', () => aborts++); await network.promise; return 'Ada' } }
    const Name = () => <p>{suspense ? useSuspenseQuery(options).data : useQuery(options).data}</p>
    const view = mount(newClient(), <Suspense fallback="..."><Name /></Suspense>)
    await act(() => vi.waitFor(() => expect(started).toBe(true)))
    view.unmount()
    await wait(25)
    expect(aborts).toBe(expected)
    network.release()
  }
})
