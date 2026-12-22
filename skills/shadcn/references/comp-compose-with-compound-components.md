---
title: Compose with Compound Component Patterns
impact: MEDIUM
impactDescription: new layouts need new markup, not new props
tags: comp, compound-components, composition, api-design, patterns
---

## Compose with Compound Component Patterns

Build your own components like shadcn/ui: small parts that the caller arranges as children. Do not add a prop for each piece of content. When parts need shared state, put it in a context.

**Incorrect (each new layout needs another prop):**

```tsx
interface SettingCardProps {
  title: string
  description?: string
  badge?: string
  showFooter?: boolean
  renderFooter?: () => React.ReactNode
  disabled?: boolean
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}

function SettingCard({ title, description, badge, showFooter, renderFooter, disabled, checked, onCheckedChange }: SettingCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {badge && <Badge>{badge}</Badge>}
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <Switch disabled={disabled} checked={checked} onCheckedChange={onCheckedChange} />
      </CardContent>
      {showFooter && <CardFooter>{renderFooter?.()}</CardFooter>}
    </Card>
  )
}
```

**Correct (parts and children, shared state in a context):**

```tsx
const SettingDisabledContext = createContext(false)

function Setting({ disabled = false, ...props }: React.ComponentProps<typeof Card> & { disabled?: boolean }) {
  return (
    <SettingDisabledContext value={disabled}>
      <Card data-disabled={disabled || undefined} {...props} />
    </SettingDisabledContext>
  )
}

function SettingSwitch({ disabled, ...props }: React.ComponentProps<typeof Switch>) {
  const settingDisabled = useContext(SettingDisabledContext)
  return <Switch disabled={settingDisabled || disabled} {...props} />
}

function NotificationSetting({ locked, ...switchProps }: { locked: boolean } & React.ComponentProps<typeof SettingSwitch>) {
  return (
    <Setting disabled={locked}>
      <CardHeader>
        <CardTitle>
          Notifications <Badge>Beta</Badge>
        </CardTitle>
        <CardAction>
          <SettingSwitch aria-label="Notifications" {...switchProps} />
        </CardAction>
      </CardHeader>
    </Setting>
  )
}
```

Pass a single value, as here, or a stable object. `value={{ disabled }}` is a new object in each render, and every part that reads the context renders again. React Compiler prevents this, plain React does not.

Disable the control itself. `pointer-events-none` on a wrapper stops the mouse, but the keyboard still toggles the switch.

Reference: [React - passing JSX as children](https://react.dev/learn/passing-props-to-a-component#passing-jsx-as-children) · [shadcn/ui component composition](https://ui.shadcn.com/docs/changelog/2026-04-component-composition)
