---
title: Handle Batched GraphQL Queries
impact: MEDIUM
impactDescription: named operation handlers never match a request whose body is an array of operations
tags: graphql, batching, apollo, performance, advanced
---

## Handle Batched GraphQL Queries

A batching client, such as Apollo Client with `BatchHttpLink`, sends an array of operations in one request. Unpack the array in a custom handler and resolve each operation against your normal GraphQL handlers.

**Incorrect (neither handler matches a batched request, so it is unhandled):**

```typescript
api.query('GetUser', () => {
  return HttpResponse.json({ data: { user: { name: 'John' } } })
})

api.query('GetPosts', () => {
  return HttpResponse.json({ data: { posts: [] } })
})```

**Correct (batch handler with individual resolution):**

```typescript
// mocks/batchedGraphQLQuery.ts
import { getResponse, type RequestHandler } from 'msw'
import { http, HttpResponse } from 'msw/http'
import { bypass } from 'msw/utils/bypass'

export function batchedGraphQLQuery(url: string, handlers: RequestHandler[]) {
  return http.post(url, async ({ request }) => {
    const payload = await request.clone().json()

    // Not a batch: let the next handler answer
    if (!Array.isArray(payload)) return

    const results = await Promise.all(
      payload.map(async (operation) => {
        const operationRequest = new Request(request, { body: JSON.stringify(operation) })
        const response =
          (await getResponse(handlers, operationRequest)) ??
          (await fetch(bypass(operationRequest)))
        return response.json()
      })
    )

    return HttpResponse.json(results)
  })
}
```

```typescript
// mocks/handlers.ts
import { graphql } from 'msw/graphql'
import { HttpResponse } from 'msw/http'
import { batchedGraphQLQuery } from './batchedGraphQLQuery'

const api = graphql.link('/graphql')

const graphqlHandlers = [
  api.query('GetUser', () => {
    return HttpResponse.json({
      data: { user: { id: '1', name: 'John' } },
    })
  }),
  api.query('GetPosts', () => {
    return HttpResponse.json({
      data: { posts: [{ id: '1', title: 'Post 1' }] },
    })
  }),
]

export const handlers = [
  batchedGraphQLQuery('/graphql', graphqlHandlers),
  ...graphqlHandlers, // single operations
]
```

**When NOT to use this pattern:**
- Apps not using query batching don't need batch handlers

Reference: [MSW GraphQL Query Batching](https://mswjs.io/docs/graphql/mocking-responses/query-batching)
