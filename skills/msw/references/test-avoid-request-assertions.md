---
title: Avoid Direct Request Assertions
impact: HIGH
impactDescription: asserts what the user sees, so a refactor that keeps the behavior keeps the test green
tags: test, assertions, anti-pattern, implementation-details, behavior
---

## Avoid Direct Request Assertions

Do not assert that specific requests were made with specific parameters. This tests implementation details rather than behavior. Instead, assert on your application's reaction to responses.

**Incorrect (breaks when the payload gains a field, passes when the UI ignores the response):**

```typescript
it('sends correct data when creating user', async () => {
  const requestSpy = vi.fn()

  server.use(
    http.post('/api/user', async ({ request }) => {
      requestSpy(await request.json())
      return HttpResponse.json({ id: '1' })
    })
  )

  await createUser({ name: 'John', email: 'john@example.com' })

  expect(requestSpy).toHaveBeenCalledWith({
    name: 'John',
    email: 'john@example.com',
  })
})
```

**Correct (the handler rejects a bad request, the test asserts the UI):**

```typescript
it('creates user and shows success message', async () => {
  const user = userEvent.setup()
  server.use(
    http.post<never, { name?: string; email?: string }>('/api/user', async ({ request }) => {
      const body = await request.json()
      if (!body.email) {
        return HttpResponse.json(
          { error: 'Email required' },
          { status: 400 }
        )
      }
      return HttpResponse.json({ id: '1', ...body }, { status: 201 })
    })
  )

  render(<CreateUserForm />)
  await user.type(screen.getByLabelText('Name'), 'John')
  await user.type(screen.getByLabelText('Email'), 'john@example.com')
  await user.click(screen.getByRole('button', { name: 'Create' }))

  expect(await screen.findByText('User created!')).toBeInTheDocument()
})
```

**For one-way requests (analytics, logging):**

```typescript
// Listeners survive resetHandlers(); remove them so they do not pile up
afterEach(() => server.events.removeAllListeners())

it('tracks page view', async () => {
  const onRequest = vi.fn()
  server.events.on('request:start', ({ request }) => {
    onRequest(new URL(request.url).pathname)
  })

  render(<HomePage />)

  // Nothing in the UI shows this request, so observe it directly
  await waitFor(() => expect(onRequest).toHaveBeenCalledWith('/analytics'))
})
```

Reference: [Avoid Request Assertions](https://mswjs.io/guides/best-practices/avoid-request-assertions)
