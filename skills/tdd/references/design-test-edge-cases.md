---
title: Test Edge Cases and Boundaries
impact: HIGH
impactDescription: a happy-path test stays green when a limit is off by one
tags: design, edge-cases, boundaries, error-handling
---

## Test Edge Cases and Boundaries

Put the limits on the test list before you start: empty, one, exactly full, one more, and invalid. Test the cases that a real caller can cause.

**Incorrect (Math.floor instead of Math.ceil also passes):**

```typescript
import { expect, it } from 'vitest'

it('paginates', () => {
  const items = Array.from({ length: 100 }, (_, index) => index)
  expect(paginate(items, { page: 1, pageSize: 10 }).totalPages).toBe(10)
})
```

**Correct (both sides of each limit):**

```typescript
import { expect, it } from 'vitest'

it.each([
  { count: 0, totalPages: 0 },
  { count: 1, totalPages: 1 },
  { count: 10, totalPages: 1 },
  { count: 11, totalPages: 2 },
])('$count items need $totalPages pages', ({ count, totalPages }) => {
  const items = Array.from({ length: count }, (_, index) => index)
  expect(paginate(items, { page: 1, pageSize: 10 }).totalPages).toBe(totalPages)
})

it('returns the rest on the last page', () => {
  expect(paginate(['a', 'b', 'c'], { page: 2, pageSize: 2 }).items).toEqual(['c'])
})

it('returns no items after the last page', () => {
  expect(paginate(['a'], { page: 2, pageSize: 10 }).items).toEqual([])
})

it('rejects page 0', () => {
  expect(() => paginate(['a'], { page: 0, pageSize: 10 })).toThrow('page must be 1 or more')
})
```

Reference: [Vitest: testing edge cases](https://vitest.dev/guide/learn/testing-in-practice#testing-edge-cases)
