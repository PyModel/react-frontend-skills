---
title: Use the Turbopack Loader in Next.js
impact: MEDIUM
impactDescription: the default Tailwind setup for Turbopack, no PostCSS config needed
tags: build, turbopack, nextjs, loader, tooling
---

## Use the Turbopack Loader in Next.js

Next.js 16 builds with Turbopack by default. `@tailwindcss/turbopack` compiles Tailwind through Turbopack's own loader rules, and it is the setup that `create-next-app` and the Next.js docs use. `@tailwindcss/postcss` keeps working; the loader removes the PostCSS step.

**Incorrect (extra PostCSS pipeline just for Tailwind in a Turbopack app):**

```javascript
// postcss.config.mjs
export default {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};
```

**Correct (register the loader for CSS files):**

```bash
npm install -D tailwindcss @tailwindcss/turbopack
```

```typescript
// next.config.ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
};

export default nextConfig;
```

```css
/* app/globals.css */
@import "tailwindcss";
```

Leave out `as: "*.css"`, which `create-next-app` 16.5.3 still writes. Tailwind 4.3.5 removed it from the documented setup because it breaks CSS modules. Next.js 16.5.3 keeps the file name, so the option does nothing there.

**Loader options** (pass with `{ loader: "@tailwindcss/turbopack", options: { ... } }` in `loaders`):

- `base`: directory scanned for class candidates. Defaults to the current working directory.
- `optimize`: optimize and minify the output CSS. Defaults to `true` in production mode; accepts `true` or `{ minify: true }`.

**When NOT to use this pattern:**
- Webpack or Rspack builds: use [`@tailwindcss/postcss`](build-postcss-simplify.md) or `@tailwindcss/webpack`
- Apps whose PostCSS pipeline carries other required plugins

Reference: [@tailwindcss/turbopack README](https://github.com/tailwindlabs/tailwindcss/tree/v4.3.5/packages/@tailwindcss-turbopack) · [Next.js CSS guide](https://nextjs.org/docs/app/getting-started/css#tailwind-css)
