---
title: Use Template Literal Types for String Patterns
impact: LOW
impactDescription: reports a malformed string literal at compile time
tags: advanced, template-literal-types, strings, patterns, mapped-types
---

## Use Template Literal Types for String Patterns

A template literal type describes the format of a string, such as `/api/${string}` or `${number}px`. The compiler then rejects a literal that does not match.

**Incorrect (every string is accepted, the typo fails at runtime):**

```typescript
declare function request(route: string): Promise<Response>

request('/api/v1/ordres')
```

**Correct (the route is checked):**

```typescript
type Version = 'v1' | 'v2'
type Resource = 'users' | 'orders'
type ApiRoute = `/api/${Version}/${Resource}` | `/api/${Version}/${Resource}/${string}`

declare function request(route: ApiRoute): Promise<Response>

request('/api/v1/orders')
request(`/api/v1/orders/${crypto.randomUUID()}`)
// @ts-expect-error 'ordres' is not a resource
request('/api/v1/ordres')
```

**Derive names from keys:**

```typescript
type ChangeHandlers<T> = {
  [K in keyof T & string as `on${Capitalize<K>}Change`]?: (value: T[K]) => void
}

interface Filters { query: string; page: number }

const handlers: ChangeHandlers<Filters> = {
  onPageChange: (page) => console.log(page.toFixed(0)),
}
```

**Limits:**
- The check covers strings that the compiler can see. Validate input that arrives at runtime.
- `${string}` accepts anything, also an empty string, and `${number}` accepts `1e3`.
- Unions in placeholders multiply: keep them small (see `type-avoid-large-unions`).

Reference: [Template literal types](https://www.typescriptlang.org/docs/handbook/2/template-literal-types.html)
