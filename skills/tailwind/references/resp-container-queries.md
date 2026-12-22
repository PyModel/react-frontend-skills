---
title: Use Container Queries for Component-Level Responsiveness
impact: MEDIUM
impactDescription: components adapt to the space they get, not to the viewport
tags: resp, container-queries, components, responsive, layout
---

## Use Container Queries for Component-Level Responsiveness

Use built-in container queries (`@container`, `@sm:`, `@lg:`) for components that should adapt to their container size, not viewport size.

**Incorrect (gets larger padding and text just as the sidebar shrinks to 20rem):**

```html
<aside class="w-full lg:w-80">
  <!-- lg: looks at the viewport, not at the sidebar -->
  <div class="p-4 lg:p-6">
    <h3 class="text-lg lg:text-xl">Title</h3>
    <p class="text-sm lg:text-base">Description</p>
  </div>
</aside>
```

**Correct (container-based component):**

```html
<aside class="@container w-full lg:w-80">
  <!-- @lg: applies when the sidebar is at least 32rem wide -->
  <div class="p-4 @lg:p-6">
    <h3 class="text-lg @lg:text-xl">Title</h3>
    <p class="text-sm @lg:text-base">Description</p>
  </div>
</aside>
```

**Container query variants:**

```html
<!-- Min-width queries (default) -->
<div class="@sm:flex @lg:grid">...</div>

<!-- Max-width queries -->
<div class="@max-md:hidden">...</div>

<!-- Range queries -->
<div class="@sm:@max-lg:flex">...</div>

<!-- Named container, when containers are nested -->
<div class="@container/main">
  <div class="@container">
    <p class="@lg/main:text-lg">Follows the outer container</p>
  </div>
</div>
```

Container sizes are not the breakpoint sizes: `@lg` is 32rem, `lg` is 64rem. The `@container` element itself cannot use its own `@lg:` variants; put them on its children.

**When to use container queries:**
- Cards in variable-width layouts
- Sidebar components
- Reusable UI components
- Components in grid/flex containers

Reference: [Container queries](https://tailwindcss.com/docs/responsive-design#container-queries)
