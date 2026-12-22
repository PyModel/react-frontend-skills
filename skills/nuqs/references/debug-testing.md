---
title: Test Components with URL State
impact: LOW-MEDIUM
impactDescription: sets the initial URL and checks each URL update without a router mock
tags: debug, testing, vitest, react-testing-library, NuqsTestingAdapter
---

## Test Components with URL State

Wrap the component in the testing adapter. It sets the initial query string and reports each URL update. Do not mock `nuqs` or `next/navigation`.

**Incorrect (the hook throws `nuqs requires an adapter`):**

```tsx
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { Pagination } from './pagination'

it('shows the current page', () => {
  render(<Pagination />)
  expect(screen.getByRole('button').textContent).toBe('Page 1')
})
```

**Correct (initial URL in, URL updates out):**

```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { withNuqsTestingAdapter, type OnUrlUpdateFunction } from 'nuqs/adapters/testing'
import { expect, it, vi } from 'vitest'
import { Pagination } from './pagination'

it('goes to the next page', async () => {
  const user = userEvent.setup()
  const onUrlUpdate = vi.fn<OnUrlUpdateFunction>()
  render(<Pagination />, {
    wrapper: withNuqsTestingAdapter({ searchParams: '?page=5', onUrlUpdate })
  })

  await user.click(screen.getByRole('button', { name: 'Page 5' }))

  expect(screen.getByRole('button').textContent).toBe('Page 6')
  expect(onUrlUpdate).toHaveBeenCalledOnce()
  expect(onUrlUpdate.mock.calls[0]?.[0].queryString).toBe('?page=6')
})
```

The adapter keeps its initial URL, so the query string of a second update does not include the first one. Set `hasMemory: true` when a test makes several updates that build on each other.

Reference: [nuqs Testing](https://nuqs.dev/docs/testing)
