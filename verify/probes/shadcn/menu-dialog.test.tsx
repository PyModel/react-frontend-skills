import { useState, type ReactNode } from 'react'
import { Menu as BaseMenu } from '@base-ui/react/menu'
import { DropdownMenu } from 'radix-ui'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test } from 'vitest'
import { dialogs } from './ui'

const settle = () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 80)))

interface MenuProps { onPick: () => void; children?: ReactNode }
const menus = {
  radix: ({ onPick, children }: MenuProps) => <DropdownMenu.Root><DropdownMenu.Trigger>menu</DropdownMenu.Trigger><DropdownMenu.Portal><DropdownMenu.Content><DropdownMenu.Item onSelect={onPick}>rename</DropdownMenu.Item>{children}</DropdownMenu.Content></DropdownMenu.Portal></DropdownMenu.Root>,
  base: ({ onPick, children }: MenuProps) => <BaseMenu.Root><BaseMenu.Trigger>menu</BaseMenu.Trigger><BaseMenu.Portal><BaseMenu.Positioner><BaseMenu.Popup><BaseMenu.Item onClick={onPick}>rename</BaseMenu.Item>{children}</BaseMenu.Popup></BaseMenu.Positioner></BaseMenu.Portal></BaseMenu.Root>,
}

const pick = async (user: ReturnType<typeof userEvent.setup>) => {
  screen.getByText('menu').focus()
  await user.keyboard('{Enter}')
  await settle()
  await user.keyboard('{Enter}')
  await settle()
}

test.each(['radix', 'base'] as const)('%s: a dialog beside the menu opens from an item and gives the focus back to the menu trigger', async (base) => {
  const user = userEvent.setup()
  const { dialog: D } = dialogs[base]
  const Menu = menus[base]
  function App() {
    const [open, setOpen] = useState(false)
    return <><Menu onPick={() => setOpen(true)} /><D.Root open={open} onOpenChange={setOpen}><D.Content><D.Title>Rename</D.Title><button>save</button></D.Content></D.Root></>
  }
  render(<App />)
  await pick(user)
  expect(screen.getByRole('dialog', { name: 'Rename' })).toBeInstanceOf(HTMLElement)
  expect(document.activeElement?.textContent).toBe('save')
  await user.keyboard('{Escape}')
  await settle()
  expect(document.activeElement?.textContent).toBe('menu')
})

test.each(['radix', 'base'] as const)('%s: a dialog inside the menu content unmounts with the menu', async (base) => {
  const user = userEvent.setup()
  const { dialog: D } = dialogs[base]
  const Menu = menus[base]
  function App() {
    const [open, setOpen] = useState(false)
    return <Menu onPick={() => setOpen(true)}><D.Root open={open} onOpenChange={setOpen}><D.Content><D.Title>Rename</D.Title><button>save</button></D.Content></D.Root></Menu>
  }
  render(<App />)
  await pick(user)
  expect(screen.queryByRole('dialog')).toBeNull()
})
