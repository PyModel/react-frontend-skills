# Agent instructions: react-frontend-skills

Skill pack published as `@pymodel/react-frontend-skills` (CLI + skills) and `@pymodel/react-frontend-skills-mcp` (MCP server bundling the same skills). Both ship at one version.

## Content rules

- Teach only the current major of each library. Delete legacy or migration content; do not tag it.
- Verify every API against the installed package (`.d.ts`, `dist/docs` bundled with Next.js) and version-pinned docs (Context7 with a version, then Firecrawl/Tavily for the live page). When the bundled source and the docs disagree, follow the source and say so in the commit body.
- Every TS/JS block, and every API name in prose (`z.email`, `vi.mock`), must type-check: `cd verify && npm run snippets <skill>`. Fix the snippet; never add `any` or `@ts-ignore`, or change the fence language to dodge the check. Typed stand-ins for the reader's own code go in `verify/reader/<skill>.ts`. Show an intended error with `// @ts-expect-error <why>`. An `Incorrect` block that compiles names its harm in the label.
- Every rule has a verdict in `verify/ledger/<skill>.json` with evidence and a source. After you edit a rule, re-verify it, update its entry, then run `npm run stamp <skill> <rule>`.
- State no number (`40% faster`) unless a primary source or a probe in `verify/probes/` states it.
- One change, every surface: the skill's `SKILL.md` version line, rule counts, and the README "Audited version baseline" table and date.
- Current baseline (2026-12-21): Next.js 16.5.3, React 19.3.1, TypeScript 7.1.2, Tailwind 4.3.5, Vitest 5.1.2, Playwright 1.66.1, MSW 3.0.13, TanStack Query 5.108.9, React Hook Form 7.94.0, Zod 4.6.7, nuqs 2.10.3. The exact pins in `verify/package.json` are the source; `npm run check` there fails when this line, the README table or `bin/packages.mjs` disagrees.
- Vercel-sourced skills (`vercel-*`, `web-design-guidelines`): follow `UPSTREAM.md`.

## Checks before committing

```bash
npm test                 # unit tests + skill lint (index, links, counts, description budget)
npm run test:package     # packed tarball smoke test
(cd mcp && npm ci && npm run check)
(cd verify && npm ci --ignore-scripts && npm test && npm run check)
```

## Commits and releases

- Conventional Commits, one logical change per commit, scoped to the skill: `docs(nextjs): ...`, `fix(tanstack-query): ...`.
- `feat`, `fix`, `docs` trigger a release; `chore`, `ci`, `test` do not.
- Release Please (`.github/workflows/release-please.yml`) keeps one release PR open. Merging it bumps the minor version, writes `CHANGELOG.md`, tags `vX.Y.0` and publishes both packages to npm via trusted publishing (environment `npm`).
- Never hand-edit `CHANGELOG.md`, `package.json`/`mcp/package.json` versions or `.release-please-manifest.json`. Never run `npm publish` locally.
- Bot PRs need CI approved before merge; wait for CI to finish before merging.
- Never add AI co-author trailers. Never force-push `main`.
