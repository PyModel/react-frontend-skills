---
title: Use TanStack Table for Complex Data Tables
impact: MEDIUM-HIGH
impactDescription: sorting, filtering, selection and pagination from one tested table model
tags: data, tanstack-table, sorting, filtering, pagination
---

## Use TanStack Table for Complex Data Tables

When a table needs sorting, filtering, selection or pagination, use TanStack Table v9 for the logic and shadcn's `Table` for the markup. In v9 you register each feature with `tableFeatures()` and create the table with `useTable`. There is no `useReactTable` and there are no `get*RowModel` options.

**Incorrect (hand-written sort: "Zoe" comes before "adam", and no state is announced):**

```tsx
function UserTable({ users }: { users: User[] }) {
  const [ascending, setAscending] = useState(true)
  const sorted = [...users].sort((a, b) => (a.name > b.name ? 1 : -1) * (ascending ? 1 : -1))

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead onClick={() => setAscending(!ascending)}>Name</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sorted.map((user) => (
          <TableRow key={user.id}>
            <TableCell>{user.name}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
```

**Correct (registered features, sortable header button, `aria-sort`):**

```tsx
import {
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_text,
  tableFeatures,
  useTable,
} from "@tanstack/react-table"
import { ArrowUpDownIcon } from "lucide-react"

// Define features and columns outside the component, so their references are stable
const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  // Without these, strings fall back to a case-sensitive comparison
  sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text },
})

const columnHelper = createColumnHelper<typeof features, User>()
const columns = columnHelper.columns([
  columnHelper.accessor("name", {
    header: ({ column }) => (
      <Button variant="ghost" onClick={column.getToggleSortingHandler()}>
        Name
        <ArrowUpDownIcon data-icon="inline-end" />
      </Button>
    ),
  }),
  columnHelper.accessor("email", { header: "Email", enableSorting: false }),
])

const ariaSort = { asc: "ascending", desc: "descending" } as const

function UserTable({ users }: { users: User[] }) {
  const table = useTable({ features, data: users, columns })

  return (
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => {
              const sorted = header.column.getIsSorted()
              return (
                <TableHead key={header.id} aria-sort={sorted ? ariaSort[sorted] : undefined}>
                  <table.FlexRender header={header} />
                </TableHead>
              )
            })}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.map((row) => (
          <TableRow key={row.id}>
            {row.getAllCells().map((cell) => (
              <TableCell key={cell.id}>
                <table.FlexRender cell={cell} />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
```

A method exists only when its feature is registered: `row.getVisibleCells()` needs `columnVisibilityFeature`. For a short, static list, a plain `Table` is enough.

Reference: [shadcn/ui data table](https://ui.shadcn.com/docs/components/data-table) · [TanStack Table](https://tanstack.com/table/latest/docs/overview)
