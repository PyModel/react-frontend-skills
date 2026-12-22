---
title: Use the Current CLI for Component Lifecycle
impact: MEDIUM-HIGH
impactDescription: installs the files and dependencies that match the project's base and style
tags: shadcn, cli, registry, mcp, tooling
---

## Use the Current CLI for Component Lifecycle

Add, inspect and update components with the shadcn CLI (v4). It reads `components.json`, picks the files for the project's primitive library and style, and installs the dependencies. With `--diff` it shows the changes and writes nothing.

**Incorrect (hand-copied source: wrong base or style, missing dependencies, no upstream diff):**

```bash
# Pasting a Button from a blog post into components/ui/
```

**Correct (inspect, preview, then install):**

```bash
# The base (base, radix, aria or ui-sdk), aliases, icon library and installed components
npx shadcn@latest info
# Docs and example URLs for that base
npx shadcn@latest docs dialog

# Find and read an item. A registry name starts with @
npx shadcn@latest search @shadcn -q "sidebar"
npx shadcn@latest view sidebar

# See what changes, then install
npx shadcn@latest add sidebar --dry-run
npx shadcn@latest add sidebar --diff
npx shadcn@latest add sidebar
```

A data table is a guide, not a registry item: install `table` and see `data-use-tanstack-table-for-complex-tables`.

**Namespaced registries (`@registry/name`):**

```bash
npx shadcn@latest add @acme/button @internal/auth-system
```

```jsonc
// components.json
{
  "registries": {
    "@acme": "https://registry.acme.dev/{name}.json",
    "@internal": {
      "url": "https://internal.example.com/api/registry/{name}.json",
      "headers": { "Authorization": "Bearer ${REGISTRY_TOKEN}" }
    }
  }
}
```

**Notes:**

- New projects use **Base UI**. `init --base radix`, `aria` or `ui-sdk` selects another library, and existing projects keep theirs.
- `npx shadcn@latest mcp` starts an MCP server that lets an agent browse and install registry items.
- `eject` copies `shadcn/tailwind.css` into your global stylesheet and removes the `shadcn` dependency. It does not touch components: they are already your code.
- Installed files are ordinary project code. Never pass `--overwrite` to a component with local changes; merge the `--diff`.

Reference: [shadcn CLI](https://ui.shadcn.com/docs/cli)
