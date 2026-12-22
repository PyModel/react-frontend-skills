---
title: Use Modern String Methods
impact: LOW
impactDescription: states the intent and avoids off-by-one and truncation bugs
tags: runtime, strings, startsWith, padStart, replaceAll
---

## Use Modern String Methods

`startsWith`, `endsWith`, `includes`, `padStart`, `replaceAll` and `at` say what the code does. The manual versions hide mistakes in offsets.

**Incorrect (truncates every id above 999999, and counts characters by hand):**

```typescript
function formatOrderId(id: number): string {
  return ('000000' + id).slice(-6) // 1234567 becomes '234567'
}

function isSecure(url: string): boolean {
  return url.substring(0, 8) === 'https://'
}
```

**Correct (longer ids are kept, no offsets):**

```typescript
function formatOrderId(id: number): string {
  return String(id).padStart(6, '0')
}

function isSecure(url: string): boolean {
  return url.startsWith('https://')
}
```

**Also useful:**

```typescript
const path = 'a/b/c'.replaceAll('/', '.') // every match, no regex to escape
const lastSegment = 'a/b/c'.split('/').at(-1) // string | undefined
```

**Use a regular expression for** case-insensitive checks, alternatives (`/\.(jpe?g|png|webp)$/i`) and captures. Use `new URL(value)` to inspect a URL, and a sanitizer or your framework to escape HTML, not a chain of `replaceAll`.

Reference: [MDN String](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String)
