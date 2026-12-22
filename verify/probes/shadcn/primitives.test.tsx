import { createContext, memo, useContext, type ComponentProps, type ReactElement } from 'react'
import { Accordion as BaseAccordion } from '@base-ui/react/accordion'
import { Button as BaseButton } from '@base-ui/react/button'
import { Menu as BaseMenu } from '@base-ui/react/menu'
import { mergeProps } from '@base-ui/react/merge-props'
import { Switch as BaseSwitch } from '@base-ui/react/switch'
import { Tabs as BaseTabs } from '@base-ui/react/tabs'
import { useRender } from '@base-ui/react/use-render'
import { Accordion, DropdownMenu, Slot, Tabs } from 'radix-ui'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import './ui'

const settle = () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 50)))
const focused = () => document.activeElement?.textContent
const press = async (user: ReturnType<typeof userEvent.setup>, keys: string) => { await user.keyboard(keys); await settle() }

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
  await press(user, '{ArrowRight}')
  expect([focused(), selected()]).toEqual(['b', 'b'])
  await press(user, '{End}')
  expect(focused()).toBe('c')
  unmount()

  render(<BaseTabs.Root defaultValue="a"><BaseTabs.List><BaseTabs.Tab value="a">a</BaseTabs.Tab><BaseTabs.Tab value="b">b</BaseTabs.Tab><BaseTabs.Tab value="c">c</BaseTabs.Tab></BaseTabs.List></BaseTabs.Root>)
  await user.click(screen.getByText('a'))
  await press(user, '{ArrowRight}')
  expect([focused(), selected()]).toEqual(['b', 'a'])
  await press(user, '{Enter}')
  expect(selected()).toBe('b')
  await press(user, '{End}')
  expect(focused()).toBe('c')
})

test('accordion: both bases link trigger and region; only Radix moves the focus with the arrow keys', async () => {
  const user = userEvent.setup()
  const check = () => {
    const trigger = screen.getByText('one')
    const region = screen.getByRole('region')
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(trigger.getAttribute('aria-controls')).toBe(region.id)
    expect(region.getAttribute('aria-labelledby')).toBe(trigger.id)
  }
  const { unmount } = render(
    <Accordion.Root type="single" collapsible>
      <Accordion.Item value="1"><Accordion.Header><Accordion.Trigger>one</Accordion.Trigger></Accordion.Header><Accordion.Content>1</Accordion.Content></Accordion.Item>
      <Accordion.Item value="2"><Accordion.Header><Accordion.Trigger>two</Accordion.Trigger></Accordion.Header><Accordion.Content>2</Accordion.Content></Accordion.Item>
    </Accordion.Root>
  )
  await user.click(screen.getByText('one'))
  await settle()
  check()
  await press(user, '{ArrowDown}')
  expect(focused()).toBe('two')
  unmount()

  render(
    <BaseAccordion.Root>
      <BaseAccordion.Item value="1"><BaseAccordion.Header><BaseAccordion.Trigger>one</BaseAccordion.Trigger></BaseAccordion.Header><BaseAccordion.Panel>1</BaseAccordion.Panel></BaseAccordion.Item>
      <BaseAccordion.Item value="2"><BaseAccordion.Header><BaseAccordion.Trigger>two</BaseAccordion.Trigger></BaseAccordion.Header><BaseAccordion.Panel>2</BaseAccordion.Panel></BaseAccordion.Item>
    </BaseAccordion.Root>
  )
  await user.click(screen.getByText('one'))
  await settle()
  check()
  await press(user, '{ArrowDown}')
  expect(focused()).toBe('one')
})

test('menus: Enter opens on the first item, the arrow keys move, Escape returns to the trigger', async () => {
  const user = userEvent.setup()
  const walk = async () => {
    screen.getByText('menu').focus()
    await press(user, '{Enter}')
    const first = focused()
    await press(user, '{ArrowDown}')
    const second = focused()
    await press(user, '{Escape}')
    return [first, second, focused()]
  }
  const { unmount } = render(<DropdownMenu.Root><DropdownMenu.Trigger>menu</DropdownMenu.Trigger><DropdownMenu.Portal><DropdownMenu.Content><DropdownMenu.Item>one</DropdownMenu.Item><DropdownMenu.Item>two</DropdownMenu.Item></DropdownMenu.Content></DropdownMenu.Portal></DropdownMenu.Root>)
  expect(await walk()).toEqual(['one', 'two', 'menu'])
  unmount()
  render(<BaseMenu.Root><BaseMenu.Trigger>menu</BaseMenu.Trigger><BaseMenu.Portal><BaseMenu.Positioner><BaseMenu.Popup><BaseMenu.Item>one</BaseMenu.Item><BaseMenu.Item>two</BaseMenu.Item></BaseMenu.Popup></BaseMenu.Positioner></BaseMenu.Portal></BaseMenu.Root>)
  expect(await walk()).toEqual(['one', 'two', 'menu'])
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
  await press(user, ' ')
  expect(wrapped.getAttribute('aria-checked')).toBe('true')
  await user.tab()
  expect(document.activeElement).toBe(document.body)
})
