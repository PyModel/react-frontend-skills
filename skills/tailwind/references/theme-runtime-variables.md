---
title: Leverage Runtime CSS Variables
impact: MEDIUM
impactDescription: changes a theme at runtime by setting variables, with no rebuild
tags: theme, variables, runtime, dynamic, css
---

## Leverage Runtime CSS Variables

Color, spacing and font utilities compile to `var(--color-…)` references. To change a theme at runtime, override the variable; the utilities follow. Don't generate class names or stylesheets at runtime.

**Incorrect (the class for a runtime value was never generated):**

```tsx
function BrandHeader({ color }: { color: string }) {
  return <header className={`bg-[${color}]`}>Acme</header>;
}
```

**Correct (utilities read a variable that the app sets):**

```css
@import "tailwindcss";

@theme {
  --color-primary: oklch(0.623 0.214 259.8);
}
```

```tsx
import type { CSSProperties, ReactNode } from "react";

function BrandTheme({ primary, children }: { primary: string; children: ReactNode }) {
  // Every bg-primary, text-primary and border-primary below this element changes
  return <div style={{ "--color-primary": primary } as CSSProperties}>{children}</div>;
}
```

```html
<header class="bg-primary">Acme</header>
```

**Limits:**
- Tailwind emits only the theme variables that it finds in your CSS, utilities and scanned source files. If JavaScript builds the name at runtime, define the variable with `@theme static`.
- Tokens in `@theme inline` are replaced by their value. Override the variable they point to, not the `--color-*` name.
- Breakpoints compile to fixed media queries and cannot change at runtime.

Reference: [Using your theme variables](https://tailwindcss.com/docs/theme#using-your-theme-variables)
