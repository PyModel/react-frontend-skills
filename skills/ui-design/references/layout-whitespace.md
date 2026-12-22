---
title: Take Spacing from One Scale
impact: MEDIUM
impactDescription: equal relations get equal space on every screen
tags: layout, whitespace, spacing, design-tokens, consistency
---

## Take Spacing from One Scale

Define a few spacing steps and use only those. Then the same relation has the same space everywhere, and one change updates all of it. Which step to use follows from the grouping (see `layout-proximity-grouping`).

**Incorrect (a new number for each rule):**

```css
.card { padding: 23px; }
.card-title { margin-bottom: 11px; }
.card-actions { margin-top: 17px; }
.panel { padding: 21px; }
```

**Correct (steps from the scale):**

```css
:root {
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-4: 1rem;
  --space-6: 1.5rem;
  --space-12: 3rem;
}

.card,
.panel {
  display: grid;
  gap: var(--space-4);
  padding: var(--space-6);
}

.section {
  padding-block: clamp(var(--space-6), 5vw, var(--space-12));
}
```

In a Tailwind project the scale exists already: use `gap-4` and `p-6`, not `p-[23px]`.

Reference: [GOV.UK spacing](https://design-system.service.gov.uk/styles/spacing/) · [Tailwind CSS theme](https://tailwindcss.com/docs/theme)
