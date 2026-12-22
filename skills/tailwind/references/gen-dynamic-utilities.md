---
title: Use Dynamic Utility Values
impact: HIGH
impactDescription: keeps values on the spacing scale and avoids arbitrary value syntax
tags: gen, utilities, dynamic, spacing, grid
---

## Use Dynamic Utility Values

Spacing, sizing, grid and many other utilities accept any number without configuration. Spacing utilities multiply `--spacing` (0.25rem) and take steps of 0.25; count utilities such as `grid-cols-*` take whole numbers.

**Incorrect (arbitrary values for what the scale covers):**

```html
<!-- grid-template-columns: 15; is invalid CSS, so the grid has one column -->
<div class="grid grid-cols-[15]">...</div>

<!-- Fixed pixels, disconnected from --spacing -->
<div class="mt-[68px] w-[340px]">...</div>
```

**Correct (dynamic utility values):**

```html
<div class="grid grid-cols-15">...</div>

<div class="mt-17 w-85">...</div>
```

**How it works:**

```css
/* Generated CSS */
.mt-17 { margin-top: calc(var(--spacing) * 17); }
.w-85 { width: calc(var(--spacing) * 85); }
.grid-cols-15 { grid-template-columns: repeat(15, minmax(0, 1fr)); }
```

Boolean data attributes work the same way: `data-current:opacity-100` matches `<div data-current>` without configuration.

Reference: [Dynamic utility values and variants](https://tailwindcss.com/blog/tailwindcss-v4#dynamic-utility-values-and-variants)
