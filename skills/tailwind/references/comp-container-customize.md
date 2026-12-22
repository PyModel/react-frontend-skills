---
title: Customize Container with @utility
impact: MEDIUM
impactDescription: centers and pads the container without a JavaScript config
tags: comp, container, utility, customization, layout
---

## Customize Container with @utility

The `container` utility sets `width: 100%` and a `max-width` per breakpoint. It does not center itself or add padding. Extend it with `@utility`; your declarations are added to the built-in ones.

**Incorrect (JavaScript config that Tailwind v4 does not load on its own):**

```javascript
// tailwind.config.js
module.exports = {
  theme: {
    container: {
      center: true,
      padding: "2rem",
    },
  },
};
```

**Correct (@utility customization):**

```css
@import "tailwindcss";

@utility container {
  margin-inline: auto;
  padding-inline: 2rem;
}
```

**With responsive padding:**

```css
@import "tailwindcss";

@utility container {
  margin-inline: auto;
  padding-inline: 1rem;

  @variant sm {
    padding-inline: 2rem;
  }

  @variant lg {
    padding-inline: 4rem;
  }
}
```

`@variant` reads your theme breakpoints, so the padding follows a changed `--breakpoint-sm`.

Reference: [Tailwind CSS container](https://tailwindcss.com/docs/max-width#using-breakpoints-container)
