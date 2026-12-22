---
title: Open Dialogs from Dialogs and Menus Correctly
impact: MEDIUM
impactDescription: Escape closes one layer, and the focus returns to the control that opened it
tags: comp, dialog, nesting, focus, menu
---

## Open Dialogs from Dialogs and Menus Correctly

Dialogs can nest in Radix and in Base UI. Render the inner dialog, with its own trigger, inside the content of the outer one. Use `AlertDialog` to confirm a destructive action.

A menu is different: its content unmounts when an item is chosen, and a dialog inside it unmounts too. Render that dialog beside the menu and open it with state.

**Incorrect (the dialog is part of the menu content, so it never opens):**

```tsx
<DropdownMenu>
  <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem onClick={() => setRenameOpen(true)}>Rename</DropdownMenuItem>
    <RenameDialog open={renameOpen} onOpenChange={setRenameOpen} />
  </DropdownMenuContent>
</DropdownMenu>
```

**Correct (from a menu: the dialog is beside the menu):**

```tsx
<>
  <DropdownMenu>
    <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuItem onClick={() => setRenameOpen(true)}>Rename</DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
  <RenameDialog open={renameOpen} onOpenChange={setRenameOpen} />
</>
```

In Radix this dialog has no trigger that gets the focus back: return it to the menu trigger in `onCloseAutoFocus` (see `state-use-controlled-dialog-state`).

**Correct (from a dialog: nested, with its own trigger):**

```tsx
<Dialog>
  <DialogTrigger>Settings</DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Settings</DialogTitle>
    </DialogHeader>
    <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
      <AlertDialogTrigger>Delete account</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete account?</AlertDialogTitle>
          <AlertDialogDescription>You cannot undo this.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => {
              deleteAccount()
              setConfirmOpen(false) // In Base UI the action is a plain button and closes nothing
            }}
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </DialogContent>
</Dialog>
```

Do not move the confirmation outside the open dialog. In Radix the focus then does not return to the button that opened it.

Reference: [shadcn/ui Alert Dialog](https://ui.shadcn.com/docs/components/alert-dialog) · [Dialog](https://ui.shadcn.com/docs/components/dialog)
