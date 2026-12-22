---
title: Split Features by Business Domain
impact: MEDIUM
impactDescription: a feature has one reason to change
tags: bound, size, cohesion, splitting, domain
---

## Split Features by Business Domain

A feature is a part of the business with its own words, data and rules. Do not make a feature for one component, and do not put several domains into one feature because they all belong to a user.

**Incorrect (one for each component, and one for everything):**

```
src/features/
├── user-avatar/
├── user-name/
└── user/
    └── components/
        ├── user-orders.tsx
        ├── user-payments.tsx
        ├── user-profile.tsx
        └── user-subscription.tsx
```

**Correct (one for each domain):**

```
src/features/
├── orders/
├── payments/
├── subscription/
└── user/
    └── components/
        ├── user-avatar.tsx
        ├── user-name.tsx
        └── user-profile.tsx
```

**Split a feature when:**
- One half of it does not import the other half
- The same word means two things, for example "account" for a login and for a bank account

**Merge two features when:**
- Nearly every change touches both
- They need each other's data in most components

Do not decide by the number of files.

Reference: [Martin Fowler - bounded context](https://martinfowler.com/bliki/BoundedContext.html) · [FSD - slices](https://feature-sliced.design/docs/reference/slices-segments)
