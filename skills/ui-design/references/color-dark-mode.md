---
title: Support Dark Mode with color-scheme and light-dark()
impact: MEDIUM
impactDescription: one declaration per color, and browser controls that match the page
tags: color, dark-mode, prefers-color-scheme, light-dark, css
---

## Support Dark Mode with color-scheme and light-dark()

`color-scheme: light dark` tells the browser that the page supports both. Scrollbars, form controls and the page canvas then follow the system setting, and `light-dark()` picks the matching color. `light-dark()` is Baseline widely available since November 2026.

**Incorrect (dark page, but inputs and scrollbars stay light):**

```css
:root {
  --color-bg: #ffffff;
  --color-text: #1a1a2e;
}

@media (prefers-color-scheme: dark) {
  :root {
    --color-bg: #1a1a2e;
    --color-text: #ffffff;
  }
}
```

**Correct (the browser UI and the tokens follow the same switch):**

```css
:root {
  color-scheme: light dark;

  --color-bg: light-dark(#ffffff, #1a1a2e);
  --color-text: light-dark(#1a1a2e, #ffffff);
  --color-text-muted: light-dark(#4a4a68, #a0a0b8);
}

/* A manual setting overrides the system */
:root[data-theme="light"] {
  color-scheme: light;
}

:root[data-theme="dark"] {
  color-scheme: dark;
}

body {
  background: var(--color-bg);
  color: var(--color-text);
}
```

- Add `<meta name="color-scheme" content="light dark">`, so that the page is not white before the CSS arrives.
- Use `@media (prefers-color-scheme: dark)` for values that are not colors, such as a shadow size. It follows only the system, so set these values in the two `data-theme` rules too.
- Measure the contrast again for the dark colors.

Reference: [MDN color-scheme](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/color-scheme) · [MDN light-dark()](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/color_value/light-dark)
