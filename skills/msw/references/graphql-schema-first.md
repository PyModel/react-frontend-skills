---
title: Resolve Operations Against a GraphQL Schema
impact: MEDIUM
impactDescription: a mock that no longer fits the schema fails instead of staying green
tags: msw, graphql, schema, operation
---

## Resolve Operations Against a GraphQL Schema

When many operations share the same types, execute them against the real schema instead of writing each response by hand. One `.operation()` handler passes the intercepted query to the `graphql` package.

**Incorrect (each shape is maintained by hand and goes stale when the schema changes):**

```typescript
export const handlers = [
  api.query('GetUser', () =>
    HttpResponse.json({ data: { user: { id: '1', firstName: 'John' } } }),
  ),
  api.query('GetUserWithPosts', () =>
    HttpResponse.json({
      data: { user: { id: '1', firstName: 'John', posts: [] } },
    }),
  ),
]
```

**Correct (schema-first resolution):**

```typescript
import { HttpResponse } from 'msw/http'
import { graphql } from 'msw/graphql'
import { graphql as executeGraphql, buildSchema } from 'graphql'

const api = graphql.link('/graphql')

const schema = buildSchema(`
  type User {
    id: ID!
    firstName: String!
  }

  type Query {
    user(id: ID!): User
  }
`)

const db = {
  users: [
    { id: '1', firstName: 'John' },
    { id: '2', firstName: 'Kate' },
  ],
}

export const handlers = [
  api.operation(async ({ query, variables }) => {
    const result = await executeGraphql({
      schema,
      source: query,
      variableValues: variables,
      rootValue: {
        user: ({ id }: { id: string }) => db.users.find((user) => user.id === id),
      },
    })

    return HttpResponse.json(result)
  }),
]
```

**Notes:**

- `api.operation()` matches every operation, subscriptions included, so put named handlers above it. An override from `server.use()` already goes first.
- The `graphql` package (`buildSchema`, `graphql()`) is an optional peer dependency of MSW; install it yourself.
- Load your server's schema file instead of a copy. A client query that does not fit it then returns real `errors`.

Reference: [Schema-first mocking](https://mswjs.io/docs/graphql/schema-first-mocking)
