---
title: Avoid Large Snapshots
impact: MEDIUM
impactDescription: a snapshot of a whole page changes with every edit, so reviewers stop reading the diff
tags: snap, snapshot-size, maintainability, code-review
---

## Avoid Large Snapshots

A snapshot has value only if somebody reads its diff. Assert the few facts that the test is about, and snapshot small, stable output.

**Incorrect (any markup change on the page breaks this test):**

```typescript
import { render } from '@testing-library/react'
import { expect, it } from 'vitest'

it('renders the dashboard', () => {
  const { container } = render(<Dashboard user={testUser} />)
  expect(container).toMatchSnapshot()
})
```

**Correct (one fact per test):**

```typescript
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'

it('greets the user', () => {
  render(<Dashboard user={testUser} />)
  expect(screen.getByRole('heading', { name: 'Hello, Alice' })).toBeInTheDocument()
})

it('links to every section', () => {
  render(<Dashboard user={testUser} />)
  const links = screen.getAllByRole('link').map((link) => link.textContent)
  expect(links).toEqual(['Home', 'Profile', 'Settings'])
})
```

In Browser Mode, `toMatchAriaInlineSnapshot()` captures roles and names instead of markup. It does not change when only classes or wrappers change.

Reference: [Vitest snapshot](https://vitest.dev/guide/snapshot)
