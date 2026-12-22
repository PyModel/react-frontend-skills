---
title: Ensure Color Contrast Meets WCAG Standards
impact: CRITICAL
impactDescription: keeps text readable for users with low vision
tags: ally, contrast, wcag, colors, theming
---

## Ensure Color Contrast Meets WCAG Standards

Every `*-foreground` token is text on its pair. Check each pair, in `:root` and in `.dark`, when you change a token: at least 4.5:1 for normal text and 3:1 for large text (24px, or 18.66px bold). The generated theme is a start, not a guarantee.

**Incorrect (both pairs are below 4.5:1):**

```css
:root {
  --primary: oklch(0.72 0.12 230);
  --primary-foreground: oklch(1 0 0); /* 2.4:1 */
  --muted: oklch(0.97 0 0);
  --muted-foreground: oklch(0.556 0 0); /* 4.3:1, the generated neutral theme */
}
```

**Correct (both pairs pass):**

```css
:root {
  --primary: oklch(0.45 0.13 250);
  --primary-foreground: oklch(1 0 0); /* 7.4:1 */
  --muted: oklch(0.97 0 0);
  --muted-foreground: oklch(0.5 0 0); /* 5.5:1 */
}
```

**Also check:**

- `muted-foreground` on `background`, `card` and `muted`, because components use it on all three.
- `ring` and `input` against the surface behind them. A focus ring or a border that is the only sign of a control needs 3:1. The generated light `ring` has 2.6:1 on white; `oklch(0.6 0 0)` has 3.9:1.
- An opacity modifier such as `text-muted-foreground/70`, which lowers the ratio.
- `destructive` on its own tint. The generated destructive `Button` and `Badge` put it on `bg-destructive/10`: 4.0:1 in the light theme. With `oklch(0.52 0.21 27.3)` it is 5.1:1.

Reference: [WCAG 2.2 contrast (minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) · [Non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)
