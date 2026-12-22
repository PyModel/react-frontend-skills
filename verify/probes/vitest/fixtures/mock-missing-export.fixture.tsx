import { expect, it, vi } from 'vitest'
import * as lib from './lib'
vi.mock('./lib', () => ({ greet: vi.fn() }))
it('reads an export that the factory left out', () => {
  expect(lib.getUser).toBeDefined()
})
