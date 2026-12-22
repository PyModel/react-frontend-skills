---
title: Use Consistent Spacing Scale
impact: MEDIUM
impactDescription: keeps gaps and padding aligned across components
tags: style, spacing, tailwind, consistency, layout
---

## Use Consistent Spacing Scale

Keep the spacing that a shadcn/ui component brings, and use the Tailwind scale with `gap-*` between your own elements. Arbitrary pixel values and one-off margins drift from the rest of the page.

**Incorrect (arbitrary values, and `p-5` is added to the padding of CardHeader):**

```tsx
function ProfileCard({ user }: { user: User }) {
  return (
    <Card className="p-5">
      <CardHeader className="flex gap-[14px]">
        <Avatar className="mt-[3px] h-12 w-12" />
        <div>
          <CardTitle className="mb-[6px]">{user.name}</CardTitle>
          <CardDescription className="mt-[10px]">{user.email}</CardDescription>
        </div>
      </CardHeader>
    </Card>
  )
}
```

**Correct (Card owns its padding, `gap-*` separates the children):**

```tsx
function ProfileCard({ user }: { user: User }) {
  return (
    <Card>
      <CardHeader className="flex items-center gap-4">
        <Avatar className="size-12">
          <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col gap-1">
          <CardTitle>{user.name}</CardTitle>
          <CardDescription>{user.email}</CardDescription>
        </div>
      </CardHeader>
    </Card>
  )
}
```

- Use `size="sm"` on `Card` for a compact card, not a smaller padding class.
- Prefer `flex flex-col gap-*` to `space-y-*`: the gap also works when the items wrap or when one is hidden.
- One step of the scale is `--spacing`, 0.25rem by default: `gap-4` is 1rem.

Reference: [Tailwind gap](https://tailwindcss.com/docs/gap) · [shadcn/ui Card](https://ui.shadcn.com/docs/components/card)
