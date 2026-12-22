import { expect, it } from 'vitest'
it('unreturned promise that settles after the file ends', () => {
  new Promise((resolve) => setTimeout(resolve, 1_000, 'Bob')).then((name) => {
    expect(name).toBe('Alice')
  })
})
