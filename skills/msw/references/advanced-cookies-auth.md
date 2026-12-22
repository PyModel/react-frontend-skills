---
title: Mock Authentication Without a Node Cookie Jar
impact: MEDIUM
impactDescription: in Node.js and jsdom a mocked Set-Cookie never reaches the next request, so a cookie check answers 401 in every test
tags: advanced, cookies, authentication, session, auth
---

## Mock Authentication Without a Node Cookie Jar

In the browser, MSW stores the cookies from a mocked `Set-Cookie` and passes them to later handlers in `cookies`. In Node.js it stores nothing, and `cookies` holds only what an explicit `Cookie` header contains. This includes Vitest with jsdom, where `document.cookie` is not read either.

**Incorrect (in Node.js the second request has no cookie, so this is always 401):**

```typescript
server.use(
  http.post('/api/login', () => {
    return HttpResponse.json({ ok: true }, { headers: { 'Set-Cookie': 'session=abc123' } })
  }),
  http.get('/api/user', ({ cookies }) => {
    if (!cookies.session) return new HttpResponse(null, { status: 401 })
    return HttpResponse.json({ name: 'John' })
  }),
)
```

**Correct (Node.js tests: signed in by default, signed out as an override):**

```typescript
// mocks/handlers.ts
export const handlers = [
  http.get('/api/user', () => HttpResponse.json({ id: '1', name: 'John' })),
]

// user.test.tsx
it('asks an anonymous visitor to sign in', async () => {
  server.use(http.get('/api/user', () => new HttpResponse(null, { status: 401 })))
  render(<UserProfile />)
  expect(await screen.findByText('Please sign in')).toBeInTheDocument()
})
```

**Correct (browser worker: cookies persist between requests):**

```typescript
import { http, HttpResponse } from 'msw/http'

export const authHandlers = [
  http.post<never, { email: string; password: string }>('/api/login', async ({ request }) => {
    const { email, password } = await request.json()
    if (password !== 'password') {
      return HttpResponse.json({ error: 'Invalid credentials' }, { status: 401 })
    }
    return HttpResponse.json(
      { user: { id: '1', email } },
      { headers: { 'Set-Cookie': 'session=abc123; Path=/; HttpOnly; SameSite=Strict' } }
    )
  }),
  http.get('/api/user', ({ cookies }) => {
    if (!cookies.session) return new HttpResponse(null, { status: 401 })
    return HttpResponse.json({ id: '1', name: 'John' })
  }),
  http.post('/api/logout', () => {
    return new HttpResponse(null, { headers: { 'Set-Cookie': 'session=; Path=/; Max-Age=0' } })
  }),
]
```

**Bearer tokens** work the same everywhere, because the app sends the header itself. Check `request.headers.get('Authorization')` in a shared resolver (see [handler-shared-resolvers](handler-shared-resolvers.md)).

To test the whole login flow with cookies, use Vitest Browser Mode or Playwright.

Reference: [Request cookies](https://mswjs.io/docs/http/intercepting-requests/cookies), [MSW 3.0 release notes](https://github.com/mswjs/msw/releases/tag/v3.0.0)
