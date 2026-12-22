---
title: Make Features Self-Contained
impact: HIGH
impactDescription: a developer can understand and change a feature without reading the rest of the app
tags: struct, isolation, self-contained, cohesion
---

## Make Features Self-Contained

A feature folder contains the components, hooks, requests, types and tests that exist only for this feature. Its code imports from its own folder and from `shared/`, and gets everything else as props or arguments.

**Incorrect (the code of checkout is in four other places):**

```typescript
// src/components/checkout/checkout-form.tsx
import { usePaymentMethods } from '../../hooks/use-payment-methods'
import { validateAddress } from '../../utils/validation'
import { submitOrder } from '../../api/orders'
import type { CheckoutValues } from '../../types/checkout'
```

**Correct (its own code is inside, the rest is generic):**

```typescript
// src/features/checkout/components/checkout-form.tsx
import { Button } from '@/shared/components/button'
import { submitOrder } from '../api/submit-order'
import { usePaymentMethods } from '../hooks/use-payment-methods'
import type { CheckoutValues } from '../types'
import { validateAddress } from '../utils/validate-address'
```

**Data of another feature** is not a reason to copy it or to import it. The checkout form needs cart items: declare them as a prop, and let the page pass them (see `fcomp-props-as-data-boundary`).

Reference: [FSD - zero coupling and high cohesion](https://feature-sliced.design/docs/reference/slices-segments#zero-coupling-and-high-cohesion)
