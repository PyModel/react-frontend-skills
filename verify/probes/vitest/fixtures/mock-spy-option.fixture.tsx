import { expect, it, vi } from 'vitest'
import { getUser } from './lib'
vi.mock('./lib', { spy: true })
it('spy: true keeps the implementation', async () => {
  expect((await getUser(1)).name).toBe('real')
  expect(getUser).toHaveBeenCalledWith(1)
})
