---
title: Stub Browser APIs Missing in jsdom
impact: MEDIUM
impactDescription: a component that uses ResizeObserver or IntersectionObserver throws in jsdom
tags: env, browser-apis, mocking, ResizeObserver, IntersectionObserver, stubGlobal
---

## Stub Browser APIs Missing in jsdom

jsdom 31 has no layout, so it lacks `ResizeObserver`, `IntersectionObserver` and `scrollIntoView`. Stub them with a class. An arrow function cannot be called with `new`. Do not replace APIs that exist, such as `localStorage` or `crypto`.

**Incorrect (`new ResizeObserver()` throws "is not a constructor"):**

```typescript
import { vi } from 'vitest'

vi.stubGlobal('ResizeObserver', vi.fn(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
})))
```

**Correct (a class, in the setup file):**

```typescript
// vitest.setup.ts
class ObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
}

Object.assign(globalThis, {
  ResizeObserver: ObserverStub,
  IntersectionObserver: ObserverStub,
})
Element.prototype.scrollIntoView = () => {}
```

**Correct (one test controls the media query):**

```typescript
import { expect, it, vi } from 'vitest'

it('uses the dark theme', () => {
  using matchMedia = vi.spyOn(window, 'matchMedia')
  matchMedia.mockImplementation((query) =>
    Object.assign(new EventTarget(), {
      matches: query === '(prefers-color-scheme: dark)',
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
    }),
  )
  expect(getTheme()).toBe('dark')
})
```

- Assign in the setup file with `Object.assign`, not `vi.stubGlobal`. The `unstubGlobals` option removes stubs before the first test.
- happy-dom has these APIs, but they do no layout either. Test sizes and scrolling in Browser Mode.

Reference: [Vitest: mocking globals](https://vitest.dev/guide/mocking/globals)
