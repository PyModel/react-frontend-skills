---
title: Never Use Color Alone to Convey Information
impact: HIGH
impactDescription: people who do not see the color still get the information
tags: color, accessibility, color-blindness, wcag, icons
---

## Never Use Color Alone to Convey Information

Not everyone sees colors, or sees them the same way. Add text, an icon or a shape to each status, error, required field and chart series. This is WCAG level A.

**Incorrect (red and green are the only difference):**

```html
<label for="email">Email</label>
<input id="email" name="email" style="border-color: red">

<ul class="legend">
  <li style="color: green">Sales</li>
  <li style="color: red">Returns</li>
</ul>
```

**Correct (text for the field, a line style for the chart):**

```html
<label for="email">Email (required)</label>
<input id="email" name="email" type="email" required aria-invalid="true" aria-describedby="email-error">
<p id="email-error" class="error">
  <svg aria-hidden="true"><!-- warning icon --></svg>
  Enter an email address, for example name@example.com
</p>

<ul class="legend">
  <li><svg aria-hidden="true"><!-- solid line --></svg> Sales</li>
  <li><svg aria-hidden="true"><!-- dashed line --></svg> Returns</li>
</ul>
```

Links inside a paragraph need more than a color too: keep the underline. A `::after` marker on a text field does not work, because text fields do not render pseudo-elements. Put the marker in the label.

Reference: [WCAG 2.2 Use of Color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)
