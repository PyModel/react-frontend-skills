---
title: Prevent Hydration Mismatch Without Flickering
impact: MEDIUM
impactDescription: avoids visual flicker and hydration errors
tags: rendering, ssr, hydration, localStorage, flicker
---

## Prevent Hydration Mismatch Without Flickering

When rendered output depends on `localStorage`, avoid both SSR breakage and post-hydration flickering with an inline script that updates the DOM before the browser paints the content. Put the script before the content: the browser can paint what it has parsed before it reaches a later script. A value in a cookie needs no script, because the server can read it.

**Incorrect (breaks SSR):**

```tsx
function ThemeWrapper({ children }: { children: ReactNode }) {
  // localStorage is not available on server - throws error
  const theme = localStorage.getItem('theme') || 'light'
  
  return (
    <div className={theme}>
      {children}
    </div>
  )
}
```

Server-side rendering will fail because `localStorage` is undefined.

**Incorrect (visual flickering):**

```tsx
function ThemeWrapper({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState('light')
  
  useEffect(() => {
    // Runs after hydration - causes visible flash
    const stored = localStorage.getItem('theme')
    if (stored) {
      setTheme(stored)
    }
  }, [])
  
  return (
    <div className={theme}>
      {children}
    </div>
  )
}
```

Component first renders with default value (`light`), then updates after hydration, causing a visible flash of incorrect content.

**Correct (no flicker, no hydration mismatch):**

```tsx
function ThemeWrapper({ children }: { children: ReactNode }) {
  return (
    <div suppressHydrationWarning>
      <script
        dangerouslySetInnerHTML={{
          __html: `
            try {
              document.currentScript.parentElement.className =
                localStorage.getItem('theme') || 'light';
            } catch (e) {}
          `,
        }}
      />
      {children}
    </div>
  )
}
```

The script runs when the browser parses the start of the element, so `children` never paint with the wrong class. React reports the class the script added as an attribute mismatch ("some attributes of the server rendered HTML didn't match"). `suppressHydrationWarning` marks that one element's mismatch as expected; React keeps the script's class. Use this pattern for themes and display preferences. With a Content Security Policy, give the script a `nonce`.
