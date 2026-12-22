---
title: Define Explicit Interface Contracts
impact: MEDIUM
impactDescription: the compiler reports a page that passes the wrong data
tags: bound, interfaces, contracts, types, props
---

## Define Explicit Interface Contracts

The props of the components in the public API are the contract of the feature. Write them as a type that describes every value and each result, also the failure. Do not pass a library object or a server response through.

**Incorrect (the caller gets whatever the server sends):**

```typescript
interface CheckoutFormProps {
  data: any
  onDone: (response: Response) => void
}
```

**Correct (names from the domain, and all outcomes):**

```typescript
// src/features/checkout/types.ts
export type CheckoutResult =
  | { status: 'placed'; orderId: string }
  | { status: 'declined'; reason: string }

export interface CheckoutFormProps {
  items: CheckoutItem[]
  onResult: (result: CheckoutResult) => void
}
```

```typescript
// src/app/pages/checkout-page.tsx
export function CheckoutPage() {
  const { items } = useCart()

  function handleResult(result: CheckoutResult) {
    switch (result.status) {
      case 'placed':
        return showMessage(`Order ${result.orderId} is on its way`)
      case 'declined':
        return showMessage(result.reason)
      default:
        // A new status does not compile until it is handled here
        return result satisfies never
    }
  }

  return <CheckoutForm items={items} onResult={handleResult} />
}
```

Validate data that comes from outside, such as the API response, inside the feature (see the `zod` skill). After that, the contract is only types.

Reference: [TypeScript - discriminated unions](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions)
