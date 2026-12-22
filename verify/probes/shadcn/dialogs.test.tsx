import { useState } from 'react'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'
import { dialogs } from './ui'

const focused = () => document.activeElement?.textContent
// The primitives move the focus after a frame.
const settle = () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 50)))

describe.each(['radix', 'base'] as const)('%s', (base) => {
  const { dialog: D, alert: A } = dialogs[base]

  test('DialogContent outside Dialog throws', () => {
    const silence = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<D.Content>orphan</D.Content>)).toThrow(/must be used within|DialogRootContext is missing/)
    silence.mockRestore()
  })

  test('focus moves in, Tab wraps inside, Escape closes and gives the focus back to the trigger', async () => {
    const user = userEvent.setup()
    render(<><D.Root><D.Trigger>open</D.Trigger><D.Content><D.Title>T</D.Title><button>one</button><button>two</button></D.Content></D.Root><button>behind</button></>)
    await user.click(screen.getByText('open'))
    await settle()
    const trail = [focused()]
    for (let i = 0; i < 2; i++) { await user.tab(); trail.push(focused()) }
    expect(trail).toEqual(['one', 'two', 'one'])
    expect(screen.getByRole('dialog', { name: 'T' })).toBeInstanceOf(HTMLElement)
    await user.keyboard('{Escape}')
    await settle()
    expect([focused(), screen.queryByRole('dialog')]).toEqual(['open', null])
  })

  test('a controlled dialog without a trigger gives the focus back to the button that opened it', async () => {
    const user = userEvent.setup()
    function App() {
      const [open, setOpen] = useState(false)
      return <><button onClick={() => setOpen(true)}>edit</button><D.Root open={open} onOpenChange={setOpen}><D.Content><D.Title>T</D.Title><button>one</button></D.Content></D.Root></>
    }
    render(<App />)
    await user.click(screen.getByText('edit'))
    await settle()
    expect(focused()).toBe('one')
    await user.keyboard('{Escape}')
    await settle()
    expect(focused()).toBe('edit')
  })

  test.each([['a dialog', D, 'dialog'], ['an alert dialog', A, 'alertdialog']] as const)('%s nested in the content: Escape closes only the inner one and focuses its trigger', async (_, Inner, role) => {
    const user = userEvent.setup()
    render(
      <D.Root><D.Trigger>settings</D.Trigger><D.Content><D.Title>Settings</D.Title><button>first</button>
        <Inner.Root><Inner.Trigger>delete</Inner.Trigger><Inner.Content><Inner.Title>Sure?</Inner.Title><Inner.Close>cancel</Inner.Close></Inner.Content></Inner.Root>
      </D.Content></D.Root>
    )
    await user.click(screen.getByText('settings'))
    await settle()
    await user.click(screen.getByText('delete'))
    await settle()
    expect(screen.getByRole(role, { name: 'Sure?' })).toBeInstanceOf(HTMLElement)
    expect(focused()).toBe('cancel')
    await user.keyboard('{Escape}')
    await settle()
    expect(screen.queryByText('Sure?')).toBeNull()
    expect(screen.getByRole('dialog', { name: 'Settings' })).toBeInstanceOf(HTMLElement)
    expect(focused()).toBe('delete')
  })

  test('an alert dialog rendered beside the open dialog: Radix does not give the focus back to the button', async () => {
    const user = userEvent.setup()
    function App() {
      const [confirm, setConfirm] = useState(false)
      return (
        <>
          <D.Root><D.Trigger>settings</D.Trigger><D.Content><D.Title>Settings</D.Title><button>first</button><button onClick={() => setConfirm(true)}>delete</button></D.Content></D.Root>
          <A.Root open={confirm} onOpenChange={setConfirm}><A.Content><A.Title>Sure?</A.Title><A.Close>cancel</A.Close></A.Content></A.Root>
        </>
      )
    }
    render(<App />)
    await user.click(screen.getByText('settings'))
    await settle()
    await user.click(screen.getByText('delete'))
    await settle()
    await user.keyboard('{Escape}')
    await settle()
    // Radix leaves it on the dialog container or on <body>, depending on timing.
    expect(document.activeElement?.tagName === 'BUTTON').toBe(base === 'base')
  })
})
