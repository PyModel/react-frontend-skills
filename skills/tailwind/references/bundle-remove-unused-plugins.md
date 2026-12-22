---
title: Use Built-in Features Instead of Plugins
impact: HIGH
impactDescription: eliminates duplicate code, reduces dependencies
tags: bundle, plugins, container-queries, built-in, optimization
---

## Use Built-in Features Instead of Plugins

Container queries, aspect ratio, logical properties, 3D transforms and scrollbar styling ship in core Tailwind. Don't install `@tailwindcss/container-queries`, `@tailwindcss/aspect-ratio` or scrollbar plugins; they duplicate core utilities.

**Incorrect (unnecessary plugins):**

```json
{
  "devDependencies": {
    "tailwindcss": "^4.3.0",
    "@tailwindcss/container-queries": "^0.1.0",
    "@tailwindcss/aspect-ratio": "^0.4.0"
  }
}
```

```css
/* Duplicate functionality */
@plugin "@tailwindcss/container-queries";
```

**Correct (core features only):**

```json
{
  "devDependencies": {
    "tailwindcss": "^4.3.0"
  }
}
```

```html
<!-- Container queries -->
<div class="@container">
  <div class="grid @sm:grid-cols-3 @lg:grid-cols-4">Content</div>
</div>

<!-- Aspect ratio -->
<div class="aspect-video">Video</div>

<!-- Scrollbars (Tailwind 4.3+) -->
<div class="overflow-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-transparent">List</div>
<div class="overflow-auto scrollbar-none">Carousel</div>
```

`@tailwindcss/typography` is not in core; load it with `@plugin "@tailwindcss/typography";`.

Reference: [Tailwind CSS container queries](https://tailwindcss.com/docs/responsive-design#container-queries) · [scrollbar-width](https://tailwindcss.com/docs/scrollbar-width)
