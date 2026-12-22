---
title: Define Custom Breakpoints in @theme
impact: MEDIUM
impactDescription: prevents breakpoint classes that override each other in the wrong order
tags: resp, breakpoints, theme, custom, responsive
---

## Define Custom Breakpoints in @theme

Add breakpoints with `--breakpoint-*` in `@theme`, in `rem`. Tailwind's default breakpoints use `rem`, and it groups media queries by unit when it sorts them. A `px` breakpoint is emitted before every `rem` breakpoint, so a smaller one can override it.

**Incorrect (`px` breakpoints sort before the default `rem` ones):**

```css
@import "tailwindcss";

@theme {
  --breakpoint-3xl: 1920px;
}
```

```html
<!-- At 1920px 2xl:grid-cols-4 still wins, because it comes later in the CSS -->
<div class="grid 2xl:grid-cols-4 3xl:grid-cols-6">...</div>
```

**Correct (`rem` everywhere):**

```css
@import "tailwindcss";

@theme {
  --breakpoint-xs: 30rem;
  --breakpoint-3xl: 120rem;
}
```

```html
<div class="grid xs:grid-cols-2 2xl:grid-cols-4 3xl:grid-cols-6">...</div>
```

**Change or remove defaults:**

```css
@theme {
  --breakpoint-lg: 62rem; /* default: 64rem */
  --breakpoint-xl: initial; /* removes the xl variant */
}
```

Arbitrary variants follow the same rule: write `min-[56rem]:block`, not `min-[900px]:block`, and define a named breakpoint when you use the value more than once.

Reference: [Using custom breakpoints](https://tailwindcss.com/docs/responsive-design#using-custom-breakpoints)
