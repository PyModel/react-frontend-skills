---
title: Leverage Smart Utility Sorting
impact: MEDIUM
impactDescription: one utility overrides a custom multi-property utility without !important
tags: comp, sorting, cascade, specificity, utilities
---

## Leverage Smart Utility Sorting

Tailwind sorts generated utilities so that a class that sets many properties comes before a class that sets one of them. Define custom classes with `@utility` (or in `@layer components`) and callers can override them with a utility.

**Incorrect (unlayered class beats every utility):**

```css
@import "tailwindcss";

.button {
  background-color: black;
  color: white;
}
```

```html
<!-- Stays black: unlayered CSS wins over @layer utilities -->
<button class="button bg-indigo-500">Click me</button>
```

**Correct (`@utility` takes part in the sorting):**

```css
@import "tailwindcss";

@utility button {
  background-color: var(--color-black);
  color: var(--color-white);
  padding: --spacing(2) --spacing(4);
}
```

```html
<!-- Indigo: bg-indigo-500 is emitted after button -->
<button class="button bg-indigo-500">Click me</button>
```

**How sorting works:**
1. Classes with variants (`hover:`, `md:`) come after classes without
2. Then by the first property in Tailwind's fixed property order
3. Then the class with more properties first
4. Then alphabetically

The order of names in the `class` attribute has no effect. A shorthand can lose to a longhand: `p-2` does not override a custom utility that sets only `padding-inline` and `padding-block`, because `padding` sorts first.

Reference: [Adding custom utilities](https://tailwindcss.com/docs/adding-custom-styles#adding-custom-utilities)
