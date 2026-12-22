---
title: Configure Reporters for CI Integration
impact: LOW-MEDIUM
impactDescription: shows failures on the pull request and keeps a report with traces
tags: debug, reporters, ci, github, annotations
---

## Configure Reporters for CI Integration

Without a `reporter` setting, CI prints dots and a list of failures (`dot`; `list` is the local default). Add an HTML report, which contains the traces and screenshots, and `github` for annotations at the failing lines. Leave `github` out when a matrix runs the same tests several times, because each run repeats the annotations.

**Incorrect (console output only):**

```typescript
// playwright.config.ts
export default defineConfig({
  use: { trace: 'on-first-retry' }, // recorded, but lost when the runner stops
});
```

**Correct (annotations and an uploaded report):**

```typescript
// playwright.config.ts
export default defineConfig({
  reporter: process.env.CI
    ? [['github'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'on-failure' }]],
});
```

```yaml
# .github/workflows/e2e.yml
- run: npx playwright test
- uses: actions/upload-artifact@v7
  if: ${{ !cancelled() }}
  with:
    name: playwright-report
    path: playwright-report/
    retention-days: 14
```

`!cancelled()` uploads the report also when tests fail. A step without `if` is skipped after a failure.

**More reporters:**
- `['junit', { outputFile: 'results.xml' }]` for CI systems that read JUnit XML, such as GitLab and Jenkins
- `['blob']` for sharded runs (see [perf-sharding](perf-sharding.md))
- `['html', { onlyFailures: true }]` leaves passed tests out of a large report

A report can contain cookies, tokens and personal data from the traces. Do not publish it to a public site.

Reference: [Playwright reporters](https://playwright.dev/docs/test-reporters)
