---
title: Prefer Native Methods Over Lodash
impact: LOW-MEDIUM
impactDescription: no dependency, no bundle weight, exact types
tags: runtime, lodash, arrays, bundle, structuredClone
---

## Prefer Native Methods Over Lodash

The language covers most of what Lodash was used for. Native methods add nothing to the bundle and keep precise types. `import _ from 'lodash'` ships the complete CommonJS library, and so does `import { uniq } from 'lodash'` unless the bundler rewrites it, as Next.js does.

**Incorrect (the whole library for built-in operations):**

```typescript
import _ from 'lodash'

const activeUsers = _.filter(users, (user) => user.isActive)
const roles = _.uniq(_.map(users, 'role'))
const byRole = _.groupBy(users, 'role')
const newestFirst = _.orderBy(orders, 'createdAt', 'desc')
const copy = _.cloneDeep(settings)
```

**Correct (native):**

```typescript
const activeUsers = users.filter((user) => user.isActive)
const roles = [...new Set(users.map((user) => user.role))]
const byRole = Object.groupBy(users, (user) => user.role)
const newestFirst = orders.toSorted((a, b) => b.createdAt - a.createdAt)
const copy = structuredClone(settings)
```

**Differences to handle:**
- Lodash accepts `null` and `undefined` as an empty list; native methods throw. Write `(users ?? []).filter(...)`.
- `Object.groupBy` types each group as possibly missing, which is correct. Use `Map.groupBy` for keys that are not strings.
- `structuredClone` throws on functions and drops class prototypes.

**Lodash is still useful for** `debounce` and `throttle`, `isEqual`, and `merge`. Import one function: `import debounce from 'lodash/debounce'`.

Reference: [MDN Object.groupBy](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/groupBy) · [MDN structuredClone](https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone)
