---
title: Choose Correct Array Parser Format
impact: MEDIUM
impactDescription: the server that reads the URL receives a list, not one joined string
tags: parser, parseAsArrayOf, parseAsNativeArrayOf, arrays, url-format
---

## Choose Correct Array Parser Format

nuqs has two array formats. The hooks and loaders read both. The choice matters when other code reads the same URL.

**Incorrect (a backend that reads repeated keys gets one string, `'react,nextjs'`):**

```tsx
'use client'
import { useQueryState, parseAsArrayOf, parseAsString } from 'nuqs'

export default function TagFilter() {
  const [tags, setTags] = useQueryState(
    'tags',
    parseAsArrayOf(parseAsString).withDefault([])
  )
  // URL: ?tags=react,nextjs

  return <button onClick={() => setTags(t => [...t, 'new-tag'])}>{tags.join(', ')}</button>
}
```

**Correct (match backend expectations):**

```tsx
'use client'
import { useQueryState, parseAsNativeArrayOf, parseAsString } from 'nuqs'

export default function TagFilter() {
  const [tags, setTags] = useQueryState(
    'tag', // Note: singular key name
    parseAsNativeArrayOf(parseAsString) // the default is [] already
  )
  // URL: ?tag=react&tag=nextjs
  // searchParams.getAll('tag') is ['react', 'nextjs']

  return (
    <div>
      Tags: {tags.join(', ')}
      <button onClick={() => setTags(t => [...t, 'new-tag'])}>Add</button>
    </div>
  )
}
```

**When to use each:**

| Format | URL Example | Use When |
|--------|-------------|----------|
| `parseAsArrayOf` | `?ids=1,2,3` | Only nuqs reads the URL, or the backend splits on the separator |
| `parseAsNativeArrayOf` | `?tag=a&tag=b` | The reader uses `URLSearchParams.getAll()`, Next.js `searchParams` or HTML form encoding |

PHP needs brackets in the key: `useQueryState('tag[]', parseAsNativeArrayOf(parseAsString))`.

Reference: [nuqs Array Parsers](https://nuqs.dev/docs/parsers/built-in#arrays)
