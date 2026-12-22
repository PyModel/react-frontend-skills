// Each case runs the assertions of an Incorrect and a Correct block against broken code.
// The Incorrect one must stay green, the Correct one must turn red.
import { expect, it, vi } from 'vitest'

type User = { id: string; name: string }

it('cycle-write-test-first: a copied expected value confirms the bug', () => {
  const calculateDiscount = (price: number, tier: string) => (tier === 'premium' ? price * 0.02 : price * 0.1)
  expect(calculateDiscount(100, 'premium')).toBe(2)
  expect(() => expect(calculateDiscount(100, 'premium')).toBe(20)).toThrow()
})

it('cycle-verify-test-fails-first: toBeDefined accepts the stub', () => {
  const validateEmail = (_email: string) => ({ valid: true })
  expect(validateEmail('user@')).toBeDefined()
  expect(() => expect(validateEmail('user@')).toEqual({ valid: false, reason: 'missing domain' })).toThrow()
})

it('cycle-minimal-code-to-pass: the untested cache returns old data', async () => {
  const database = new Map([['1', 'Alice']])
  const cache = new Map<string, User>()
  const getUser = async (id: string): Promise<User> => {
    const user = cache.get(id) ?? { id, name: database.get(id) ?? '' }
    cache.set(id, user)
    return user
  }
  expect(await getUser('1')).toEqual({ id: '1', name: 'Alice' })
  database.set('1', 'Bob')
  expect((await getUser('1')).name).toBe('Alice')
})

it('cycle-refactor-after-green: both versions give the same result', () => {
  type Order = { items: { price: number }[]; taxRate: number }
  const before = (order: Order) => {
    let t = 0
    for (let i = 0; i < order.items.length; i++) t = t + (order.items[i]?.price ?? 0)
    t = t + t * order.taxRate
    return t
  }
  const after = ({ items, taxRate }: Order) => {
    const subtotal = items.reduce((sum, item) => sum + item.price, 0)
    return subtotal + subtotal * taxRate
  }
  const order = { items: [{ price: 100 }, { price: 50 }], taxRate: 0.1 }
  expect(before(order)).toBe(165)
  expect(after(order)).toBe(165)
})

it('design-test-behavior-not-implementation: a renamed field breaks only the internal test', async () => {
  class UserStore {
    private entries = new Map<string, User>() // was: cache
    constructor(private fetchUser: (id: string) => Promise<User>) {}
    async get(id: string) {
      const user = this.entries.get(id) ?? (await this.fetchUser(id))
      this.entries.set(id, user)
      return user
    }
  }
  const fetchUser = vi.fn(async (id: string) => ({ id, name: 'Alice' }))
  const users = new UserStore(fetchUser)
  await users.get('1')
  expect(await users.get('1')).toEqual({ id: '1', name: 'Alice' })
  expect(fetchUser).toHaveBeenCalledOnce()
  expect(Reflect.get(users, 'cache')).toBeUndefined()
})

it('design-test-edge-cases: Math.floor passes the happy path', () => {
  const totalPages = (count: number) => Math.floor(count / 10)
  expect(totalPages(100)).toBe(10)
  expect(() => expect(totalPages(11)).toBe(2)).toThrow()
})

it('design-avoid-logic-in-tests: a computed expected value follows a wrong constant', () => {
  const EXPRESS_FACTOR = 15 // typo for 1.5
  const calculateShipping = (basePrice: number) => basePrice * EXPRESS_FACTOR
  expect(calculateShipping(100)).toBe(100 * EXPRESS_FACTOR)
  expect(() => expect(calculateShipping(100)).toBe(150)).toThrow()
})
