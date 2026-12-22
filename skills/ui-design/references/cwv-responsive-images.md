---
title: Serve Responsive Images with srcset
impact: HIGH
impactDescription: a phone does not download the desktop image
tags: cwv, images, srcset, responsive, performance
---

## Serve Responsive Images with srcset

Offer the image in several widths and tell the browser how wide it will be on the page. The browser then selects a file for the viewport and the pixel density.

**Incorrect (every phone downloads the 2000px file):**

```html
<img src="product-2000.jpg" alt="Oak desk" width="2000" height="1500">
```

**Correct (widths in `srcset`, displayed width in `sizes`):**

```html
<img
  src="product-800.jpg"
  srcset="product-400.jpg 400w, product-800.jpg 800w, product-1200.jpg 1200w, product-2000.jpg 2000w"
  sizes="(min-width: 1200px) 600px, (min-width: 600px) 50vw, 100vw"
  width="800"
  height="600"
  alt="Oak desk"
>
```

**Without `sizes` the browser assumes 100vw** and selects a file that is too large for a card or a column.

**Different crops need `<picture>`,** and each crop needs its own `width` and `height`. Without them, the browser reserves the shape of the `<img>`:

```html
<picture>
  <source media="(min-width: 600px)" srcset="banner-wide.avif" type="image/avif" width="1200" height="400">
  <source media="(min-width: 600px)" srcset="banner-wide.jpg" width="1200" height="400">
  <source srcset="banner-square.avif" type="image/avif">
  <img src="banner-square.jpg" alt="Showroom" width="600" height="600">
</picture>
```

`next/image` generates the files and the `srcset`. You must still pass `sizes` when the image is not as wide as the viewport.

Reference: [web.dev - serve responsive images](https://web.dev/articles/serve-responsive-images) · [MDN responsive images](https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Responsive_images)
