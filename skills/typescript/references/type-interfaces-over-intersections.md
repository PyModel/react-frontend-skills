---
title: Prefer Interfaces Over Type Intersections
impact: MEDIUM
impactDescription: property conflicts are errors instead of silent never, and relationships are cached
tags: type, interfaces, intersections, compilation, performance
---

## Prefer Interfaces Over Type Intersections

`interface X extends A, B` creates one flat object type and reports conflicting properties where you declare it. An intersection merges the members without an error, and a conflict becomes `never` at the place of use. The compiler also caches relationships between interfaces, but not those of an intersection as a whole.

**Incorrect (the conflict on `id` becomes a silent `never`):**

```typescript
interface Entity { id: string }
interface LegacyRow { id: number; row: number }

type ImportedUser = Entity & LegacyRow & { name: string }

declare const user: ImportedUser
const id: never = user.id
```

**Correct (the conflict is reported at the declaration):**

```typescript
interface Entity { id: string }
interface LegacyRow { id: number; row: number }

// @ts-expect-error TS2320: 'id' has different types in Entity and LegacyRow
interface BrokenUser extends Entity, LegacyRow {}

interface ImportedUser extends Entity, Omit<LegacyRow, 'id'> {
  name: string
}
```

**Use an intersection when:**
- One side is a union or a type parameter: an interface cannot extend those
- You brand a primitive (`string & { ... }`)
- It is a one-off combination

Reference: [TypeScript Performance Wiki](https://github.com/microsoft/TypeScript/wiki/Performance#preferring-interfaces-over-intersections)
