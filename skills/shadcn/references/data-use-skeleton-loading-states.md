---
title: Use Skeleton Components for Loading States
impact: MEDIUM
impactDescription: reserves the space of the content, so the page does not jump when it arrives
tags: data, skeleton, loading, ux, layout-shift
---

## Use Skeleton Components for Loading States

Build the loading state from `Skeleton` in the same containers as the loaded content. The layout then keeps its size when the data arrives.

**Incorrect (the content pushes the page down when it replaces the spinner):**

```tsx
function UserProfile({ userId }: { userId: string }) {
  const { data: user } = useQuery({ queryKey: ["user", userId], queryFn: () => fetchUser(userId) })

  if (!user) return <Spinner />

  return <UserCard user={user} />
}
```

**Correct (the skeleton has the shape of the card):**

```tsx
import { Skeleton } from "@/components/ui/skeleton"

function UserCardSkeleton() {
  return (
    <Card aria-hidden="true">
      <CardHeader className="flex items-center gap-4">
        <Skeleton className="size-12 rounded-full" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-48" />
        </div>
      </CardHeader>
    </Card>
  )
}

function UserProfile({ userId }: { userId: string }) {
  const { data: user, isPending } = useQuery({ queryKey: ["user", userId], queryFn: () => fetchUser(userId) })

  return (
    <>
      {/* Stays mounted: a screen reader announces a change of the text, not a new status element */}
      <p role="status" className="sr-only">
        {isPending ? "Loading profile" : user && "Profile loaded"}
      </p>
      {isPending && <UserCardSkeleton />}
      {user && <UserCard user={user} />}
      {!isPending && !user && <p role="alert">Could not load the profile.</p>}
    </>
  )
}
```

- Keep the skeleton next to the component that it stands for, and change both together.
- Use `Spinner` for an action in progress, for example in a submit button, where no layout is waiting.

Reference: [shadcn/ui Skeleton](https://ui.shadcn.com/docs/components/skeleton)
