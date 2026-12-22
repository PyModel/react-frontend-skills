---
title: Use CSS Grid Tracks That Adapt
impact: MEDIUM
impactDescription: cards keep a readable width on every screen without breakpoints
tags: layout, grid, css-grid, responsive, consistency
---

## Use CSS Grid Tracks That Adapt

Let the grid calculate the number of columns from a minimum card width. A fixed 12-column grid needs new spans at each breakpoint. Without them, its columns are too narrow on a phone.

**Incorrect (on a 360px phone, each card is 104px wide):**

```css
.grid {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 24px;
}

.feature-card {
  grid-column: span 4;
}
```

**Correct (as many columns as fit, and one column on a phone):**

```css
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
  gap: 24px;
}
```

**Correct (a page frame with named roles):**

```css
.page {
  display: grid;
  gap: 24px;
}

@media (width >= 64rem) {
  .page {
    grid-template-columns: 16rem minmax(0, 1fr);
  }
}
```

- `min(100%, 16rem)` prevents overflow when the container is narrower than 16rem.
- `minmax(0, 1fr)` lets a column shrink below its content, such as a long code line or a table. Plain `1fr` does not.
- Use `auto-fill` instead of `auto-fit` if a few cards must not stretch over the full row.

Reference: [MDN - auto-placement and minmax()](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/minmax) · [web.dev - learn grid](https://web.dev/learn/css/grid)
