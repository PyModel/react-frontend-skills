---
title: Use Only the Tailwind PostCSS Plugin
impact: HIGH
impactDescription: one plugin instead of three, in a config every PostCSS loader accepts
tags: build, postcss, plugins, configuration, optimization
---

## Use Only the Tailwind PostCSS Plugin

The `@tailwindcss/postcss` plugin already inlines `@import`, flattens nesting and adds vendor prefixes. Register it alone; extra plugins for the same jobs repeat the work.

**Incorrect (redundant plugins):**

```javascript
// postcss.config.mjs
export default {
  plugins: {
    "postcss-import": {},
    "@tailwindcss/postcss": {},
    autoprefixer: {},
  },
};
```

**Correct (simplified configuration):**

```javascript
// postcss.config.mjs
export default {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};
```

Use the object form. An array of plugin names works in Next.js and `postcss-loader`, but Vite rejects it with "Invalid PostCSS Plugin found".

Prefixing, nesting and minification run in the optimize step, which is on when `NODE_ENV` is `production`. Development output is not prefixed.

The plugin skips a CSS file that has no Tailwind at-rule, such as a plain CSS Module. Turbopack prefixes that file itself. `next build --webpack` and builds that use only PostCSS do not, so keep `autoprefixer` there if such files need prefixes.

Reference: [Installing Tailwind CSS with PostCSS](https://tailwindcss.com/docs/installation/using-postcss)
