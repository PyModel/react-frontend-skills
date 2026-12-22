---
title: Review Snapshot Updates Before Committing
impact: MEDIUM
impactDescription: vitest -u records the current output as correct, also when it is a bug
tags: snap, code-review, updates, verification
---

## Review Snapshot Updates Before Committing

A failed snapshot is a question: is the new output intended? Read the difference before you accept it.

**Incorrect (accepts every change unread):**

```bash
npx vitest run -u
git add -A && git commit -m "Update snapshots"
```

**Correct (update one file, then read the diff):**

```bash
npx vitest run                          # shows expected and received
npx vitest run src/user.test.ts -u      # only where the change is intended
git diff -- '*.snap' '*.test.*'         # inline snapshots change the test file
git add src                             # also new .snap files, which commit -a leaves out
git commit -m "Add email to user serialization"
```

In watch mode, press `i` to accept or skip the failed snapshots one by one. `u` accepts all of them.

In CI (`CI` is set) Vitest writes no snapshots. A changed, missing or obsolete snapshot fails the run, so commit the `.snap` files.

Reference: [Updating snapshots](https://vitest.dev/guide/snapshot#updating-snapshots)
