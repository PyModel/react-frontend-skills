---
title: Take Small Incremental Steps
impact: HIGH
impactDescription: when a test turns red, the cause is in the few lines written since the last green run
tags: cycle, increments, baby-steps, feedback-loop
---

## Take Small Incremental Steps

Choose a next test that you can make pass with a few lines. If you stay red for long, the step was too big. Go back to the last green state and take a smaller one.

**Incorrect (one test for the whole feature: a long time in red, and many possible causes):**

```typescript
import { expect, it, vi } from 'vitest'

it('registers a user', async () => {
  const sendEmail = vi.fn()
  const user = await registerUser({ email: 'a@example.com', password: 'S3cure-pass' }, { sendEmail })

  expect(user.email).toBe('a@example.com')
  expect(user.emailVerified).toBe(false)
  expect(sendEmail).toHaveBeenCalledWith('a@example.com', 'verify')
  await expect(registerUser({ email: 'a@example.com', password: '123' }, { sendEmail })).rejects.toThrow()
})
```

**Correct (each test is one red-green-refactor cycle):**

```typescript
import { expect, it, vi } from 'vitest'

const valid = { email: 'a@example.com', password: 'S3cure-pass' }

// Cycle 1
it('starts with an unverified email', async () => {
  const user = await registerUser(valid, { sendEmail: vi.fn() })
  expect(user).toMatchObject({ email: 'a@example.com', emailVerified: false })
})

// Cycle 2
it('rejects a short password', async () => {
  const input = { ...valid, password: '123' }
  await expect(registerUser(input, { sendEmail: vi.fn() })).rejects.toThrow('Password too short')
})

// Cycle 3
it('sends the verification email', async () => {
  const sendEmail = vi.fn()
  await registerUser(valid, { sendEmail })
  expect(sendEmail).toHaveBeenCalledWith('a@example.com', 'verify')
})
```

Each green state is a good moment for a commit.

Reference: [Red-Green-Refactor, James Shore](https://www.jamesshore.com/v2/blog/2005/red-green-refactor)
