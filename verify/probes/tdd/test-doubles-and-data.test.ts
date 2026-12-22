import { afterEach, expect, it, vi } from 'vitest'

declare module 'vitest' {
  interface Matchers<R, T> {
    toBeBalanced: () => R
  }
}

afterEach(() => {
  vi.useRealTimers()
})

it('assert-error-messages: toThrow() is green before the function exists', () => {
  const lib: { withdraw?: (amount: number) => void } = {}
  // @ts-expect-error the import does not exist yet
  const call = () => lib.withdraw(-1)
  expect(call).toThrow()
  expect(() => expect(call).toThrow('Amount must be positive')).toThrow()
})

it('assert-error-messages: class, message and fields', async () => {
  class ValidationError extends Error {
    field = 'amount'
  }
  const withdraw = () => {
    throw new ValidationError('Amount must be positive')
  }
  expect(withdraw).toThrow(ValidationError)
  expect(withdraw).toThrow('Amount must be positive')
  expect(withdraw).toThrow(expect.objectContaining({ field: 'amount' }))
  expect(() => expect(withdraw).toThrow(expect.objectContaining({ field: 'other' }))).toThrow()
  await expect(Promise.reject(new Error('missing account'))).rejects.toThrow(/missing/)
})

it('assert-custom-matchers: pass, fail and .not', () => {
  expect.extend({
    toBeBalanced(received: { lines: { debit: number; credit: number }[] }) {
      const debit = received.lines.reduce((sum, line) => sum + line.debit, 0)
      const credit = received.lines.reduce((sum, line) => sum + line.credit, 0)
      return {
        pass: debit === credit,
        message: () => `expected entry${this.isNot ? ' not' : ''} to be balanced`,
        actual: debit,
        expected: credit,
      }
    },
  })
  const balanced = { lines: [{ debit: 5, credit: 0 }, { debit: 0, credit: 5 }] }
  const unbalanced = { lines: [{ debit: 5, credit: 0 }] }
  expect(balanced).toBeBalanced()
  expect(unbalanced).not.toBeBalanced()
  expect(() => expect(unbalanced).toBeBalanced()).toThrow('expected entry to be balanced')
  expect(() => expect(balanced).not.toBeBalanced()).toThrow('expected entry not to be balanced')
})

it('isolate-mock-external-dependencies: the result is type-checked, the asserted arguments are not', () => {
  const sendEmail = vi.fn<(mail: { to: string }) => Promise<void>>()
  // @ts-expect-error the result must be undefined
  sendEmail.mockResolvedValue(3)
  expect(() => expect(sendEmail).toHaveBeenCalledWith({ recipient: 1 }, 'extra')).toThrow()
})

it('isolate-use-dependency-injection: a spy on the class also replaces a hidden client', async () => {
  class SmtpClient {
    async send(_message: string): Promise<void> {
      throw new Error('sent for real')
    }
  }
  const placeOrder = () => new SmtpClient().send('confirmed')
  await expect(placeOrder()).rejects.toThrow('sent for real')
  using send = vi.spyOn(SmtpClient.prototype, 'send').mockResolvedValue(undefined)
  await placeOrder()
  expect(send).toHaveBeenCalledOnce()
})

it('assert-specific-assertions: toContain compares objects by identity', () => {
  expect(() => expect([{ id: '1' }]).toContain({ id: '1' })).toThrow()
  expect([{ id: '1' }]).toContainEqual({ id: '1' })
})

it('isolate-prefer-stubs-over-mocks: a batched read breaks only the call-count test', async () => {
  const prices: Record<string, number> = { a: 20, b: 30 }
  const getPrice = vi.fn(async (ids: string) => ids.split(',').reduce((sum, id) => sum + (prices[id] ?? 0), 0))
  const charge = vi.fn(async (_amount: number) => {})
  await charge(await getPrice('a,b')) // refactored: one call for all ids
  expect(charge).toHaveBeenCalledExactlyOnceWith(50)
  expect(() => expect(getPrice).toHaveBeenCalledTimes(2)).toThrow()
})

it('isolate-deterministic-tests: fixed clock and injected random source', () => {
  vi.setSystemTime(new Date('2026-06-15T10:00:00Z'))
  expect(Date.now() + 3_600_000).toBe(Date.parse('2026-06-15T11:00:00Z'))
  vi.useRealTimers()
  expect(Date.now()).not.toBe(Date.parse('2026-06-15T10:00:00Z'))

  function shuffle<T>(items: T[], random = Math.random): T[] {
    const result = [...items]
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1))
      ;[result[i], result[j]] = [result[j] as T, result[i] as T]
    }
    return result
  }
  expect(shuffle([1, 2, 3], () => 0)).toEqual([2, 3, 1])
  expect(shuffle([1, 2, 3], () => 0.999)).toEqual([1, 2, 3]) // the same order is a valid result
})

it('data-builder-pattern: a builder that returns this leaks into its siblings', () => {
  class OrderBuilder {
    private order = { discount: 0, express: false }
    withDiscount(discount: number) {
      this.order.discount = discount
      return this
    }
    withExpress() {
      this.order.express = true
      return this
    }
    build() {
      return { ...this.order }
    }
  }
  const base = new OrderBuilder()
  base.withDiscount(10)
  expect(base.withExpress().build()).toEqual({ discount: 10, express: true })

  const order = (data = { discount: 0, express: false }) => ({
    withDiscount: (discount: number) => order({ ...data, discount }),
    withExpress: () => order({ ...data, express: true }),
    build: () => data,
  })
  const start = order()
  start.withDiscount(10)
  expect(start.withExpress().build()).toEqual({ discount: 0, express: true })
})
