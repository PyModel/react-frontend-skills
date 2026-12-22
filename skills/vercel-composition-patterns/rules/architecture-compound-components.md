---
title: Use Compound Components
impact: HIGH
impactDescription: enables flexible composition without prop drilling
tags: composition, compound-components, architecture
---

## Use Compound Components

Structure complex components as compound components with a shared context. Each
subcomponent accesses shared state via context, not props. Consumers compose the
pieces they need.

**Incorrect (monolithic component with render props):**

```tsx
function Composer({
  renderHeader,
  renderFooter,
  renderActions,
  showAttachments,
  showFormatting,
  showEmojis,
}: Props) {
  return (
    <form>
      {renderHeader?.()}
      <Input />
      {showAttachments && <Attachments />}
      {renderFooter ? (
        renderFooter()
      ) : (
        <Footer>
          {showFormatting && <Formatting />}
          {showEmojis && <Emojis />}
          {renderActions?.()}
        </Footer>
      )}
    </form>
  )
}
```

**Correct (compound components with shared context):**

```tsx
const ComposerContext = createContext<ComposerContextValue | null>(null)

function useComposer() {
  const context = use(ComposerContext)
  if (!context) throw new Error('Composer parts must be inside Composer.Provider')
  return context
}

function ComposerProvider({
  children,
  state,
  actions,
  meta,
}: ComposerContextValue & { children: React.ReactNode }) {
  // A new object here would re-render every consumer. React Compiler does this for you
  const value = useMemo(() => ({ state, actions, meta }), [state, actions, meta])
  return <ComposerContext value={value}>{children}</ComposerContext>
}

function ComposerFrame({ children }: { children: React.ReactNode }) {
  // Without an action, Enter in the input reloads the page
  return <form action={useComposer().actions.submit}>{children}</form>
}

function ComposerInput({ placeholder }: { placeholder?: string }) {
  const {
    state,
    actions: { update },
    meta: { inputRef },
  } = useComposer()
  return (
    <TextInput
      ref={inputRef}
      placeholder={placeholder}
      value={state.input}
      onChangeText={(text) => update((s) => ({ ...s, input: text }))}
    />
  )
}

function ComposerSubmit() {
  return <Button type="submit">Send</Button>
}

// Export as compound component
const Composer = {
  Provider: ComposerProvider,
  Frame: ComposerFrame,
  Input: ComposerInput,
  Submit: ComposerSubmit,
  Header: ComposerHeader,
  Footer: ComposerFooter,
  Attachments: ComposerAttachments,
  Formatting: ComposerFormatting,
  Emojis: ComposerEmojis,
}
```

**Usage:**

```tsx
<Composer.Provider state={state} actions={actions} meta={meta}>
  <Composer.Frame>
    <Composer.Header />
    <Composer.Input />
    <Composer.Footer>
      <Composer.Formatting />
      <Composer.Submit />
    </Composer.Footer>
  </Composer.Frame>
</Composer.Provider>
```

Consumers explicitly compose exactly what they need. No hidden conditionals. And the state, actions and meta are dependency-injected by a parent provider, allowing multiple usages of the same component structure.
