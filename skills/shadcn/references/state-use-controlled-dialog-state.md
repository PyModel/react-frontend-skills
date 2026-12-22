---
title: Use Controlled State for Dialogs Triggered Externally
impact: LOW-MEDIUM
impactDescription: one dialog that a row, a shortcut or a finished request can open and close
tags: state, controlled, dialog, modal, programmatic
---

## Use Controlled State for Dialogs Triggered Externally

A dialog with a `DialogTrigger` needs no state. Control it with `open` and `onOpenChange` when something else opens or closes it: a table row, a menu item, or a save that succeeded. For a list, render one dialog and store which item it shows.

**Incorrect (a dialog per row, and nothing closes it after the save):**

```tsx
function UsersTable({ users }: { users: User[] }) {
  return (
    <Table>
      <TableBody>
        {users.map((user) => (
          <TableRow key={user.id}>
            <TableCell>{user.name}</TableCell>
            <TableCell>
              <Dialog>
                <DialogTrigger>Edit</DialogTrigger>
                <DialogContent>
                  <DialogTitle>Edit user</DialogTitle>
                  <EditUserForm user={user} />
                </DialogContent>
              </Dialog>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
```

**Correct (one controlled dialog for the table):**

```tsx
function UsersTable({ users }: { users: User[] }) {
  const [editingUser, setEditingUser] = useState<User | null>(null)

  return (
    <>
      <Table>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell>{user.name}</TableCell>
              <TableCell>
                <Button size="sm" aria-label={`Edit ${user.name}`} onClick={() => setEditingUser(user)}>
                  Edit
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={editingUser !== null} onOpenChange={(open) => !open && setEditingUser(null)}>
        <DialogContent>
          <DialogTitle>Edit user</DialogTitle>
          {editingUser && <EditUserForm key={editingUser.id} user={editingUser} onSaved={() => setEditingUser(null)} />}
        </DialogContent>
      </Dialog>
    </>
  )
}
```

`onOpenChange` also reports Escape and a click outside. If you ignore it, neither closes the dialog.

Reference: [Base UI Dialog](https://base-ui.com/react/components/dialog) · [Radix Dialog](https://www.radix-ui.com/primitives/docs/components/dialog)
