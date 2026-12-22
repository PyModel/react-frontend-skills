---
title: Maintain Focus Management in Modals
impact: CRITICAL
impactDescription: keeps keyboard users inside the open modal and returns them to where they were
tags: ally, focus, modals, keyboard, dialog
---

## Maintain Focus Management in Modals

`Dialog`, `AlertDialog` and `Sheet` move the focus into the content, keep Tab inside it, close on Escape, and give the focus back to their trigger. A modal built from `div`s does none of this.

**Incorrect (Tab reaches the page behind, Escape does nothing, the focus stays outside):**

```tsx
function EditModal({ open, onClose, children }: { open: boolean; onClose: () => void; children: React.ReactNode }) {
  if (!open) return null

  return (
    <div className="fixed inset-0 bg-black/50" onClick={onClose}>
      <div className="fixed top-1/2 left-1/2 -translate-1/2 rounded-lg bg-background p-6">
        <button onClick={onClose}>Close</button>
        {children}
      </div>
    </div>
  )
}
```

**Correct (the primitive manages the focus):**

```tsx
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

function EditProfile() {
  return (
    <Dialog>
      <DialogTrigger>Edit profile</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit profile</DialogTitle>
        </DialogHeader>
        <ProfileForm />
      </DialogContent>
    </Dialog>
  )
}
```

- **No `DialogTrigger`:** Base UI gives the focus back to the element that had it. Radix leaves it on `<body>`: give it back yourself (see `state-use-controlled-dialog-state`).
- **`Drawer`:** in a Base UI project the drawer itself gets the focus. In a Radix project (Vaul) the focus stays on the trigger, behind the overlay: set `autoFocus` on `Drawer`.
- **Another element:** use `initialFocus` and `finalFocus` on the Base UI content, or `onOpenAutoFocus` and `onCloseAutoFocus` on the Radix content.

Reference: [WAI-ARIA dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
