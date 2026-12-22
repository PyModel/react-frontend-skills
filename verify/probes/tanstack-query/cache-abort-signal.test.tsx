import { Suspense } from 'react'
import { act } from '@testing-library/react'
import { expect, test } from 'vitest'
import { QueryObserver, useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { mount, newClient, wait } from './harness'

const search = async (consume: boolean) => {
  const client = newClient()
  const aborted: string[] = []
  const options = (term: string) => ({
    queryKey: ['search', term],
    queryFn: async (context: { signal: AbortSignal }) => {
      if (consume) context.signal.addEventListener('abort', () => aborted.push(term))
      await wait(5)
      return term
    },
  })
  const observer = new QueryObserver(client, options('a'))
  const unsubscribe = observer.subscribe(() => {})
  await wait(1)
  observer.setOptions(options('ab'))
  await wait(15)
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
    const options = { queryKey: ['u'], queryFn: async ({ signal }: { signal: AbortSignal }) => { signal.addEventListener('abort', () => aborts++); await wait(20); return 'Ada' } }
    const Name = () => <p>{suspense ? useSuspenseQuery(options).data : useQuery(options).data}</p>
    const view = mount(newClient(), <Suspense fallback="..."><Name /></Suspense>)
    await act(() => wait(5))
    view.unmount()
    await wait(25)
    expect(aborts).toBe(expected)
  }
})
