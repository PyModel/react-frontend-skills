---
title: Name Icon-Only Controls
impact: CRITICAL
impactDescription: screen reader and voice control users can find and use the control
tags: access, aria, labels, icons, screen-readers
---

## Name Icon-Only Controls

A button or link that contains only an icon has no accessible name. A screen reader announces "button" and nothing else. Prefer visible text. If the design has no room for it, add an `aria-label`.

**Incorrect (no accessible name):**

```html
<button type="button">
  <svg><!-- trash icon --></svg>
</button>

<a href="/cart">
  <svg><!-- cart icon --></svg>
  <span class="badge">3</span>
</a>
<!-- Announced as "button" and "link, 3" -->
```

**Correct (a name for the action or the target):**

```html
<button type="button" aria-label="Delete invoice 42">
  <svg aria-hidden="true"><!-- trash icon --></svg>
</button>

<a href="/cart" aria-label="Shopping cart, 3 items">
  <svg aria-hidden="true"><!-- cart icon --></svg>
  <span class="badge">3</span>
</a>
```

**`aria-label` replaces the content of the element.** Put a changing value, such as the number of items, into the label and update it. If the control has visible text, keep that text in the label, or voice control users cannot say what they see. Use `aria-labelledby` when the name is already on the page.

Reference: [ARIA APG - names and descriptions](https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/) · [WCAG 2.2 Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html)
