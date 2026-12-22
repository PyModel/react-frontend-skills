import { expect, it, vi } from 'vitest'
import { getUser } from './lib'

const response = { id: 1, name: 'outer' }
vi.mock('./lib', () => ({ getUser: vi.fn(async () => response) }))
it('reads a const lazily', async () => {
  expect(await getUser(1)).toEqual(response)
})
