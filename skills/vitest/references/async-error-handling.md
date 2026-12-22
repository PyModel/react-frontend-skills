---
title: Assert Rejections with rejects
impact: CRITICAL
impactDescription: a try/catch test passes when the function does not throw at all
tags: async, errors, rejects, try-catch, error-handling
---

## Assert Rejections with rejects

An assertion inside `catch` runs only when something is thrown. `expect(promise).rejects` fails when the promise resolves.

**Incorrect (passes when createUser() stops validating):**

```typescript
import { expect, it } from 'vitest'

it('rejects an invalid email', async () => {
  try {
    await api.createUser({ email: 'invalid' })
  } catch (error) {
    expect((error as Error).message).toContain('Invalid email')
  }
})
```

**Correct (rejects fails if the promise resolves):**

```typescript
import { expect, it } from 'vitest'

it('rejects an invalid email', async () => {
  await expect(api.createUser({ email: 'invalid' })).rejects.toThrow('Invalid email')
})

it('reports the invalid field', async () => {
  // Error class
  await expect(api.createUser({ email: 'invalid' })).rejects.toThrow(ValidationError)
  // Properties
  await expect(api.createUser({ email: 'invalid' })).rejects.toMatchObject({
    code: 'VALIDATION_ERROR',
    field: 'email',
  })
})
```

For a synchronous function, pass a callback: `expect(() => parse('')).toThrow('Input is empty')`.

Reference: [Vitest rejects](https://vitest.dev/api/expect#rejects)
