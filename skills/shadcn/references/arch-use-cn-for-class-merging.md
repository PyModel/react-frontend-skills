---
title: Use cn() for Safe Class Merging
impact: HIGH
impactDescription: lets a caller's className override the component's classes
tags: arch, cn, tailwind-merge, className, utilities
---

## Use cn() for Safe Class Merging

Join classes with `cn()`. When two utilities set the same property, the order in the generated stylesheet decides, not the order in `className`. `cn()` removes the earlier of two conflicting utilities, so the last one wins.

**Incorrect (`p-2` from the caller loses to `p-6`, and a missing className prints "undefined"):**

```tsx
function Panel({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={`rounded-lg border bg-card p-6 ${className}`} {...props} />
}

<Panel className="p-2" />
```

**Correct (the last conflicting class wins):**

```tsx
import { cn } from "@/lib/utils"

function Panel({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("rounded-lg border bg-card p-6", className)} {...props} />
}

<Panel className="p-2" /> // rounded-lg border bg-card p-2
```

- Pass `className` last, so the caller wins.
- Pass conditions as arguments: `cn("bg-card", isActive && "bg-primary text-primary-foreground")`.
- `init` generates `lib/utils.ts` as a re-export of the `cn` package, and new registry components import `{ cn } from "cn"` directly. Both are the same function. Do not write a second helper from `clsx` and `tailwind-merge`.

Reference: [cn](https://ui.shadcn.com/docs/changelog/2026-09-cn)
