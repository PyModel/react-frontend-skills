import { expect, test } from 'vitest'
import { hashKey, partialMatchKey } from '@tanstack/react-query'
import { newClient } from './harness'

test('a string key is not converted to an array, so array filters never match it', async () => {
  const client = newClient()
  const key = 'currentUser' as unknown as readonly unknown[]
  client.setQueryData(key, 1)
  expect(hashKey(key)).toBe('"currentUser"')
  expect(hashKey(['currentUser'])).toBe('["currentUser"]')
  expect(partialMatchKey(key, ['currentUser'])).toBe(false)
  await client.invalidateQueries({ queryKey: ['currentUser'] })
  expect(client.getQueryState(key)?.isInvalidated).toBe(false)
  client.setQueryData(['currentUser'], 1)
  await client.invalidateQueries({ queryKey: ['currentUser'] })
  expect(client.getQueryState(['currentUser'])?.isInvalidated).toBe(true)
})
