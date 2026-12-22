---
title: Explicitly Parse Request Bodies
impact: HIGH
impactDescription: request.body is a stream; reading it as data yields an empty mock response
tags: handler, request, body, parsing, json
---

## Explicitly Parse Request Bodies

`request` is a standard Fetch API `Request`. MSW does not parse its body, so call `.json()`, `.text()`, `.formData()` or `.arrayBuffer()`. A body can be read once: clone the request first if a predicate, a middleware handler or an event listener reads it too.

**Incorrect (spreads a ReadableStream, so the response has no user fields):**

```typescript
http.post('/api/user', ({ request }) => {
  const body = request.body
  return HttpResponse.json({ id: '1', ...body })
})
```

**Correct (explicit, typed body parsing):**

```typescript
import { http, HttpResponse } from 'msw/http'

interface CreateUserBody {
  name: string
  email: string
}

export const handlers = [
  // JSON body, typed through the second type argument
  http.post<never, CreateUserBody>('/api/user', async ({ request }) => {
    const { name, email } = await request.json()
    return HttpResponse.json({ id: '1', name, email }, { status: 201 })
  }),

  // Text body
  http.post('/api/text', async ({ request }) => {
    const text = await request.text()
    return HttpResponse.text(`Received: ${text}`)
  }),

  // Binary body
  http.post('/api/binary', async ({ request }) => {
    const buffer = await request.arrayBuffer()
    return HttpResponse.json({ bytes: buffer.byteLength })
  }),
]
```

The type argument is a promise to the compiler, not a check. Validate the fields when the test depends on the server rejecting bad input. For `FormData`, see [advanced-file-uploads](advanced-file-uploads.md).

Reference: [Reading the request body](https://mswjs.io/docs/http/intercepting-requests/body)
