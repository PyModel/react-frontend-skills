---
title: Let Your Components Render as Another Element
impact: MEDIUM
impactDescription: one styled component for a span, a link or a button
tags: comp, slot, asChild, render, composition
---

## Let Your Components Render as Another Element

When callers need your component as a link or a button, do not add an `href` prop or a second component. Use the same mechanism as the project's shadcn/ui components: `Slot` with `asChild` for Radix, `useRender` with `render` for Base UI. Both merge the class names, props and refs into the caller's element.

**Incorrect (each new element needs a branch, and the props of the link are lost):**

```tsx
function Tag({ href, className, children }: { href?: string; className?: string; children: React.ReactNode }) {
  const classes = cn("rounded-md bg-muted px-2 py-1 text-sm", className)
  if (href) return <a href={href} className={classes}>{children}</a>
  return <span className={classes}>{children}</span>
}
```

**Correct (Base UI):**

```tsx
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"

function Tag({ className, render, ...props }: useRender.ComponentProps<"span">) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">({ className: cn("rounded-md bg-muted px-2 py-1 text-sm", className) }, props),
    render,
  })
}

<Tag render={<Link href="/tags/react" />}>React</Tag>
```

**Correct (Radix):**

```tsx
import { Slot } from "radix-ui"

function Tag({ className, asChild = false, ...props }: React.ComponentProps<"span"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"
  return <Comp className={cn("rounded-md bg-muted px-2 py-1 text-sm", className)} {...props} />
}

<Tag asChild>
  <Link href="/tags/react">React</Link>
</Tag>
```

Reference: [Base UI useRender](https://base-ui.com/react/utils/use-render) · [Radix Slot](https://www.radix-ui.com/primitives/docs/utilities/slot)
