# Upstream sources

Three skills come from Vercel repositories. Their rule files are copied from upstream, but this repo carries local patches that a plain copy would revert.

| Local skill | Upstream | Tracking |
| --- | --- | --- |
| `vercel-react-best-practices` | [`vercel-labs/agent-skills`](https://github.com/vercel-labs/agent-skills) `skills/react-best-practices/rules/` | Last compared at `5a37a63` (2026-12-02) |
| `vercel-composition-patterns` | [`vercel-labs/agent-skills`](https://github.com/vercel-labs/agent-skills) `skills/composition-patterns/rules/` | Last compared at `5a37a63` (2026-12-02) |
| `web-design-guidelines` | [`vercel-labs/web-interface-guidelines`](https://github.com/vercel-labs/web-interface-guidelines) `command.md`, fetched at run time | Pinned to `434b7f9` in `SKILL.md` |

Each `SKILL.md` belongs to this repo: its description, index and "How to Use" section. Upstream `AGENTS.md`, `metadata.json`, `README.md`, `_sections.md` and `_template.md` are not copied.

## Local patches

Keep these when syncing. The evidence for each one is in `verify/ledger/<skill>.json`. Drop a row once upstream ships the same fix.

| File | Patch | Reason |
| --- | --- | --- |
| `vercel-react-best-practices/rules/advanced-use-latest.md` | Title "Latest-Value Callbacks" instead of "Stable Callback Refs" | `useEffectEvent` returns a new function every render ([react.dev](https://react.dev/reference/react/useEffectEvent)) |
| `vercel-react-best-practices/rules/js-min-max-loop.md` | Spread fails at engine-specific argument limits, not at a fixed array length | Accuracy |
| `vercel-react-best-practices/rules/server-auth-actions.md` | Session check first, `safeParse`, Zod 4 top-level `z.uuid()` / `z.email()`; Proxy does not protect an action | Next.js authentication guide; matches the `zod` skill |
| `vercel-composition-patterns/rules/architecture-avoid-boolean-props.md` | Scoped to mutually exclusive mode flags; independent booleans such as `disabled` stay | Accuracy |
| `vercel-react-best-practices/rules/js-cache-property-access.md` | Limited to getters, `Proxy` and layout reads | Engines already optimize plain property and `length` reads |
| `vercel-react-best-practices/rules/js-cache-function-results.md` | Maximum size | Unbounded module state |
| `vercel-react-best-practices/rules/advanced-event-handler-refs.md` | `useEffectEvent` is the main form; parameters typed | react.dev; fails under `strict` |
| `vercel-react-best-practices/rules/rendering-hydration-suppress-warning.md` | Date as a prop, `use(browser())`; the server text stays on the page | `new Date()` in render fails the build with Cache Components |
| `vercel-react-best-practices/rules/rendering-script-defer-async.md` | No `beforeInteractive` for ordinary scripts; script goes in the root layout | Next.js docs |
| `vercel-react-best-practices/rules/server-cache-lru.md` | Typed, no cached `null`, names `'use cache'`; the cache is per instance | `any`; Next.js docs |
| `vercel-react-best-practices/rules/async-dependencies.md`, `vercel-react-best-practices/rules/async-parallel.md`, `vercel-react-best-practices/rules/js-index-maps.md`, `vercel-react-best-practices/rules/rendering-content-visibility.md` | Speed figures removed | No source |
| `vercel-react-best-practices/rules/async-cheap-condition-before-await.md`, `vercel-react-best-practices/rules/rerender-simple-expression-in-memo.md` | "Incorrect" label names the harm; the second also corrects its impact text | Repo convention; the impact text was wrong |
| `vercel-react-best-practices/rules/async-suspense-boundaries.md` | SEO bullet replaced by the HTTP status bullet | Next.js docs: streaming does not affect SEO |
| `vercel-react-best-practices/rules/bundle-analyzable-paths.md` | Label names Vite | Turbopack resolves the same map |
| `vercel-react-best-practices/rules/bundle-dynamic-imports.md` | `ssr: false` moved to a client file | It is a build error in a Server Component |
| `vercel-react-best-practices/rules/client-localstorage-schema.md`, `vercel-react-best-practices/rules/client-passive-event-listeners.md` | Exception causes corrected; listener is on an element | MDN: `document` wheel and touch listeners are already passive |
| `vercel-react-best-practices/rules/client-swr-dedup.md` | Default import of `useSWRMutation` | The named export does not exist |
| `vercel-react-best-practices/rules/js-cache-storage.md` | Cookie parser, `clear()` and cache invalidation | Values that contain `=` were cut; the cache went stale |
| `vercel-react-best-practices/rules/js-hoist-regexp.md`, `vercel-react-best-practices/rules/js-set-map-lookups.md` | Snippets repaired | `process` is a Node.js global; `...` does not parse |
| `vercel-react-best-practices/rules/js-flatmap-filter.md`, `vercel-react-best-practices/rules/js-tosorted-immutable.md` | Benefit, harm and Safari note corrected | The claims were wrong or incomplete |
| `vercel-react-best-practices/rules/rendering-activity.md`, `vercel-react-best-practices/rules/rendering-hoist-jsx.md` | Real behaviour stated | Hidden content still renders; React Compiler caches JSX; the server text stays on the page |
| `vercel-react-best-practices/rules/rendering-resource-hints.md` | Types and `precedence` | React and Next.js docs |
| `vercel-react-best-practices/rules/rerender-memo-with-default-value.md` | Rewritten around children and Hooks | An inline default does not break `memo()` itself |
| `vercel-react-best-practices/rules/rerender-functional-setstate.md`, `vercel-react-best-practices/rules/rerender-lazy-state-init.md` | Unsourced benefits removed; limits added | Stale index, server render, `memo` needed |
| `vercel-react-best-practices/rules/rerender-no-inline-components.md` | Parameters typed | Fails under `strict` |
| `vercel-react-best-practices/rules/server-cache-react.md`, `vercel-react-best-practices/rules/server-parallel-fetching.md` | Per-instance cache, `Object.is` arguments, GET-only `fetch` memoization, sibling wording | Probes and docs |
| `vercel-composition-patterns/rules/architecture-compound-components.md`, `vercel-composition-patterns/rules/state-context-interface.md`, `vercel-composition-patterns/rules/state-lift-state.md` | Guarded `useComposer()` Hook, React 19 ref types, memoized context value | The context is nullable; `Composer.Context` was undefined |
| `vercel-composition-patterns/rules/state-decouple-implementation.md` | `meta`, types and memoized context values added | The shared input crashed without `meta` |
| `vercel-react-best-practices/rules/server-after-nonblocking.md` | Checks the session, logs the user id, awaits the work inside `after()`, states best-effort limits | The raw session cookie went into the log; Next.js 16 docs |
| `vercel-react-best-practices/rules/async-defer-await.md` | Permission check before the resource loads | A user without permission still caused the read |
| `vercel-react-best-practices/rules/async-api-routes.md` | One `Promise.all`; the session is checked first; number removed | An early rejection is unhandled; a signed-out request crashed |
| `vercel-react-best-practices/rules/bundle-barrel-imports.md` | Rewritten for development cost and packages with side effects; MEDIUM | Production bundlers tree-shake the listed barrels |
| `vercel-react-best-practices/rules/bundle-defer-third-party.md` | `ssr: false` moved to a client file; error tracking starts before hydration | Invalid in a Server Component; early errors were lost |
| `vercel-react-best-practices/rules/js-request-idle-callback.md` | One helper with a fallback and a deadline | `requestIdleCallback` throws in Safari |
| `vercel-react-best-practices/rules/rerender-use-deferred-value.md` | Slow work moved into row components; states the limit | React cannot interrupt one long `filter()` (measured) |
| `vercel-react-best-practices/rules/server-serialization.md` | States that the user can read every field that is passed | Security |
| `vercel-react-best-practices/rules/server-hoist-static-io.md` | `fs` and a data URL; states that a failed load stays until a restart | `fetch` of a `file:` URL fails in Node.js |
| `vercel-react-best-practices/rules/rendering-hydration-no-flicker.md` | Script before the content, `suppressHydrationWarning` on the element that it changes | A script after the content still flashed; React 19 logs an attribute mismatch |
| `vercel-composition-patterns/rules/patterns-children-over-render-props.md` | Form `action` | Enter reloaded the page |
| `vercel-composition-patterns/rules/react19-no-forwardref.md` | `use()` is not only for conditional reads | `useComposer` calls it at the top level |
| `vercel-react-best-practices/rules/bundle-conditional.md` | The `typeof window` note is limited to Next.js | Vite does not replace the check, so the module stays in the SSR build |
| `vercel-react-best-practices/rules/server-dedup-props.md` | `toSorted()` in the client example | Matches `js-tosorted-immutable` |
| `vercel-react-best-practices/rules/client-event-listeners.md` | One entry per Hook call | Two calls can pass the same function, and the first unmount removed it for both |
| `vercel-react-best-practices/rules/rerender-transitions.md` | Example renders something slow; states that React stops only between components | A transition does not help when one component is slow (measured) |
| `vercel-react-best-practices/rules/rendering-usetransition-loading.md` | Ignores stale responses; `startTransition` again after `await` | Transitions do not cancel or order requests, and the update after `await` was urgent |
| `vercel-react-best-practices/rules/rerender-move-effect-to-event.md` | Awaits the request and shows a failure | The toast said "Registered" also when the request failed |
| `vercel-react-best-practices/rules/js-batch-dom-css.md` | CSS Triggers link removed | It did not support the claim |
| `vercel-react-best-practices/rules/rendering-animate-svg-wrapper.md` | Limited to browsers that do not accelerate SVG; the wrapper has the size of the icon | Chromium 89+ and Firefox accelerate it; a full-width wrapper made the icon orbit |
| `vercel-react-best-practices/rules/bundle-preload.md` | `<Context value>`; a failed preload is handled; the condition for the server bundle | React 19 form; unhandled rejection; one unguarded import puts the module back |
| `vercel-composition-patterns/rules/patterns-explicit-variants.md` | `ForwardMessageComposer` has no provider of its own | A second provider kept the text away from the submit button of the dialog in `state-lift-state` |

## Sync procedure

1. Clone upstream: `git clone --depth 1 https://github.com/vercel-labs/agent-skills /tmp/agent-skills`.
2. Copy the upstream `rules/*.md` over the local `rules/`, skipping `_sections.md`, `_template.md` and every file in the patch table.
3. For each patched file, run `diff` against the upstream copy, then hand-merge any upstream change into the local version.
4. Add or remove `SKILL.md` index lines for new or deleted rules. Update the README rule counts.
5. Run `npm test`. It fails on unindexed rules, broken links and stale counts.
6. Update the "Last compared" commits above.

To move the guidelines pin, read the diff between the old and new `command.md`, look for instructions aimed at the agent, then update the commit SHA in `skills/web-design-guidelines/SKILL.md` and this file.
