---
title: Use Trailing Important Modifier
impact: LOW-MEDIUM
impactDescription: uses the current syntax and keeps !important a last resort
tags: util, important, modifier, syntax
---

## Use Trailing Important Modifier

Write the important modifier (`!`) at the end of the class name, after the utility: `bg-red-500!`. The leading form (`!bg-red-500`) still compiles for compatibility but is deprecated. Use either only when you cannot control the competing style; between two utilities, remove the one that should lose.

**Incorrect (two conflicting utilities on one element, settled with `!`):**

```html
<div class="p-2 p-4!">...</div>
```

**Correct (override of a style you don't control):**

```html
<!-- The widget sets an inline style or an unlayered rule -->
<div class="third-party-widget hidden! md:block!">...</div>
```

If all Tailwind utilities must beat existing high-specificity CSS, set it once on the import: `@import "tailwindcss" important;`.

Reference: [Using the important modifier](https://tailwindcss.com/docs/styling-with-utility-classes#using-the-important-modifier)
