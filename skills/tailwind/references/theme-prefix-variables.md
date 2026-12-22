---
title: Use Prefix for Variable Namespacing
impact: MEDIUM
impactDescription: prevents class name and CSS variable conflicts with existing styles
tags: theme, prefix, variables, namespacing, conflicts
---

## Use Prefix for Variable Namespacing

When you add Tailwind to a page that already has its own classes and variables, or ship an embeddable widget, set a prefix on the import. It applies to utility classes and to the generated theme variables.

**Incorrect (`.container`, `.hidden` and `--color-primary` can clash with the host page):**

```css
@import "tailwindcss";

@theme {
  --color-primary: oklch(0.623 0.214 259.8);
}
```

**Correct (prefixed variables and classes):**

```css
@import "tailwindcss" prefix(tw);

@theme {
  /* Define without prefix */
  --color-primary: oklch(0.623 0.214 259.8);
  --font-display: "Satoshi", sans-serif;
}
```

```html
<!-- The prefix comes first, like a variant -->
<div class="tw:bg-primary tw:font-display tw:hover:bg-primary/80">Content</div>
```

In your own CSS, use the prefixed name, `var(--tw-color-primary)`. The unprefixed name does not exist in the output.

A prefix does not isolate Preflight, which still resets the host page's elements. For a widget, import the layers without it:

```css
@layer theme, base, components, utilities;
@import "tailwindcss/theme.css" layer(theme) prefix(tw);
@import "tailwindcss/utilities.css" layer(utilities) prefix(tw);
```

Unlayered host rules, such as `h2 { font-size: 40px }`, still beat your utilities. Add `important` after `prefix(tw)` in the utilities import to win over them.

Reference: [Using the prefix option](https://tailwindcss.com/docs/styling-with-utility-classes#using-the-prefix-option) · [Disabling Preflight](https://tailwindcss.com/docs/preflight#disabling-preflight)
