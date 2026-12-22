---
title: Preserve the Primitive's Compound Structure
impact: CRITICAL
impactDescription: a part outside its parent throws or loses its keyboard and ARIA behavior
tags: arch, radix, base-ui, primitives, compound-components, structure
---

## Preserve the Primitive's Compound Structure

The parts of a shadcn/ui component share state through React context. Render each part inside its parent, and let the root decide when the content is open.

**Incorrect (DialogContent outside Dialog throws when it renders):**

```tsx
function SettingsDialog({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button onClick={() => setOpen(true)}>Settings</Button>
      {open && <DialogContent>{children}</DialogContent>}
    </>
  )
}
```

**Correct (the root owns the open state, and the content has a title):**

```tsx
function SettingsDialog({ children }: { children: React.ReactNode }) {
  return (
    <Dialog>
      <DialogTrigger>Settings</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  )
}
```

**Required structure:**

- `Dialog`, `Sheet`, `Drawer`: trigger and content inside the root, and always a `*Title` in the content. Add `className="sr-only"` to hide it.
- `Tabs`: `TabsTrigger` inside `TabsList`. `TabsContent` is a sibling of `TabsList`.
- `Select`, `DropdownMenu`, `ContextMenu`, `Command`: items and labels inside their `*Group`. A `SelectLabel` outside its group throws, and in Base UI a `DropdownMenuLabel` too.

Reference: [shadcn/ui Dialog](https://ui.shadcn.com/docs/components/dialog) · [Component composition](https://ui.shadcn.com/docs/changelog/2026-04-component-composition)
