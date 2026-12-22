---
title: Ensure Minimum Target Size
impact: HIGH
impactDescription: people with a tremor or low dexterity can hit the control
tags: access, target-size, pointer, wcag
---

## Ensure Minimum Target Size

WCAG 2.2 level AA requires a target of at least 24×24 CSS pixels for every pointer, mouse included. The area that reacts counts, not the icon in it.

**Incorrect (16px targets that touch each other):**

```css
.icon-button {
  width: 16px;
  height: 16px;
  padding: 0;
}

.toolbar {
  display: flex;
  gap: 0;
}
```

**Correct (a 16px icon in a 32px target):**

```css
.icon-button {
  display: inline-grid;
  place-items: center;
  min-width: 32px;
  min-height: 32px;
}

.icon-button svg {
  width: 16px;
  height: 16px;
}

.toolbar {
  display: flex;
  gap: 4px;
}
```

- **Spacing exception:** a smaller target passes when a 24px circle on its center touches no other target and no circle of another small target.
- **Inline exception:** links in a sentence do not have to grow.
- **Level AAA** requires 44×44px. For touch screens, see `resp-touch-targets`.

Reference: [WCAG 2.2 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
