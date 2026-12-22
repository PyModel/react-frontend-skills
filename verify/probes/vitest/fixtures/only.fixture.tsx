import { describe, expect, it } from 'vitest'
describe('UserService', () => {
  describe('create', () => {
    it.only('focused', () => expect(1).toBe(1))
    it('other', () => expect(1).toBe(1))
  })
})
