---
title: Abort Unnecessary Requests
impact: MEDIUM
impactDescription: keeps third-party outages and tracking out of the test run
tags: mock, abort, block, performance, resources
---

## Abort Unnecessary Requests

Analytics, ads and chat widgets slow a page down, fail on their own schedule and record test traffic as real visits. Block their hosts. Match the hosts in the `page.route` pattern, so that only those requests go through the handler.

**Incorrect (intercepts every request, and a substring match blocks the app's own URLs):**

```typescript
await page.route('**/*', (route) => {
  // Also aborts /api/customer-segments
  if (route.request().url().includes('segment')) return route.abort();
  return route.continue();
});
```

**Correct (hosts only, for all tests):**

```typescript
// tests/fixtures.ts
import { test as base } from '@playwright/test';

const blockedHosts = /^https?:\/\/([^/]+\.)?(google-analytics\.com|googletagmanager\.com|hotjar\.com|intercom\.io)\//;

export const test = base.extend<{ blockTracking: void }>({
  blockTracking: [
    async ({ context }, use) => {
      await context.route(blockedHosts, (route) => route.abort());
      await use();
    },
    { auto: true },
  ],
});

export { expect } from '@playwright/test';
```

**Do not block images and fonts by default.** Any route handler turns off the browser's HTTP cache, so blocking your own assets can cost more than it saves. It also hides broken images and layout shifts. Do it only when a measured run is faster.

**When NOT to block:** tests that cover the integration itself, such as a consent banner.

Reference: [Abort requests](https://playwright.dev/docs/network#abort-requests)
