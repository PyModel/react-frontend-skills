import { useCallback, useRef, useState } from 'react'
import { Combobox } from '@base-ui/react/combobox'
import { Menu as BaseMenu } from '@base-ui/react/menu'
import { Select as BaseSelect } from '@base-ui/react/select'
import { columnVisibilityFeature, createColumnHelper, createSortedRowModel, rowPaginationFeature, rowSortingFeature, sortFn_alphanumeric, sortFn_text, tableFeatures, useTable, type PaginationState } from '@tanstack/react-table'
import { keepPreviousData, QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query'
import { useVirtualizer } from '@tanstack/react-virtual'
import { DropdownMenu, Select } from 'radix-ui'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import './ui'

const options = () => screen.queryAllByRole('option').map((option) => option.textContent)

test('a select label throws outside a group; a menu label throws only in Base UI', () => {
  const silence = vi.spyOn(console, 'error').mockImplementation(() => {})
  expect(() => render(<BaseMenu.Root open><BaseMenu.Portal><BaseMenu.Positioner><BaseMenu.Popup><BaseMenu.GroupLabel>Actions</BaseMenu.GroupLabel></BaseMenu.Popup></BaseMenu.Positioner></BaseMenu.Portal></BaseMenu.Root>)).toThrow('MenuGroupContext is missing')
  expect(() => render(<BaseSelect.Root open><BaseSelect.Portal><BaseSelect.Positioner><BaseSelect.Popup><BaseSelect.GroupLabel>Roles</BaseSelect.GroupLabel></BaseSelect.Popup></BaseSelect.Positioner></BaseSelect.Portal></BaseSelect.Root>)).toThrow('SelectGroupContext is missing')
  expect(() => render(<Select.Root open><Select.Trigger /><Select.Portal><Select.Content><Select.Viewport><Select.Label>Roles</Select.Label></Select.Viewport></Select.Content></Select.Portal></Select.Root>)).toThrow('must be used within `SelectGroup`')
  silence.mockRestore()
  render(<DropdownMenu.Root open><DropdownMenu.Trigger>r</DropdownMenu.Trigger><DropdownMenu.Portal><DropdownMenu.Content><DropdownMenu.Label>Actions</DropdownMenu.Label></DropdownMenu.Content></DropdownMenu.Portal></DropdownMenu.Root>)
  expect(screen.getByText('Actions')).toBeInstanceOf(HTMLElement)
})

test('a Base UI select shows the raw value without items, and the label with items', () => {
  const shown = (items?: { value: string; label: string }[]) => {
    const { container, unmount } = render(<BaseSelect.Root items={items} defaultValue="us"><BaseSelect.Trigger><BaseSelect.Value /></BaseSelect.Trigger></BaseSelect.Root>)
    const text = container.querySelector('button')!.textContent
    unmount()
    return text
  }
  expect([shown(), shown([{ value: 'us', label: 'United States' }])]).toEqual(['us', 'United States'])
})

test('combobox: typing filters objects by itemToStringLabel, and Enter selects the object', async () => {
  const user = userEvent.setup()
  const countries = [{ code: 'de', name: 'Germany' }, { code: 'eg', name: 'Egypt' }, { code: 'fr', name: 'France' }]
  const picked: (string | undefined)[] = []
  const { container } = render(
    <form>
      <Combobox.Root name="country" items={countries} itemToStringLabel={(country: (typeof countries)[number]) => country.name} itemToStringValue={(country: (typeof countries)[number]) => country.code} onValueChange={(country) => { picked.push(country?.code) }}>
        <Combobox.Input />
        <Combobox.Portal><Combobox.Positioner><Combobox.Popup><Combobox.List>{(country: (typeof countries)[number]) => <Combobox.Item key={country.code} value={country}>{country.name}</Combobox.Item>}</Combobox.List></Combobox.Popup></Combobox.Positioner></Combobox.Portal>
      </Combobox.Root>
    </form>
  )
  const input = screen.getByRole<HTMLInputElement>('combobox')
  await user.click(input)
  await waitFor(() => { expect(options()).toHaveLength(3) })
  await user.type(input, 'egy')
  await waitFor(() => { expect(options()).toEqual(['Egypt']) })
  await user.keyboard('{ArrowDown}{Enter}')
  await waitFor(() => { expect([picked, input.value]).toEqual([['eg'], 'Egypt']) })
  expect(new FormData(container.querySelector('form')!).get('country')).toBe('eg')
})

test('combobox: a copy of an item is selected only with isItemEqualToValue, and a value is submitted only with a name', async () => {
  const user = userEvent.setup()
  interface Country { code: string; name: string }
  const countries: Country[] = [{ code: 'de', name: 'Germany' }, { code: 'eg', name: 'Egypt' }]
  const run = async (props: { name?: string; isItemEqualToValue?: (a: Country, b: Country) => boolean }) => {
    const { container, unmount } = render(
      <form>
        <Combobox.Root {...props} items={countries} value={{ code: 'eg', name: 'Egypt' }} itemToStringLabel={(country: Country) => country.name} itemToStringValue={(country: Country) => country.code}>
          <Combobox.Input />
          <Combobox.Portal><Combobox.Positioner><Combobox.Popup><Combobox.List>{(country: Country) => <Combobox.Item key={country.code} value={country}>{country.name}</Combobox.Item>}</Combobox.List></Combobox.Popup></Combobox.Positioner></Combobox.Portal>
        </Combobox.Root>
      </form>
    )
    await user.click(screen.getByRole('combobox'))
    await waitFor(() => { expect(options()).toHaveLength(2) })
    const selected = screen.queryAllByRole('option', { selected: true }).map((option) => option.textContent)
    const submitted = [...new FormData(container.querySelector('form')!).values()]
    unmount()
    return { selected, submitted }
  }
  expect(await run({})).toEqual({ selected: [], submitted: [] })
  expect(await run({ name: 'country', isItemEqualToValue: (a, b) => a.code === b.code })).toEqual({ selected: ['Egypt'], submitted: ['eg'] })
})

interface User { id: string; name: string }
const users: User[] = [{ id: '1', name: 'Zoe' }, { id: '2', name: 'adam' }, { id: '3', name: 'Mia' }]

const sortedNames = (sortFns: Parameters<typeof tableFeatures>[0]['sortFns']) => {
  const features = tableFeatures({ rowSortingFeature, sortedRowModel: createSortedRowModel(), sortFns })
  const helper = createColumnHelper<typeof features, User>()
  const columns = helper.columns([helper.accessor('name', { header: ({ column }) => <button onClick={column.getToggleSortingHandler()}>sort</button> })])
  function Users() {
    const table = useTable({ features, data: users, columns })
    return (
      <>
        {table.getHeaderGroups().flatMap((group) => group.headers.map((header) => <table.FlexRender key={header.id} header={header} />))}
        {table.getRowModel().rows.map((row) => <p key={row.id}>{row.getAllCells().map((cell) => <table.FlexRender key={cell.id} cell={cell} />)}</p>)}
      </>
    )
  }
  const { container, unmount } = render(<Users />)
  const names = () => [...container.querySelectorAll('p')].map((row) => row.textContent)
  const before = names()
  fireEvent.click(screen.getByText('sort'))
  const after = names()
  unmount()
  return { before, after }
}

test('table v9: strings sort case-insensitively only with a registered sortFn', () => {
  expect(sortedNames({}).after).toEqual(['Mia', 'Zoe', 'adam'])
  expect(sortedNames({ alphanumeric: sortFn_alphanumeric, text: sortFn_text })).toEqual({ before: ['Zoe', 'adam', 'Mia'], after: ['adam', 'Mia', 'Zoe'] })
})

test('table v9: a method exists only when its feature is registered', () => {
  const methods = (features: ReturnType<typeof tableFeatures>) => {
    let found: string[] = []
    function Probe() {
      const table = useTable({ features, data: users, columns: [{ id: 'name', accessorFn: (user: User) => user.name }] })
      const row = table.getRowModel().rows[0]!
      found = ['getAllCells', 'getVisibleCells'].filter((name) => name in row)
      return null
    }
    render(<Probe />)
    return found
  }
  expect(methods(tableFeatures({}))).toEqual(['getAllCells'])
  expect(methods(tableFeatures({ columnVisibilityFeature }))).toEqual(['getAllCells', 'getVisibleCells'])
})

test('table v9: manualPagination keeps the rows of the server page and derives the page count from rowCount', () => {
  const features = tableFeatures({ rowPaginationFeature })
  const helper = createColumnHelper<typeof features, User>()
  const columns = helper.columns([helper.accessor('name', { header: 'Name' })])
  const changes: PaginationState[] = []
  function Users() {
    const pagination = { pageIndex: 1, pageSize: 3 }
    const table = useTable({ features, data: users, columns, manualPagination: true, rowCount: 7, state: { pagination }, onPaginationChange: (updater) => { changes.push(typeof updater === 'function' ? updater(pagination) : updater) } })
    return <button onClick={() => table.nextPage()}>{table.getRowModel().rows.length} of {table.getPageCount()}</button>
  }
  render(<Users />)
  fireEvent.click(screen.getByText('3 of 3'))
  expect(changes).toEqual([{ pageIndex: 2, pageSize: 3 }])
})

test('table v9: before the first page arrives the page count is 0, so the text must not show it', () => {
  const features = tableFeatures({ rowPaginationFeature })
  function Pager() {
    const table = useTable({ features, data: [] as User[], columns: [], manualPagination: true, rowCount: 0, state: { pagination: { pageIndex: 0, pageSize: 10 } } })
    return <p>Page 1 of {table.getPageCount()}</p>
  }
  expect(render(<Pager />).container.textContent).toBe('Page 1 of 0')
})

test('perf-debounce-search-inputs: keepPreviousData keeps the old results of a cleared search, unless it is off for an empty query', async () => {
  const run = async (always: boolean) => {
    const client = new QueryClient()
    function Search() {
      const [query, setQuery] = useState('ann')
      const { data = [] } = useQuery({ queryKey: ['users', query], queryFn: async () => [`${query} found`], enabled: query !== '', placeholderData: always || query ? keepPreviousData : undefined })
      return <><button onClick={() => setQuery('')}>clear</button><i>{query || 'empty'}</i><ul>{data.join()}</ul></>
    }
    const { container, unmount } = render(<QueryClientProvider client={client}><Search /></QueryClientProvider>)
    await screen.findByText('ann found')
    fireEvent.click(screen.getByText('clear'))
    await screen.findByText('empty')
    const list = container.querySelector('ul')!.textContent
    unmount()
    client.clear()
    return list
  }
  expect([await run(true), await run(false)]).toEqual(['ann found', ''])
})

test('a virtual list of 10,000 mounts the visible rows plus the overscan', async () => {
  function List({ count }: { count: number }) {
    const parent = useRef<HTMLDivElement>(null)
    const virtualizer = useVirtualizer({ count, getScrollElement: () => parent.current, estimateSize: () => 40, overscan: 5, observeElementRect: (_, notify) => { notify({ width: 400, height: 600 }) } })
    return <div ref={parent}><div style={{ height: virtualizer.getTotalSize() }}>{virtualizer.getVirtualItems().map((row) => <div key={row.key} data-row>{row.index}</div>)}</div></div>
  }
  const { container } = render(<List count={10_000} />)
  // 600 / 40 = 15 visible rows, and 5 more below them
  await waitFor(() => { expect(container.querySelectorAll('[data-row]')).toHaveLength(20) })
})

test('an inline getItemKey makes the virtualizer read the key of every row in each render; a stable one does not', async () => {
  const run = async (stable: boolean) => {
    let calls = 0
    let rerender = () => {}
    const key = (index: number) => { calls++; return `row-${index}` }
    function List() {
      const [, setCount] = useState(0)
      rerender = () => setCount((count) => count + 1)
      const parent = useRef<HTMLDivElement>(null)
      const getItemKey = useCallback((index: number) => key(index), [])
      const virtualizer = useVirtualizer({ count: 10_000, getScrollElement: () => parent.current, estimateSize: () => 40, getItemKey: stable ? getItemKey : (index: number) => key(index), observeElementRect: (_, notify) => { notify({ width: 400, height: 600 }) } })
      return <div ref={parent}>{virtualizer.getVirtualItems().map((row) => <p key={row.key}>{row.index}</p>)}</div>
    }
    const { container, unmount } = render(<List />)
    await waitFor(() => { expect(container.querySelectorAll('p').length).toBeGreaterThan(0) })
    calls = 0
    act(() => rerender())
    const result = calls
    unmount()
    return result
  }
  expect(await run(false)).toBeGreaterThanOrEqual(10_000)
  expect(await run(true)).toBeLessThan(100)
})
