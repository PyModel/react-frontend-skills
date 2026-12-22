import { describe, expect, it, vi } from 'vitest'
describe('nested', () => {
  vi.mock('./lib', () => ({ getUser: vi.fn() }))
  it('never runs', () => expect(1).toBe(1))
})
