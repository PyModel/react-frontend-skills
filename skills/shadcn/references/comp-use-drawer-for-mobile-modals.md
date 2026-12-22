---
title: Use Drawer for Mobile Modal Interactions
impact: LOW-MEDIUM
impactDescription: a tall form scrolls inside the drawer instead of leaving a phone screen
tags: comp, drawer, mobile, responsive, modal
---

## Use Drawer for Mobile Modal Interactions

For a form or a list of choices, show a `Dialog` on a wide screen and a `Drawer` on a phone. Keep the open state above both, and share the content component. Give both a scroll region: the window can be short too. A short confirmation stays an `AlertDialog` on every screen.

**Incorrect (on a phone a tall form is cut off: DialogContent is centered and does not scroll):**

```tsx
<Dialog>
  <DialogTrigger>Edit profile</DialogTrigger>
  <DialogContent>
    <DialogTitle>Edit profile</DialogTitle>
    <ProfileForm />
  </DialogContent>
</Dialog>
```

**Correct (one state, two containers):**

```tsx
import { useIsMobile } from "@/hooks/use-mobile" // npx shadcn@latest add use-mobile

function EditProfile() {
  const [open, setOpen] = useState(false)
  const isMobile = useIsMobile()

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger>Edit profile</DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Edit profile</DrawerTitle>
          </DrawerHeader>
          <div className="flex-1 overflow-y-auto p-4">
            <ProfileForm onSaved={() => setOpen(false)} />
          </div>
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>Edit profile</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit profile</DialogTitle>
        </DialogHeader>
        <div className="max-h-[70dvh] overflow-y-auto p-1">
          <ProfileForm onSaved={() => setOpen(false)} />
        </div>
      </DialogContent>
    </Dialog>
  )
}
```

In a Radix project set `autoFocus` on `Drawer`, or the focus stays on the trigger.

When the width crosses the breakpoint, React unmounts one container and mounts the other, and the form loses what the user typed. Keep the form state above the switch if that matters.

Reference: [shadcn/ui responsive drawer](https://ui.shadcn.com/docs/components/base/drawer#responsive)
