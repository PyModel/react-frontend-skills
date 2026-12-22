import { createContext, memo, useContext, type ComponentProps, type ReactElement } from 'react'
import { Accordion as BaseAccordion } from '@base-ui/react/accordion'
import { Button as BaseButton } from '@base-ui/react/button'
import { Menu as BaseMenu } from '@base-ui/react/menu'
import { mergeProps } from '@base-ui/react/merge-props'
import { Switch as BaseSwitch } from '@base-ui/react/switch'
import { Tabs as BaseTabs } from '@base-ui/react/tabs'
import { useRender } from '@base-ui/react/use-render'
import { Accordion, DropdownMenu, Slot, Tabs } from 'radix-ui'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { focused } from './ui'

const focusIs = (text: string) => waitFor(() => { expect(focused()).toBe(text) })

test('a button inside a trigger nests buttons; asChild and render do not', () => {
  const nested = (node: ReactElement) => {
    const { container, unmount } = render(node)
    const count = container.querySelectorAll('button button').length
    unmount()
    return count
  }
  const silence = vi.spyOn(console, 'error').mockImplementation(() => {})
  expect(nested(<DropdownMenu.Root><DropdownMenu.Trigger><button>a</button></DropdownMenu.Trigger></DropdownMenu.Root>)).toBe(1)
  expect(nested(<BaseMenu.Root><BaseMenu.Trigger><button>a</button></BaseMenu.Trigger></BaseMenu.Root>)).toBe(1)
  silence.mockRestore()
  expect(nested(<DropdownMenu.Root><DropdownMenu.Trigger asChild><button>a</button></DropdownMenu.Trigger></DropdownMenu.Root>)).toBe(0)
  expect(nested(<BaseMenu.Root><BaseMenu.Trigger render={<button />}>a</BaseMenu.Trigger></BaseMenu.Root>)).toBe(0)
})

test('a Base UI trigger that renders no <button> logs an error, unless nativeButton is false', () => {
  const logged = vi.spyOn(console, 'error').mockImplementation(() => {})
  const errors = (nativeButton?: boolean) => {
    logged.mockClear()
    const { unmount } = render(<BaseMenu.Root><BaseMenu.Trigger nativeButton={nativeButton} render={<div />}>menu</BaseMenu.Trigger></BaseMenu.Root>)
    unmount()
    return logged.mock.calls.length
  }
  expect([errors(), errors(false)]).toEqual([1, 0])
  logged.mockRestore()
})

test('a Base UI Button that renders <a> is announced as a button; a Radix Slot keeps the link', () => {
  render(<><BaseButton render={<a href="/docs" />} nativeButton={false}>base</BaseButton><Slot.Root><a href="/docs">radix</a></Slot.Root></>)
  expect(screen.getByText('base').getAttribute('role')).toBe('button')
  expect(screen.getByRole('link').textContent).toBe('radix')
})

test('Radix tabs: arrow keys move the focus and select; Base UI tabs: Enter selects', async () => {
  const user = userEvent.setup()
  const { unmount } = render(<Tabs.Root defaultValue="a"><Tabs.List><Tabs.Trigger value="a">a</Tabs.Trigger><Tabs.Trigger value="b">b</Tabs.Trigger><Tabs.Trigger value="c">c</Tabs.Trigger></Tabs.List></Tabs.Root>)
  const selected = () => screen.getByRole('tab', { selected: true }).textContent
  await user.click(screen.getByText('a'))
  await user.keyboard('{ArrowRight}')
  await focusIs('b')
  await waitFor(() => { expect(selected()).toBe('b') })
  await user.keyboard('{End}')
  await focusIs('c')
  unmount()

  render(<BaseTabs.Root defaultValue="a"><BaseTabs.List><BaseTabs.Tab value="a">a</BaseTabs.Tab><BaseTabs.Tab value="b">b</BaseTabs.Tab><BaseTabs.Tab value="c">c</BaseTabs.Tab></BaseTabs.List></BaseTabs.Root>)
  await user.click(screen.getByText('a'))
  await user.keyboard('{ArrowRight}')
  await focusIs('b')
  await user.keyboard('{End}')
  await focusIs('c')
  // Two moves of the focus, and still the first tab
  expect(selected()).toBe('a')
  await user.keyboard('{Enter}')
  await waitFor(() => { expect(selected()).toBe('c') })
})

test('accordion: both bases link trigger and region; only Radix moves the focus with the arrow keys', async () => {
  const user = userEvent.setup()
  const check = () => waitFor(() => {
    const trigger = screen.getByText('one')
    const region = screen.getByRole('region')
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(trigger.getAttribute('aria-controls')).toBe(region.id)
    expect(region.getAttribute('aria-labelledby')).toBe(trigger.id)
  })
  const { unmount } = render(
    <Accordion.Root type="single" collapsible>
      <Accordion.Item value="1"><Accordion.Header><Accordion.Trigger>one</Accordion.Trigger></Accordion.Header><Accordion.Content>1</Accordion.Content></Accordion.Item>
      <Accordion.Item value="2"><Accordion.Header><Accordion.Trigger>two</Accordion.Trigger></Accordion.Header><Accordion.Content>2</Accordion.Content></Accordion.Item>
    </Accordion.Root>
  )
  await user.click(screen.getByText('one'))
  await check()
  await user.keyboard('{ArrowDown}')
  await focusIs('two')
  unmount()

  render(
    <BaseAccordion.Root>
      <BaseAccordion.Item value="1"><BaseAccordion.Header><BaseAccordion.Trigger>one</BaseAccordion.Trigger></BaseAccordion.Header><BaseAccordion.Panel>1</BaseAccordion.Panel></BaseAccordion.Item>
      <BaseAccordion.Item value="2"><BaseAccordion.Header><BaseAccordion.Trigger>two</BaseAccordion.Trigger></BaseAccordion.Header><BaseAccordion.Panel>2</BaseAccordion.Panel></BaseAccordion.Item>
    </BaseAccordion.Root>
  )
  await user.click(screen.getByText('one'))
  await check()
  // If ArrowDown had moved the focus, Tab would leave the accordion
  await user.keyboard('{ArrowDown}')
  await user.tab()
  expect(focused()).toBe('two')
})

test('menus: Enter opens on the first item, Down moves and wraps only in Base UI, Escape returns to the trigger', async () => {
  const user = userEvent.setup()
  const walk = async (afterLast: string) => {
    screen.getByText('menu').focus()
    await user.keyboard('{Enter}')
    await focusIs('one')
    await user.keyboard('{ArrowDown}')
    await focusIs('two')
    // Down on the last item, then Up: 'one' without a wrap, 'two' after a wrap
    await user.keyboard('{ArrowDown}{ArrowUp}')
    await focusIs(afterLast)
    await user.keyboard('{Escape}')
    await focusIs('menu')
  }
  const { unmount } = render(<DropdownMenu.Root><DropdownMenu.Trigger>menu</DropdownMenu.Trigger><DropdownMenu.Portal><DropdownMenu.Content><DropdownMenu.Item>one</DropdownMenu.Item><DropdownMenu.Item>two</DropdownMenu.Item></DropdownMenu.Content></DropdownMenu.Portal></DropdownMenu.Root>)
  await walk('one')
  unmount()
  render(<BaseMenu.Root><BaseMenu.Trigger>menu</BaseMenu.Trigger><BaseMenu.Portal><BaseMenu.Positioner><BaseMenu.Popup><BaseMenu.Item>one</BaseMenu.Item><BaseMenu.Item>two</BaseMenu.Item></BaseMenu.Popup></BaseMenu.Positioner></BaseMenu.Portal></BaseMenu.Root>)
  await walk('two')
})

test('a component of your own takes asChild through Slot, or render through useRender', () => {
  function RadixTag({ asChild, ...props }: ComponentProps<'span'> & { asChild?: boolean }) {
    const Comp = asChild ? Slot.Root : 'span'
    return <Comp className="tag" {...props} />
  }
  function BaseTag({ render, ...props }: useRender.ComponentProps<'span'>) {
    return useRender({ defaultTagName: 'span', props: mergeProps<'span'>({ className: 'tag' }, props), render })
  }
  const { container } = render(<><RadixTag>a</RadixTag><RadixTag asChild><a href="/x">b</a></RadixTag><BaseTag>c</BaseTag><BaseTag render={<a href="/x" />}>d</BaseTag></>)
  const link = (text: string) => `<a href="/x" class="tag">${text}</a>`
  expect(container.innerHTML).toBe(`<span class="tag">a</span>${link('b')}<span class="tag">c</span>${link('d')}`)
})

test('comp-compose-with-compound-components: an inline object as context value renders the readers again, a boolean does not', () => {
  const ObjectContext = createContext({ disabled: false })
  const BooleanContext = createContext(false)
  const renders = { object: 0, boolean: 0 }
  // memo rules out a render that is caused by the parent
  const ObjectReader = memo(() => { renders.object++; useContext(ObjectContext); return null })
  const BooleanReader = memo(() => { renders.boolean++; useContext(BooleanContext); return null })
  const disabled = false
  const Setting = () => (
    <ObjectContext value={{ disabled }}>
      <BooleanContext value={disabled}><ObjectReader /><BooleanReader /></BooleanContext>
    </ObjectContext>
  )
  const { rerender } = render(<Setting />)
  rerender(<Setting />)
  expect(renders).toEqual({ object: 2, boolean: 1 })
})

test('pointer-events: none on a wrapper does not disable a switch for the keyboard; disabled does', async () => {
  const user = userEvent.setup()
  render(<><div style={{ pointerEvents: 'none' }}><BaseSwitch.Root aria-label="wrapped" /></div><BaseSwitch.Root aria-label="off" disabled /></>)
  const wrapped = screen.getByRole('switch', { name: 'wrapped' })
  await user.tab()
  await user.keyboard(' ')
  await waitFor(() => { expect(wrapped.getAttribute('aria-checked')).toBe('true') })
  await user.tab()
  expect(focused()).toBeNull()
})
