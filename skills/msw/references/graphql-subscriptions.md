---
title: Mock GraphQL Subscriptions with link.subscription()
impact: MEDIUM
impactDescription: exercises the client's real transport, message parsing and cache updates
tags: graphql, subscription, websocket, realtime
---

## Mock GraphQL Subscriptions with link.subscription()

MSW intercepts GraphQL subscriptions sent over WebSocket with the `graphql-transport-ws` protocol, which the `graphql-ws` client uses. Define them with `.subscription()` on a `graphql.link()`. The resolver returns nothing. Drive the subscription through the `subscription` object instead (`publish`, `from`, `error`, `complete`, `passthrough`).

**Incorrect (the transport, parsing and cache updates never run):**

```typescript
vi.spyOn(client, 'subscribe').mockReturnValue(
  of({ data: { commentAdded: { text: 'Hello world!' } } }),
)
```

**Correct (intercept the subscription):**

```typescript
import { graphql } from 'msw/graphql'

const api = graphql.link('https://api.example.com/graphql')

export const handlers = [
  api.subscription('OnCommentAdded', ({ subscription }) => {
    const { postId } = subscription.variables

    subscription.publish({
      data: { commentAdded: { postId, text: 'Hello world!' } },
    })
  }),
]
```

**Publish a sequence, error or complete:**

```typescript
async function* comments() {
  yield { commentAdded: { text: 'First' } }
  yield { commentAdded: { text: 'Second' } }
}

api.subscription('OnCommentAdded', async ({ subscription }) => {
  // Pass the iterable, not the generator function.
  // Each value becomes the payload's `data`
  await subscription.from(comments())
  // from() does not complete the subscription
  subscription.complete()
})

api.subscription('OnCommentAdded', ({ subscription }) => {
  subscription.error([{ message: 'Unprocessable entry' }])
})```

**Notes:**

- The older `graphql-ws` subprotocol of `subscriptions-transport-ws` and subscriptions over SSE are not matched.
- The resolver argument also has `operationName`, `request` (the WebSocket handshake request), `params` and `finalize` (schedule cleanup when the subscription ends).
- `subscription.passthrough()` runs the subscription against the real server and lets you observe or rewrite its `next` events.

Reference: [MSW graphql API](https://mswjs.io/api/graphql)
