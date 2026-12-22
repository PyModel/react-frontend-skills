---
title: Stack Variants Left to Right
impact: MEDIUM
impactDescription: prevents child variants that select the wrong element
tags: util, variants, stacking, order, syntax
---

## Stack Variants Left to Right

Stacked variants apply in the order written. The order matters when a variant selects another element, such as `*:`, `**:` or an arbitrary `[&_p]:`. A state before it tests the element with the class; a state after it tests the selected element.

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

With a pseudo-element, write the state first: `hover:before:opacity-100`. `before:hover:` compiles to `::before:hover`, which matches nothing in Chrome.

Media and state variants give the same result in any order: `dark:hover:bg-black` and `hover:dark:bg-black` match under the same conditions. Use one order in the project, for example breakpoint, then `dark:`, then state.

```html
<button class="md:dark:hover:bg-gray-800">...</button>
```

Reference: [Hover, focus and other states](https://tailwindcss.com/docs/hover-focus-and-other-states)
