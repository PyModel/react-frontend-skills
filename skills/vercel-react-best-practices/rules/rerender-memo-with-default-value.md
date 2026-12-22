---

title: Extract Default Non-primitive Parameter Value to Constant
impact: MEDIUM
impactDescription: keeps memoized children and hook dependencies stable
tags: rerender, memo, optimization

---

## Extract Default Non-primitive Parameter Value to Constant

An inline default for an optional array, function, or object parameter creates a new instance on every render of the component. `memo()` on the component itself still works, because it compares the props that the parent passed. The new instance breaks what the component does with the value: memoized children and hook dependencies see a change on every render.

Extract the default value into a constant.

**Incorrect (`onClick` is a new function on every render, so `AvatarButton` renders on every hover):**

```tsx
const AvatarButton = memo(function AvatarButton({ onClick }: { onClick: () => void }) {
  return <button onClick={onClick}><img src="/avatar.png" alt="Open profile" /></button>
})

function UserAvatar({ onClick = () => {} }: { onClick?: () => void }) {
  const [hovered, setHovered] = useState(false)
  return (
    <div className={hovered ? 'ring' : ''} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <AvatarButton onClick={onClick} />
    </div>
  )
}
```

**Correct (stable default value):**

```tsx
const NOOP = () => {}

function UserAvatar({ onClick = NOOP }: { onClick?: () => void }) {
  const [hovered, setHovered] = useState(false)
  return (
    <div className={hovered ? 'ring' : ''} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <AvatarButton onClick={onClick} />
    </div>
  )
}
```
