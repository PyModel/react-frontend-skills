---
name: msw
description: MSW 3 API mocking for tests.
---

# MSW Best Practices

Comprehensive API mocking guide for MSW 3 applications (current: MSW 3.0.13), designed for AI agents and LLMs. Contains 51 rules across 8 categories, prioritized by impact to guide automated refactoring and code generation.

## Version

Targets MSW 3.x (Node.js 22+). Check the `msw` version in `package.json` or run `npx -y @pymodel/react-frontend-skills detect`.

**Relative handler paths:** in the browser and in jsdom/happy-dom, a relative path resolves against `location.href`. In a pure Node environment there is no `location`, so use an absolute URL or `*/path` (see `handler-absolute-urls`).

## When to Apply

Reference these guidelines when:
- Setting up MSW for testing or development
- Writing or organizing request handlers
- Configuring test environments with MSW
- Mocking REST or GraphQL APIs
- Debugging handler matching issues
- Testing error states and edge cases

## Rule Categories by Priority

| Priority | Category | Impact | Prefix |
|----------|----------|--------|--------|
| 1 | Setup & Initialization | CRITICAL | `setup-` |
| 2 | Handler Architecture | HIGH | `handler-` |
| 3 | Test Integration | HIGH | `test-` |
| 4 | Response Patterns | HIGH | `response-` |
| 5 | Request Matching | MEDIUM-HIGH | `match-` |
| 6 | GraphQL Mocking | MEDIUM | `graphql-` |
| 7 | Advanced Patterns | MEDIUM | `advanced-` |
| 8 | Debugging & Performance | LOW | `debug-` |

## Quick Reference

### 1. Setup & Initialization (CRITICAL)

- `setup-server-node-entrypoint` - Use the correct entrypoint for Node.js (msw/node)
- `setup-v3-handler-entrypoints` - Import http, graphql, ws, sse and utilities from their own entrypoints
- `setup-lifecycle-hooks` - Configure server lifecycle in test setup
- `setup-worker-script-commit` - Commit the worker script, or let the Vite plugin serve it
- `setup-vite-plugin` - Serve the worker and enable mocking with the msw/vite plugin
- `setup-node-version` - Require Node.js 22+
- `setup-unhandled-requests` - Configure unhandled request behavior with onUnhandledFrame
- `setup-typescript-config` - Type handlers with generics

### 2. Handler Architecture (HIGH)

- `handler-happy-path-first` - Define happy path handlers as baseline
- `handler-domain-grouping` - Group handlers by domain
- `handler-absolute-urls` - Use absolute URLs in Node handlers
- `handler-shared-resolvers` - Extract shared response logic into resolvers
- `handler-v2-response-syntax` - Return an HttpResponse from every resolver
- `handler-request-body-parsing` - Explicitly parse request bodies
- `handler-resolver-argument` - Destructure resolver arguments correctly
- `handler-reusability-environments` - Share handlers across environments

### 3. Test Integration (HIGH)

- `test-reset-handlers` - Reset handlers after each test
- `test-avoid-request-assertions` - Avoid direct request assertions
- `test-concurrent-boundary` - Isolate overrides with server.boundary() in concurrent tests
- `test-fake-timers-config` - Keep queueMicrotask real and advance the clock under fake timers
- `test-async-utilities` - Use async testing utilities for mock responses
- `test-clear-request-cache` - Give each test a fresh client cache
- `test-jsdom-environment` - Give Jest an environment MSW can run in

### 4. Response Patterns (HIGH)

- `response-http-response-helpers` - Use HttpResponse static methods
- `response-delay-realistic` - Add delays only for timing behavior under test
- `response-error-simulation` - Simulate error responses correctly
- `response-one-time-handlers` - Use one-time handlers and generators for sequential responses
- `response-custom-headers` - Mock the headers your code reads
- `response-streaming` - Mock streams with ReadableStream and sse()

### 5. Request Matching (MEDIUM-HIGH)

- `match-url-patterns` - Use URL path parameters correctly
- `match-query-params` - Access query parameters from request URL
- `match-custom-predicate` - Use a predicate function to match on headers or the body
- `match-http-methods` - Match HTTP methods explicitly
- `match-handler-order` - Order handlers from specific to general

### 6. GraphQL Mocking (MEDIUM)

- `graphql-operation-handlers` - Define operations on a graphql.link() by operation name
- `graphql-error-responses` - Return GraphQL errors in correct format
- `graphql-batched-queries` - Handle batched GraphQL queries
- `graphql-variables-access` - Answer from typed GraphQL variables
- `graphql-schema-first` - Resolve operations against a GraphQL schema
- `graphql-subscriptions` - Mock GraphQL subscriptions with link.subscription()

### 7. Advanced Patterns (MEDIUM)

- `advanced-bypass-requests` - Use bypass() and passthrough() for real requests
- `advanced-cookies-auth` - Mock authentication; Node.js tests have no cookie jar
- `advanced-dynamic-scenarios` - Switch scenarios with handler overrides
- `advanced-vitest-browser` - Configure MSW for Vitest browser mode
- `advanced-file-uploads` - Mock file upload endpoints
- `advanced-websocket-mocking` - Mock WebSocket connections with ws.link
- `advanced-playwright-integration` - Use defineNetworkFixture from @msw/playwright

### 8. Debugging & Performance (LOW)

- `debug-lifecycle-events` - Observe requests with lifecycle events
- `debug-verify-interception` - Find the failing step before changing a handler
- `debug-common-issues` - Know common MSW issues and fixes
- `debug-request-logging` - Log requests with events, not a catch-all handler

## How to Use

Run in the project root first:

```bash
npx -y @pymodel/react-frontend-skills detect   # installed vs. targeted versions
```

Read `references/<rule-id>.md` for each rule above that matches the task: why it matters, then incorrect vs. correct code.

## Related Skills

- For consuming mocked APIs, see `tanstack-query` skill
- For test framework patterns, see `vitest`; for methodology, see `tdd`
