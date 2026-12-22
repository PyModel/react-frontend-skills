---
title: Keep Render-Blocking CSS Small
impact: MEDIUM
impactDescription: the first paint does not wait for styles that the page does not use
tags: cwv, css, critical-path, performance, loading
---

## Keep Render-Blocking CSS Small

The browser paints nothing until all stylesheets in the `<head>` with a matching `media` are loaded. First remove unused CSS and split it by route. Inline critical CSS only when a measurement still shows that the CSS request delays the first paint.

**Incorrect (each page waits for the styles of the whole site):**

```html
<head>
  <link rel="stylesheet" href="/framework.css">
  <link rel="stylesheet" href="/admin.css">
  <link rel="stylesheet" href="/print.css">
</head>
```

**Correct (only what this page needs, print styles do not block):**

```html
<head>
  <link rel="stylesheet" href="/product-page.css">
  <link rel="stylesheet" href="/print.css" media="print">
</head>
```

**If you inline critical CSS:**
- Let a tool extract it at build time, such as `beasties`, the maintained fork of `critters`. It keeps the `@layer` blocks and their order. Do not copy rules by hand: the copy becomes stale, and a rule outside its `@layer` overrides all layers.
- Keep the HTML that shows the first screen below 14 KB compressed. That is about what a new connection sends in the first round trip.
- Inlined CSS is sent with each page and is not cached. It helps first visits and costs something on each repeat visit.
- With Tailwind, inline the whole stylesheet instead of a part. In Next.js, that is `experimental.inlineCss`.

Reference: [web.dev - extract critical CSS](https://web.dev/articles/extract-critical-css) · [Defer non-critical CSS](https://web.dev/articles/defer-non-critical-css)
