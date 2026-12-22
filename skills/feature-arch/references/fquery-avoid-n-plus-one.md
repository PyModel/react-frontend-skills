---
title: Avoid N+1 Query Patterns
impact: HIGH
impactDescription: the number of requests does not grow with the length of the list
tags: query, n-plus-one, performance, batching
---

## Avoid N+1 Query Patterns

A list that loads related data for each row makes one request for the list and one more for every row. Feature folders make this easy to miss, because the row component loads its own data. Load the related data for the whole list.

**Incorrect (one author request for each post):**

```typescript
export async function PostList() {
  const posts = await getPosts()

  return posts.map(async (post) => {
    const author = await getUser(post.authorId)
    return <PostCard key={post.id} post={post} authorName={author.name} />
  })
}
```

**Correct (two requests for any number of posts):**

```typescript
export async function PostList() {
  const posts = await getPosts()
  const authorIds = [...new Set(posts.map((post) => post.authorId))]
  const authors = await getUsersByIds(authorIds)
  const authorsById = new Map(authors.map((author) => [author.id, author]))

  return posts.map((post) => (
    <PostCard key={post.id} post={post} authorName={authorsById.get(post.authorId)?.name ?? 'Unknown'} />
  ))
}
```

**Other solutions:**
- A database join in one function for this list, when both tables are in the same database.
- A field in the list response, when you control the API.
- Load on demand, when users open only a few rows.

Reference: [Robin Wieruch - React feature architecture](https://www.robinwieruch.de/react-feature-architecture/)
