# Agent instructions: react-frontend-skills

Skill pack published as `@pymodel/react-frontend-skills` (CLI + skills) and `@pymodel/react-frontend-skills-mcp` (MCP server bundling the same skills). Both ship at one version.

## Content rules

- Teach only the current major of each library. Delete legacy or migration content; do not tag it.
- Verify every API against the installed package (`.d.ts`, `dist/docs` bundled with Next.js) and version-pinned docs (Context7 with a version, then Firecrawl/Tavily for the live page). When the bundled source and the docs disagree, follow the source and say so in the commit body.
- Type-check every new `Correct` snippet in a scratch install of the audited version, and confirm each `Incorrect` snippet fails.
- One change, every surface: the skill's `SKILL.md` version line, rule counts, and the README "Audited version baseline" table and date.
- Current baseline (2026-12-02): Next.js 16.5.0, React 19.3.1, TypeScript 7.0.2, Tailwind 4.3.5, Vitest 5.1.2, Playwright 1.65.2, MSW 3.0.8, TanStack Query 5.108.4, React Hook Form 7.92.0, Zod 4.6.7, nuqs 2.10.3.
- Vercel-sourced skills (`vercel-*`, `web-design-guidelines`): follow `UPSTREAM.md`.

## Checks before committing

```bash
npm test                 # unit tests + skill lint (index, links, counts, description budget)
npm run test:package     # packed tarball smoke test
(cd mcp && npm ci && npm run check)
```

## Commits and releases

- Conventional Commits, one logical change per commit, scoped to the skill: `docs(nextjs): ...`, `fix(tanstack-query): ...`.
- `feat`, `fix`, `docs` trigger a release; `chore`, `ci`, `test` do not.
- Release Please (`.github/workflows/release-please.yml`) keeps one release PR open. Merging it bumps the minor version, writes `CHANGELOG.md`, tags `vX.Y.0` and publishes both packages to npm via trusted publishing (environment `npm`).
- Never hand-edit `CHANGELOG.md`, `package.json`/`mcp/package.json` versions or `.release-please-manifest.json`. Never run `npm publish` locally.
- Bot PRs need CI approved before merge; wait for CI to finish before merging.
- Never add AI co-author trailers. Never force-push `main`.
