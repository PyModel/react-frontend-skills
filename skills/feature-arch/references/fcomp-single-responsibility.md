---
title: Apply Single Responsibility to Components
impact: MEDIUM-HIGH
impactDescription: the display can be tested and reused without the network
tags: fcomp, single-responsibility, hooks, presentational, separation
---

## Apply Single Responsibility to Components

Separate the code that gets data from the code that shows it. A component that shows data takes props only. The data comes from a hook or a server component in the parent. Split again when one component shows two features.

**Incorrect (loads two features, and shows both):**

```typescript
export function PostView({ postId }: { postId: string }) {
  const [post, setPost] = useState<Post | null>(null)
  const [comments, setComments] = useState<PostComment[]>([])

  useEffect(() => {
    getPost(postId).then(setPost)
    getComments(postId).then(setComments)
  }, [postId])

  return (
    <article>
      <h1>{post?.title}</h1>
      <p>{post?.content}</p>
      <ul>
        {comments.map((comment) => (
          <li key={comment.id}>{comment.text}</li>
        ))}
      </ul>
    </article>
  )
}
```

**Correct (props in, UI out):**

```typescript
// src/features/post/components/post-content.tsx
export function PostContent({ post, children }: { post: Post; children?: ReactNode }) {
  return (
    <article>
      <h1>{post.title}</h1>
      <p>{post.content}</p>
      {children}
    </article>
  )
}

// src/features/comment/components/comment-list.tsx
export function CommentList({ comments }: { comments: PostComment[] }) {
  return (
    <ul>
      {comments.map((comment) => (
        <li key={comment.id}>{comment.text}</li>
      ))}
    </ul>
  )
}
```

```typescript
// src/app/pages/post-page.tsx loads and combines
export function PostPage({ postId }: { postId: string }) {
  const post = useQuery(postQueries.detail(postId))
  const comments = useQuery(commentQueries.list(postId))

  if (!post.data) return post.error ? <LoadError onRetry={() => post.refetch()} /> : <PostSkeleton />
  return (
    <PostContent post={post.data}>
      {comments.data && <CommentList comments={comments.data} />}
      {comments.error && <LoadError onRetry={() => comments.refetch()} />}
    </PostContent>
  )
}
```

Do not create a `...Container` for each component. Extract the logic into a hook when two components need it, or when it hides the markup.

Reference: [React - thinking in React](https://react.dev/learn/thinking-in-react) · [Reusing logic with custom hooks](https://react.dev/learn/reusing-logic-with-custom-hooks)
