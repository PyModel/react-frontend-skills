---
title: Animate transform and opacity
impact: LOW-MEDIUM
impactDescription: skips layout and paint work on every animation frame
tags: anim, gpu, transform, performance, compositing
---

## Animate transform and opacity

Animate `transform` utilities and `opacity` instead of `width`, `height`, `top` or `margin`. The browser can run transform and opacity animations on the compositor; layout properties make it recalculate layout on every frame.

**Incorrect (layout runs on every frame):**

```html
<div class="relative top-0 transition-all duration-300 hover:-top-1">...</div>
```

**Correct (transform only, and only the property that changes is transitioned):**

```html
<div class="transition-transform duration-300 hover:-translate-y-1 motion-reduce:transition-none">...</div>
```

`translate-*`, `scale-*` and `rotate-*` set the CSS properties of the same name, not `transform`. `transition-transform` covers all of them; `transition-[transform]` does not.

A scale is not a resize: it stretches text and borders. To grow a box, accept the layout cost for a small, isolated element, or animate an overlay.

Reference: [Tailwind CSS transition-property](https://tailwindcss.com/docs/transition-property) · [web.dev: High-performance animations](https://web.dev/articles/animations-guide)
