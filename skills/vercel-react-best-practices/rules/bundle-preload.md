---
title: Preload Based on User Intent
impact: MEDIUM
impactDescription: reduces perceived latency
tags: bundle, preload, user-intent, hover
---

## Preload Based on User Intent

Preload heavy bundles before they're needed to reduce perceived latency.

**Example (preload on hover/focus):**

```tsx
function EditorButton({ onClick }: { onClick: () => void }) {
  const preload = () => {
    if (typeof window !== 'undefined') {
      import('./monaco-editor').catch(() => {}) // Only a hint: the click handles a real failure
    }
  }

  return (
    <button
      onMouseEnter={preload}
      onFocus={preload}
      onClick={onClick}
    >
      Open Editor
    </button>
  )
}
```

**Example (preload when feature flag is enabled):**

```tsx
function FlagsProvider({ children, flags }: Props) {
  useEffect(() => {
    if (flags.editorEnabled && typeof window !== 'undefined') {
      import('./monaco-editor').then(mod => mod.init()).catch(reportError)
    }
  }, [flags.editorEnabled])

  return <FlagsContext value={flags}>{children}</FlagsContext>
}
```

In Next.js, the `typeof window !== 'undefined'` check keeps the preloaded module out of the server bundle, if every other import of it has the check or uses `ssr: false`.
