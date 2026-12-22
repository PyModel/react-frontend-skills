---
title: Paginate Large Datasets Server-Side
impact: MEDIUM-HIGH
impactDescription: loads one page instead of the full collection
tags: data, pagination, server-side, api, performance
---

## Paginate Large Datasets Server-Side

When the full collection is too large to load, let the server return one page and the total row count. Set `manualPagination` so that TanStack Table does not slice the rows again, and put the page into the query key. A small, bounded collection can stay client-side.

**Incorrect (loads every product to show ten):**

```tsx
const features = tableFeatures({
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
})

function ProductTable({ columns }: { columns: ColumnDef<typeof features, Product>[] }) {
  const { data = [] } = useQuery({ queryKey: ["products"], queryFn: fetchAllProducts })
  const table = useTable({ features, data, columns })

  return <ProductRows rows={table.getRowModel().rows.map((row) => row.original)} />
}
```

**Correct (one page per request, the server counts the rows):**

```tsx
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { rowPaginationFeature, tableFeatures, useTable, type ColumnDef } from "@tanstack/react-table"

const features = tableFeatures({ rowPaginationFeature })
const noProducts: Product[] = [] // A stable reference while the first page loads

function ProductTable({ columns }: { columns: ColumnDef<typeof features, Product>[] }) {
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 })

  const { data, error } = useQuery({
    queryKey: ["products", pagination],
    queryFn: () => fetchProductPage(pagination), // { rows, rowCount }
    placeholderData: keepPreviousData, // Keep the old page on screen until the next one arrives
  })

  const table = useTable({
    features,
    columns,
    data: data?.rows ?? noProducts,
    rowCount: data?.rowCount ?? 0,
    manualPagination: true,
    state: { pagination },
    onPaginationChange: setPagination,
  })

  return (
    <>
      {error && <p role="alert">The products could not be loaded.</p>}
      <ProductRows rows={table.getRowModel().rows.map((row) => row.original)} />
      <div className="flex items-center justify-end gap-2 py-4">
        <span className="text-sm text-muted-foreground">
          Page {pagination.pageIndex + 1}
          {data && ` of ${table.getPageCount()}`}
        </span>
        <Button variant="outline" size="sm" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
          Previous
        </Button>
        <Button variant="outline" size="sm" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
          Next
        </Button>
      </div>
    </>
  )
}
```

When the server pages, it must also sort and filter. Put both into the query key, and go back to the first page when they change.

Reference: [TanStack Table pagination](https://tanstack.com/table/latest/docs/framework/react/guide/pagination)
