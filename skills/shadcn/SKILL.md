---
name: shadcn
description: shadcn/ui components on Radix or Base UI.
---

# shadcn/ui Community Best Practices

Current best-practices guide for shadcn/ui, audited against the registry and CLI 4.24.1. First find the primitive library of the project: `npx shadcn@latest info` prints `base`. New projects use Base UI. Radix, React Aria and UI SDK are also supported, and their composition APIs differ. The rules show Base UI and Radix.

## When to Apply

Reference these guidelines when:
- Writing new shadcn/ui components or composing primitives
- Implementing forms with React Hook Form and Zod validation
- Building data tables or handling large dataset displays
- Customizing themes or adding dark mode support
- Reviewing code for accessibility compliance

## Rule Categories by Priority

| Priority | Category | Impact | Prefix |
|----------|----------|--------|--------|
| 1 | Accessibility Preservation | CRITICAL | `ally-` |
| 2 | Component Architecture | HIGH | `arch-` |
| 3 | Styling & Theming | MEDIUM-HIGH | `style-` |
| 4 | Form Patterns | MEDIUM-HIGH | `form-` |
| 5 | Data Display | MEDIUM-HIGH | `data-` |
| 6 | Component Composition | MEDIUM | `comp-` |
| 7 | Performance Optimization | MEDIUM | `perf-` |
| 8 | State Management | LOW-MEDIUM | `state-` |

## Quick Reference

### 1. Accessibility Preservation (CRITICAL)

- [`ally-preserve-aria-attributes`](references/ally-preserve-aria-attributes.md) - Keep the primitive's ARIA attributes intact
- [`ally-provide-sr-only-labels`](references/ally-provide-sr-only-labels.md) - Name icon-only buttons
- [`ally-maintain-focus-management`](references/ally-maintain-focus-management.md) - Use the modal components for the focus; in Radix, restore it yourself when there is no trigger
- [`ally-preserve-keyboard-navigation`](references/ally-preserve-keyboard-navigation.md) - Keep the keyboard patterns; they differ between Radix and Base UI
- [`ally-ensure-color-contrast`](references/ally-ensure-color-contrast.md) - Check the contrast of every token pair, including the generated ones

### 2. Component Architecture (HIGH)

- [`arch-use-asChild-for-custom-triggers`](references/arch-use-asChild-for-custom-triggers.md) - Use `render` (Base UI) or `asChild` (Radix) for custom triggers and links
- [`arch-current-cli-registry`](references/arch-current-cli-registry.md) - Inspect, add and update components with the CLI (v4, registries, MCP)
- [`arch-unified-radix-package`](references/arch-unified-radix-package.md) - Import Radix primitives from the unified radix-ui package
- [`arch-preserve-radix-primitive-structure`](references/arch-preserve-radix-primitive-structure.md) - Render every part inside its parent, with a title and groups
- [`arch-extend-variants-with-cva`](references/arch-extend-variants-with-cva.md) - Add variants to the component you own instead of classes at the call site
- [`arch-use-cn-for-class-merging`](references/arch-use-cn-for-class-merging.md) - Join classes with cn(), className last
- [`arch-forward-refs-for-composable-components`](references/arch-forward-refs-for-composable-components.md) - Pass element props and ref through wrappers
- [`arch-isolate-component-variants`](references/arch-isolate-component-variants.md) - Separate shared classes from variant classes

### 3. Styling & Theming (MEDIUM-HIGH)

- [`style-use-css-variables-for-theming`](references/style-use-css-variables-for-theming.md) - Use token classes, not palette colors
- [`style-avoid-important-overrides`](references/style-avoid-important-overrides.md) - Prefer variants and className over important overrides
- [`style-use-tailwind-theme-extend`](references/style-use-tailwind-theme-extend.md) - Add theme tokens in CSS with @theme inline
- [`style-consistent-spacing-scale`](references/style-consistent-spacing-scale.md) - Keep the component's padding and use gap on the Tailwind scale
- [`style-responsive-design-patterns`](references/style-responsive-design-patterns.md) - Write the small-screen layout first
- [`style-dark-mode-support`](references/style-dark-mode-support.md) - Define complete colors for light and dark, and toggle with resolvedTheme

### 4. Form Patterns (MEDIUM-HIGH)

- [`form-use-react-hook-form-integration`](references/form-use-react-hook-form-integration.md) - Build forms from Controller and Field
- [`form-use-zod-for-schema-validation`](references/form-use-zod-for-schema-validation.md) - Derive validation and types from one Zod schema
- [`form-show-validation-errors-correctly`](references/form-show-validation-errors-correctly.md) - Show errors on submit or on leaving the field
- [`form-handle-async-validation`](references/form-handle-async-validation.md) - Debounce server checks, cancel them on submit and check again
- [`form-reset-form-state-correctly`](references/form-reset-form-state-correctly.md) - Reset after success; pass loaded data to values

### 5. Data Display (MEDIUM-HIGH)

- [`data-use-tanstack-table-for-complex-tables`](references/data-use-tanstack-table-for-complex-tables.md) - Use TanStack Table v9 for sorting, filtering and selection
- [`data-virtualize-large-lists`](references/data-virtualize-large-lists.md) - Render only the visible rows of a long list
- [`data-use-skeleton-loading-states`](references/data-use-skeleton-loading-states.md) - Reserve the layout with Skeleton while data loads
- [`data-paginate-server-side`](references/data-paginate-server-side.md) - Load one page at a time for large datasets
- [`data-empty-states-with-guidance`](references/data-empty-states-with-guidance.md) - Explain an empty list and offer the next action with Empty

### 6. Component Composition (MEDIUM)

- [`comp-compose-with-compound-components`](references/comp-compose-with-compound-components.md) - Compose parts and children instead of adding props
- [`comp-use-drawer-for-mobile-modals`](references/comp-use-drawer-for-mobile-modals.md) - Show long modal content in a Drawer on phones
- [`comp-use-combobox-for-searchable-selects`](references/comp-use-combobox-for-searchable-selects.md) - Use Combobox for a long list of options
- [`comp-nest-dialogs-correctly`](references/comp-nest-dialogs-correctly.md) - Nest dialogs in dialogs, but keep them outside menus
- [`comp-create-reusable-form-fields`](references/comp-create-reusable-form-fields.md) - Extract typed form field components
- [`comp-use-slot-pattern-for-flexibility`](references/comp-use-slot-pattern-for-flexibility.md) - Support render or asChild in your own components

### 7. Performance Optimization (MEDIUM)

- [`perf-lazy-load-heavy-components`](references/perf-lazy-load-heavy-components.md) - Load editors, charts and maps when the user opens them
- [`perf-memoize-expensive-renders`](references/perf-memoize-expensive-renders.md) - Give list rows stable props; React Compiler or memo can then skip them
- [`perf-optimize-icon-imports`](references/perf-optimize-icon-imports.md) - Import icons by name from the package entry
- [`perf-avoid-unnecessary-rerenders-in-forms`](references/perf-avoid-unnecessary-rerenders-in-forms.md) - Read live form values with useWatch in a child
- [`perf-debounce-search-inputs`](references/perf-debounce-search-inputs.md) - Debounce and cancel server searches

### 8. State Management (LOW-MEDIUM)

- [`state-prefer-uncontrolled-for-simple-inputs`](references/state-prefer-uncontrolled-for-simple-inputs.md) - Read a value on submit from FormData
- [`state-lift-state-to-appropriate-level`](references/state-lift-state-to-appropriate-level.md) - Lift state to the closest common parent
- [`state-use-controlled-dialog-state`](references/state-use-controlled-dialog-state.md) - Control one dialog for a list or an external trigger
- [`state-colocate-state-with-components`](references/state-colocate-state-with-components.md) - Let components keep their own UI state

## How to Use

Run in the project root first:

```bash
npx -y @pymodel/react-frontend-skills detect  # installed vs. targeted versions
```

Read `references/<rule-id>.md` for each rule above that matches the task: why it matters, then incorrect vs. correct code.
