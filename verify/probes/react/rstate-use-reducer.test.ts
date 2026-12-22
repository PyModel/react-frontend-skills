import { expect, test } from 'vitest'

type Item = { id: string; price: number }
type Action = { type: 'ADD_ITEM'; item: Item } | { type: 'REMOVE_ITEM'; id: string }

function reducer(items: Item[], action: Action): Item[] {
  switch (action.type) {
    case 'ADD_ITEM':
      return [...items, action.item]
    case 'REMOVE_ITEM':
      return items.filter((item) => item.id !== action.id)
    default:
      action satisfies never
      throw new Error('Unknown cart action')
  }
}

test('the reducer is testable without React and rejects an unknown action', () => {
  const one = reducer([], { type: 'ADD_ITEM', item: { id: 'a', price: 5 } })
  expect(reducer(one, { type: 'REMOVE_ITEM', id: 'a' })).toEqual([])
  expect(() => reducer(one, { type: 'CLEAR' } as unknown as Action)).toThrow('Unknown cart action')
})
