---
title: Write Only Enough Code to Pass the Test
impact: HIGH
impactDescription: code without a test for it can be wrong while every test is green
tags: cycle, green-phase, minimal-implementation, yagni
---

## Write Only Enough Code to Pass the Test

In the green phase, write what the failing test needs and nothing else. Add an idea for later to the test list.

**Incorrect (no test asked for the cache, and it returns old data after an update):**

```typescript
import { expect, it } from 'vitest'

type Repository = { findById(id: string): Promise<User> }

function createGetUser(repository: Repository) {
  const cache = new Map<string, User>()
  return async (id: string): Promise<User> => {
    const user = cache.get(id) ?? (await repository.findById(id))
    cache.set(id, user)
    return user
  }
}

it('returns the user for an id', async () => {
  const getUser = createGetUser({ findById: async (id) => ({ id, name: 'Alice' }) })
  expect(await getUser('1')).toEqual({ id: '1', name: 'Alice' })
})
```

**Correct (the test asks for a lookup, so the code is a lookup):**

```typescript
import { expect, it } from 'vitest'

type Repository = { findById(id: string): Promise<User> }

function createGetUser(repository: Repository) {
  return (id: string): Promise<User> => repository.findById(id)
}

it('returns the user for an id', async () => {
  const getUser = createGetUser({ findById: async (id) => ({ id, name: 'Alice' }) })
  expect(await getUser('1')).toEqual({ id: '1', name: 'Alice' })
})
```

A constant can be enough for the first test. The next test then forces the real logic. Do not delete assertions or detect the test to get to green.

Reference: [The Cycles of TDD, Robert C. Martin](https://blog.cleancoder.com/uncle-bob/2014/12/17/TheCyclesOfTDD.html)
