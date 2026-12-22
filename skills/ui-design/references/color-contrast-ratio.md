---
title: Meet WCAG Contrast Ratio Requirements
impact: CRITICAL
impactDescription: people with low vision can read the text
tags: color, contrast, wcag, accessibility, readability
---

## Meet WCAG Contrast Ratio Requirements

Calculate the contrast of each text and background pair. The eye is not a reliable judge: orange on white looks strong and fails.

**Incorrect (all three are below 4.5:1):**

```css
.subtle-text {
  color: #999999; /* 2.8:1 on white */
  background: #ffffff;
}

.warning-text {
  color: #ff9900; /* 2.1:1 on white */
  background: #ffffff;
}

.badge {
  color: #ffffff; /* 2.6:1 on light blue */
  background: #5fa8d3;
}
```

**Correct (4.5:1 or more):**

```css
.subtle-text {
  color: #666666; /* 5.7:1 */
  background: #ffffff;
}

.warning-text {
  color: #b35900; /* 4.8:1 */
  background: #ffffff;
}

.badge {
  color: #ffffff; /* 12.1:1 */
  background: #1a365d;
}
```

**Requirements:**

| Content | AA | AAA |
|---|---|---|
| Text | 4.5:1 | 7:1 |
| Large text: from 24px, or from 18.5px bold | 3:1 | 4.5:1 |
| Borders, icons and states that identify a control | 3:1 | - |

Disabled controls and logos have no requirement. Check hover, focus and dark mode colors too, and text on an image at its lightest and darkest place. The color picker of the browser DevTools shows the ratio.

Reference: [WCAG 2.2 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) · [Non-text Contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)
