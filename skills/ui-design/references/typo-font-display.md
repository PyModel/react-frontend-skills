---
title: Use font-display to Control Loading Behavior
impact: MEDIUM
impactDescription: text is readable while the font loads
tags: typo, font-display, performance, fout, foit
---

## Use font-display to Control Loading Behavior

By default the browser hides text while its web font loads, for up to 3 seconds in Chromium and Firefox. Choose a `font-display` for each `@font-face`.

**Incorrect (invisible text on a slow connection):**

```css
@font-face {
  font-family: "Brand";
  src: url("/fonts/brand.woff2") format("woff2");
}
```

**Correct (fallback text at once, then the brand font):**

```css
@font-face {
  font-family: "Brand";
  src: url("/fonts/brand.woff2") format("woff2");
  font-display: swap;
}
```

**Select by what matters more:**

| Value | Text is hidden for | Font can replace the fallback | Use for |
|---|---|---|---|
| `swap` | about 0 ms | At any time, which can shift the text | Headings and logos that need the font |
| `fallback` | about 100 ms | For about 3 s | Body text |
| `optional` | about 100 ms | No | Body text where stability matters more than the font |

With `optional`, a visitor with a slow connection sees the fallback until the next page load, when the font can come from the cache. With `swap`, add a fallback font of the same size (see `cwv-minimize-cls`). `next/font` uses `swap` by default.

Reference: [web.dev - font best practices](https://web.dev/articles/font-best-practices) · [MDN font-display](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@font-face/font-display)
