import { expect, it } from 'vitest'

const cart: string[] = []

it('adds an item', () => {
  cart.push('book')
  expect(cart).toEqual(['book'])
})
it('adds a second item', () => {
  cart.push('pen')
  expect(cart).toEqual(['book', 'pen'])
})
it('no assertion', () => {
  cart.slice()
})
