---
title: Define Custom Colors in OKLCH
impact: LOW-MEDIUM
impactDescription: even lightness steps, and colors outside sRGB when you want them
tags: gen, colors, oklch, p3, modern-css
---

## Define Custom Colors in OKLCH

Tailwind's default palette is defined in OKLCH. Use it for new color scales: equal lightness values look equally light across hues, and you can choose P3 colors that hex and `rgb()` cannot express. A hex color in `@theme` also works; converting an existing brand color changes nothing visible by itself.

**Incorrect (hand-picked hex steps with uneven lightness):**

```css
@theme {
  --color-accent-400: #a78bfa; /* L 0.71 */
  --color-accent-500: #7c3aed; /* L 0.54 */
  --color-accent-600: #7132e0; /* L 0.51, hard to tell from 500 */
}
```

**Correct (even OKLCH lightness steps at one hue):**

```css
@theme {
  --color-accent-400: oklch(0.7 0.17 293);
  --color-accent-500: oklch(0.6 0.23 293);
  --color-accent-600: oklch(0.5 0.25 293);
}
```

The browser replaces a color outside the display's gamut with one that the display can show. Check the contrast of text colors on an sRGB display too.

Reference: [Tailwind CSS colors](https://tailwindcss.com/docs/colors)
