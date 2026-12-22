---
title: Use CSS-First Configuration Over JavaScript
impact: CRITICAL
impactDescription: a JavaScript config file has no effect unless the stylesheet loads it
tags: gen, configuration, css-first, theme
---

## Use CSS-First Configuration Over JavaScript

Define design tokens with the `@theme` directive in CSS. Tailwind v4 does not look for `tailwind.config.js`: without an explicit `@config` line, every token in it is ignored and its utilities are not generated.

**Incorrect (tokens in a config file that nothing loads):**

```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        brand: { 100: "#e6f0ff", 500: "#0066ff", 900: "#003380" },
      },
      fontFamily: {
        display: ["Satoshi", "sans-serif"],
      },
    },
  },
};
```

**Correct (CSS-first with @theme):**

```css
/* styles.css */
@import "tailwindcss";

@theme {
  --color-brand-100: #e6f0ff;
  --color-brand-500: #0066ff;
  --color-brand-900: #003380;
  --font-display: "Satoshi", sans-serif;
}
```

The namespace decides which utilities a variable creates: `--color-*` gives `bg-brand-500` and `text-brand-500`, `--font-*` gives `font-display`, `--breakpoint-*` gives a variant.

Do not quote generic font families. `"sans-serif"` in quotes names a font called sans-serif, not the browser's fallback.

Use `:root` instead of `@theme` for a custom property that should not create a utility.

Reference: [Theme variables](https://tailwindcss.com/docs/theme)
