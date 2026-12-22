---
title: Constrain Line Length for Readability
impact: MEDIUM
impactDescription: the eye finds the start of the next line
tags: typo, line-length, readability, measure, ux
---

## Constrain Line Length for Readability

Limit body text to about 45 to 75 characters per line. In a long line, the reader loses the start of the next one. WCAG 1.4.8 (level AAA) sets the limit at 80 characters.

**Incorrect (a line is as wide as the screen):**

```css
.article-content {
  width: 100%;
  padding-inline: 20px;
}
```

**Correct (limited, and full width on a phone):**

```css
.article-content {
  max-width: 55ch;
  margin-inline: auto;
  padding-inline: 20px;
}
```

**`ch` is not a character count.** It is the width of the digit 0, which is wider than an average letter. `65ch` of English text holds about 77 characters in Arial and 85 in Georgia or San Francisco. `55ch` holds about 65 to 75.

Put the limit on the text, not on the page: tables, code and images can be wider.

Reference: [GOV.UK layout](https://design-system.service.gov.uk/styles/layout/) · [WCAG 2.2 Visual Presentation](https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html)
