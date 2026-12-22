---
title: Apply Mobile-First Responsive Design
impact: MEDIUM
impactDescription: keeps the important columns and actions on a small screen
tags: style, responsive, mobile-first, breakpoints, tailwind
---

## Apply Mobile-First Responsive Design

Unprefixed utilities apply to every width, and `sm:`, `md:` and `lg:` apply from that width up. Write the small-screen layout first, then add to it.

**Incorrect (a phone user must scroll sideways to find the amount):**

```tsx
function OrdersTable({ orders }: { orders: Order[] }) {
  return (
    <Table>
      <TableBody>
        {orders.map((order) => (
          <TableRow key={order.id}>
            <TableCell className="w-[200px]">{order.customer}</TableCell>
            <TableCell className="w-[150px]">{order.status}</TableCell>
            <TableCell className="w-[250px]">{order.email}</TableCell>
            <TableCell className="w-[100px]">{order.amount}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
```

**Correct (secondary columns appear when there is room):**

```tsx
function OrdersTable({ orders }: { orders: Order[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Customer</TableHead>
          <TableHead className="hidden sm:table-cell">Status</TableHead>
          <TableHead className="hidden md:table-cell">Email</TableHead>
          <TableHead className="text-right">Amount</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => (
          <TableRow key={order.id}>
            <TableCell>{order.customer}</TableCell>
            <TableCell className="hidden sm:table-cell">{order.status}</TableCell>
            <TableCell className="hidden md:table-cell">{order.email}</TableCell>
            <TableCell className="text-right">{order.amount}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
```

- `Table` already wraps itself in an `overflow-x-auto` container. Do not add another one.
- Show the hidden columns somewhere else, for example on the detail page. Do not remove information for phone users.
- Hide the `TableHead` and every `TableCell` of a column at the same breakpoint.

Reference: [Tailwind responsive design](https://tailwindcss.com/docs/responsive-design)
