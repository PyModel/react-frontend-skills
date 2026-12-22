---
title: Use Vite Plugin Over PostCSS
impact: HIGH
impactDescription: plugs Tailwind into Vite's module graph instead of a separate PostCSS pass
tags: build, vite, postcss, tooling, performance
---

## Use Vite Plugin Over PostCSS

In a Vite project, use the first-party `@tailwindcss/vite` plugin. It hooks into Vite's module graph and dev server directly, so it needs no PostCSS config, and the Tailwind team documents it as faster than the PostCSS plugin.

**Incorrect (adds a PostCSS pass to a Vite project):**

```javascript
// postcss.config.mjs
export default {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};
```

**Correct (Vite plugin):**

```typescript
// vite.config.ts
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [tailwindcss()],
});
```

Use one of the two, not both.

**When NOT to use this pattern:**
- Projects not using Vite as their build tool
- Projects whose PostCSS pipeline must run other required plugins

Reference: [Installing Tailwind CSS with Vite](https://tailwindcss.com/docs/installation/using-vite)
