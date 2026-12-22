---
title: Name Snapshot Tests Descriptively
impact: LOW
impactDescription: the test name is the only label of an entry in the .snap file
tags: snap, naming, organization, debugging
---

## Name Snapshot Tests Descriptively

Vitest stores a snapshot under the test name plus a counter. The name must say what state the output shows, because a reviewer sees it without the test. Pass a hint when one test takes several snapshots.

**Incorrect (which entry is the disabled button?):**

```typescript
import { render } from '@testing-library/react'
import { expect, it } from 'vitest'

// exports[`works 1`], exports[`works 2`]
it('works', () => {
  expect(render(<Button>Save</Button>).container).toMatchSnapshot()
  expect(render(<Button disabled>Save</Button>).container).toMatchSnapshot()
})
```

**Correct (the name and the hint identify the entry):**

```typescript
import { render } from '@testing-library/react'
import { expect, it } from 'vitest'

// exports[`Button markup > default 1`], exports[`Button markup > disabled 1`]
it('Button markup', () => {
  expect(render(<Button>Save</Button>).container).toMatchSnapshot('default')
  expect(render(<Button disabled>Save</Button>).container).toMatchSnapshot('disabled')
})
```

Snapshot `container` or a query result. The object that `render()` returns also contains all query functions, and they end up in the snapshot.

Reference: [Vitest toMatchSnapshot](https://vitest.dev/api/expect#tomatchsnapshot)
