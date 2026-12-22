---
title: Use Built-in 3D Transform Utilities
impact: LOW-MEDIUM
impactDescription: enables 3D effects without custom CSS
tags: anim, 3d, transforms, perspective, rotate
---

## Use Built-in 3D Transform Utilities

Tailwind has utilities for perspective, 3D rotation and transform style. Use them instead of arbitrary properties: `rotate-x` and `rotate-z` are functions of `transform`, not CSS properties, so `[rotate-x:45deg]` has no effect.

**Incorrect (`rotate-x` is not a CSS property, so nothing rotates):**

```html
<div class="[perspective:1000px]">
  <div class="[transform-style:preserve-3d] [rotate-x:45deg] [rotate-z:30deg]">...</div>
</div>
```

**Correct (native 3D utilities):**

```html
<div class="perspective-distant">
  <article class="transform-3d rotate-x-45 rotate-z-30">...</article>
</div>
```

**Available 3D utilities:**

| Class | Value |
|-------|-------|
| `perspective-dramatic`, `-near`, `-normal`, `-midrange`, `-distant` | 100px, 300px, 500px, 800px, 1200px |
| `transform-3d`, `transform-flat` | `transform-style` |
| `rotate-x-*`, `rotate-y-*`, `rotate-z-*` | Degrees |
| `translate-z-*`, `scale-z-*` | Spacing scale, percent |
| `backface-hidden`, `backface-visible` | `backface-visibility` |

Put `perspective-*` on the parent and `transform-3d` on the element whose children keep their 3D position.
Reference: [Tailwind CSS rotate](https://tailwindcss.com/docs/rotate#rotating-in-3d-space)
