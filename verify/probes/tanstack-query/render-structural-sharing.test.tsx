import { expect, test } from 'vitest'
import { QueryObserver, replaceEqualDeep } from '@tanstack/react-query'
import { newClient, wait } from './harness'

test('unchanged branches keep their reference', () => {
  const before = { user: { id: 1 }, settings: { theme: 'dark' } }
  const after = replaceEqualDeep(before, { user: { id: 1 }, settings: { theme: 'light' } })
  expect(after).not.toBe(before)
  expect(after.user).toBe(before.user)
  expect(after.settings).not.toBe(before.settings)
  expect(replaceEqualDeep(before, structuredClone(before))).toBe(before)
})

test('a Date is never equal, and it renews every object that contains it', () => {
  const before = [{ id: 1, date: new Date(0) }, { id: 2, date: null }]
  const after = replaceEqualDeep(before, structuredClone(before))
  expect(after[0]).not.toBe(before[0])
  expect(after[1]).toBe(before[1])
})

test('Dates made in a stable select survive a refetch of unchanged data; in queryFn they do not', async () => {
  const fetchEvents = async () => [{ id: 1, at: '2026-01-01' }]
  const toDates = (events: { id: number; at: string }[]) => events.map((event) => ({ ...event, at: new Date(event.at) }))
  const inSelect = new QueryObserver(newClient(), { queryKey: ['e'], queryFn: fetchEvents, select: toDates })
  const inQueryFn = new QueryObserver(newClient(), { queryKey: ['e'], queryFn: async () => toDates(await fetchEvents()) })
  for (const [observer, stable] of [[inSelect, true], [inQueryFn, false]] as const) {
    observer.subscribe(() => {})
    await wait(5)
    const first = observer.getCurrentResult().data
    await observer.refetch()
    expect(observer.getCurrentResult().data === first).toBe(stable)
  }
})
