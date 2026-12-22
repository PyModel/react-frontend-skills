import { useRef, useState } from 'react'
import { AlertDialog as BaseAlertDialog } from '@base-ui/react/alert-dialog'
import { Button as BaseButton } from '@base-ui/react/button'
import { Drawer as BaseDrawer } from '@base-ui/react/drawer'
import { AlertDialog as RadixAlertDialog } from 'radix-ui'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { dialogs, focused } from './ui'

afterEach(() => { vi.restoreAllMocks() })
const focusIs = (text: string) => waitFor(() => { expect(focused()).toBe(text) })
const gone = (text: string) => waitFor(() => { expect(screen.queryByText(text)).toBeNull() })

describe.each(['radix', 'base'] as const)('%s', (base) => {
  const { dialog: D, alert: A } = dialogs[base]

  test('DialogContent outside Dialog throws', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<D.Content>orphan</D.Content>)).toThrow(/must be used within|DialogRootContext is missing/)
  })

  test('focus moves in, Tab wraps inside, Escape closes and gives the focus back to the trigger', async () => {
    const user = userEvent.setup()
    render(<><D.Root><D.Trigger>open</D.Trigger><D.Content><D.Title>T</D.Title><button>one</button><button>two</button></D.Content></D.Root><button>behind</button></>)
    await user.click(screen.getByText('open'))
    await focusIs('one')
    await user.tab()
    await focusIs('two')
    await user.tab()
    await focusIs('one')
    expect(screen.getByRole('dialog', { name: 'T' })).toBeInstanceOf(HTMLElement)
    await user.keyboard('{Escape}')
    await gone('T')
    await focusIs('open')
  })

  test('without a trigger, Base UI gives the focus back to the opener; Radix leaves it on <body> unless onCloseAutoFocus returns it', async () => {
    const user = userEvent.setup()
    const run = async (giveBack: boolean) => {
      const closed = vi.fn()
      function App() {
        const [open, setOpen] = useState(false)
        const openerRef = useRef<HTMLButtonElement>(null)
        const radixOnly = base === 'radix' && {
          onCloseAutoFocus: (event: Event) => {
            closed()
            if (!giveBack) return
            event.preventDefault()
            openerRef.current?.focus()
          },
        }
        return <><button onClick={(event) => { openerRef.current = event.currentTarget; setOpen(true) }}>edit</button><D.Root open={open} onOpenChange={setOpen}><D.Content {...radixOnly}><D.Title>T</D.Title><button>one</button></D.Content></D.Root></>
      }
      const { unmount } = render(<App />)
      await user.click(screen.getByText('edit'))
      await focusIs('one')
      await user.keyboard('{Escape}')
      await gone('T')
      // Radix moves the focus in the same event that calls onCloseAutoFocus.
      if (base === 'radix') await waitFor(() => { expect(closed).toHaveBeenCalled() })
      else await focusIs('edit')
      const result = focused()
      unmount()
      return result
    }
    expect(await run(false)).toBe(base === 'radix' ? null : 'edit')
    if (base === 'radix') expect(await run(true)).toBe('edit')
  })

  test.each([['a dialog', D, 'dialog'], ['an alert dialog', A, 'alertdialog']] as const)('%s nested in the content: Escape closes only the inner one and focuses its trigger', async (_, Inner, role) => {
    const user = userEvent.setup()
    render(
      <D.Root><D.Trigger>settings</D.Trigger><D.Content><D.Title>Settings</D.Title><button>first</button>
        <Inner.Root><Inner.Trigger>delete</Inner.Trigger><Inner.Content><Inner.Title>Sure?</Inner.Title><Inner.Close>cancel</Inner.Close></Inner.Content></Inner.Root>
      </D.Content></D.Root>
    )
    await user.click(screen.getByText('settings'))
    await focusIs('first')
    await user.click(screen.getByText('delete'))
    await focusIs('cancel')
    expect(screen.getByRole(role, { name: 'Sure?' })).toBeInstanceOf(HTMLElement)
    await user.keyboard('{Escape}')
    await gone('Sure?')
    await focusIs('delete')
    expect(screen.getByRole('dialog', { name: 'Settings' })).toBeInstanceOf(HTMLElement)
  })

  test('an alert dialog rendered beside the open dialog: only Base UI gives the focus back to the button', async () => {
    const user = userEvent.setup()
    const closed = vi.fn()
    function App() {
      const [confirm, setConfirm] = useState(false)
      return (
        <>
          <D.Root><D.Trigger>settings</D.Trigger><D.Content><D.Title>Settings</D.Title><button>first</button><button onClick={() => setConfirm(true)}>delete</button></D.Content></D.Root>
          <A.Root open={confirm} onOpenChange={setConfirm}><A.Content {...(base === 'radix' && { onCloseAutoFocus: closed })}><A.Title>Sure?</A.Title><A.Close>cancel</A.Close></A.Content></A.Root>
        </>
      )
    }
    render(<App />)
    await user.click(screen.getByText('settings'))
    await focusIs('first')
    await user.click(screen.getByText('delete'))
    await focusIs('cancel')
    await user.keyboard('{Escape}')
    await gone('Sure?')
    if (base === 'radix') {
      await waitFor(() => { expect(closed).toHaveBeenCalled() })
      expect(focused()).not.toBe('delete')
    } else await focusIs('delete')
  })

  test('state-use-controlled-dialog-state: when closing clears the item, the form is gone before the exit animation ends', async () => {
    const user = userEvent.setup()
    // An exit animation that does not end: Radix reads the animation name, Base UI waits for getAnimations().
    const read = window.getComputedStyle.bind(window)
    vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudo) => {
      const style = read(element, pseudo)
      Object.defineProperty(style, 'animationName', { configurable: true, get: () => (element.getAttribute('data-state') === 'closed' ? 'exit' : 'enter') })
      return style
    })
    const running = { finished: new Promise(() => {}), playState: 'running', pending: false }
    vi.spyOn(Element.prototype, 'getAnimations').mockImplementation(() => [running as unknown as Animation])

    function ItemOnly() {
      const [item, setItem] = useState<string | null>(null)
      return <><button onClick={() => setItem('ann')}>edit</button><i>{String(item !== null)}</i><D.Root open={item !== null} onOpenChange={(open) => !open && setItem(null)}><D.Content><D.Title>T</D.Title>{item && <button>form</button>}</D.Content></D.Root></>
    }
    function OpenAndItem() {
      const [open, setOpen] = useState(false)
      const [item, setItem] = useState<string>()
      return <><button onClick={() => { setItem('ann'); setOpen(true) }}>edit</button><i>{String(open)}</i><D.Root open={open} onOpenChange={setOpen}><D.Content><D.Title>T</D.Title>{item && <button>form</button>}</D.Content></D.Root></>
    }
    for (const [App, form] of [[ItemOnly, false], [OpenAndItem, true]] as const) {
      const { unmount } = render(<App />)
      await user.click(screen.getByText('edit'))
      await focusIs('form')
      await user.keyboard('{Escape}')
      await screen.findByText('false')
      expect([screen.queryByText('T') !== null, screen.queryByText('form') !== null]).toEqual([true, form])
      unmount()
    }
  })
})

test('AlertDialogAction closes the dialog in Radix; in Base UI the registry renders a plain Button, which does not', async () => {
  const user = userEvent.setup()
  const { alert: Radix } = dialogs.radix
  const { alert: Base } = dialogs.base
  const run = async (App: (props: { onOpenChange: (open: boolean) => void }) => React.ReactElement) => {
    const onOpenChange = vi.fn()
    const { unmount } = render(<App onOpenChange={onOpenChange} />)
    await user.click(await screen.findByText('Delete'))
    const calls = onOpenChange.mock.calls.length
    unmount()
    return calls
  }
  expect(await run((props) => <RadixAlertDialog.Root defaultOpen {...props}><Radix.Content><Radix.Title>T</Radix.Title><Radix.Close>no</Radix.Close><RadixAlertDialog.Action>Delete</RadixAlertDialog.Action></Radix.Content></RadixAlertDialog.Root>)).toBe(1)
  expect(await run((props) => <BaseAlertDialog.Root defaultOpen {...props}><Base.Content><Base.Title>T</Base.Title><Base.Close>no</Base.Close><BaseButton>Delete</BaseButton></Base.Content></BaseAlertDialog.Root>)).toBe(0)
})

test('a Base UI drawer focuses the drawer itself, not the first control', async () => {
  const user = userEvent.setup()
  render(<BaseDrawer.Root><BaseDrawer.Trigger>open</BaseDrawer.Trigger><BaseDrawer.Portal><BaseDrawer.Viewport><BaseDrawer.Popup><BaseDrawer.Title>T</BaseDrawer.Title><button>one</button></BaseDrawer.Popup></BaseDrawer.Viewport></BaseDrawer.Portal></BaseDrawer.Root>)
  await user.click(screen.getByText('open'))
  await waitFor(() => { expect(document.activeElement).toBe(screen.getByRole('dialog')) })
})
