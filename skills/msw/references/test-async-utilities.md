---
title: Use Async Testing Utilities for Mock Responses
impact: HIGH
impactDescription: waits for the state the response produces instead of guessing how long the response takes
tags: test, async, waitFor, findBy, testing-library, race-condition
---

## Use Async Testing Utilities for Mock Responses

Use async testing utilities (`findBy`, `waitFor`) instead of `getBy` or manual `setTimeout` when testing components that make API calls. Mock responses are asynchronous, and synchronous assertions will fail before data arrives.

**Incorrect (asserts before the response arrives, or sleeps for a guessed time):**

```typescript
it('displays user name', () => {
  render(<UserProfile />)

  // Fails: the response has not arrived yet
  expect(screen.getByText('John')).toBeInTheDocument()
})

it('displays user name', async () => {
  render(<UserProfile />)

  await new Promise((resolve) => setTimeout(resolve, 100))

  // Flaky when the response takes longer, slow when it takes less
  expect(screen.getByText('John')).toBeInTheDocument()
})
```

**Correct (async testing utilities):**

```typescript
import { render, screen, waitFor } from '@testing-library/react'

it('displays user name', async () => {
  render(<UserProfile />)

  // findBy* returns a promise that resolves when element appears
  expect(await screen.findByText('John')).toBeInTheDocument()
})

// For non-element assertions, use waitFor
it('updates document title', async () => {
  render(<UserProfile />)

  await waitFor(() => {
    expect(document.title).toBe('John - Profile')
  })
})

// For multiple elements
it('displays user list', async () => {
  render(<UserList />)

  const users = await screen.findAllByRole('listitem')
  expect(users).toHaveLength(3)
})
```

**With loading states:**

```typescript
it('shows loading then content', async () => {
  render(<UserProfile />)

  // Loading state appears immediately
  expect(screen.getByText('Loading...')).toBeInTheDocument()

  // Content replaces loading after response
  expect(await screen.findByText('John')).toBeInTheDocument()
  expect(screen.queryByText('Loading...')).not.toBeInTheDocument()
})
```

**When NOT to use this pattern:**
- Synchronous operations that don't involve API calls can use `getBy`

Reference: [Testing Library Async Methods](https://testing-library.com/docs/dom-testing-library/api-async/)
