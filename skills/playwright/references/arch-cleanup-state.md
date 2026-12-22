---
title: Clean Up Test State After Each Test
impact: CRITICAL
impactDescription: prevents cascading failures from leftover data
tags: arch, cleanup, teardown, state, fixtures
---

## Clean Up Test State After Each Test

A fresh browser context does not reset the server. Data that one test leaves in the database is visible to every later test and to tests that run at the same time. Create the data in a fixture and delete it in the same fixture: the code after `use()` also runs when the test fails.

**Incorrect (leftover post, and an assertion that depends on an empty database):**

```typescript
// tests/posts.spec.ts
test('create new post', async ({ page }) => {
  await page.goto('/posts/new');
  await page.getByLabel('Title').fill('Test Post');
  await page.getByRole('button', { name: 'Publish' }).click();
  await expect(page.getByText('Post published')).toBeVisible();
  // Post remains in database, affects other tests
});

test('list shows no posts for new user', async ({ page }) => {
  await page.goto('/posts');
  // Fails when the other test ran first, or runs in parallel
  await expect(page.getByText('No posts yet')).toBeVisible();
});
```

**Correct (each test owns its data):**

```typescript
// tests/fixtures.ts
import { test as base } from '@playwright/test';

type Post = { id: string; title: string };

export const test = base.extend<{ post: Post }>({
  post: async ({ request }, use, testInfo) => {
    const response = await request.post<Post>('/api/posts', {
      data: { title: `Post ${testInfo.testId}` }, // unique, so parallel tests don't collide
    });
    const post = await response.json();

    await use(post);

    // Runs even when the test fails
    await request.delete(`/api/posts/${post.id}`);
  },
});

export { expect } from '@playwright/test';

// tests/posts.spec.ts imports `test` and `expect` from './fixtures'

test('edits a post', async ({ page, post }) => {
  await page.goto(`/posts/${post.id}/edit`);
  await page.getByLabel('Title').fill(`${post.title} edited`);
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('heading', { name: `${post.title} edited` })).toBeVisible();
});
```

An empty list needs an account of its own (see [auth-parallel-workers](auth-parallel-workers.md)).

A crashed run skips its cleanup. Reset the test database once before the suite, in a setup project of its own. Let the login setup project depend on it, or the reset can delete a session that was just created:

```typescript
// tests/db.setup.ts
import { test as setup } from '@playwright/test';

setup('reset the test database', async () => {
  await resetTestDatabase();
});
```

Reference: [Playwright fixtures](https://playwright.dev/docs/test-fixtures) · [Global setup and teardown](https://playwright.dev/docs/test-global-setup-teardown)
