---
title: Provide Visible Focus Indicators
impact: CRITICAL
impactDescription: keyboard users can see which element is active
tags: access, focus, keyboard, wcag, css
---

## Provide Visible Focus Indicators

Without a focus indicator, a sighted keyboard user cannot operate the page. Style `:focus-visible`, which matches for keyboard focus and not for a mouse click on a button. Also keep sticky headers off the focused element.

**Incorrect (the outline is removed for everybody):**

```css
*:focus {
  outline: none;
}
```

**Correct (a clear outline that nothing covers):**

```css
:focus-visible {
  outline: 3px solid #005fcc;
  outline-offset: 2px;
}

.dark-theme :focus-visible {
  outline-color: #ffdd00;
}

/* The browser scrolls the focused element to a place below the 5rem sticky header */
html {
  scroll-padding-top: 5rem;
}
```

Use `outline`, not only a `box-shadow` ring: forced colors mode removes shadows.

**What WCAG 2.2 requires:**

| Criterion | Level | Requirement |
|---|---|---|
| 2.4.7 Focus Visible | AA | The indicator is visible |
| 2.4.11 Focus Not Obscured | AA | Sticky content does not hide the whole element |
| 1.4.11 Non-text Contrast | AA | 3:1 against the adjacent colors |
| 2.4.13 Focus Appearance | AAA | As large as a 2px perimeter, and 3:1 between the focused and unfocused state |

Reference: [WCAG 2.2 Focus Visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) · [Focus Not Obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html) · [Focus Appearance](https://www.w3.org/WAI/WCAG22/Understanding/focus-appearance.html)
