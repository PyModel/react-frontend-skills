---
title: Use Semantic Color Names in Design Tokens
impact: MEDIUM
impactDescription: a theme or a brand change edits the tokens, not every component
tags: color, design-tokens, semantic, css-variables, theming
---

## Use Semantic Color Names in Design Tokens

Components use tokens that name a role, not a color. The role stays when the color changes, for example in dark mode.

**Incorrect (raw values in each component):**

```css
.error { color: #dc2626; }
.button { background: #2563eb; color: white; }
.sidebar { background: #f3f4f6; }
/* A dark theme must override every one of these rules */
```

**Correct (raw values once, roles everywhere else):**

```css
:root {
  color-scheme: light dark;

  --color-surface: light-dark(#ffffff, #111827);
  --color-text: light-dark(#111827, #f3f4f6);
  --color-error: light-dark(#b91c1c, #fca5a5);
  --color-action: light-dark(#2563eb, #93c5fd);
  --color-on-action: light-dark(#ffffff, #111827);
}

.error { color: var(--color-error); }
.button { background: var(--color-action); color: var(--color-on-action); }
.sidebar { background: var(--color-surface); color: var(--color-text); }
```

- Define each background together with the text color that goes on it, and check the contrast of that pair.
- Name the role (`error`, `action`), not the look (`red`, `blue-button`).
- In a Tailwind project, map the roles to utilities with `@theme inline` (see `theme-semantic-tokens` in the `tailwind` skill). In a shadcn/ui project, use the tokens that it already has.

Reference: [Tailwind CSS theme variables](https://tailwindcss.com/docs/theme) · [shadcn/ui theming](https://ui.shadcn.com/docs/theming)
