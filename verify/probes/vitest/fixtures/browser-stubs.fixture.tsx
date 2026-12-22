import { expect, it, vi } from 'vitest'

it('Object.assign in a setup file', () => {
  expect(new ResizeObserver(() => {})).toHaveProperty('observe')
})
it('stubGlobal in a setup file', () => {
  expect(globalThis).toHaveProperty('IntersectionObserver')
})
it('one matchMedia query', () => {
  using matchMedia = vi.spyOn(window, 'matchMedia')
  matchMedia.mockImplementation((query) =>
    Object.assign(new EventTarget(), {
      matches: query === '(prefers-color-scheme: dark)',
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
    })
  )
  expect(matchMedia('(prefers-color-scheme: dark)').matches).toBe(true)
  expect(window.matchMedia('(prefers-color-scheme: light)').matches).toBe(false)
})
