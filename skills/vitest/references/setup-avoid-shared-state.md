---
title: Avoid Shared Mutable State Between Tests
impact: CRITICAL
impactDescription: a test that needs an earlier test fails when it runs alone, is reordered or runs concurrently
tags: setup, isolation, shared-state, test-independence, flaky-tests
---

## Avoid Shared Mutable State Between Tests

Vitest isolates files, not the tests inside one file. Create mutable state in the test, so each test passes alone and in any order. Use `beforeEach` for state that says nothing about the result, such as a fake clock or a temporary directory.

**Incorrect (the last test passes only after the second one):**

```typescript
import { expect, it } from 'vitest'

const users: User[] = [{ id: 1, name: 'Alice', email: 'alice@test.com' }]

it('finds a user by id', () => {
  expect(users.find((user) => user.id === 1)?.name).toBe('Alice')
})

it('adds a user', () => {
  users.push({ id: 2, name: 'Bob', email: 'bob@test.com' })
  expect(users).toHaveLength(2)
})

it('lists all users', () => {
  expect(users.map((user) => user.name)).toEqual(['Alice', 'Bob'])
})
```

**Correct (fresh state per test):**

```typescript
import { expect, it } from 'vitest'

it('adds a user', () => {
  const users: User[] = [{ id: 1, name: 'Alice', email: 'alice@test.com' }]
  users.push({ id: 2, name: 'Bob', email: 'bob@test.com' })
  expect(users).toHaveLength(2)
})

it('lists all users', () => {
  const users: User[] = [{ id: 1, name: 'Alice', email: 'alice@test.com' }]
  expect(users.map((user) => user.name)).toEqual(['Alice'])
})
```

**Correct (a fixture, when several files need it):**

```typescript
import { test as base } from 'vitest'

export const test = base.extend('users', (): User[] => [
  { id: 1, name: 'Alice', email: 'alice@test.com' },
])

test('adds a user', ({ users, expect }) => {
  users.push({ id: 2, name: 'Bob', email: 'bob@test.com' })
  expect(users).toHaveLength(2)
})
```

Run `vitest run --sequence.shuffle.tests` to find tests that depend on order.

Reference: [Vitest test context](https://vitest.dev/guide/test-context)
