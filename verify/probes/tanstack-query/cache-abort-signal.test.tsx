import { expect, test } from 'vitest'
import { QueryObserver } from '@tanstack/react-query'
import { newClient, wait } from './harness'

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
