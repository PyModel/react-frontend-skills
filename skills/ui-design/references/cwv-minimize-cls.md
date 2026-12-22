---
title: Minimize Cumulative Layout Shift
impact: HIGH
impactDescription: content does not move under the pointer while the page loads
tags: cwv, cls, layout-shift, images, fonts
---

## Minimize Cumulative Layout Shift

CLS measures content that moves without a user action. Good is 0.1 or less. Reserve the space for everything that arrives later.

**Incorrect (each of these pushes the content down):**

```html
<!-- No size: the height is 0 until the file arrives -->
<img src="product.jpg" alt="Oak desk">

<!-- Empty until a script fills it -->
<div class="ad-slot"></div>
```

**Correct (the space exists from the first paint):**

```html
<!-- The attributes give the ratio, the CSS makes it responsive -->
<img src="product.jpg" alt="Oak desk" width="800" height="600" style="max-width: 100%; height: auto">

<div class="ad-slot" style="min-height: 250px"></div>
```

**Web fonts:** the swap moves the text when the two fonts have different widths. Give the fallback font the size of the web font:

```css
@font-face {
  font-family: "Brand Fallback";
  src: local("Arial");
  size-adjust: 104%;
  ascent-override: 92%;
}

body {
  font-family: "Brand", "Brand Fallback", sans-serif;
}
```

`local()` finds installed fonts only. On a device without Arial, such as most Android and Linux systems, this fallback has no effect. Calculate the numbers for your font pair. `next/font` generates this fallback for you. `size-adjust` works in all current browsers, and `ascent-override` is Baseline newly available since December 2026.

Do not insert a banner above content that is already visible, unless it answers a click.

Reference: [web.dev - optimize CLS](https://web.dev/articles/optimize-cls) · [CSS size-adjust](https://web.dev/articles/css-size-adjust)
