---
title: Keep Unit Tests Fast Enough for Continuous Feedback
impact: MEDIUM
impactDescription: a slow run makes you batch changes, and then a failure has many possible causes
tags: perf, speed, unit-tests, fast-feedback, watch
---

## Keep Unit Tests Fast Enough for Continuous Feedback

In TDD you run the tests after every small change. Run only the tests that the change can affect, and run the full suite before you push.

**Incorrect (the full suite after each edit):**

```bash
npx vitest run
```

**Correct (short loop):**

```bash
npx vitest cart                      # in a terminal: watches, and reruns on save
npx vitest run --since-last-run      # one run: only tests affected since the last run
npx vitest run                       # before the push
```

**When the loop is still slow, look at where the time goes:**

- The `Duration` line shows the share of `environment`, `import`, `setup` and `tests`. A large `environment` share means that plain functions run in a DOM.
- The default reporter marks tests that are slower than `slowTestThreshold` (300 ms).
- Move the logic out of components and requests into plain functions. A plain function needs no DOM and no mock.

There is no correct limit in milliseconds for every project. Compare with your own last runs.

Reference: [Vitest: improving performance](https://vitest.dev/guide/improving-performance), [Running only affected tests](https://vitest.dev/guide/recipes/affected-tests)
