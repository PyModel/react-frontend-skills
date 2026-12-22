---
title: Await Returned Promises Inside try/catch
impact: HIGH
impactDescription: without await the rejection never reaches your catch, and finally runs too early
tags: async, await, error-handling, try-catch, stack-traces
---

## Await Returned Promises Inside try/catch

`return promise` inside `try` leaves the function before the promise settles, so its rejection never reaches `catch`, and `finally` runs too early. Write `return await`. The same applies in a scope with a `using` declaration, which would dispose the resource before the work ends.

**Incorrect (the `catch` never runs for a rejected request):**

```typescript
async function loadSettings(userId: string): Promise<Settings> {
  try {
    return fetchSettings(userId)
  } catch {
    return defaultSettings
  }
}
```

**Correct (the rejection is caught):**

```typescript
async function loadSettings(userId: string): Promise<Settings> {
  try {
    return await fetchSettings(userId)
  } catch {
    return defaultSettings
  }
}
```

Do not remove `await` elsewhere to save time. In an `async` function `return await promise` settles no later than `return promise`, and it keeps the function in the stack trace of the error. Prefer `await` over `.then()` chains for the same reason.

Enforce it with `@typescript-eslint/return-await` (in the `strictTypeChecked` preset) and find forgotten promises with `@typescript-eslint/no-floating-promises`.

Reference: [typescript-eslint return-await](https://typescript-eslint.io/rules/return-await/) · [MDN: Improving stack trace](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await#improving_stack_trace)
