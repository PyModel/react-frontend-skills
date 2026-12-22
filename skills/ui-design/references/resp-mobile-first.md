---
title: Design Mobile-First with min-width Queries
impact: MEDIUM
impactDescription: the phone layout is complete, not a set of removed features
tags: resp, mobile-first, media-queries, css, responsive
---

## Design Mobile-First with min-width Queries

Write the single-column layout as the base, and add columns when there is room. In the other direction, the phone layout is what remains after overrides, and content is often hidden to make it fit.

**Incorrect (phone users lose the navigation):**

```css
.navigation {
  display: flex;
  gap: 32px;
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
}

@media (max-width: 768px) {
  .navigation {
    display: none;
  }

  .card-grid {
    grid-template-columns: 1fr;
  }
}
```

**Correct (the base works at 320px, larger screens add to it):**

```css
.navigation {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 24px;
}

.card-grid {
  display: grid;
  gap: 16px;
}

@media (width >= 48rem) {
  .card-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (width >= 64rem) {
  .card-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}
```

- Test at 320px. WCAG 1.4.10 requires that content reflows at this width, because a 1280px window at 400% zoom has it too.
- Choose a breakpoint where the layout breaks, not for a device.
- Range syntax (`width >= 48rem`) is Baseline widely available.

Reference: [GOV.UK layout](https://design-system.service.gov.uk/styles/layout/) · [WCAG 2.2 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)
