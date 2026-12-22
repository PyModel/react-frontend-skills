---
title: Isolate Component Variants from Base Styles
impact: MEDIUM
impactDescription: a class that every variant needs cannot be forgotten in one of them
tags: arch, variants, isolation, cva, separation-of-concerns
---

## Isolate Component Variants from Base Styles

In a component of your own, put the classes that every variant shares in the first argument of `cva`. Put only the differences in `variants`, and pass `className` last through `cn`.

**Incorrect (each branch sets a border color, but no class sets the border width, so no border shows):**

```tsx
function AlertBanner({ type, children }: { type: "info" | "error"; children: React.ReactNode }) {
  return (
    <div
      className={`rounded-lg p-4 ${
        type === "info"
          ? "border-primary/20 bg-primary/5 text-foreground"
          : "border-destructive/20 bg-destructive/5 text-destructive"
      }`}
    >
      {children}
    </div>
  )
}
```

**Correct (shared classes once, differences in variants):**

```tsx
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const alertBannerVariants = cva("rounded-lg border p-4", {
  variants: {
    type: {
      info: "border-primary/20 bg-primary/5 text-foreground",
      error: "border-destructive/20 bg-destructive/5 text-destructive",
    },
  },
  defaultVariants: { type: "info" },
})

function AlertBanner({
  type,
  className,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertBannerVariants>) {
  return <div className={cn(alertBannerVariants({ type }), className)} {...props} />
}
```

Reference: [CVA variants](https://cva.style/docs/getting-started/variants)
