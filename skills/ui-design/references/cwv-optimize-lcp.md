---
title: Optimize Largest Contentful Paint
impact: HIGH
impactDescription: the main content is visible within the 2.5 s that Google rates as good
tags: cwv, lcp, performance, loading, images
---

## Optimize Largest Contentful Paint

LCP is the time until the largest image or text block is visible. Good is 2.5 seconds or less for 75% of the page loads. The browser must find the LCP image in the HTML and load it with a high priority.

**Incorrect (the browser finds the image late):**

```html
<!-- Waits for the layout, then loads -->
<img src="hero.webp" alt="Hikers on a ridge" loading="lazy">

<!-- Waits for the CSS file, then loads -->
<div class="hero-with-background-image"></div>
```

**Correct (in the HTML, high priority, not lazy):**

```html
<img src="hero.webp" alt="Hikers on a ridge" width="1200" height="600" fetchpriority="high">
```

**Correct (Next.js; `priority` is deprecated since version 16):**

```tsx
import Image from 'next/image'
import hero from './hero.webp'

export function Hero() {
  return <Image src={hero} alt="Hikers on a ridge" loading="eager" fetchPriority="high" />
}
```

- Preload only an image that is not in the HTML, such as a CSS background: `<link rel="preload" as="image" href="hero.webp" fetchpriority="high">`.
- Use `fetchpriority="high"` for the LCP image only. It takes bandwidth from the other requests.
- If the image is fast and LCP is still slow, look at the server response time, render-blocking CSS and long JavaScript tasks.

Reference: [web.dev - optimize LCP](https://web.dev/articles/optimize-lcp) · [Next.js Image](https://nextjs.org/docs/app/api-reference/components/image)
