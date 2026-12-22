---
title: Import Tailwind With a Single CSS Import
impact: CRITICAL
impactDescription: loads theme, base styles and utilities in the right cascade layers
tags: build, import, css, configuration
---

## Import Tailwind With a Single CSS Import

Load Tailwind with one `@import "tailwindcss";` statement in the main stylesheet. It declares the `theme, base, components, utilities` layer order and brings in the default theme, Preflight and the utilities. No config file is needed.

**Correct:**

```css
/* styles.css */
@import "tailwindcss";
```

Tailwind inlines other `@import` statements itself, so split your styles into files without another import plugin. `@import` must come before other rules. Put plain CSS in a layer, because unlayered CSS beats every utility:

```css
@import "tailwindcss";
@import "./typography.css" layer(base);

@theme {
  --font-display: "Satoshi", sans-serif;
}
```

Import Tailwind once per page. A CSS module or a component `<style>` block that needs `@apply` uses [`@reference`](comp-reference-directive.md) instead.

Reference: [Tailwind CSS build-time imports](https://tailwindcss.com/docs/compatibility#build-time-imports)
