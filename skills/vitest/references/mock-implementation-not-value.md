---
title: Match Mock Answers to Their Arguments
impact: MEDIUM
impactDescription: a mock with one fixed answer hides a call with the wrong argument
tags: mock, vi.when, mockImplementation, calledWith, mockResolvedValueOnce
---

## Match Mock Answers to Their Arguments

`mockReturnValue` gives the same answer to every call. Use `vi.when()` to define the answer per argument, and throw for calls that the test does not expect.

**Incorrect (passes also when the code asks for the wrong id):**

```typescript
import { expect, it, vi } from 'vitest'

it('shows the owner', async () => {
  const getUser = vi.fn().mockResolvedValue({ id: 1, name: 'Alice' })
  expect(await loadOwnerName(getUser, { ownerId: 1 })).toBe('Alice')
})
```

**Correct (an unexpected argument throws):**

```typescript
import { expect, it, vi } from 'vitest'

it('shows the owner', async () => {
  const getUser = vi.fn<(id: number) => Promise<{ id: number; name: string }>>()
  vi.when(getUser, { onUnmatched: 'throw' })
    .calledWith(1)
    .thenResolve({ id: 1, name: 'Alice' })

  expect(await loadOwnerName(getUser, { ownerId: 1 })).toBe('Alice')
})
```

**Correct (a sequence of answers, for a retry):**

```typescript
const load = vi
  .fn<() => Promise<string>>()
  .mockRejectedValueOnce(new Error('Network error'))
  .mockResolvedValueOnce('success')

await expect(withRetry(load)).resolves.toBe('success')
expect(load).toHaveBeenCalledTimes(2)
```

- Use `mockImplementation(fn)` when the answer must be computed.
- A mock that is called with `new` needs a `class` or a `function`. An arrow function fails with "is not a constructor".

Reference: [vi.when](https://vitest.dev/api/vi#vi-when), [Mock functions](https://vitest.dev/api/mock)
