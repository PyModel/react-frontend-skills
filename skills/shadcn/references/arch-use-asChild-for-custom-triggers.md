---
title: Use the Generated Primitive's Composition API
impact: CRITICAL
impactDescription: avoids nested buttons, and props that the project's primitive library ignores
tags: arch, radix, base-ui, asChild, render, composition, triggers
---

## Use the Generated Primitive's Composition API

A trigger renders its own `<button>`. To use your own element, tell the trigger to render as that element. The prop depends on the primitive library of the project: read `base` from `npx shadcn@latest info`, or look at the imports in `components/ui`.

- **Base UI** (`@base-ui/react`, the default for new projects): `render`
- **Radix** (`radix-ui`): `asChild`
- **React Aria** and **UI SDK**: read `npx shadcn@latest docs <component>` first

**Incorrect (a button inside a button is invalid HTML):**

```tsx
<DropdownMenuTrigger>
  <Button variant="ghost">Account</Button>
</DropdownMenuTrigger>
```

**Correct (Base UI):**

```tsx
<DropdownMenuTrigger render={<Button variant="ghost" />}>
  Account
</DropdownMenuTrigger>
```

**Correct (Radix):**

```tsx
<DropdownMenuTrigger asChild>
  <Button variant="ghost">Account</Button>
</DropdownMenuTrigger>
```

A component of your own in this position must spread its props and `ref` onto the element. If it does not render a `<button>`, set `nativeButton={false}` on the Base UI trigger.

**A link that looks like a button:** in Base UI, `Button` always sets `role="button"`, so `<Button render={<a />}>` is announced as a button. Style the link instead. In Radix, `<Button asChild>` keeps the link role.

```tsx
// Base UI
<Link href="/docs" className={buttonVariants({ variant: "outline" })}>Read the docs</Link>
```

```tsx
// Radix
<Button asChild variant="outline">
  <Link href="/docs">Read the docs</Link>
</Button>
```

Reference: [Base UI button as link](https://ui.shadcn.com/docs/components/base/button#as-link) · [Radix dropdown menu](https://ui.shadcn.com/docs/components/radix/dropdown-menu) · [Base UI dropdown menu](https://ui.shadcn.com/docs/components/base/dropdown-menu)
