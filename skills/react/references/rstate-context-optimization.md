---
title: Split Context to Prevent Unnecessary Re-renders
impact: MEDIUM
impactDescription: reduces re-renders from context changes
tags: state, context, optimization, splitting
---

## Split Context to Prevent Unnecessary Re-renders

Every component that reads a context re-renders when the context value changes, even if it uses only one field. Split a context by how its values change, so that components subscribe only to what they need.

**Incorrect (single context with multiple values):**

```typescript
const AppContext = createContext({
  user: null,
  theme: 'light',
  notifications: []
})

function ThemeButton() {
  const { theme } = useContext(AppContext)
  // Re-renders when user or notifications change!
  return <button className={theme}>Toggle</button>
}
```

**Correct (split contexts):**

```typescript
const UserContext = createContext<User | null>(null)
const ThemeContext = createContext<'light' | 'dark'>('light')
const NotificationContext = createContext<Notification[]>([])

function ThemeButton() {
  const theme = useContext(ThemeContext)
  // Only re-renders when theme changes
  return <button className={theme}>Toggle</button>
}

function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [notifications, setNotifications] = useState<Notification[]>([])

  return (
    <UserContext value={user}>
      <ThemeContext value={theme}>
        <NotificationContext value={notifications}>
          {children}
        </NotificationContext>
      </ThemeContext>
    </UserContext>
  )
}
```

**Correct (stable value when a context must hold an object):**

```typescript
type Session = { user: User | null; signOut: () => void }
const SessionContext = createContext<Session | null>(null)

function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)

  // Without useMemo, each provider render creates a new object
  // and re-renders every consumer. React Compiler does this for you.
  const session = useMemo(() => ({ user, signOut: () => setUser(null) }), [user])

  return <SessionContext value={session}>{children}</SessionContext>
}
```

**Note:** `useMemo` around a value read from context does not stop the re-render. The component has already re-rendered at that point.

Reference: [Optimizing re-renders](https://react.dev/reference/react/useContext#optimizing-re-renders-when-passing-objects-and-functions)
