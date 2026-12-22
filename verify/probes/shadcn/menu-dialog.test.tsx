import { useRef, useState, type ReactNode, type RefObject } from 'react'
import { Menu as BaseMenu } from '@base-ui/react/menu'
import { DropdownMenu } from 'radix-ui'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { dialogs, focused } from './ui'

interface MenuProps { onPick: () => void; triggerRef?: RefObject<HTMLButtonElement | null>; children?: ReactNode }
const menus = {
  radix: ({ onPick, triggerRef, children }: MenuProps) => <DropdownMenu.Root><DropdownMenu.Trigger ref={triggerRef}>menu</DropdownMenu.Trigger><DropdownMenu.Portal><DropdownMenu.Content><DropdownMenu.Item onClick={onPick}>rename</DropdownMenu.Item>{children}</DropdownMenu.Content></DropdownMenu.Portal></DropdownMenu.Root>,
  base: ({ onPick, triggerRef, children }: MenuProps) => <BaseMenu.Root><BaseMenu.Trigger ref={triggerRef}>menu</BaseMenu.Trigger><BaseMenu.Portal><BaseMenu.Positioner><BaseMenu.Popup><BaseMenu.Item onClick={onPick}>rename</BaseMenu.Item>{children}</BaseMenu.Popup></BaseMenu.Positioner></BaseMenu.Portal></BaseMenu.Root>,
}
const focusIs = (text: string) => waitFor(() => { expect(focused()).toBe(text) })

const pick = async (user: ReturnType<typeof userEvent.setup>) => {
  screen.getByText('menu').focus()
  await user.keyboard('{Enter}')
  await focusIs('rename')
  await user.keyboard('{Enter}')
}

test.each([['radix', false, null], ['radix', true, 'menu'], ['base', false, 'menu']] as const)('%s, onCloseAutoFocus=%s: a dialog beside the menu opens from onClick, and on close the focus is on %s', async (base, giveBack, end) => {
  const user = userEvent.setup()
  const { dialog: D } = dialogs[base]
  const Menu = menus[base]
  const closed = vi.fn()
  function App() {
    const [open, setOpen] = useState(false)
    const triggerRef = useRef<HTMLButtonElement>(null)
    const radixOnly = base === 'radix' && {
      onCloseAutoFocus: (event: Event) => {
        closed()
        if (!giveBack) return
        event.preventDefault()
        triggerRef.current?.focus()
      },
    }
    return <><Menu triggerRef={triggerRef} onPick={() => setOpen(true)} /><D.Root open={open} onOpenChange={setOpen}><D.Content {...radixOnly}><D.Title>Rename</D.Title><button>save</button></D.Content></D.Root></>
  }
  render(<App />)
  await pick(user)
  await focusIs('save')
  await user.keyboard('{Escape}')
  await waitFor(() => { expect(screen.queryByText('Rename')).toBeNull() })
  if (base === 'radix') await waitFor(() => { expect(closed).toHaveBeenCalled() })
  else await focusIs('menu')
  expect(focused()).toBe(end)
})

test.each(['radix', 'base'] as const)('%s: a dialog inside the menu content unmounts with the menu', async (base) => {
  const user = userEvent.setup()
  const { dialog: D } = dialogs[base]
  const Menu = menus[base]
  const picked = vi.fn()
  function App() {
    const [open, setOpen] = useState(false)
    return <Menu onPick={() => { picked(); setOpen(true) }}><D.Root open={open} onOpenChange={setOpen}><D.Content><D.Title>Rename</D.Title><button>save</button></D.Content></D.Root></Menu>
  }
  render(<App />)
  await pick(user)
  await waitFor(() => { expect(screen.queryByText('rename')).toBeNull() })
  expect(picked).toHaveBeenCalledOnce()
  expect(screen.queryByRole('dialog')).toBeNull()
})
