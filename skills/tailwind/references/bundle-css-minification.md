---
title: Enable CSS Minification in Production
impact: MEDIUM
impactDescription: the CLI does not minify unless you ask it to
tags: bundle, minification, production, optimization, build
---

## Enable CSS Minification in Production

Production builds minify through the Vite plugin, the PostCSS plugin and the Turbopack loader without configuration. The CLI does not: `NODE_ENV=production` has no effect on it, so pass `--minify`.

**Incorrect (CLI build shipped without `--minify`):**

```json
{
  "scripts": {
    "build:css": "tailwindcss -i src/input.css -o dist/output.css"
  }
}
```

**Correct (CLI minifies the production build):**

```json
{
  "scripts": {
    "dev:css": "tailwindcss -i src/input.css -o dist/output.css --watch",
    "build:css": "tailwindcss -i src/input.css -o dist/output.css --minify"
  }
}
```

**Incorrect (Vite minification switched off):**

```typescript
// vite.config.ts
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [tailwindcss()],
  build: {
    cssMinify: false, // Also turns off minification inside the Tailwind plugin
  },
});
```

With Vite, leave `build.cssMinify` out. CSS minification is on unless you set `build.minify` to `false`.

Reference: [Installing Tailwind CLI](https://tailwindcss.com/docs/installation/tailwind-cli)
