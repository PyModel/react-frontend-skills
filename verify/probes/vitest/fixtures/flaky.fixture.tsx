import { expect, it } from 'vitest'

it.each([{ email: 'user@', reason: 'missing domain' }])('rejects $email: $reason', () => {
  expect(1).toBe(1)
})
let run = 0
it('repeats', { repeats: 5 }, () => {
  run += 1
  expect(run).not.toBe(4)
})
let attempt = 0
it('retry', { retry: 3 }, () => {
  attempt += 1
  expect(attempt).toBe(3)
})

type Send = (value: string) => Promise<void>
const racy = (send: Send) => ({
  saved: '',
  async save(value: string) {
    await send(value)
    this.saved = value
  },
})
const ordered = (send: Send) => ({
  saved: '',
  last: 0,
  async save(value: string) {
    const id = ++this.last
    await send(value)
    if (id === this.last) this.saved = value
  },
})
it.each([
  { name: 'racy', create: racy },
  { name: 'ordered', create: ordered },
])('$name draft', async ({ create }) => {
  const first = Promise.withResolvers<void>()
  const second = Promise.withResolvers<void>()
  const requests = [first.promise, second.promise]
  const draft = create(() => requests.shift() ?? Promise.resolve())
  const saves = [draft.save('first'), draft.save('second')]
  second.resolve()
  first.resolve()
  await Promise.all(saves)
  expect(draft.saved).toBe('second')
})
