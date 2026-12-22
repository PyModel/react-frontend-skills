---
title: Use Sharding for Large Test Suites
impact: MEDIUM
impactDescription: divides the suite across CI machines
tags: perf, sharding, ci, parallel, distribution
---

## Use Sharding for Large Test Suites

When one CI machine is too slow, split the suite with `--shard=x/y` over several machines and merge their reports. Set `fullyParallel: true`: shards then get an equal number of tests. Without it Playwright splits by file, and one large file makes one slow shard.

**Incorrect (single machine runs all tests):**

```yaml
# .github/workflows/e2e.yml
jobs:
  e2e:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npx playwright test
```

**Correct (shards and one merged report):**

```typescript
// playwright.config.ts
export default defineConfig({
  fullyParallel: true,
  reporter: process.env.CI ? [['blob'], ['github']] : 'html',
});
```

```yaml
# .github/workflows/e2e.yml
jobs:
  e2e:
    runs-on: ubuntu-latest
    strategy:
      fail-fast: false # let the other shards finish
      matrix:
        shard: [1, 2, 3, 4]
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npx playwright test --shard=${{ matrix.shard }}/4
      - uses: actions/upload-artifact@v7
        if: ${{ !cancelled() }}
        with:
          name: blob-report-${{ matrix.shard }}
          path: blob-report
          retention-days: 1

  merge-reports:
    needs: e2e
    if: ${{ !cancelled() }} # also when a shard failed
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - uses: actions/download-artifact@v8
        with:
          pattern: blob-report-*
          merge-multiple: true
          path: all-blob-reports
      - run: npx playwright merge-reports --reporter html ./all-blob-reports
      - uses: actions/upload-artifact@v7
        with:
          name: playwright-report
          path: playwright-report
```

Each shard repeats checkout, install, browser download and app build. Add shards while the tests take clearly longer than this setup. Build the app once in an earlier job if the build dominates.

A sharded run fails with "No tests found" when no shard has a matching test (Playwright 1.65+). A single empty shard passes. Use `--pass-with-no-tests` when an empty run is expected.

Reference: [Playwright sharding](https://playwright.dev/docs/test-sharding)
