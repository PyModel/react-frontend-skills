---
title: Preload Only the Most Important Web Font
impact: MEDIUM
impactDescription: the font request starts with the HTML, not after the CSS
tags: typo, preload, fonts, performance, loading
---

## Preload Only the Most Important Web Font

The browser requests a font only after it has the CSS and finds text that uses it. A preload starts the request earlier. Each preload also takes bandwidth from the CSS and the LCP image, so use it for one or two files.

**Incorrect (downloaded twice: `crossorigin` is missing):**

```html
<link rel="preload" href="/fonts/brand-regular.woff2" as="font" type="font/woff2">
```

**Correct (one file, `crossorigin` also for your own domain):**

```html
<head>
  <link rel="preload" href="/fonts/brand-regular.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/styles.css">
</head>
```

- The `href` must be the same URL as in `@font-face`. If not, the browser downloads both.
- If all render-blocking CSS is inline, `@font-face` rules included, you need no preload. Inline `@font-face` rules alone are not enough: the browser normally still waits for the stylesheet before it requests the font.
- Serve WOFF2, and only the characters that you need. `pyftsubset` from fonttools makes a subset.
- `next/font` hosts, subsets and preloads the font for you. Do not add a preload by hand.

Reference: [web.dev - font best practices](https://web.dev/articles/font-best-practices) · [Preload critical assets](https://web.dev/articles/preload-critical-assets)
