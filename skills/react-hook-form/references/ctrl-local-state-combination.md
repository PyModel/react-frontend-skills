---
title: Combine Local State with useController for UI-Only State
impact: MEDIUM
impactDescription: keeps display state out of the submitted data and isDirty
tags: ctrl, useController, local-state, ui-state
---

## Combine Local State with useController for UI-Only State

Keep only the data that you submit in the form. State that belongs to the display, such as an open menu or a visible preview, goes into `useState` next to `useController`.

**Incorrect (the preview toggle is submitted, and it makes the form dirty):**

```tsx
type ContactValues = { phone: { number: string; showPreview: boolean } }

function PhoneInput({ control }: { control: Control<ContactValues> }) {
  const { field } = useController({ name: 'phone', control })

  return (
    <div>
      <input
        aria-label="Phone"
        value={field.value.number}
        onChange={(e) => field.onChange({ ...field.value, number: e.target.value })}
      />
      <input
        aria-label="Show preview"
        type="checkbox"
        checked={field.value.showPreview}
        onChange={(e) => field.onChange({ ...field.value, showPreview: e.target.checked })}
      />
      {field.value.showPreview && <p>{formatPhone(field.value.number)}</p>}
    </div>
  )
}
```

**Correct (separate UI state from form state):**

```tsx
type ContactValues = { phone: string }

function PhoneInput({ control }: { control: Control<ContactValues> }) {
  const { field } = useController({ name: 'phone', control })
  const [showPreview, setShowPreview] = useState(false)

  return (
    <div>
      <input aria-label="Phone" {...field} />
      <input
        aria-label="Show preview"
        type="checkbox"
        checked={showPreview}
        onChange={(e) => setShowPreview(e.target.checked)}
      />
      {showPreview && <p>{formatPhone(field.value)}</p>}
    </div>
  )
}
```

Do not put the formatted text into the input itself: the next keystroke writes it back into the form (see `integ-value-transform`).

Reference: [useController](https://react-hook-form.com/docs/usecontroller)
