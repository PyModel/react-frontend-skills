---
title: Set a Unitless Line Height
impact: MEDIUM
impactDescription: lines do not overlap when the font size changes
tags: typo, line-height, readability, leading, css
---

## Set a Unitless Line Height

Use about 1.5 for paragraphs and less for large headings. Write the value without a unit: each element then multiplies its own font size. A length or a percentage is calculated once and inherited as pixels.

**Incorrect (the 40px heading gets a 24px line height, and its lines overlap):**

```css
body {
  font-size: 16px;
  line-height: 150%;
}

h1 {
  font-size: 40px;
}
```

**Correct (relative to each element's own size):**

```css
body {
  line-height: 1.5;
}

h1 {
  font-size: 2.5rem;
  line-height: 1.1;
}
```

Do not give text a fixed height. WCAG 1.4.12 requires that nothing is cut off when a user sets the line height to 1.5 and adds letter and word spacing. Use `min-height` and padding.

Reference: [MDN line-height](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/line-height) · [WCAG 2.2 Text Spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html)
