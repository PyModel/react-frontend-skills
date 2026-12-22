---
title: Prefer Variant and Class Composition Over Important Overrides
impact: MEDIUM
impactDescription: keeps the component open to its callers
tags: style, important, specificity, tailwind, overrides
---

## Prefer Variant and Class Composition Over Important Overrides

shadcn/ui components merge `className` with `cn()`, so a normal utility already replaces the component's own. Use a variant, a theme token or `className` first. Keep Tailwind's `!` modifier for styles that you cannot edit, such as inline styles of a third-party widget.

**Incorrect (a caller's `bg-primary` no longer changes the color):**

```tsx
function WarningButton({ className, ...props }: React.ComponentProps<typeof Button>) {
  return <Button className={cn("bg-warning! text-warning-foreground!", className)} {...props} />
}
```

**Correct (the last class wins, and the caller comes last):**

```tsx
import { cn } from "@/lib/utils"

function WarningButton({ className, ...props }: React.ComponentProps<typeof Button>) {
  return <Button className={cn("bg-warning text-warning-foreground hover:bg-warning/90", className)} {...props} />
}
```

`bg-warning` needs a `warning` token in the theme (see `style-use-tailwind-theme-extend`). Without it the button has no background.

If the look is used more than once, add a variant (see `arch-extend-variants-with-cva`).

If a class does not win:

1. Check that the component passes `className` last to `cn()`.
2. Check the state prefix: `bg-warning` does not replace `hover:bg-primary/80`.
3. Check the element. The class can belong on `DialogContent` or `SelectTrigger`, not on the root.

Reference: [Tailwind important modifier](https://tailwindcss.com/docs/styling-with-utility-classes#using-the-important-modifier)
