---
title: Use CSS Variables for Theme Colors
impact: HIGH
impactDescription: a theme change reaches every component
tags: style, css-variables, theming, dark-mode, colors
---

## Use CSS Variables for Theme Colors

Use the token classes (`bg-primary`, `text-muted-foreground`) and not palette classes (`bg-blue-600`, `text-gray-500`). A palette color stays the same when the theme or the mode changes.

**Incorrect (these colors ignore the theme and need a dark variant each):**

```tsx
function PlanCard({ plan }: { plan: Plan }) {
  return (
    <Card className="border-gray-200 bg-white dark:bg-gray-800">
      <CardHeader>
        <CardTitle className="text-gray-900 dark:text-white">{plan.name}</CardTitle>
        <CardDescription className="text-gray-500">{plan.summary}</CardDescription>
      </CardHeader>
    </Card>
  )
}
```

**Correct (the components already use the tokens; add one only to change a role):**

```tsx
function PlanCard({ plan }: { plan: Plan }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{plan.name}</CardTitle>
        <CardDescription>{plan.summary}</CardDescription>
      </CardHeader>
      {plan.expired && <CardContent className="text-destructive">This plan has expired.</CardContent>}
    </Card>
  )
}
```

**Tokens come in pairs:** `bg-X text-X-foreground` for `card`, `popover`, `primary`, `secondary`, `muted` and `accent`. `background` pairs with `foreground`. `destructive`, `border`, `input` and `ring` stand alone.

Reference: [shadcn/ui theming](https://ui.shadcn.com/docs/theming)
