---
title: Define Tailwind Theme Tokens in CSS
impact: HIGH
impactDescription: a token that Tailwind does not know generates no utility
tags: style, tailwind, theme, design-tokens, configuration
---

## Define Tailwind Theme Tokens in CSS

To add a color to a shadcn/ui theme, define a role and its foreground in `:root` and `.dark`, then map both with `@theme inline`. Tailwind v4 reads a `tailwind.config.js` only when the stylesheet loads it with `@config`.

**Incorrect (tokens in a JavaScript config that is never loaded):**

```javascript
// tailwind.config.js
export default {
  theme: {
    extend: { colors: { warning: "#f5c542" } },
  },
}
```

**Correct (role in CSS, mapped once):**

```css
/* app/globals.css, after the generated theme */
:root {
  --warning: oklch(0.84 0.16 84);
  --warning-foreground: oklch(0.28 0.07 46);
}

.dark {
  --warning: oklch(0.41 0.11 46);
  --warning-foreground: oklch(0.99 0.02 95);
}

@theme inline {
  --color-warning: var(--warning);
  --color-warning-foreground: var(--warning-foreground);
}
```

```tsx
<div className="rounded-lg bg-warning p-4 text-warning-foreground">Your trial ends tomorrow.</div>
```

- Name a token by its role (`warning`, `success`), not by its look (`yellow`).
- Use `@theme inline` for a token that points to another variable, so that the utility reads the value of the current mode.

Reference: [shadcn/ui - adding new tokens](https://ui.shadcn.com/docs/theming#adding-new-tokens) · [Tailwind theme variables](https://tailwindcss.com/docs/theme)
