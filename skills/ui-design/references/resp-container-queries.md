---
title: Use Container Queries for Component-Based Layouts
impact: MEDIUM
impactDescription: a component fits the space it gets, in a sidebar and in the main column
tags: resp, container-queries, css, components, responsive
---

## Use Container Queries for Component-Based Layouts

A media query looks at the viewport. A component in a sidebar must look at the sidebar. Size container queries are Baseline widely available.

**Incorrect (in a 300px sidebar on a wide screen, the card is still a row):**

```css
.product-card {
  display: flex;
  flex-direction: column;
}

@media (width >= 600px) {
  .product-card {
    flex-direction: row;
  }
}
```

**Correct (the parent is the container, the card asks for its width):**

```css
.product-card-slot {
  container-type: inline-size;
}

.product-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

@container (width >= 400px) {
  .product-card {
    flex-direction: row;
  }

  .product-card img {
    flex: 0 0 40%;
  }
}
```

- An element cannot query itself. Put `container-type` on a wrapper.
- `inline-size` means that the content does not set the width of the container. In a flex row or an `auto` track, give the container a width, or it collapses.
- Use media queries for the page frame, and for user preferences such as reduced motion.

Reference: [MDN container queries](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries)
