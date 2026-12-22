---
title: Use Type Guards for Runtime Type Checking
impact: HIGH
impactDescription: a checked predicate replaces an unchecked type assertion
tags: safety, type-guards, type-predicates, narrowing, boundaries
---

## Use Type Guards for Runtime Type Checking

`value as User` changes only the type: the program continues with whatever arrived. A type guard (`value is User`) checks the value at runtime, and the compiler narrows the type where the check passed.

**Incorrect (an assertion checks nothing):**

```typescript
function handleMessage(event: MessageEvent): void {
  const user = event.data as User
  sendEmail(user.email) // undefined, or an address that another site chose
}
```

**Correct (the guard checks each field that the code uses):**

```typescript
type MessageUser = Pick<User, 'id' | 'email'>

function isMessageUser(value: unknown): value is MessageUser {
  return (
    typeof value === 'object' && value !== null &&
    'id' in value && typeof value.id === 'string' &&
    'email' in value && typeof value.email === 'string'
  )
}

function handleMessage(event: MessageEvent<unknown>): void {
  // Any window can post a message: check the sender, then the shape
  if (event.origin !== window.location.origin || !isMessageUser(event.data)) return
  sendEmail(event.data.email)
}
```

The compiler does not verify the body of a guard: a forgotten field stays unchecked. For larger shapes, use a schema library (see the `zod` skill).

**Do not write a guard where TypeScript narrows by itself:**

```typescript
type LoadResult = { status: 'success'; user: User } | { status: 'error'; message: string }

function describeResult(result: LoadResult): string {
  // The literal `status` narrows the union
  return result.status === 'success' ? result.user.name : result.message
}

// The predicate is inferred: string[]
const cities = users.map((user) => user.address?.city).filter((city) => city !== undefined)
```

Reference: [Narrowing](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#using-type-predicates) · [MDN postMessage security](https://developer.mozilla.org/en-US/docs/Web/API/Window/postMessage#security_concerns) · [Inferred type predicates](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-5.html#inferred-type-predicates)
