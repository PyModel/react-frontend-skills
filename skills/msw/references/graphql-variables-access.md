---
title: Answer from GraphQL Variables
impact: MEDIUM
impactDescription: a mock that ignores its variables cannot show that the client sent the right ones
tags: graphql, variables, dynamic, input, resolver, types
---

## Answer from GraphQL Variables

Read `variables` from the resolver argument and use them in the response, as a server does. Type them with the generics `<Query, Variables>`, or pass a `TypedDocumentNode` from GraphQL Code Generator as the operation name.

**Incorrect (returns John for every id, so a wrong id goes unnoticed):**

```typescript
api.query('GetUser', () => {
  return HttpResponse.json({ data: { user: { id: '1', name: 'John' } } })
})
```

**Correct (typed variables select the data):**

```typescript
import { graphql } from 'msw/graphql'
import { HttpResponse } from 'msw/http'

interface User {
  id: string
  name: string
}

const api = graphql.link('/graphql')
const users: User[] = [
  { id: '1', name: 'John' },
  { id: '2', name: 'Jane' },
]

export const handlers = [
  api.query<{ user: User | null }, { id: string }>('GetUser', ({ variables }) => {
    const user = users.find((user) => user.id === variables.id) ?? null
    return HttpResponse.json({ data: { user } })
  }),

  api.mutation<{ createUser: User }, { input: { name: string } }>('CreateUser', ({ variables }) => {
    return HttpResponse.json({
      data: { createUser: { id: '3', name: variables.input.name } },
    })
  }),
]
```

- The first generic also types the response body, so a wrong `data` shape does not compile.
- `variables` contains only what the client sent. Defaults that the operation declares (`$first: Int = 10`) are not applied.
- When many operations need this, resolve them against the schema (see [graphql-schema-first](graphql-schema-first.md)).

Reference: [MSW graphql API](https://mswjs.io/api/graphql)
