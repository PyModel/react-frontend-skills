---
title: Preserve Keyboard Navigation Patterns
impact: CRITICAL
impactDescription: lets users who do not use a mouse operate every component
tags: ally, keyboard, navigation, radix, base-ui, arrow-keys
---

## Preserve Keyboard Navigation Patterns

Tabs, menus and comboboxes have keyboard behavior that users expect. The primitives implement it. Do not rebuild them from `div`s, and do not stop key events or replace the trigger element with one that cannot take focus.

**Incorrect (the tabs cannot take focus, so no key reaches them):**

```tsx
function SettingsTabs({ tabs }: { tabs: TabEntry[] }) {
  const [active, setActive] = useState(0)

  return (
    <div>
      <div className="flex gap-2">
        {tabs.map((tab, index) => (
          <div key={tab.id} onClick={() => setActive(index)} className={cn(active === index && "border-b-2")}>
            {tab.label}
          </div>
        ))}
      </div>
      <div>{tabs[active]?.content}</div>
    </div>
  )
}
```

**Correct (shadcn/ui Tabs):**

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

function SettingsTabs({ tabs }: { tabs: TabEntry[] }) {
  return (
    <Tabs defaultValue={tabs[0]?.id}>
      <TabsList>
        {tabs.map((tab) => (
          <TabsTrigger key={tab.id} value={tab.id}>
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map((tab) => (
        <TabsContent key={tab.id} value={tab.id}>
          {tab.content}
        </TabsContent>
      ))}
    </Tabs>
  )
}
```

**What the keys do (write tests for the base that the project uses):**

| Component | Keys | Difference |
|---|---|---|
| Tabs | Left/Right, Home/End move the focus | Radix also selects the tab. Base UI selects on Enter or Space, unless `TabsList` has `activateOnFocus` |
| Menu | Enter opens, Up/Down move, Escape closes and returns to the trigger | Base UI wraps at the ends. Radix stops, unless `DropdownMenuContent` has `loop` |
| Accordion | Enter or Space toggles | Radix also moves between the headers with Up/Down |

Reference: [WAI-ARIA patterns](https://www.w3.org/WAI/ARIA/apg/patterns/)
