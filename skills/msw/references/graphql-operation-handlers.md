---
title: Define GraphQL Operations on a graphql.link()
impact: MEDIUM
impactDescription: one URL serves every operation, so only the operation name tells the requests apart
tags: graphql, link, operation, query, mutation, matching
---

## Define GraphQL Operations on a graphql.link()

GraphQL mocking is link-first. Create a link for the endpoint with `graphql.link(url)` and define handlers on it by operation name. Every GraphQL request goes to the same URL, so the operation name is the discriminator, and the link keeps same-named operations on different APIs apart.

**Incorrect (every query and mutation receives this user):**

```typescript
http.post('/graphql', () => {
  return HttpResponse.json({ data: { user: { name: 'John' } } })
})
```

**Correct (link + operation-based matching):**

```typescript
import { HttpResponse } from 'msw/http'
import { graphql } from 'msw/graphql'

// Takes the same URL patterns as http handlers
const api = graphql.link('https://api.example.com/graphql')

export const handlers = [
  // Matches: query GetUser($id: ID!) { … }
  api.query('GetUser', ({ variables }) => {
    return HttpResponse.json({
      data: { user: { id: variables.id, name: 'John' } },
    })
  }),

  // Matches: mutation CreateUser($name: String!) { … }
  api.mutation('CreateUser', ({ variables }) => {
    return HttpResponse.json({
      data: { createUser: { id: '2', name: variables.name } },
    })
  }),
]
```

**Multiple GraphQL APIs:**

```typescript
const github = graphql.link('https://api.github.com/graphql')
const stripe = graphql.link('https://api.stripe.com/graphql')

export const handlers = [
  // Same operation name, different endpoints, different mocks
  github.query('GetPayment', () =>
    HttpResponse.json({ data: { payment: { id: '1' } } }),
  ),
  stripe.query('GetPayment', () =>
    HttpResponse.json({ errors: [{ message: 'Cannot process payment' }] }),
  ),
]
```

**Notes:**

- The link also has `.operation(resolver)` (any operation, including anonymous ones) and `.subscription()` (see [graphql-subscriptions](graphql-subscriptions.md)).
- The operation name can be a `TypedDocumentNode` from GraphQL Code Generator; MSW infers the query and variable types from it.

Reference: [MSW graphql API](https://mswjs.io/api/graphql)
