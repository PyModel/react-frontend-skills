---
title: Use Fluid Typography with clamp()
impact: MEDIUM
impactDescription: one declaration sizes a heading for every width, and zoom still works
tags: resp, typography, clamp, fluid, css
---

## Use Fluid Typography with clamp()

`clamp(min, preferred, max)` scales a large heading between two sizes without breakpoints. Add a `rem` part to the preferred value, and keep the maximum at or below 2.5 times the minimum.

**Incorrect (a size in `vw` alone does not react to zoom):**

```css
h1 {
  font-size: 4vw;
}
```

**Correct (24px on a phone, 48px on a wide screen):**

```css
h1 {
  font-size: clamp(1.5rem, 1rem + 2.5vw, 3rem);
}

h2 {
  font-size: clamp(1.25rem, 1rem + 1.25vw, 2rem);
}

p {
  font-size: 1rem;
}
```

**Why the limit is 2.5:** zoom makes the viewport smaller in CSS pixels, so the `vw` part shrinks while the page grows. Browsers zoom to 500%. If the maximum is at most 2.5 times the minimum, the text always reaches twice its size, as WCAG 1.4.4 requires.

Body text needs no fluid size. Leave it at `1rem`, which follows the font size that the user set in the browser.

Reference: [Smashing Magazine - fluid type and accessibility](https://www.smashingmagazine.com/2023/11/addressing-accessibility-concerns-fluid-type/) · [WCAG 2.2 Resize Text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html)
