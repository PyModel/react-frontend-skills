---
title: Avoid await Inside Loops
impact: HIGH
impactDescription: independent iterations overlap instead of waiting for each other
tags: async, await, loops, concurrency, waterfalls
---

## Avoid await Inside Loops

`await` inside a loop makes each iteration wait for the previous one. When iterations are independent, start them together and await them with `Promise.all()`. When the list can be long, limit the concurrency: an unbounded `Promise.all()` starts every request at once and can overload the service.

**Incorrect (each user waits for the previous user's requests):**

```typescript
async function enrichUsers(userIds: string[]): Promise<EnrichedUser[]> {
  const enrichedUsers: EnrichedUser[] = []

  for (const userId of userIds) {
    const user = await fetchUser(userId)
    const profile = await fetchProfile(userId)
    enrichedUsers.push({ ...user, profile })
  }

  return enrichedUsers
}
```

**Correct (a short list of independent requests):**

```typescript
async function enrichUser(userId: string): Promise<EnrichedUser> {
  const [user, profile] = await Promise.all([fetchUser(userId), fetchProfile(userId)])
  return { ...user, profile }
}

async function enrichUsers(userIds: string[]): Promise<EnrichedUser[]> {
  return Promise.all(userIds.map(enrichUser))
}
```

**Correct (a long list, at most `limit` users at a time):**

```typescript
async function mapWithLimit<T, R>(items: readonly T[], limit: number, run: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = []
  // map() makes a closable iterator: the first error closes it, and the other workers stop too
  const queue = items.entries().map((entry) => entry)

  // Each worker takes the next item as soon as it is free
  const worker = async () => {
    for (const [index, item] of queue) results[index] = await run(item)
  }

  await Promise.all(Array.from({ length: limit }, worker))
  return results
}

const enrichedUsers = await mapWithLimit(userIds, 5, enrichUser)
```

**Keep the sequential loop when:**
- An iteration needs the previous result (pagination cursors, retries)
- The order of the side effects matters

Reference: [ESLint no-await-in-loop](https://eslint.org/docs/latest/rules/no-await-in-loop)
