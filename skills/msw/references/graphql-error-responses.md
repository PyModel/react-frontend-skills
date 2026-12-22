---
title: Return GraphQL Errors in Correct Format
impact: MEDIUM
impactDescription: a client reads GraphQL errors from the errors array, not from a custom field or the HTTP status
tags: graphql, errors, format, validation, response
---

## Return GraphQL Errors in Correct Format

Return an `errors` array next to `data`, as the server does. An error from a resolver comes with status 200, `data` that is `null` or partial, and a `path` to the field that failed.

**Incorrect (the client reports a network error instead of a GraphQL error):**

```typescript
api.query('GetUser', () => {
  return HttpResponse.json(
    { error: 'User not found' },
    { status: 404 }
  )
})
```

**Correct (GraphQL error format):**

```typescript
import { HttpResponse } from 'msw/http'
import { graphql } from 'msw/graphql'

const api = graphql.link('/graphql')

export const handlers = [
  // The field failed: data is null for it
  api.query('GetUser', () => {
    return HttpResponse.json({
      data: { user: null },
      errors: [
        {
          message: 'User not found',
          path: ['user'],
          extensions: { code: 'NOT_FOUND' },
        },
      ],
    })
  }),

  // Validation error: the path is the response field, the input field goes in extensions
  api.mutation('CreateUser', () => {
    return HttpResponse.json({
      data: { createUser: null },
      errors: [
        {
          message: 'Invalid email format',
          path: ['createUser'],
          extensions: { code: 'BAD_USER_INPUT', field: 'email' },
        },
      ],
    })
  }),

  // Partial data: one item of the list failed
  api.query('GetUsers', () => {
    return HttpResponse.json({
      data: { users: [{ id: '1', name: 'John' }, null] },
      errors: [{ message: 'Failed to load user', path: ['users', 1] }],
    })
  }),

  // The request itself was rejected: no data key
  api.query('GetPrivateData', () => {
    return HttpResponse.json({
      errors: [{ message: 'Not authenticated', extensions: { code: 'UNAUTHENTICATED' } }],
    })
  }),
]
```

`extensions` is free-form. Use the codes that your server sends.

**When NOT to use this pattern:**
- The server cannot be reached: return `HttpResponse.error()` (see [response-error-simulation](response-error-simulation.md))

Reference: [MSW GraphQL errors](https://mswjs.io/docs/graphql/mocking-responses/errors), [GraphQL specification: Errors](https://spec.graphql.org/September2025/#sec-Errors)
