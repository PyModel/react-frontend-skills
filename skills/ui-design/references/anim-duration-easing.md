---
title: Use Appropriate Animation Duration and Easing
impact: LOW-MEDIUM
impactDescription: motion explains a change and does not make the user wait
tags: anim, duration, easing, timing, css
---

## Use Appropriate Animation Duration and Easing

Use the shortest duration that does not look abrupt. NN/g recommends 100 to 400 ms for most animations, and says that 500 ms already feels slow. Movement at a constant speed looks unnatural, so use an easing.

**Incorrect (slow feedback, constant speed):**

```css
.button {
  transition: background-color 1s linear;
}

.dialog {
  transition: transform 800ms linear;
}
```

**Correct (short for feedback, longer for large movement):**

```css
.button {
  transition: background-color 100ms ease-out;
}

.dialog {
  transition: transform 200ms ease-in, opacity 200ms ease-in;
}

/* Entering is a little slower than leaving */
.dialog.open {
  transition: transform 300ms ease-out, opacity 300ms ease-out;
}
```

| Animation | Duration |
|---|---|
| Feedback: toggle, checkbox, button | about 100 ms |
| Dialog, drawer, other large change | 200 to 300 ms |
| Movement over a large screen | up to 400 ms |

Use `ease-out` for an element that enters, because it reacts at once. Use `linear` only for a progress spinner. For movement, see also `anim-reduced-motion`. The more often users see an animation, the shorter and more subtle it must be.

Reference: [NN/g - animation duration](https://www.nngroup.com/articles/animation-duration/)
