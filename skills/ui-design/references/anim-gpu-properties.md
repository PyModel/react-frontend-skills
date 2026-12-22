---
title: Animate transform and opacity
impact: MEDIUM
impactDescription: skips layout and paint on every frame
tags: anim, compositor, transform, opacity, performance
---

## Animate transform and opacity

The compositor can run a change of `transform` or `opacity` without layout and paint, also while the main thread is busy. A change of `width`, `height`, `top` or `margin` makes the browser calculate the layout again on every frame.

**Incorrect (layout on every frame):**

```css
.drawer {
  position: fixed;
  left: -320px;
  transition: left 250ms ease-out;
}

.drawer.open {
  left: 0;
}
```

**Correct (moves on the compositor):**

```css
.drawer {
  position: fixed;
  left: 0;
  transform: translateX(-100%);
}

.drawer.open {
  transform: none;
}

@media (prefers-reduced-motion: no-preference) {
  .drawer {
    transition: transform 250ms ease-out;
  }
}
```

- Name the property in `transition`. `all` also animates layout properties that change by accident.
- The closed drawer is off the screen, but Tab still reaches its links. Set `inert` on it until it opens.
- A transform does not move the neighbors. If they must move, change the layout in one step, or accept the cost for one small element.
- `translate`, `scale` and `rotate` as separate properties are Baseline widely available and behave like `transform`.

Reference: [web.dev - animations guide](https://web.dev/articles/animations-guide) · [Compositor-only properties](https://web.dev/articles/stick-to-compositor-only-properties-and-manage-layer-count)
