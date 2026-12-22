---
title: React 19 Ref as a Prop
impact: MEDIUM
impactDescription: plain function components that accept ref like any other prop
tags: react19, refs, context, hooks
---

## React 19 Ref as a Prop

In React 19, `ref` is a regular prop: declare it in the props type and pass it through.
**Correct:**

```tsx
function ComposerInput({ ref, ...props }: Props & { ref?: React.Ref<TextInput> }) {
  return <TextInput ref={ref} {...props} />
}
```

**Context reads:**

At the top level of a component, `use(MyContext)` and `useContext(MyContext)` do the same. Only `use()` can also be called inside a condition or a loop.
