---
title: Use Specific Matchers Over Booleans
impact: MEDIUM
impactDescription: "expected false to be true" does not say what the value was
tags: assert, matchers, specificity, error-messages, toThrow
---

## Use Specific Matchers Over Booleans

A comparison inside `expect()` reduces the result to true or false, and the failure message loses the value. Pass the value itself, and let the matcher compare.

**Incorrect (fails with "expected false to be true"):**

```typescript
import { expect, it } from 'vitest'

it('finds the active users', () => {
  const users = findActiveUsers()
  expect(users.length === 2).toBe(true)
  expect(users.some((user) => user.name === 'Alice')).toBe(true)
})
```

**Correct (the message shows the received value):**

```typescript
import { expect, it } from 'vitest'

it('finds the active users', () => {
  const users = findActiveUsers()
  expect(users).toHaveLength(2)
  expect(users).toContainEqual(expect.objectContaining({ name: 'Alice' }))
})
```

| Instead of | Use |
|------------|-----|
| `expect(list.includes(x)).toBe(true)` | `expect(list).toContain(x)` |
| `expect(text.includes('x')).toBe(true)` | `expect(text).toContain('x')` |
| `expect(typeof x === 'string').toBe(true)` | `expect(x).toBeTypeOf('string')` |
| `expect(a > b).toBe(true)` | `expect(a).toBeGreaterThan(b)` |
| `expect(value).toBeTruthy()` for a boolean | `expect(value).toBe(true)` |
| `expect(result).toBeDefined()` | `expect(result).toMatchObject({ … })` |

**Errors:** `toThrow('')` passes for every error, because every message contains the empty string.

```typescript
expect(() => parse('')).toThrow('Input is empty') // message contains this
expect(() => parse('')).toThrow(ValidationError) // instance of the class
```

Reference: [Vitest expect](https://vitest.dev/api/expect)
