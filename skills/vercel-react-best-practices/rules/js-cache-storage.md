---
title: Cache Storage API Calls
impact: LOW-MEDIUM
impactDescription: reduces expensive I/O
tags: javascript, localStorage, storage, caching, performance
---

## Cache Storage API Calls

`localStorage`, `sessionStorage`, and `document.cookie` are synchronous and expensive. Cache reads in memory.

**Incorrect (reads storage on every call):**

```typescript
function getTheme() {
  return localStorage.getItem('theme') ?? 'light'
}
// Called 10 times = 10 storage reads
```

**Correct (Map cache):**

```typescript
const storageCache = new Map<string, string | null>()

function getLocalStorage(key: string) {
  if (!storageCache.has(key)) {
    storageCache.set(key, localStorage.getItem(key))
  }
  return storageCache.get(key)
}

function setLocalStorage(key: string, value: string) {
  localStorage.setItem(key, value)  // can throw: see client-localstorage-schema
  storageCache.set(key, value)  // keep cache in sync
}
```

Use a Map (not a hook) so it works everywhere: utilities, event handlers, not just React components.

**Cookie caching:**

```typescript
const cookieCache = new Map<string, string>()

function getCookie(name: string) {
  if (cookieCache.size === 0) {
    for (const cookie of document.cookie.split('; ')) {
      const at = cookie.indexOf('=')  // the value can contain '=' too
      cookieCache.set(cookie.slice(0, at), cookie.slice(at + 1))
    }
  }
  return cookieCache.get(name)
}
```

**Important (invalidate on external changes):**

Other tabs, `Set-Cookie` responses, and `document.cookie` writes bypass the cache:

```typescript
window.addEventListener('storage', (e) => {
  if (e.key) storageCache.delete(e.key)
  else storageCache.clear()  // key is null after localStorage.clear()
})

// Secure contexts only. Fires for scripts and Set-Cookie, but not for HttpOnly cookies
cookieStore.addEventListener('change', () => cookieCache.clear())
```
