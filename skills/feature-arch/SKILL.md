---
name: feature-arch
description: Feature-based React folder structure and module boundaries.
---

# Feature-Based Architecture Best Practices

Rules for organizing a React application by features with clear boundaries. Contains 39 rules across 8 categories, prioritized by impact.

## When to Apply

Reference these guidelines when:
- Creating new features or modules
- Organizing project directory structure
- Setting up import rules and boundaries
- Implementing data fetching patterns
- Composing components from multiple features
- Reviewing code for architecture violations

## Rule Categories by Priority

| Priority | Category | Impact | Prefix |
|----------|----------|--------|--------|
| 1 | Directory Structure | HIGH | `struct-` |
| 2 | Import & Dependencies | HIGH | `import-` |
| 3 | Data Fetching | HIGH | `fquery-` |
| 4 | Component Organization | MEDIUM-HIGH | `fcomp-` |
| 5 | Module Boundaries | MEDIUM | `bound-` |
| 6 | State Management | MEDIUM | `fstate-` |
| 7 | Testing Strategy | MEDIUM | `test-` |
| 8 | Naming Conventions | LOW-MEDIUM | `name-` |

## Quick Reference

### 1. Directory Structure (HIGH)

- `struct-feature-folders` - Organize by feature, not technical type
- `struct-feature-self-contained` - Make features self-contained
- `struct-shared-layer` - Use shared layer for truly generic code only
- `struct-app-layer` - Separate app layer from features
- `struct-flat-hierarchy` - Keep directory hierarchy flat
- `struct-optional-segments` - Include only necessary segments

### 2. Import & Dependencies (HIGH)

- `import-unidirectional-flow` - Enforce unidirectional import flow, with an ESLint configuration
- `import-no-cross-feature` - Prohibit cross-feature imports and connect features in the page
- `import-public-api` - Export through public API only
- `import-avoid-barrel-files` - Avoid barrel files inside features
- `import-path-aliases` - Use consistent path aliases
- `import-type-only` - Declare the types that a feature needs, do not import them from another one

### 3. Data Fetching (HIGH)

- `fquery-parallel-fetching` - Fetch independent data in parallel
- `fquery-avoid-n-plus-one` - Avoid N+1 query patterns
- `fquery-server-component-fetching` - Fetch at server component level
- `fquery-colocate-with-feature` - Colocate requests, keys and query options with features
- `fquery-feature-scoped-keys` - Use feature-scoped query keys
- `fquery-single-responsibility` - Keep query functions single-purpose

### 4. Component Organization (MEDIUM-HIGH)

- `fcomp-single-responsibility` - Separate the code that gets data from the code that shows it
- `fcomp-composition-over-props` - Prefer composition over prop drilling
- `fcomp-props-as-data-boundary` - Use props as feature boundaries
- `fcomp-error-boundaries` - Use feature-level error boundaries
- `fcomp-colocate-styles` - Colocate styles with components

### 5. Module Boundaries (MEDIUM)

- `bound-callbacks-over-events` - Connect features with callbacks, not a global event bus
- `bound-interface-contracts` - Define explicit interface contracts
- `bound-feature-scoped-routing` - Scope routing to feature concerns
- `bound-feature-size` - Split features by business domain

### 6. State Management (MEDIUM)

- `fstate-server-state-separation` - Separate server state from client state
- `fstate-feature-scoped-stores` - Scope state stores to features
- `fstate-lift-minimally` - Lift state only as high as necessary
- `fstate-context-sparingly` - Use context sparingly for feature state
- `fstate-reset-on-unmount` - Create the state of a flow per visit

### 7. Testing Strategy (MEDIUM)

- `test-colocate-with-feature` - Colocate tests with features
- `test-feature-isolation` - Test features in isolation, without mocks of other features
- `test-integration-at-app-layer` - Write integration tests at app layer
- `test-shared-utilities` - Create feature-specific test utilities

### 8. Naming Conventions (LOW-MEDIUM)

- `name-feature-naming` - Use domain-driven feature names
- `name-file-conventions` - Use one file naming style
- `name-descriptive-exports` - Use descriptive export names

## How to Use

Read `references/<rule-id>.md` for each rule above that matches the task: why it matters, then incorrect vs. correct code.

The three layers (`shared`, `features`, `app`) are those of [Bulletproof React](https://github.com/alan2207/bulletproof-react). [Feature-Sliced Design](https://feature-sliced.design/) uses the same import rule with more layers (`pages`, `widgets`, `entities`). If the project already follows it, keep its layers and apply the rules here to them.

## Related Skills

- For data fetching, see `tanstack-query` skill
- For React component patterns, see `react` skill
