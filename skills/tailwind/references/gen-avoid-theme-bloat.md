---
title: Restrict the Theme to Your Design Tokens
impact: MEDIUM
impactDescription: makes off-system colors and sizes impossible to use by accident
tags: gen, theme, variables, design-system, defaults
---

## Restrict the Theme to Your Design Tokens

`@theme` adds to the default theme. If the project has its own design system, reset the namespace first; otherwise `bg-rose-500` and every other default color stay available next to your tokens. The number of tokens does not affect the CSS size: Tailwind emits only the variables and utilities that you use.

**Incorrect (custom palette added on top of every default color):**

```css
@import "tailwindcss";

@theme {
  --color-ink: oklch(0.21 0.034 264.7);
  --color-paper: oklch(0.985 0.002 247.8);
  --color-brand: oklch(0.563 0.241 260.8);
}
```

**Correct (only the design system's colors exist):**

```css
@import "tailwindcss";

@theme {
  --color-*: initial;
  --color-ink: oklch(0.21 0.034 264.7);
  --color-paper: oklch(0.985 0.002 247.8);
  --color-brand: oklch(0.563 0.241 260.8);
}
```

After the reset, `bg-rose-500` generates nothing, so an off-system color shows up in review. `--*: initial` resets the whole default theme.

**Variables that no utility or CSS uses are left out of the output.** If JavaScript or another stylesheet reads them, define them with `@theme static`:

```css
@theme static {
  --color-chart-1: oklch(0.65 0.2 250);
  --color-chart-2: oklch(0.7 0.15 150);
}
```

Reference: [Overriding the default theme](https://tailwindcss.com/docs/theme#overriding-the-default-theme) · [Generating all CSS variables](https://tailwindcss.com/docs/theme#generating-all-css-variables)
