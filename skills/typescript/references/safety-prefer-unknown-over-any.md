---
title: Prefer unknown Over any
impact: HIGH
impactDescription: forces a check before use and stops any from spreading through the code
tags: safety, unknown, any, narrowing, json
---

## Prefer unknown Over any

`any` turns off checking for the value and for everything derived from it. `unknown` also accepts every value, but you must narrow it before you use it. Type outside data as `unknown`: `JSON.parse()` and `response.json()` return `any`, so assign the result to an `unknown` variable.

**Incorrect (compiles, and throws when the response has another shape):**

```typescript
async function getUserName(response: Response): Promise<string> {
  const data = await response.json()
  return data.user.name.toUpperCase()
}

const config = JSON.parse('{}') as { apiUrl: string }
config.apiUrl.startsWith('https')
```

**Correct (the check is required before use):**

```typescript
function hasUserName(data: unknown): data is { user: { name: string } } {
  return (
    typeof data === 'object' && data !== null && 'user' in data &&
    typeof data.user === 'object' && data.user !== null && 'name' in data.user &&
    typeof data.user.name === 'string'
  )
}

async function getUserName(response: Response): Promise<string> {
  const data: unknown = await response.json()
  if (!hasUserName(data)) throw new Error('Unexpected user response')
  return data.user.name.toUpperCase()
}
```

For more than a few fields, use a schema library instead of a hand-written guard (see the `zod` skill).

**When `any` is acceptable:** in a generic constraint such as `(...args: any[]) => unknown`, where `unknown[]` would reject valid functions. Keep it out of parameters, return types and variables.

Reference: [unknown](https://www.typescriptlang.org/docs/handbook/2/functions.html#unknown) · [no-explicit-any](https://typescript-eslint.io/rules/no-explicit-any/)
