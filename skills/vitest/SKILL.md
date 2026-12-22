---
name: vitest
description: Vitest 5 unit tests and mocking.
---

# Vitest Best Practices

Vitest 5-compatible testing guide with 47 rules across 8 categories. Vitest 5 requires Node.js 22.12+ and Vite 6.4+. Current: Vitest 5.1 (5.1.2).

## When to Apply

Reference these guidelines when:
- Writing new Vitest tests
- Debugging flaky or slow tests
- Setting up test configuration
- Reviewing test code in PRs
- Optimizing CI/CD test performance

## Rule Categories by Priority

| Priority | Category | Impact | Prefix |
|----------|----------|--------|--------|
| 1 | Async Patterns | CRITICAL | `async-` |
| 2 | Test Setup & Isolation | CRITICAL | `setup-` |
| 3 | Mocking Patterns | HIGH | `mock-` |
| 4 | Performance | MEDIUM | `perf-` |
| 5 | Snapshot Testing | MEDIUM | `snap-` |
| 6 | Environment | MEDIUM | `env-` |
| 7 | Assertions | LOW-MEDIUM | `assert-` |
| 8 | Test Organization | LOW | `org-` |

## Quick Reference

### 1. Async Patterns (CRITICAL)

- `async-await-assertions` - Await async assertions (rejects, resolves, expect.poll)
- `async-return-promises` - Await every promise a test starts
- `async-fake-timers` - Use fake timers for time-dependent code, also with Testing Library
- `async-waitfor-polling` - Wait for conditions, not for time
- `async-concurrent-expect` - Use test context expect in concurrent tests
- `async-act-wrapper` - Await user events
- `async-error-handling` - Assert rejections with rejects

### 2. Test Setup & Isolation (CRITICAL)

- `setup-beforeeach-cleanup` - Clean up in afterEach hooks
- `setup-restore-mocks` - Restore spies after each test
- `setup-avoid-shared-state` - Avoid shared mutable state between tests
- `setup-beforeall-expensive` - Use beforeAll for expensive one-time setup
- `setup-reset-modules` - Reset modules when testing module state
- `setup-test-factories` - Use test factories for complex test data
- `setup-vitest5-semantics` - Vitest 5 runtime semantics: concurrency, text matchers, worker ids, entry points, vite peer, config lookup

### 3. Mocking Patterns (HIGH)

- `mock-vi-mock-hoisting` - Understand vi.mock hoisting
- `mock-spyon-vs-mock` - Choose vi.spyOn or vi.mock
- `mock-implementation-not-value` - Match mock answers to their arguments with vi.when
- `mock-msw-network` - Use MSW for network request mocking
- `mock-avoid-overmocking` - Mock the boundary, not your own modules
- `mock-type-safety` - Type mocks with vi.mocked
- `mock-clear-between-tests` - Reset mock implementations between tests

### 4. Performance (MEDIUM)

- `perf-pool-selection` - Measure with vitest doctor before you change the pool
- `perf-disable-isolation` - Disable test isolation when safe
- `perf-happy-dom` - Use happy-dom over jsdom when possible
- `perf-sharding` - Use sharding for CI parallelization
- `perf-run-mode-ci` - Use vitest run in scripts and hooks; reporters in CI
- `perf-bail-fast-fail` - Use bail for fast failure in CI
- `perf-since-last-run` - Rerun only affected or failed tests locally
- `perf-bench-test-context` - Write benchmarks with the bench fixture

### 5. Snapshot Testing (MEDIUM)

- `snap-inline-over-file` - Prefer inline snapshots for small values
- `snap-avoid-large` - Avoid large snapshots
- `snap-stable-serialization` - Keep changing values out of snapshots
- `snap-review-updates` - Review snapshot updates before committing
- `snap-describe-intent` - Name snapshot tests descriptively

### 6. Environment (MEDIUM)

- `env-per-file-override` - Give each test the environment it needs
- `env-setup-files` - Use setup files for shared configuration
- `env-globals-config` - Choose imports or globals once
- `env-browser-api-mocking` - Stub browser APIs missing in jsdom

### 7. Assertions (LOW-MEDIUM)

- `assert-specific-matchers` - Use specific matchers over booleans
- `assert-edge-cases` - Test edge cases and boundaries
- `assert-one-assertion-concept` - Test one behavior per test
- `assert-expect-assertions` - Use expect.assertions for callbacks
- `assert-toequal-vs-tobe` - Choose toBe, toEqual or toStrictEqual

### 8. Test Organization (LOW)

- `org-file-colocation` - Colocate test files with source files
- `org-describe-nesting` - Group tests with describe
- `org-test-naming` - Name the behavior, not the function
- `org-test-skip-only` - Keep only and skip out of commits

## How to Use

Run in the project root first:

```bash
npx -y @pymodel/react-frontend-skills detect   # installed vs. targeted versions
```

Read `references/<rule-id>.md` for each rule above that matches the task: why it matters, then incorrect vs. correct code.

## Related Skills

- For TDD methodology, see `tdd` skill
- For API mocking with MSW, see `msw` skill
- For TypeScript testing patterns, see `typescript` skill
