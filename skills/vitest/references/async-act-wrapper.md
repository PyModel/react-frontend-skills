---
title: Await User Events
impact: CRITICAL
impactDescription: without await, the assertion runs before the click is dispatched
tags: async, act, user-events, react-testing-library, state-updates
---

## Await User Events

Every `user-event` method is asynchronous. Await it, so the event is dispatched and React has rendered before the next line. React Testing Library already wraps these calls in `act()`; do not add your own.

**Incorrect (the count is still 0 when the assertion runs):**

```typescript
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'

it('increments on click', () => {
  render(<Counter />)
  userEvent.click(screen.getByRole('button', { name: /increment/i }))
  expect(screen.getByText('Count: 1')).toBeInTheDocument()
})
```

**Correct (one user per test, every action awaited):**

```typescript
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'

it('signs the user in', async () => {
  const user = userEvent.setup()
  render(<LoginForm />)

  await user.type(screen.getByLabelText(/email/i), 'test@example.com')
  await user.type(screen.getByLabelText(/password/i), 'password123')
  await user.click(screen.getByRole('button', { name: /sign in/i }))

  // findBy*: the result of a request arrives later than the click
  expect(await screen.findByText(/welcome/i)).toBeInTheDocument()
})
```

Under fake timers, user events wait for the clock (see [async-fake-timers](async-fake-timers.md)).

Reference: [Testing Library user-event](https://testing-library.com/docs/user-event/intro)
