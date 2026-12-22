---
title: Use Semantic Design Token Names
impact: MEDIUM
impactDescription: lets a theme change one variable instead of every class name
tags: theme, tokens, naming, semantic, design-system
---

## Use Semantic Design Token Names

Name the tokens that components use by role (`primary`, `surface`), not by appearance. Put the values that change per theme in `:root` and `.dark`, and map them to utilities with `@theme inline`.

**Incorrect (every component names a color, so each needs its own dark variant):**

```html
<div class="bg-gray-100 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
  <button class="bg-blue-600 text-white dark:bg-blue-400 dark:text-gray-900">Save</button>
</div>
```

**Correct (roles, with values switched in one place):**

```css
@import "tailwindcss";

:root {
  --surface: oklch(0.967 0.003 264.5);
  --on-surface: oklch(0.21 0.034 264.7);
  --primary: oklch(0.546 0.245 262.9);
  --on-primary: oklch(1 0 0);
}

.dark {
  --surface: oklch(0.21 0.034 264.7);
  --on-surface: oklch(0.967 0.003 264.5);
  --primary: oklch(0.707 0.165 254.6);
  --on-primary: oklch(0.21 0.034 264.7);
}

@theme inline {
  --color-surface: var(--surface);
  --color-on-surface: var(--on-surface);
  --color-primary: var(--primary);
  --color-on-primary: var(--on-primary);
}
```

```html
<div class="bg-surface text-on-surface">
  <button class="bg-primary text-on-primary">Save</button>
</div>
```

**Use `inline` whenever a theme variable refers to another variable.** Without it, `bg-surface` uses `var(--color-surface)`, which is resolved once on `:root`. A `.dark` class on an element further down then has no effect. With `inline`, the utility contains `var(--surface)` and resolves on the element itself.

Reference: [Referencing other variables](https://tailwindcss.com/docs/theme#referencing-other-variables)
