---
title: Inline the Whole Stylesheet, Not Hand-Picked Utilities
impact: MEDIUM
impactDescription: removes the render-blocking CSS request without breaking the layer order
tags: bundle, critical-css, performance, fcp, rendering
---

## Inline the Whole Stylesheet, Not Hand-Picked Utilities

Tailwind emits only the classes you use, so the full stylesheet is usually small enough to inline. Do this only when measurements show that the CSS request delays First Contentful Paint. Do not copy a few utilities into a `<style>` tag: Tailwind's utilities live in `@layer utilities`, and unlayered CSS beats every layer.

**Incorrect (unlayered copies override responsive and state utilities):**

```html
<head>
  <style>
    .flex{display:flex}.p-4{padding:1rem}
  </style>
  <link href="/styles.css" rel="stylesheet" media="print" onload="this.media='all'">
</head>
<body>
  <!-- md:p-8 never applies: the unlayered .p-4 wins at every width -->
  <main class="flex p-4 md:p-8">...</main>
</body>
```

**Correct (Next.js inlines the generated stylesheet, layers included):**

```typescript
// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    inlineCss: true,
  },
};

export default nextConfig;
```

The Next.js docs suggest this flag for atomic CSS such as Tailwind, but mark it experimental and "not recommended for production". It applies to the whole app and has no effect in development.

**When NOT to use this pattern:**
- Most visits are repeat visits: a cached external stylesheet costs nothing, while inlined CSS is sent with every HTML response
- The stylesheet is large because of component libraries or custom CSS

If a tool extracts critical CSS for you, make sure that it keeps the `@layer` blocks and the layer order statement.

Reference: [Next.js inlineCss](https://nextjs.org/docs/app/api-reference/config/next-config-js/inlineCss) · [web.dev: Extract critical CSS](https://web.dev/articles/extract-critical-css)
