import { expect, test } from 'vitest'
import { MutationObserver } from '@tanstack/react-query'
import { newClient, wait } from './harness'

const run = async (scope?: { id: string }) => {
  const client = newClient()
  let server = ''
  const save = (title: string, latency: number) =>
    new MutationObserver(client, { scope, mutationFn: async () => { await wait(latency); server = title } }).mutate()
  await Promise.all([save('Hel', 20), save('Hello', 2)])
  return server
}

test('parallel writes can finish out of order; a shared scope.id runs them in submission order', async () => {
  expect(await run()).toBe('Hel')
  expect(await run({ id: 'todo:1' })).toBe('Hello')
})
