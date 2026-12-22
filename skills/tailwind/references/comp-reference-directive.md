---
title: Use @reference for CSS Modules and Style Blocks
impact: MEDIUM-HIGH
impactDescription: prevents unknown utility errors and duplicate CSS output
tags: comp, reference, css-modules, vue, svelte, scope
---

## Use @reference for CSS Modules and Style Blocks

A stylesheet sees the theme, `@utility` and `@custom-variant` definitions of everything in its own `@import` graph, in any file and any order. CSS modules and Vue, Svelte or Astro `<style>` blocks are compiled as separate stylesheets, so they see none of it. Use `@reference` there: it makes the definitions available and emits no CSS.

**Incorrect (duplicates the whole stylesheet in each component):**

```vue
<style scoped>
@import "../styles/main.css";

.custom-button {
  @apply bg-brand-500 px-4 py-2 rounded;
}
</style>
```

**Correct (`@reference` emits only your rule):**

```vue
<style scoped>
@reference "../styles/main.css";

.custom-button {
  @apply bg-brand-500 px-4 py-2 rounded;
}
</style>
```

Reference the main stylesheet, the one with `@import "tailwindcss"`. A file that only holds your `@utility` definitions is not enough: `@apply px-4` still fails without the theme. With no customizations, use `@reference "tailwindcss";`.

**Prefer theme variables in CSS modules:**

```css
/* button.module.css - plain CSS, so Tailwind does not have to process this file */
.button {
  background-color: var(--color-blue-500);
  padding: calc(var(--spacing) * 2) calc(var(--spacing) * 4);
}
```

Tailwind runs once per CSS module that uses `@reference`, which slows builds with many modules.

Reference: [@reference](https://tailwindcss.com/docs/functions-and-directives#reference-directive) · [CSS modules](https://tailwindcss.com/docs/compatibility#css-modules)
