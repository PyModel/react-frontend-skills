---
title: Use Logical Properties for RTL Support
impact: MEDIUM
impactDescription: automatic RTL support without duplicate styles
tags: resp, logical, rtl, ltr, internationalization
---

## Use Logical Properties for RTL Support

Use logical property utilities (`ms-`, `me-`, `ps-`, `pe-`) instead of physical ones (`ml-`, `mr-`, `pl-`, `pr-`) in interfaces that ship in right-to-left languages. They follow the `dir` attribute, so one class covers both directions.

**Incorrect (stays on the left in RTL):**

```html
<div class="ml-4 mr-8 pl-2 pr-6">
  <!-- Requires separate RTL styles -->
</div>

<div class="text-left">
  <!-- Doesn't flip in RTL -->
</div>
```

**Correct (logical properties):**

```html
<div class="ms-4 me-8 ps-2 pe-6">
  <!-- LTR: margin-left/right, padding-left/right -->
  <!-- RTL: automatically flips to match direction -->
</div>

<div class="text-start">
  <!-- LTR: text-align: left -->
  <!-- RTL: text-align: right -->
</div>
```

**Logical property mapping:**

| Physical | Logical | LTR | RTL |
|----------|---------|-----|-----|
| `ml-*` | `ms-*` | left | right |
| `mr-*` | `me-*` | right | left |
| `pl-*` | `ps-*` | left | right |
| `pr-*` | `pe-*` | right | left |
| `left-*` | `inset-s-*` | left | right |
| `right-*` | `inset-e-*` | right | left |
| `border-l-*` | `border-s-*` | left | right |
| `rounded-l-*` | `rounded-s-*` | left | right |
| `text-left` | `text-start` | left | right |
| `text-right` | `text-end` | right | left |

`start-*` and `end-*` still work but are deprecated since Tailwind 4.2; use `inset-s-*` and `inset-e-*`.

Where no logical utility exists, such as `translate-x-*` or a directional icon, use the `rtl:` variant: `rtl:-scale-x-100`.

Reference: [Using logical properties](https://tailwindcss.com/docs/margin#using-logical-properties)
