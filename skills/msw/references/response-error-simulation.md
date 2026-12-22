---
title: Simulate Error Responses Correctly
impact: HIGH
impactDescription: a mocked error only reaches the error path when its status, or a rejected fetch, says so
tags: response, error, status, network-error, HttpResponse
---

## Simulate Error Responses Correctly

Return a real HTTP status for a server error, and `HttpResponse.error()` for a request that never got a response. They take different paths: `fetch` resolves with `ok: false` for a 500, and rejects with a `TypeError` for a network error.

**Incorrect (both answer 200, so the app takes its success path):**

```typescript
http.get('/api/user', () => {
  return HttpResponse.json({ error: 'Something went wrong' })
})

http.get('/api/user', () => {
  return new HttpResponse('Error occurred')
})
```

**Correct (explicit error types):**

```typescript
import { http, HttpResponse } from 'msw/http'

// HTTP 4xx - Client errors
http.get('/api/user/:id', () => {
  return HttpResponse.json(
    { error: 'User not found' },
    { status: 404 }
  )
})

http.post('/api/user', () => {
  return HttpResponse.json(
    { error: 'Validation failed', fields: ['email'] },
    { status: 400 }
  )
})

http.get('/api/protected', () => {
  return HttpResponse.json(
    { error: 'Unauthorized' },
    { status: 401 }
  )
})

http.get('/api/admin', () => {
  return HttpResponse.json(
    { error: 'Forbidden' },
    { status: 403 }
  )
})

// HTTP 5xx - Server errors
http.get('/api/user', () => {
  return HttpResponse.json(
    { error: 'Internal server error' },
    { status: 500 }
  )
})

http.get('/api/data', () => {
  return new HttpResponse(null, { status: 503 })  // Service unavailable
})

// Network error (connection failure, DNS failure, etc.)
http.get('/api/user', () => {
  return HttpResponse.error()  // fetch rejects with a TypeError
})
```

**Testing error handling:**

```typescript
it('displays 404 message when user not found', async () => {
  server.use(
    http.get('/api/user/:id', () => {
      return HttpResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    })
  )

  render(<UserProfile userId="999" />)
  expect(await screen.findByText('User not found')).toBeInTheDocument()
})

it('handles network failure gracefully', async () => {
  server.use(
    http.get('/api/user', () => {
      return HttpResponse.error()
    })
  )

  render(<UserProfile />)
  expect(await screen.findByText('Network error')).toBeInTheDocument()
})
```

Reference: [Error responses](https://mswjs.io/docs/http/mocking-responses/error-responses), [Network errors](https://mswjs.io/docs/http/mocking-responses/network-errors)
