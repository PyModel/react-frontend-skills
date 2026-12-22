---
title: Use Mobile-First Responsive Design
impact: MEDIUM
impactDescription: prevents phone layouts that nobody styled
tags: resp, mobile-first, breakpoints, responsive, design
---

## Use Mobile-First Responsive Design

An unprefixed utility applies at every width, and `md:` applies at that breakpoint and above. Write the phone layout without a prefix, then add larger layouts with breakpoints. `sm:` does not mean "on small screens".

**Incorrect (phones get four columns; `sm:` starts at 40rem):**

```html
<div class="grid grid-cols-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-4">...</div>
```

**Correct (mobile-first, enhance up):**

```html
<!-- 1 column, 2 from 48rem, 4 from 64rem -->
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4">...</div>
```

**Target only a range** by stacking a breakpoint with a `max-*` variant:

```html
<div class="md:max-xl:flex">Flex from 48rem up to 80rem</div>
<nav class="max-md:hidden">Hidden below 48rem</nav>
```

**Breakpoint reference:**

| Prefix | Min-width |
|--------|-----------|
| (none) | 0 |
| `sm:` | 40rem (640px) |
| `md:` | 48rem (768px) |
| `lg:` | 64rem (1024px) |
| `xl:` | 80rem (1280px) |
| `2xl:` | 96rem (1536px) |

Reference: [Working mobile-first](https://tailwindcss.com/docs/responsive-design#working-mobile-first)
