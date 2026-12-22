---
title: Preserve the Primitive's ARIA Attributes
impact: CRITICAL
impactDescription: lets a screen reader announce state and relationships
tags: ally, aria, radix, base-ui, screen-readers, accessibility
---

## Preserve the Primitive's ARIA Attributes

The primitives set roles, states and relationships, and keep them in sync. Use the component instead of rebuilding it, and do not override the `role`, `id` or `aria-*` props that it sets.

**Incorrect (no expanded state and no link between button and panel):**

```tsx
function Faq({ items }: { items: FaqEntry[] }) {
  const [openId, setOpenId] = useState<string | null>(null)

  return (
    <div>
      {items.map((item) => (
        <div key={item.id}>
          <button onClick={() => setOpenId(openId === item.id ? null : item.id)}>
            {item.question}
          </button>
          {openId === item.id && <div>{item.answer}</div>}
        </div>
      ))}
    </div>
  )
}
```

**Correct (the primitive sets `aria-expanded`, `aria-controls`, `aria-labelledby` and `role="region"`):**

```tsx
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

function Faq({ items }: { items: FaqEntry[] }) {
  return (
    <Accordion>
      {items.map((item) => (
        <AccordionItem key={item.id} value={item.id}>
          <AccordionTrigger>{item.question}</AccordionTrigger>
          <AccordionContent>{item.answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
```

This is Base UI. In a Radix project, write `<Accordion type="single" collapsible>`.

Add only what the primitive cannot know: an accessible name (`aria-label`, a `*Title`) and `aria-invalid` on a control with an error.

Reference: [Base UI accessibility](https://base-ui.com/react/overview/accessibility) · [Radix accessibility](https://www.radix-ui.com/primitives/docs/overview/accessibility)
