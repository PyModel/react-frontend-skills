import { expect, it } from 'vitest'

const cart: string[] = []

it('adds an item', () => {
  cart.push('book')
  expect(cart).toEqual(['book'])
})
it('removes an item', () => {
  expect(cart.splice(cart.indexOf('book'), 1)).toEqual(['book'])
})
it('no assertion', () => {
  cart.slice()
})
