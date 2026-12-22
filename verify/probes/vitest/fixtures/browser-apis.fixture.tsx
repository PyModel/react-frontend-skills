import { it, expect } from 'vitest'
for (const name of ['ResizeObserver', 'IntersectionObserver', 'matchMedia', 'localStorage', 'scrollTo', 'crypto', 'MutationObserver'])
  it(name, () => expect(globalThis).toHaveProperty(name))
it('randomUUID', () => expect(crypto.randomUUID()).toHaveLength(36))
it('Element.scrollIntoView', () => expect('scrollIntoView' in Element.prototype).toBe(true))
it('localStorage works', () => {
  localStorage.setItem('a', '1')
  expect(localStorage.getItem('a')).toBe('1')
})
