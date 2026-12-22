---
title: Extend Variants with Class Variance Authority
impact: MEDIUM-HIGH
impactDescription: a wrong variant name fails to compile, and every status color comes from the theme
tags: arch, cva, variants, class-variance-authority, typescript
---

## Extend Variants with Class Variance Authority

The files in `components/ui` are your code. When a component needs a new look, add a variant to its existing `cva` call instead of choosing classes at each call site.

**Incorrect (any string is accepted, and raw colors bypass the theme):**

```tsx
function StatusBadge({ status }: { status: string }) {
  return (
    <Badge
      className={
        status === "success"
          ? "bg-green-500"
          : status === "warning"
            ? "bg-yellow-500"
            : ""
      }
    >
      {status}
    </Badge>
  )
}
```

**Correct (new variants in the component you own):**

```tsx
// components/ui/badge.tsx: add the two lines, and keep the rest of the generated file
import { cva, type VariantProps } from "class-variance-authority"

const badgeVariants = cva("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", {
  variants: {
    variant: {
      default: "bg-primary text-primary-foreground",
      success: "bg-success text-success-foreground",
      warning: "bg-warning text-warning-foreground",
    },
  },
  defaultVariants: { variant: "default" },
})

// The generated Badge takes its variant prop from here: <Badge variant="success">Paid</Badge>
type BadgeVariant = VariantProps<typeof badgeVariants>["variant"]
// @ts-expect-error "sucess" is not a variant
const typo: BadgeVariant = "sucess"
```

Define `success` and `warning` as theme tokens first (see `style-use-tailwind-theme-extend`).

Reference: [CVA variants](https://cva.style/docs/getting-started/variants)
