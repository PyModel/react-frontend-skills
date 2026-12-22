---
title: One Behavior Per Test
impact: MEDIUM
impactDescription: a test stops at its first failed assertion and hides the state of the behaviors after it
tags: design, single-assertion, focused-tests, clarity
---

## One Behavior Per Test

Test one behavior, with as many `expect` calls as that behavior needs. The name of a failed test then says what broke.

**Incorrect (if create fails, nobody knows whether delete works):**

```typescript
import { expect, it } from 'vitest'

it('user service', async () => {
  const user = await userService.create({ name: 'Alice' })
  expect(user.name).toBe('Alice')
  expect(await userService.getById(user.id)).toEqual(user)

  await userService.delete(user.id)
  expect(await userService.getById(user.id)).toBeNull()
})
```

**Correct (one behavior each, several facts about one result):**

```typescript
import { expect, it } from 'vitest'

it('creates a user with an id and a creation date', async () => {
  const user = await userService.create({ name: 'Alice' })
  expect(user).toEqual({ id: expect.any(String), name: 'Alice', createdAt: expect.any(Date) })
})

it('finds a created user', async () => {
  const user = await userService.create({ name: 'Alice' })
  expect(await userService.getById(user.id)).toEqual(user)
})

it('does not find a deleted user', async () => {
  const user = await userService.create({ name: 'Alice' })
  await userService.delete(user.id)
  expect(await userService.getById(user.id)).toBeNull()
})
```

An "and" between two actions in the test name is a sign to split it.

Reference: [Vitest: one behavior per test](https://vitest.dev/guide/learn/testing-in-practice#one-behavior-per-test)
