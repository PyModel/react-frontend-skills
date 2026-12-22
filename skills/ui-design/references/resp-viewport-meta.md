---
title: Configure Viewport Meta Tag Correctly
impact: HIGH
impactDescription: phones use the responsive layout, and users can zoom
tags: resp, viewport, mobile, meta, html
---

## Configure Viewport Meta Tag Correctly

Without the tag, a mobile browser lays out the page on a virtual viewport of about 980px and shrinks the result. The small-screen media queries then never match. Do not limit zoom in the tag.

**Incorrect (people with low vision cannot zoom):**

```html
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
```

**Correct:**

```html
<meta name="viewport" content="width=device-width, initial-scale=1">
```

**In Next.js, write no tag.** The App Router adds this one. To change it, export `viewport` from a layout or page:

```typescript
import type { Viewport } from 'next'

export const viewport: Viewport = {
  colorScheme: 'light dark',
}
```

Safari on iOS ignores `maximum-scale` and `user-scalable` since version 10. Android browsers and web views in iOS apps can obey them.

Reference: [MDN viewport](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/viewport) · [Next.js generateViewport](https://nextjs.org/docs/app/api-reference/functions/generate-viewport)
