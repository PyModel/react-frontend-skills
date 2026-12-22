---
name: zod
description: Zod 4 schema validation and type inference.
---

# Zod Best Practices

Comprehensive schema validation guide for Zod 4 in TypeScript applications. Contains 45 rules across 8 categories, prioritized by impact to guide automated refactoring and code generation.

## When to Apply

Reference these guidelines when:
- Writing new Zod schemas
- Choosing between parse() and safeParse()
- Implementing type inference with z.infer
- Handling validation errors for user feedback
- Composing complex object schemas
- Using refinements and transforms
- Optimizing bundle size and validation performance
- Reviewing Zod code for best practices

## Rule Categories by Priority

| Priority | Category | Impact | Prefix |
|----------|----------|--------|--------|
| 1 | Parsing & Validation | CRITICAL | `parse-` |
| 2 | Schema Definition | HIGH | `schema-` |
| 3 | Type Inference | HIGH | `type-` |
| 4 | Error Handling | HIGH | `error-` |
| 5 | Object Schemas | MEDIUM-HIGH | `object-` |
| 6 | Schema Composition | MEDIUM | `compose-` |
| 7 | Refinements & Transforms | MEDIUM | `refine-` |
| 8 | Performance & Bundle | LOW-MEDIUM | `perf-` |

## Quick Reference

### 1. Parsing & Validation (CRITICAL)

- `parse-validate-early` - Validate at system boundaries
- `parse-never-trust-json` - Parse the result of JSON.parse() and response.json()
- `parse-use-safeparse` - Use safeParse() for user input
- `parse-async-for-async-refinements` - Use the async methods for async refinements
- `parse-handle-all-issues` - Return all validation issues, not only the first
- `parse-avoid-double-validation` - Parse once and pass the typed result on
- `parse-validate-for-boolean-checks` - Use validate() for yes/no checks

### 2. Schema Definition (HIGH)

- `schema-use-primitives-correctly` - Choose the primitive that matches the incoming value
- `schema-use-unknown-not-any` - Use z.unknown() instead of z.any()
- `schema-avoid-optional-abuse` - Make fields required by default
- `schema-string-validations` - Set length, format and URL scheme on strings
- `schema-use-enums` - Use z.enum() for fixed values
- `schema-coercion-for-form-data` - Coerce form and query strings, and use z.stringbool() for booleans

### 3. Type Inference (HIGH)

- `type-use-z-infer` - Derive types with z.infer
- `type-enable-strict-mode` - Keep strict on, Zod requires it
- `type-input-vs-output` - Use z.input for the sender and z.infer for the parsed value
- `type-export-schemas-and-types` - Export the inferred type beside a shared schema
- `type-branded-types` - Brand IDs that must not be mixed

### 4. Error Handling (HIGH)

- `error-custom-messages` - Write messages that tell the user what to do
- `error-avoid-throwing-in-refine` - Report issues instead of throwing in refine and transform
- `error-use-flatten` - Format errors with flattenError(), treeifyError() and prettifyError()
- `error-path-for-nested` - Keep issue.path in logs and responses
- `error-i18n` - Pass the locale per parse on a server

### 5. Object Schemas (MEDIUM-HIGH)

- `object-strict-vs-strip` - Choose an explicit unknown-key policy
- `object-partial-for-updates` - Derive PATCH schemas with partial(), without defaults
- `object-pick-omit` - Allow-list input and output fields with pick()
- `object-optional-vs-nullable` - Distinguish optional(), nullable() and nullish()
- `object-discriminated-unions` - Use discriminated unions for tagged objects
- `object-extend-for-composition` - Add fields with extend(), or safeExtend() after a refinement

### 6. Schema Composition (MEDIUM)

- `compose-shared-schemas` - Extract shared schemas into modules
- `compose-intersection` - Use an intersection only when extend() cannot work
- `compose-lazy-recursive` - Use getters for recursive schemas
- `compose-pipe` - Use pipe() to validate after a transform
- `compose-preprocess` - Prefer trim, coerce and stringbool over preprocess()

### 7. Refinements & Transforms (MEDIUM)

- `refine-vs-check` - Chain refine() for single rules, use superRefine() for several issues
- `refine-transform-coerce` - Choose between refine(), transform(), overwrite() and coerce
- `refine-add-path` - Set path, and when, on cross-field rules
- `refine-defaults` - Use default() for missing values and prefault() for nested objects
- `refine-catch` - Use catch() for data that you can lose
- `refine-use-codec` - Use z.codec() for two-way conversions

### 8. Performance & Bundle (LOW-MEDIUM)

- `perf-cache-schemas` - Create schemas once at module level
- `perf-lazy-loading` - Import schemas with the action or component that uses them
- `perf-arrays` - Limit array length, and parse large imports in batches
- `perf-compile-schemas` - Compile finished hot-path schemas with z.compile()
- `perf-zod-mini` - Use Zod Mini only for a measured bundle limit

## How to Use

Run in the project root first:

```bash
npx -y @pymodel/react-frontend-skills detect            # installed vs. targeted versions
```

Read `references/<rule-id>.md` for each rule above that matches the task: why it matters, then incorrect vs. correct code.

## Related Skills

- For React Hook Form integration, see `react-hook-form` skill

## Sources

- [Zod Official Documentation](https://zod.dev/)
- [Zod v4 Release Notes](https://zod.dev/v4)
- [Zod GitHub Repository](https://github.com/colinhacks/zod)
- [Zod Mini](https://zod.dev/packages/mini)
