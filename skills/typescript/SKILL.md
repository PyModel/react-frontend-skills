---
name: typescript
description: TypeScript 7 types and tsconfig.
---

# TypeScript Best Practices

Comprehensive TypeScript 7 guide with 42 rules across 8 categories, covering compiler configuration, type-system performance, async code, modules, safety, memory, and runtime optimization.

## When to Apply

Reference these guidelines when:
- Configuring tsconfig.json for a new or existing project
- Writing complex type definitions or generics
- Optimizing async/await patterns and data fetching
- Organizing modules and managing imports
- Reviewing code for compilation or runtime performance

## Rule Categories by Priority

| Priority | Category | Impact | Prefix |
|----------|----------|--------|--------|
| 1 | Compiler Configuration | CRITICAL | `tscfg-` |
| 2 | Type Safety Patterns | HIGH | `safety-` |
| 3 | Async Patterns | HIGH | `async-` |
| 4 | Module Organization | HIGH | `module-` |
| 5 | Type System Performance | MEDIUM | `type-` |
| 6 | Memory Management | MEDIUM | `mem-` |
| 7 | Runtime Optimization | LOW-MEDIUM | `runtime-` |
| 8 | Advanced Patterns | LOW | `advanced-` |

## Table of Contents

1. Compiler Configuration — **CRITICAL**
   - 1.1 [Configure tsconfig for TypeScript 7](references/tscfg-typescript-7.md) — CRITICAL (explicit rootDir and types, supported module settings, and the right package for tools that load the compiler)
   - 1.2 [Configure Include and Exclude Properly](references/tscfg-exclude-properly.md) — HIGH (keeps scripts and generated files out of the program, and tests inside the type check)
   - 1.3 [Enable isolatedModules for Single-File Transpilers](references/tscfg-isolate-modules.md) — HIGH (reports constructs that SWC, esbuild and Babel cannot emit per file)
   - 1.4 [Declare Callbacks as Function Properties, Not Methods](references/tscfg-strict-function-types.md) — MEDIUM-HIGH (strictFunctionTypes checks function types soundly but leaves method syntax bivariant)
   - 1.5 [Enable Incremental Compilation](references/tscfg-enable-incremental.md) — MEDIUM (later runs re-check only changed files and the files that depend on them)
   - 1.6 [Use Project References for Large Codebases](references/tscfg-project-references.md) — MEDIUM (rebuilds only the changed project and its dependents, in parallel)
   - 1.7 [Keep Your Own Types Out of .d.ts Files Under skipLibCheck](references/tscfg-skip-lib-check.md) — MEDIUM (skipLibCheck also skips your hand-written declaration files, and broken names in them become any)
2. Type Safety Patterns — **HIGH**
   - 2.1 [Use Exhaustive Checks for Union Types](references/safety-exhaustive-checks.md) — HIGH (a new union member becomes a compile error at every place that must handle it)
   - 2.2 [Prefer unknown Over any](references/safety-prefer-unknown-over-any.md) — HIGH (forces a check before use and stops any from spreading through the code)
   - 2.3 [Check Indexed Access With noUncheckedIndexedAccess](references/safety-strict-null-checks.md) — HIGH (strict does not report a missing array element or record key)
   - 2.4 [Use Type Guards for Runtime Type Checking](references/safety-use-type-guards.md) — HIGH (a checked predicate replaces an unchecked type assertion)
   - 2.5 [Use const Assertions for Literal Types](references/safety-const-assertions.md) — MEDIUM-HIGH (keeps literal and tuple types that inference would widen)
   - 2.6 [Use Assertion Functions for Validation](references/safety-assertion-functions.md) — MEDIUM (one checked precondition that also narrows the type for the caller)
3. Async Patterns — **HIGH**
   - 3.1 [Avoid await Inside Loops](references/async-avoid-loop-await.md) — HIGH (independent iterations overlap instead of waiting for each other)
   - 3.2 [Await Only Where the Value Is Needed](references/async-defer-await.md) — HIGH (paths that do not use a result do not wait for it)
   - 3.3 [Use Promise.all for Independent Operations](references/async-parallel-promises.md) — HIGH (total wait is the slowest request instead of the sum of all requests)
   - 3.4 [Await Returned Promises Inside try/catch](references/async-return-await.md) — HIGH (without await the rejection never reaches your catch, and finally runs too early)
   - 3.5 [Annotate Public Async Function Contracts](references/async-explicit-return-types.md) — MEDIUM-HIGH (stops the any from response.json() at the function boundary)
4. Module Organization — **HIGH**
   - 4.1 [Avoid Barrel File Imports](references/module-avoid-barrel-imports.md) — HIGH (loads one module instead of every module that the index re-exports)
   - 4.2 [Avoid Circular Dependencies](references/module-avoid-circular-dependencies.md) — HIGH (prevents "Cannot access before initialization" errors that depend on import order)
   - 4.3 [List Global Type Packages Explicitly](references/module-control-types-inclusion.md) — HIGH (only the listed packages add globals, and test globals stay out of app code)
   - 4.4 [Use Dynamic Imports for Large Modules](references/module-dynamic-imports.md) — HIGH (large, rarely used dependencies move out of the initial bundle)
   - 4.5 [Use Type-Only Imports for Types](references/module-use-type-imports.md) — MEDIUM-HIGH (the import is erased, so the module is not loaded for its types)
5. Type System Performance — **MEDIUM**
   - 5.1 [Avoid Large Unions of Object Types](references/type-avoid-large-unions.md) — MEDIUM (members are compared pairwise when a union is reduced)
   - 5.2 [Add Explicit Return Types to Exported Functions](references/type-explicit-return-types.md) — MEDIUM (named public contracts, smaller declaration files, less inference work across package boundaries)
   - 5.3 [Extract Conditional Types to Named Aliases](references/type-extract-conditional-types.md) — MEDIUM (an alias is instantiated once per type argument instead of once per property)
   - 5.4 [Prefer Interfaces Over Type Intersections](references/type-interfaces-over-intersections.md) — MEDIUM (property conflicts are errors instead of silent never, and relationships are cached)
   - 5.5 [Make Recursive Conditional Types Tail-Recursive](references/type-limit-recursion-depth.md) — MEDIUM (a tail call recurses to 1000 levels, a nested call stops at about 50)
6. Memory Management — **MEDIUM**
   - 6.1 [Capture Only What a Long-Lived Callback Needs](references/mem-avoid-closure-leaks.md) — MEDIUM (a callback that outlives its creator keeps every captured object in memory)
   - 6.2 [Bound Module-Level Caches](references/mem-avoid-global-state.md) — MEDIUM (a module-level Map without a limit grows until the process runs out of memory)
   - 6.3 [Clean Up Event Listeners](references/mem-cleanup-event-listeners.md) — MEDIUM (a listener on window or another long-lived target keeps its owner alive)
   - 6.4 [Clear Intervals and Pending Timers](references/mem-clear-timers.md) — MEDIUM (an interval runs and keeps its callback alive until you clear it)
   - 6.5 [Use WeakMap for Object Metadata](references/mem-use-weakmap-for-metadata.md) — MEDIUM (the entry disappears with its key, no manual cleanup)
7. Runtime Optimization — **LOW-MEDIUM**
   - 7.1 [Avoid Spreading the Accumulator in a Loop](references/runtime-avoid-object-spread-in-loops.md) — MEDIUM (O(n) instead of O(n²) copies)
   - 7.2 [Hoist Loop-Invariant Work](references/runtime-cache-property-access.md) — LOW-MEDIUM (creates an expensive object once instead of once per iteration)
   - 7.3 [Prefer Native Methods Over Lodash](references/runtime-prefer-array-methods.md) — LOW-MEDIUM (no dependency, no bundle weight, exact types)
   - 7.4 [Use Set and Map for Repeated Lookups](references/runtime-use-set-for-lookups.md) — LOW-MEDIUM (O(1) per lookup instead of O(n))
   - 7.5 [Use for-of for Iteration With Side Effects](references/runtime-use-for-of-for-iteration.md) — LOW (no index errors, and break, continue and await work)
   - 7.6 [Use Modern String Methods](references/runtime-use-string-methods.md) — LOW (states the intent and avoids off-by-one and truncation bugs)
8. Advanced Patterns — **LOW**
   - 8.1 [Use satisfies for Type Validation with Inference](references/advanced-satisfies-operator.md) — MEDIUM (checks the value against a type and keeps the exact inferred keys)
   - 8.2 [Use Branded Types for Type-Safe IDs](references/advanced-branded-types.md) — LOW (prevents mixing IDs and units that share a primitive type)
   - 8.3 [Use Template Literal Types for String Patterns](references/advanced-template-literal-types.md) — LOW (reports a malformed string literal at compile time)

## How to Use

Run in the project root first:

```bash
npx -y @pymodel/react-frontend-skills detect   # installed vs. targeted versions
```

Read `references/<rule-id>.md` for each rule above that matches the task: why it matters, then incorrect vs. correct code.

## References

1. [https://github.com/microsoft/TypeScript/wiki/Performance](https://github.com/microsoft/TypeScript/wiki/Performance)
2. [https://www.typescriptlang.org/docs/handbook/](https://www.typescriptlang.org/docs/handbook/)
3. [https://v8.dev/blog](https://v8.dev/blog)
4. [https://nodejs.org/en/learn/diagnostics/memory](https://nodejs.org/en/learn/diagnostics/memory)
