---
title: Use Parentheses for CSS Variable References
impact: MEDIUM-HIGH
impactDescription: prevents classes that generate invalid CSS
tags: gen, variables, syntax, css
---

## Use Parentheses for CSS Variable References

Reference a CSS variable in a utility with parentheses: `bg-(--brand-color)` becomes `background-color: var(--brand-color)`. Square brackets insert the text as it is, so a bare variable name there produces a declaration that the browser drops.

**Incorrect (square brackets around a variable):**

```html
<!-- background-color: --brand-color; is invalid CSS -->
<div class="bg-[--brand-color]">...</div>
```

**Correct (parentheses):**

```html
<div class="bg-(--brand-color)">...</div>
```

**Say which property you mean when a utility covers more than one.** `text-*` sets a color or a font size, and Tailwind cannot see the type of a variable. `text-(--heading-size)` generates `color`, so add a type hint:

```html
<h2 class="text-(length:--heading-size)">Font size</h2>
<p class="text-(color:--muted)">Color</p>
```

**Brackets are for literal values:**

```html
<div class="bg-[#ff5733]">...</div>
```

For a variable defined in `@theme`, use its utility (`bg-brand`) instead of `bg-(--color-brand)`.

Reference: [Using arbitrary values](https://tailwindcss.com/docs/adding-custom-styles#using-arbitrary-values) · [Resolving ambiguities](https://tailwindcss.com/docs/adding-custom-styles#resolving-ambiguities)
