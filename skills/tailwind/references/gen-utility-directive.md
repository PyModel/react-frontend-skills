---
title: Use @utility for Custom Utilities
impact: HIGH
impactDescription: makes variants work and lets other utilities override yours
tags: gen, utility, custom, directive, variants
---

## Use @utility for Custom Utilities

Define custom utilities with `@utility`. A class in `@layer utilities` is plain CSS: Tailwind does not know it as a utility, so `hover:` and `md:` forms of it generate nothing. Check for a built-in utility first; scrollbars, masks, text shadows and 3D transforms are in core.

**Incorrect (`hover:` and `lg:` forms do not exist):**

```css
@layer utilities {
  .content-auto {
    content-visibility: auto;
  }
}
```

**Correct (@utility directive):**

```css
@utility content-auto {
  content-visibility: auto;
}
```

```html
<section class="content-auto lg:content-auto">...</section>
```

**A utility that takes a value** uses a `-*` name and `--value()`:

```css
@theme {
  --stripe-thin: 2px;
  --stripe-thick: 8px;
}

@utility stripe-* {
  border-inline-start-width: --value(--stripe-*, [length]);
}
```

```html
<div class="stripe-thin md:stripe-thick">Theme key</div>
<div class="stripe-[6px]">Arbitrary value</div>
```

Reference: [Adding custom utilities](https://tailwindcss.com/docs/adding-custom-styles#adding-custom-utilities)
