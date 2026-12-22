---
title: Colocate State with the Components That Use It
impact: LOW-MEDIUM
impactDescription: a change to a panel does not involve a global store
tags: state, colocation, organization, local-state, encapsulation
---

## Colocate State with the Components That Use It

Keep state in the component that uses it. shadcn/ui components already hold their own open, selected and expanded state, so most UI state needs no code at all. Control a component only when something outside must read or change its state.

**Incorrect (the open section of one accordion in a global store):**

```tsx
interface AppStore {
  user: User | null
  openNavSections: string[]
  setOpenNavSections: (sections: string[]) => void
}

function SidebarNav() {
  const { openNavSections, setOpenNavSections } = useAppStore()

  return (
    <Accordion value={openNavSections} onValueChange={(sections) => setOpenNavSections(sections)}>
      <NavSections />
    </Accordion>
  )
}
```

**Correct (the component keeps its own state):**

```tsx
function SidebarNav() {
  return (
    <Accordion defaultValue={["docs"]}>
      <NavSections />
    </Accordion>
  )
}
```

This is Base UI. In a Radix project, write `<Accordion type="single" collapsible defaultValue="docs">`.

**Where state belongs:**

| Used by | Keep it in |
|---|---|
| One component | The component, or the primitive's uncontrolled state |
| Siblings | Their closest common parent (see `state-lift-state-to-appropriate-level`) |
| Distant components | A context or a store |
| A shareable or reloadable view (filters, tab, page) | The URL |
| Data from the server | The query cache |

Reference: [React - choosing the state structure](https://react.dev/learn/choosing-the-state-structure) · [Colocation](https://kentcdodds.com/blog/colocation)
