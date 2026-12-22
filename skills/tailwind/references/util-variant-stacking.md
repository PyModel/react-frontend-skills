---
title: Stack Variants Left to Right
impact: MEDIUM
impactDescription: prevents child variants that select the wrong element
tags: util, variants, stacking, order, syntax
---

## Stack Variants Left to Right

Stacked variants apply in the order written. The order matters when a variant moves to another element, such as `*:`, `**:`, `in-*` or an arbitrary `[&_p]:`. Write the variant that selects the element first, then its state.

**Incorrect (`first:` tests the list, not its items):**

```html
<!-- :is(.first\:\*\:pt-0:first-child > *) -->
<ul class="*:py-2 first:*:pt-0 last:*:pb-0">...</ul>
```

**Correct (select the children, then the first and last of them):**

```html
<!-- :is(.\*\:first\:pt-0 > *):first-child -->
<ul class="*:py-2 *:first:pt-0 *:last:pb-0">...</ul>
```

Media and state variants give the same result in any order: `dark:hover:bg-black` and `hover:dark:bg-black` match under the same conditions. Use one order in the project, for example breakpoint, then `dark:`, then state.

```html
<button class="md:dark:hover:bg-gray-800">...</button>
```

Reference: [Hover, focus and other states](https://tailwindcss.com/docs/hover-focus-and-other-states)
