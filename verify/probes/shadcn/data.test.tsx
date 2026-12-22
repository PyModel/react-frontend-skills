import { useRef } from 'react'
import { Combobox } from '@base-ui/react/combobox'
import { Menu as BaseMenu } from '@base-ui/react/menu'
import { columnVisibilityFeature, createColumnHelper, createSortedRowModel, rowPaginationFeature, rowSortingFeature, sortFn_alphanumeric, sortFn_text, tableFeatures, useTable, type PaginationState } from '@tanstack/react-table'
import { useVirtualizer } from '@tanstack/react-virtual'
import { DropdownMenu } from 'radix-ui'
import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import './ui'

const settle = () => act(() => new Promise<void>((resolve) => setTimeout(resolve, 50)))

test('a Base UI menu label throws outside a group; a Radix label does not', () => {
  const silence = vi.spyOn(console, 'error').mockImplementation(() => {})
  expect(() => render(<BaseMenu.Root open><BaseMenu.Portal><BaseMenu.Positioner><BaseMenu.Popup><BaseMenu.GroupLabel>Actions</BaseMenu.GroupLabel></BaseMenu.Popup></BaseMenu.Positioner></BaseMenu.Portal></BaseMenu.Root>)).toThrow('MenuGroupContext is missing')
  silence.mockRestore()
  render(<DropdownMenu.Root open><DropdownMenu.Trigger>r</DropdownMenu.Trigger><DropdownMenu.Portal><DropdownMenu.Content><DropdownMenu.Label>Actions</DropdownMenu.Label></DropdownMenu.Content></DropdownMenu.Portal></DropdownMenu.Root>)
  expect(screen.getByText('Actions')).toBeInstanceOf(HTMLElement)
})

test('combobox: typing filters objects by itemToStringLabel, and Enter selects the object', async () => {
  const user = userEvent.setup()
  const countries = [{ code: 'de', name: 'Germany' }, { code: 'eg', name: 'Egypt' }, { code: 'fr', name: 'France' }]
  const picked: (string | undefined)[] = []
  const { container } = render(
    <form>
      <Combobox.Root name="country" items={countries} itemToStringLabel={(country) => country.name} itemToStringValue={(country) => country.code} onValueChange={(country) => { picked.push(country?.code) }}>
        <Combobox.Input />
        <Combobox.Portal><Combobox.Positioner><Combobox.Popup><Combobox.List>{(country: (typeof countries)[number]) => <Combobox.Item key={country.code} value={country}>{country.name}</Combobox.Item>}</Combobox.List></Combobox.Popup></Combobox.Positioner></Combobox.Portal>
      </Combobox.Root>
    </form>
  )
  const input = screen.getByRole<HTMLInputElement>('combobox')
  await user.click(input)
  await settle()
  expect(screen.getAllByRole('option')).toHaveLength(3)
  await user.type(input, 'egy')
  await settle()
  expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(['Egypt'])
  await user.keyboard('{ArrowDown}{Enter}')
  await settle()
  expect([picked, input.value]).toEqual([['eg'], 'Egypt'])
  expect(new FormData(container.querySelector('form')!).get('country')).toBe('eg')
})

interface User { id: string; name: string }
const users: User[] = [{ id: '1', name: 'Zoe' }, { id: '2', name: 'adam' }, { id: '3', name: 'Mia' }]

const sortedNames = (sortFns: object) => {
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

test('a virtual list of 10,000 mounts the visible rows plus the overscan', async () => {
  function List({ count }: { count: number }) {
    const parent = useRef<HTMLDivElement>(null)
    const virtualizer = useVirtualizer({ count, getScrollElement: () => parent.current, estimateSize: () => 40, overscan: 5, observeElementRect: (_, notify) => { notify({ width: 400, height: 600 }) } })
    return <div ref={parent}><div style={{ height: virtualizer.getTotalSize() }}>{virtualizer.getVirtualItems().map((row) => <div key={row.key} data-row>{row.index}</div>)}</div></div>
  }
  const { container } = render(<List count={10_000} />)
  await settle()
  // 600 / 40 = 15 visible rows, and 5 more below them
  expect(container.querySelectorAll('[data-row]')).toHaveLength(20)
})
