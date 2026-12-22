---
title: Add Explicit Return Types to Exported Functions
impact: MEDIUM
impactDescription: named public contracts, smaller declaration files, less inference work across package boundaries
tags: type, return-types, exports, inference, performance
---

## Add Explicit Return Types to Exported Functions

For exported APIs in declaration-emitting packages, give the return value a named type. A named type is more compact than an expanded anonymous one in the `.d.ts` file, and implementation details cannot leak into the public surface. Do not annotate every local function: inference is usually clearer there.

**Incorrect (the whole inferred shape becomes the public declaration):**

```typescript
export function fetchUserProfile(userId: string) {
  return fetch(`/api/users/${userId}`)
    .then(res => res.json())
    .then(data => ({
      id: data.id as string,
      name: data.name as string,
      createdAt: new Date(data.created_at),
      permissions: data.permissions as Permission[],
    }))
}
// .d.ts: Promise<{ id: string; name: string; createdAt: Date; permissions: Permission[] }>
```

**Correct (named contract at the package boundary):**

```typescript
export interface UserProfile {
  id: string
  name: string
  createdAt: Date
  permissions: Permission[]
}

export async function fetchUserProfile(userId: string): Promise<UserProfile> {
  const res = await fetch(`/api/users/${userId}`)
  return parseUserProfile(await res.json())
}
// .d.ts: Promise<UserProfile>
```

To enforce this in a library, set `isolatedDeclarations: true`. It reports every export whose type needs inference, so tools can emit each declaration file without type-checking its dependencies.

**Use inference when:**
- The function is private or local
- The inferred type is small and stable
- The project does not emit declarations for that boundary

Reference: [TypeScript Performance Wiki](https://github.com/microsoft/TypeScript/wiki/Performance#using-type-annotations) · [isolatedDeclarations](https://www.typescriptlang.org/tsconfig/#isolatedDeclarations)
