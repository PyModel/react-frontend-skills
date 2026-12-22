---
title: Use for-of for Iteration With Side Effects
impact: LOW
impactDescription: no index errors, and break, continue and await work
tags: runtime, for-of, iteration, loops, readability
---

## Use for-of for Iteration With Side Effects

Use `for...of` when a loop performs side effects or must stop early. It has no index to get wrong, and `break`, `continue`, `return` and `await` work as expected, which they do not in `forEach`. Use `map`, `filter` and `find` when the loop produces a value.

**Incorrect (`forEach` ignores the promises, so the function returns before the work ends):**

```typescript
async function notifyAll(users: User[]): Promise<void> {
  users.forEach(async (user) => {
    await sendNotification(user)
  })
}
```

**Correct (each notification is awaited in order):**

```typescript
async function notifyAll(users: User[]): Promise<void> {
  for (const user of users) {
    await sendNotification(user)
  }
}
```

If the order does not matter, run them concurrently (see `async-avoid-loop-await`).

**With an index:**

```typescript
for (const [index, user] of users.entries()) {
  console.log(`${index + 1}. ${user.name}`)
}
```

**Do not use `for...in` on arrays.** It visits property names: the index is a string, and extra or inherited enumerable properties are included. For the entries of an object, use `for (const [key, value] of Object.entries(object))`.

Reference: [MDN for...of](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/for...of) · [MDN forEach](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/forEach)
