---
title: Choose the Gradient Interpolation Mode
impact: LOW-MEDIUM
impactDescription: keeps midpoints saturated when the end colors are far apart in hue
tags: anim, gradients, oklch, interpolation, colors
---

## Choose the Gradient Interpolation Mode

Tailwind interpolates gradients in `oklab` by default. It is smooth, but a straight line between two distant hues passes near gray. Add `/oklch` to go around the hue circle and keep the midpoint saturated.

**Incorrect (default `oklab`, grayish middle between distant hues):**

```html
<div class="h-10 bg-linear-to-r from-blue-500 to-yellow-400"></div>
```

**Correct (OKLCH keeps the chroma, here through green):**

```html
<div class="h-10 bg-linear-to-r/oklch from-blue-500 to-yellow-400"></div>
```

**Other modes:**

```html
<!-- Full hue circle -->
<div class="h-10 bg-linear-to-r/longer from-red-500 to-red-500"></div>

<!-- Match a design tool that interpolates in sRGB -->
<div class="h-10 bg-linear-to-r/srgb from-indigo-500 to-teal-400"></div>
```

**When NOT to use OKLCH:** the route passes through other hues, so blue to yellow shows green and red to green shows orange. Keep the default for neighboring hues, or when a new hue in the middle is wrong for the brand.

Reference: [Changing interpolation mode](https://tailwindcss.com/docs/background-image#changing-interpolation-mode)
