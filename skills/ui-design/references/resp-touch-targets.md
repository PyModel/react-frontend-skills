---
title: Adapt Controls to Touch Input
impact: MEDIUM-HIGH
impactDescription: fingers hit the control, and nothing depends on hover
tags: resp, touch, hover, pointer, mobile
---

## Adapt Controls to Touch Input

A finger is less precise than a mouse and cannot hover. Ask for the input type with `pointer` and `hover`. The screen width does not tell you: a tablet is wide, and a laptop can have a touch screen.

**Incorrect (touch users never see the button, and it is small):**

```css
.row-action {
  opacity: 0;
  width: 24px;
  height: 24px;
}

.row:hover .row-action {
  opacity: 1;
}
```

**Correct (hidden only where hover exists, larger for a finger):**

```css
.row-action {
  min-width: 32px;
  min-height: 32px;
}

@media (hover: hover) {
  .row-action {
    opacity: 0;
  }

  .row:hover .row-action,
  .row-action:focus-visible {
    opacity: 1;
  }
}

@media (pointer: coarse) {
  .row-action {
    min-width: 48px;
    min-height: 48px;
  }
}
```

- WCAG level AAA asks for 44×44px, and Android recommends 48×48dp. Level AA asks for 24×24px (see `access-target-size`).
- Do not put information only in a tooltip.
- Give a press state with `:active`.

Reference: [WCAG 2.2 Target Size (Enhanced)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html) · [MDN hover](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/hover) · [Android touch targets](https://developer.android.com/guide/topics/ui/accessibility/apps)
