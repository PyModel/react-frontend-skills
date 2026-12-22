---
title: Use will-change Only for a Measured Problem
impact: LOW
impactDescription: unneeded layers cost memory and can make the page slower
tags: anim, will-change, compositor, performance, css
---

## Use will-change Only for a Measured Problem

`will-change` tells the browser to prepare an element for a change, usually with its own layer. MDN calls it a last resort: the browser already optimizes transitions and animations. Add it when the start of an animation stutters in a trace, and remove it afterwards.

**Incorrect (permanent layers for every card):**

```css
.card {
  will-change: transform, opacity;
}
```

**Correct (just before the change, and only as long as necessary):**

```css
/* The pointer reaches the card before the image starts to move */
.card:hover .card-image {
  will-change: transform;
}

.card:active .card-image {
  transform: scale(1.05);
}
```

```javascript
// Not in the click handler: the browser would see the hint and the change in the same frame
button.addEventListener('pointerenter', () => {
  panel.style.willChange = 'transform'
})

button.addEventListener('click', () => panel.classList.add('open'))

panel.addEventListener('transitionend', () => {
  panel.style.willChange = 'auto'
})
```

`will-change: transform` also creates a stacking context and a containing block for `position: fixed` children, before anything moves. A fixed child can then jump to another place.

Reference: [MDN will-change](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/will-change)
