---
title: Test Integration at Service Boundaries
impact: MEDIUM
impactDescription: two modules can pass their own tests and still disagree about a field name
tags: strat, integration, boundaries, contracts, api
---

## Test Integration at Service Boundaries

An integration test checks what one side promises to the other: status codes, the shape of the response, errors. Do not check how the other side stores the data.

**Incorrect (breaks when a column is renamed or the hash changes):**

```typescript
import { expect, it } from 'vitest'

it('creates a user', async () => {
  await POST(jsonRequest('/api/users', { email: 'a@example.com', password: 'S3cure-pass' }))
  const row = await db.users.findByEmail('a@example.com')
  expect(row).toMatchObject({ password_hash: expect.stringMatching(/^\$2b\$/) })
})
```

**Correct (what the client receives, for success and errors):**

```typescript
import { expect, it } from 'vitest'

it('returns the new user without the password', async () => {
  const email = `${crypto.randomUUID()}@example.com`
  const response = await POST(jsonRequest('/api/users', { email, password: 'S3cure-pass' }))
  expect(response.status).toBe(201)
  expect(await response.json()).toEqual({ id: expect.any(String), email })
})

it('answers 409 for an email that exists', async () => {
  const { email } = await createUser({ email: `${crypto.randomUUID()}@example.com` })
  const response = await POST(jsonRequest('/api/users', { email, password: 'S3cure-pass' }))
  expect(response.status).toBe(409)
})
```

- A handler that takes a `Request` and returns a `Response`, such as a Next.js route handler, needs no running server.
- Share one schema between the server and the client, and parse the mock responses with it. The mocks then cannot drift.
- For services of different teams, use contract tests such as Pact.

Reference: [The Practical Test Pyramid: integration and contract tests](https://martinfowler.com/articles/practical-test-pyramid.html), [Pact](https://docs.pact.io/)
