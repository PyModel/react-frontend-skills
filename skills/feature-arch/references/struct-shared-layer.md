---
title: Use Shared Layer for Truly Generic Code Only
impact: HIGH
impactDescription: a change to one feature does not start in a folder that everybody uses
tags: struct, shared, reusability, generic
---

## Use Shared Layer for Truly Generic Code Only

`shared/` contains code without knowledge of the product: UI primitives, formatting, the HTTP client. Every feature can depend on it, so business logic there couples all of them.

**Incorrect (product rules in shared):**

```
src/shared/
├── components/
│   ├── button.tsx
│   └── product-card.tsx     # Knows what a product is
├── hooks/
│   └── use-checkout.ts      # Knows how checkout works
└── utils/
    └── calculate-tax.ts     # Business rule
```

**Correct (shared is generic, the rules are in their feature):**

```
src/
├── shared/
│   ├── components/button.tsx
│   ├── hooks/use-media-query.ts
│   └── utils/format-currency.ts
└── features/
    ├── product/components/product-card.tsx
    └── checkout/
        ├── hooks/use-checkout.ts
        └── utils/calculate-tax.ts
```

**Test:** could you copy the file into a different product without a change? If not, it belongs to a feature. Route paths and generated API types are exceptions, because every layer needs them. Code that two features use is not generic for this reason alone. First see if the page can pass the result, or if the two features are one.

Reference: [FSD layers - Shared](https://feature-sliced.design/docs/reference/layers#shared)
