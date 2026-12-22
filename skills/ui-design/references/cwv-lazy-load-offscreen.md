---
title: Lazy Load Offscreen Images and Iframes
impact: MEDIUM-HIGH
impactDescription: images and embeds that nobody scrolls to are not downloaded
tags: cwv, lazy-loading, images, performance, iframes
---

## Lazy Load Offscreen Images and Iframes

`loading="lazy"` delays an image or iframe until the user scrolls near it. Use it for everything below the first screen, and never for the LCP image.

**Incorrect (all images and the video player load with the page):**

```html
<ul class="product-grid">
  <li><img src="product-1.jpg" alt="Oak desk" width="400" height="300"></li>
  <!-- ... -->
  <li><img src="product-50.jpg" alt="Floor lamp" width="400" height="300"></li>
</ul>

<iframe src="https://www.youtube-nocookie.com/embed/abc123" title="Product tour"></iframe>
```

**Correct (loaded near the viewport, space reserved):**

```html
<ul class="product-grid">
  <li><img src="product-1.jpg" alt="Oak desk" width="400" height="300"></li>
  <!-- The rows below the first screen are lazy -->
  <li><img src="product-50.jpg" alt="Floor lamp" width="400" height="300" loading="lazy"></li>
</ul>

<iframe src="https://www.youtube-nocookie.com/embed/abc123" title="Product tour" width="560" height="315" loading="lazy"></iframe>
```

- Set `width` and `height`. Without a size, the image shifts the page when it loads.
- For a heavy embed near the top, show a picture with a play button and load the player on click.
- `next/image` is lazy by default.

Reference: [web.dev - browser-level lazy loading](https://web.dev/articles/browser-level-image-lazy-loading) · [Embed best practices](https://web.dev/articles/embed-best-practices)
