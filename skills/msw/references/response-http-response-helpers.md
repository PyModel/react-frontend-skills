---
title: Use HttpResponse Static Methods
impact: MEDIUM
impactDescription: the helpers set the content type, status text and body type that a manual Response leaves to you
tags: response, HttpResponse, json, text, xml, helpers
---

## Use HttpResponse Static Methods

Use `HttpResponse.json()`, `HttpResponse.text()` and the other static methods instead of building responses by hand. They set `Content-Type`, and `HttpResponse` can mock `Set-Cookie` in the browser, where the native `Response` drops it.

**Incorrect (served as text/plain, because no Content-Type is set):**

```typescript
http.get('/api/user', () => {
  return new Response(JSON.stringify({ name: 'John' }))
})
```

**Correct (HttpResponse static methods):**

```typescript
import { http, HttpResponse } from 'msw/http'

export const handlers = [
  // JSON - sets Content-Type: application/json automatically
  http.get('/api/user', () => {
    return HttpResponse.json({ name: 'John', email: 'john@example.com' })
  }),

  // JSON with status code
  http.post('/api/user', () => {
    return HttpResponse.json(
      { id: '1', message: 'Created' },
      { status: 201 }
    )
  }),

  // Text - sets Content-Type: text/plain
  http.get('/api/text', () => {
    return HttpResponse.text('Hello, World!')
  }),

  // XML - sets Content-Type: text/xml
  http.get('/api/xml', () => {
    return HttpResponse.xml('<user><name>John</name></user>')
  }),

  // HTML - sets Content-Type: text/html
  http.get('/page', () => {
    return HttpResponse.html('<html><body><h1>Hello</h1></body></html>')
  }),

  // Binary - sets Content-Type: application/octet-stream unless you pass one
  http.get('/api/logo', () => {
    return HttpResponse.arrayBuffer(new ArrayBuffer(8), {
      headers: { 'Content-Type': 'image/png' },
    })
  }),

  // FormData
  http.get('/api/form', () => {
    const form = new FormData()
    form.append('field', 'value')
    return HttpResponse.formData(form)
  }),
]
```

An explicit `Content-Type` in `headers` wins over the helper's default. For a body without a helper, use `new HttpResponse(body, { headers })`.

Reference: [MSW HttpResponse API](https://mswjs.io/api/http-response)
