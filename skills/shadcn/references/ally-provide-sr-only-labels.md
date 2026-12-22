---
title: Provide Screen Reader Labels for Icon Buttons
impact: CRITICAL
impactDescription: gives icon-only buttons a name that assistive technology can announce
tags: ally, sr-only, screen-readers, icons, labels
---

## Provide Screen Reader Labels for Icon Buttons

An icon-only button has no text, so it has no accessible name: a screen reader says only "button", and voice control cannot target it. Add an `sr-only` text or an `aria-label` that names the action.

**Incorrect (icon button without an accessible name):**

```tsx
import { XIcon } from "lucide-react"

function CloseButton({ onClose }: { onClose: () => void }) {
  return (
    <Button variant="ghost" size="icon" onClick={onClose}>
      <XIcon />
    </Button>
  )
}
```

**Correct (visually hidden text):**

```tsx
import { XIcon } from "lucide-react"

function CloseButton({ onClose }: { onClose: () => void }) {
  return (
    <Button variant="ghost" size="icon" onClick={onClose}>
      <XIcon />
      <span className="sr-only">Close</span>
    </Button>
  )
}
```

**Alternative (aria-label):**

```tsx
<Button variant="ghost" size="icon" onClick={onClose} aria-label="Close">
  <XIcon />
</Button>
```

In a list, name the object too: `aria-label={`Remove ${item.name}`}`. A `Tooltip` does not replace the label.

Reference: [WCAG 2.2 name, role, value](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html) · [Tailwind sr-only](https://tailwindcss.com/docs/display#screen-reader-only)
