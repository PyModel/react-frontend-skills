---
title: Avoid Sass/Less Preprocessors
impact: HIGH
impactDescription: prevents compatibility issues, enables native features
tags: bundle, preprocessors, sass, less, css, compatibility
---

## Avoid Sass/Less Preprocessors

Tailwind CSS v4 is not designed to be used with Sass, Less or Stylus. Tailwind is the preprocessor: it bundles imports and flattens nesting, and native CSS covers variables and math.

**Incorrect (Sass and Tailwind syntax in one file):**

```scss
// styles.scss
@import "tailwindcss"; // Sass processes this import first

.card {
  $padding: 1rem;
  padding: $padding;

  &:hover {
    @apply shadow-lg;
  }
}
```

**Correct (native CSS with Tailwind):**

```css
/* styles.css */
@import "tailwindcss";

@layer components {
  .card {
    background-color: var(--color-white);
    border-radius: var(--radius-lg);
    padding: --spacing(4);

    &:hover {
      box-shadow: var(--shadow-lg);
    }
  }
}
```

There is one `--spacing` base variable, not one per step: `var(--spacing-4)` is undefined. Use the `--spacing(4)` function.

**Replacements:**
- Sass variables: `@theme` for tokens that need utilities, `:root` custom properties for the rest
- Sass nesting: CSS nesting
- Sass math and color functions: `calc()`, `round()`, `color-mix()`, `--alpha()`

Reference: [Tailwind CSS Compatibility](https://tailwindcss.com/docs/compatibility#sass-less-and-stylus)
