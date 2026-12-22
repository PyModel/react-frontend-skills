---
title: Use Sharding for CI Parallelization
impact: MEDIUM
impactDescription: splits the test files over several machines when one machine has no free cores left
tags: perf, sharding, ci, parallel, github-actions
---

## Use Sharding for CI Parallelization

`--shard=1/3` runs one third of the test files on this machine. Every shard repeats checkout and install, so first use all cores of one machine (see [perf-pool-selection](perf-pool-selection.md)). Then merge the reports in a last job.

**Incorrect (blobs and coverage never reach the merge job):**

```yaml
# .github/workflows/test.yml
jobs:
  test:
    strategy:
      matrix:
        shard: [1, 2, 3]
    steps:
      - run: npx vitest run --shard=${{ matrix.shard }}/3        # no blob written
  merge:
    needs: test
    steps:
      - uses: actions/download-artifact@v8                       # nothing was uploaded
      - run: npx vitest --merge-reports --coverage
      # Fails with ENOENT on .vitest/blob. With blobs but without --coverage
      # on the shards, it reports "Unknown% (0/0)" and still exits 0.
```

**Correct (blob + coverage on every shard, upload, merge):**

```yaml
# .github/workflows/test.yml
jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        shard: [1, 2, 3]
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with: { node-version: 24 }
      - run: npm ci
      - run: npx vitest run --reporter=blob --coverage --shard=${{ matrix.shard }}/3
      - uses: actions/upload-artifact@v7
        if: ${{ !cancelled() }}
        with:
          name: vitest-results-${{ matrix.shard }}  # unique per shard
          path: .vitest                             # blobs are written to .vitest/blob
          include-hidden-files: true                # .vitest is a dot-directory
          retention-days: 1

  merge-reports:
    if: ${{ !cancelled() }}
    needs: [test]
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with: { node-version: 24 }
      - run: npm ci
      - uses: actions/download-artifact@v8
        with:
          path: .vitest
          merge-multiple: true  # blob file names include the shard, so they don't collide
      - run: npx vitest run --merge-reports --coverage
```

Pass `--coverage` both on every shard and on the merge. Blobs carry the coverage data; the merge only combines it.

Vitest splits files, not tests. Split one very slow file by hand, because no shard can be faster than its slowest file.

Reference: [Vitest sharding](https://vitest.dev/guide/improving-performance#sharding), [actions/upload-artifact](https://github.com/actions/upload-artifact)
