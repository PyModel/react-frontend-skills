---
title: Use Domain-Driven Feature Names
impact: LOW-MEDIUM
impactDescription: the folder has the name that the team uses for the feature
tags: name, features, domain, naming
---

## Use Domain-Driven Feature Names

Name a feature after the part of the business, not after the UI pattern or the technology. A technical name collects unrelated code: everything with a list goes to `list-view`.

**Incorrect (technical names):**

```text
src/features/
├── data-grid/
├── form-handler/
├── list-view/
└── modal-manager/
```

**Correct (names from the domain):**

```text
src/features/
├── cart/
├── catalog/
├── checkout/
└── notifications/
```

- Generic UI, such as the data grid, belongs to `shared/components/`.
- Use the word from the product and the API. If the API says `invoice`, do not call the feature `billing`.
- Choose singular or plural once for all folders.

Reference: [FSD - slices](https://feature-sliced.design/docs/reference/slices-segments) · [Martin Fowler - ubiquitous language](https://martinfowler.com/bliki/UbiquitousLanguage.html)
