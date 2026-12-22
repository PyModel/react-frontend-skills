---
title: Import Primitives from the Unified radix-ui Package
impact: LOW-MEDIUM
impactDescription: one version of each primitive instead of two
tags: shadcn, radix, imports, dependencies
---

## Import Primitives from the Unified radix-ui Package

In a Radix project, generated components import from `radix-ui`. That package pins an exact version of every `@radix-ui/react-*` package. A single package that you add next to it can resolve to another version, and then the app ships two copies that do not share a context.

**Incorrect (two sources, so Dialog can be installed twice):**

```tsx
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { Tooltip as TooltipPrimitive } from "radix-ui"
```

**Correct (one source):**

```tsx
import { Dialog as DialogPrimitive, Tooltip as TooltipPrimitive } from "radix-ui"
```

**Notes:**

- The entry re-exports every primitive. In Next.js, add `radix-ui` to `experimental.optimizePackageImports`, because it is not in the default list.
- Base UI projects import one primitive per path instead: `import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"`.

Reference: [Unified Radix UI package](https://ui.shadcn.com/docs/changelog/2026-02-radix-ui)
