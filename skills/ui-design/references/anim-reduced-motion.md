---
title: Respect User Motion Preferences
impact: HIGH
impactDescription: prevents nausea, dizziness and headache in people with a vestibular disorder
tags: anim, reduced-motion, accessibility, prefers-reduced-motion, css
---

## Respect User Motion Preferences

Movement on the screen can make people with a vestibular disorder sick. Put movement inside `@media (prefers-reduced-motion: no-preference)`. Users who ask for less motion then get the static version by default.

**Incorrect (moves for everybody):**

```css
.toast {
  animation: slide-in 300ms ease-out;
}

.hero-background {
  animation: float 10s infinite;
}
```

**Correct (a fade for all, movement only without the preference):**

```css
.toast {
  animation: fade-in 200ms ease-out;
}

@media (prefers-reduced-motion: no-preference) {
  .toast {
    animation-name: fade-in, slide-in;
  }

  .hero-background {
    animation: float 4s ease-in-out;
  }
}

@keyframes fade-in {
  from { opacity: 0; }
}

@keyframes slide-in {
  from { transform: translateY(1rem); }
}

@keyframes float {
  50% { transform: translateY(-1rem); }
}
```

- Remove parallax, zoom, large slides and automatic carousels. Keep fades, color changes and progress indicators.
- Movement that starts by itself and lasts more than 5 seconds needs a pause control for everybody (WCAG 2.2.2, level A).
- A global `animation-duration: 0.01ms !important` also removes the fades, and it makes an infinite animation flash. Use it only for code that you cannot change, together with `animation-iteration-count: 1`.
- For motion in JavaScript, read `matchMedia("(prefers-reduced-motion: reduce)")`.

Reference: [web.dev - prefers-reduced-motion](https://web.dev/articles/prefers-reduced-motion) · [WCAG 2.2 Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html) · [Pause, Stop, Hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)
