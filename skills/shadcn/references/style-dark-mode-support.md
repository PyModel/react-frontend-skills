---
title: Support Dark Mode with CSS Variables
impact: HIGH
impactDescription: one set of classes works in light and dark
tags: style, dark-mode, theming, css-variables, accessibility
---

## Support Dark Mode with CSS Variables

Give every token a value in `:root` and in `.dark`. Components use the token classes and need no `dark:` variants. The generated theme maps `--color-background` to `var(--background)`, so each variable must hold a complete color such as `oklch(...)`.

**Incorrect (bare HSL channels are not a color, so `bg-background` is transparent):**

```css
:root {
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
}

.dark {
  --background: 222.2 84% 4.9%;
  --foreground: 210 40% 98%;
}
```

**Correct (complete colors, one mapping):**

```css
/* app/globals.css */
@import "tailwindcss";

@custom-variant dark (&:is(.dark *));

:root {
  --background: oklch(1 0 0);
  --foreground: oklch(0.145 0 0);
}

.dark {
  --background: oklch(0.145 0 0);
  --foreground: oklch(0.985 0 0);
}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
}
```

**Theme toggle with next-themes:** `theme` can be `"system"`. Compare `resolvedTheme`, which is always the theme on screen; otherwise the first click does nothing for a user whose system is dark.

```tsx
import { useTheme } from "next-themes"
import { MoonIcon, SunIcon } from "lucide-react"

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()

  return (
    <Button variant="outline" size="icon" onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
      <SunIcon className="dark:hidden" />
      <MoonIcon className="hidden dark:block" />
      <span className="sr-only">Toggle theme</span>
    </Button>
  )
}
```

Set `attribute="class"` on the `ThemeProvider` and `suppressHydrationWarning` on `<html>`: next-themes adds the class before React hydrates.

Reference: [shadcn/ui theming](https://ui.shadcn.com/docs/theming) · [Dark mode for Next.js](https://ui.shadcn.com/docs/dark-mode/next)
