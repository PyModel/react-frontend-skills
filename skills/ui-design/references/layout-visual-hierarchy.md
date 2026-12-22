---
title: Establish Clear Visual Hierarchy
impact: MEDIUM
impactDescription: users see first what matters most
tags: layout, hierarchy, typography, contrast, ux
---

## Establish Clear Visual Hierarchy

Show the importance of an element with its size, its weight or color contrast, and the space around it. If everything looks the same, users do not know where to start. If everything is large, the result is the same.

**Incorrect (title, text and button have almost the same weight):**

```css
.page h1 { font-size: 1.125rem; color: #333333; }
.page h2 { font-size: 1rem; color: #333333; }
.page p { font-size: 1rem; color: #333333; }
.page .action { font-size: 0.875rem; background: #eeeeee; }
```

**Correct (three clear levels and one accent):**

```css
.page h1 {
  font-size: 2.5rem;
  font-weight: 700;
  line-height: 1.1;
}

.page h2 {
  font-size: 1.5rem;
  font-weight: 600;
}

.page p {
  color: #4a4a68;
}

.page .action {
  background: #0055d4;
  color: #ffffff;
  font-weight: 600;
}
```

- Use at most three text sizes on one screen: small, medium and large.
- Keep the bright color for the important items, such as the main action.
- Squint at the screen: the most important element must still stand out.

Reference: [NN/g - visual hierarchy](https://www.nngroup.com/articles/visual-hierarchy-ux-definition/)
