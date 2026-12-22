---
title: Use the Current Utility Names and Scale
impact: MEDIUM
impactDescription: gives the intended size, ring width and focus indicator
tags: util, scale, shadow, rounded, blur, ring, outline, deprecated
---

## Use the Current Utility Names and Scale

Shadows, radii and blurs share one scale, `ring` is 1px, and some older utility names are deprecated aliases. Pick the class that names what you want.

**Incorrect (`ring` is 1px, and `outline-none` removes the focus indicator in forced-colors mode):**

```html
<input class="focus:ring focus:ring-blue-500 focus:outline-none" />
```

**Correct (explicit width, accessible outline reset):**

```html
<input class="focus:ring-3 focus:ring-blue-500 focus:outline-hidden" />
```

In forced-colors mode (Windows High Contrast) the browser drops box shadows, so the ring disappears. `outline-hidden` still shows an outline there.

**Current scale, smallest first:**

| Utility | Steps |
|---------|-------|
| `shadow-*` | `2xs`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl` |
| `inset-shadow-*` | `2xs`, `xs`, `sm` |
| `drop-shadow-*` | `xs`, `sm`, `md`, `lg`, `xl`, `2xl` |
| `rounded-*` | `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl`, `4xl` |
| `blur-*`, `backdrop-blur-*` | `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl` |

**Use the name on the left, not its deprecated or removed form:**

| Use | Instead of |
|-----|------------|
| `shrink-0`, `grow` | `flex-shrink-0`, `flex-grow` |
| `text-ellipsis` | `overflow-ellipsis` |
| `box-decoration-clone` | `decoration-clone` |
| `bg-linear-to-r` | `bg-gradient-to-r` |
| `bg-top-left`, `object-top-left` | `bg-left-top`, `object-left-top` |
| `inset-s-4`, `inset-e-4` | `start-4`, `end-4` |
| `bg-black/50` | `bg-opacity-50` |

`npx @tailwindcss/cli canonicalize "flex-shrink-0"` prints the current form of a class.

Reference: [Tailwind CSS box-shadow](https://tailwindcss.com/docs/box-shadow) · [outline-style](https://tailwindcss.com/docs/outline-style)
