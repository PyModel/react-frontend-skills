---
title: Avoid Play CDN in Production
impact: HIGH
impactDescription: ships CSS instead of a compiler that runs in every visitor's browser
tags: bundle, cdn, production, performance, build
---

## Avoid Play CDN in Production

The Play CDN script is the whole Tailwind compiler. Each page load downloads it, scans the DOM and generates the CSS on the main thread, and the page has no Tailwind styles until that finishes. Use it for prototypes and demos only.

**Incorrect (compiles in the visitor's browser):**

```html
<!DOCTYPE html>
<html>
<head>
  <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
</head>
<body>
  <div class="bg-blue-500 p-4">Styled after the script has run</div>
</body>
</html>
```

**Correct (build-time compilation):**

```html
<!DOCTYPE html>
<html>
<head>
  <!-- Built with the Vite plugin, Turbopack loader, PostCSS plugin or CLI -->
  <link href="/dist/styles.css" rel="stylesheet">
</head>
<body>
  <div class="bg-blue-500 p-4">Styled on first paint</div>
</body>
</html>
```

Reference: [Tailwind CSS Play CDN](https://tailwindcss.com/docs/installation/play-cdn)
