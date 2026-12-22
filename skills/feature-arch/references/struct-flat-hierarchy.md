---
title: Keep Directory Hierarchy Flat
impact: MEDIUM
impactDescription: a file is found by its name, and a move changes few import paths
tags: struct, nesting, hierarchy, navigation
---

## Keep Directory Hierarchy Flat

Put the files of a segment next to each other and let the file name describe them. Each extra folder level is a decision about where a file belongs, and a longer path in every import.

**Incorrect (folders that contain one file):**

```
src/features/checkout/components/
├── form/
│   ├── fields/
│   │   ├── payment/card-input.tsx
│   │   └── shipping/address-input.tsx
│   └── form-wrapper.tsx
└── summary/
    └── order-summary.tsx
```

**Correct (names instead of folders):**

```
src/features/checkout/components/
├── address-input.tsx
├── card-input.tsx
├── checkout-form.tsx
└── order-summary.tsx
```

If a flat folder becomes hard to read, the feature probably contains two features (see `bound-feature-size`). Robin Wieruch's rule of thumb is to nest components at most two levels.

Reference: [Robin Wieruch - React folder structure](https://www.robinwieruch.de/react-folder-structure/)
