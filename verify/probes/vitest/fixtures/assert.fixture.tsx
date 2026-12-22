import { describe, expect, it } from 'vitest'

it('callback never runs', () => {
  new EventTarget().addEventListener('saved', () => expect(1).toBe(2))
})
it('callback never runs, assertions(1)', () => {
  expect.assertions(1)
  new EventTarget().addEventListener('saved', () => expect(1).toBe(1))
})
it('failing assertion in an event listener', () => {
  expect.assertions(1)
  const emitter = new EventTarget()
  emitter.addEventListener('saved', (event) => {
    expect(event.type).toBe('deleted')
  })
  emitter.dispatchEvent(new Event('saved'))
})
it('soft', () => {
  expect.soft(1).toBe(2)
  expect.soft(3).toBe(4)
})
it.each([{ price: 100, percent: 10, total: 90 }])('$price with $percent% off is $total', ({ price, percent, total }) => {
  expect(price - (price * percent) / 100).toBe(total)
})
it.each([-1])('rejects a discount of %i percent', () => {
  expect(() => {
    throw new RangeError('x')
  }).toThrow(RangeError)
})
it('boolean comparison', () => {
  expect([1].length === 2).toBe(true)
})
it('specific matcher', () => {
  expect([1]).toHaveLength(2)
})
it('toThrow with an empty string', () => {
  expect(() => {
    throw new Error('boom')
  }).toThrow('')
})
it('equality', () => {
  expect([1, 2]).not.toBe([1, 2])
  expect([1, 2]).toEqual([1, 2])
  expect({ a: 1 }).toEqual({ a: 1, b: undefined })
  expect({ a: 1 }).not.toStrictEqual({ a: 1, b: undefined })
  expect(0.1 + 0.2).not.toBe(0.3)
  expect(0.1 + 0.2).toBeCloseTo(0.3)
})
it.fails('fails: known bug', () => {
  expect(1).toBe(2)
})
it.fails('fails: fixed bug', () => {
  expect(1).toBe(1)
})
describe('updateUser', () => {
  it.todo('todo entry')
})
