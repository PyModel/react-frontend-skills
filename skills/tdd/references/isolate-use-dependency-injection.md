---
title: Use Dependency Injection for Testability
impact: MEDIUM
impactDescription: a dependency that arrives as a parameter can be replaced without module mocks
tags: isolate, dependency-injection, design, testability
---

## Use Dependency Injection for Testability

Pass a function what it needs from outside. A test written first shows this need early: a dependency that you cannot pass in is hard to replace. A parameter object is enough, no container is necessary.

**Incorrect (a test must patch the module or the class to stop the email):**

```typescript
import { SmtpClient } from './smtp'

export async function placeOrder(items: string[]): Promise<{ id: string }> {
  const order = { id: crypto.randomUUID(), items }
  await new SmtpClient().send(`Order ${order.id} confirmed`)
  return order
}
```

**Correct (the dependency is a parameter with a type):**

```typescript
import { expect, it, vi } from 'vitest'

type Deps = { notify: (message: string) => Promise<void> }

async function placeOrder(items: string[], { notify }: Deps): Promise<{ id: string }> {
  const order = { id: crypto.randomUUID(), items }
  await notify(`Order ${order.id} confirmed`)
  return order
}

it('confirms the order', async () => {
  const notify = vi.fn<Deps['notify']>().mockResolvedValue(undefined)
  const order = await placeOrder(['book'], { notify })
  expect(notify).toHaveBeenCalledWith(`Order ${order.id} confirmed`)
})
```

Inject what leaves the process: network, email, clock, random values. Import pure helper functions directly. In React, a prop or a context does the same job.

Reference: [Software Engineering at Google: test doubles](https://abseil.io/resources/swe-book/html/ch13.html)
