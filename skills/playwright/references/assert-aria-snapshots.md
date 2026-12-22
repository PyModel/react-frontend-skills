---
title: Assert Accessibility Structure with Aria Snapshots
impact: MEDIUM
impactDescription: checks roles, names and nesting in one assertion that survives styling changes
tags: playwright, aria, snapshot, accessibility, assertions
---

## Assert Accessibility Structure with Aria Snapshots

An aria snapshot is the accessibility tree of a page or element as YAML: roles, names and nesting, without classes or styles. `toMatchAriaSnapshot` retries like other web-first assertions.

**Incorrect (asserting on implementation details):**

```typescript
test('dashboard renders', async ({ page }) => {
  await page.goto('/dashboard');
  // Breaks on markup changes and says nothing about the content
  await expect(page.locator('div.container > section:nth-child(2)')).toBeVisible();
});
```

**Correct (inline aria snapshot):**

```typescript
test('dashboard renders', async ({ page }) => {
  await page.goto('/dashboard');

  await expect(page.getByRole('main')).toMatchAriaSnapshot(`
    - heading "Dashboard" [level=1]
    - list:
      - listitem: '/Revenue: \\$[\\d,]+/'
      - listitem: '/Active users: \\d+/'
  `);
});
```

**How matching works:**
- The template is a subset: leave out nodes, names and attributes that don't matter
- Order counts, and several nodes on one level must have the same parent
- A single node matches at any depth
- `/pattern/` matches a name or text as a regular expression; escape the backslashes in a template literal
- The template is YAML: put a value that contains `: ` in quotes, or the assertion fails with a parse error

**Generate the snapshot, then trim it:** pass an empty template and run once. Playwright writes a patch file with the current structure, or edits the file with `--update-source-method=overwrite`.

```typescript
await expect(page.getByRole('main')).toMatchAriaSnapshot('');
```

**Store a large snapshot in its own file:**

```typescript
await expect(page.getByRole('main')).toMatchAriaSnapshot({ name: 'main.aria.yml' });
```

After an intended change, run `npx playwright test --update-snapshots` and review the diff. A snapshot of a whole page fails for every small change; prefer one landmark or component.

Reference: [Playwright aria snapshots](https://playwright.dev/docs/aria-snapshots)
