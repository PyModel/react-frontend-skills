import { cleanup, render } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

afterEach(cleanup)

it('object with quoted date and no trailing commas', () => {
  expect({ id: 'x', createdAt: new Date('2024-01-01T00:00:00.000Z'), item: 'Widget' }).toMatchInlineSnapshot(`
    {
      "id": "x",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "item": "Widget"
    }
  `)
})
it('object as pretty-format prints it', () => {
  expect({ id: 'x', createdAt: new Date('2024-01-01T00:00:00.000Z'), item: 'Widget' }).toMatchInlineSnapshot(`
    {
      "createdAt": 2024-01-01T00:00:00.000Z,
      "id": "x",
      "item": "Widget",
    }
  `)
})
it('property matchers', () => {
  expect({ id: crypto.randomUUID(), createdAt: new Date(), item: 'Widget' }).toMatchInlineSnapshot(
    { id: expect.any(String), createdAt: expect.any(Date) },
    `
    {
      "createdAt": Any<Date>,
      "id": Any<String>,
      "item": "Widget",
    }
  `
  )
})
it('setSystemTime without fake timers', async () => {
  vi.setSystemTime(new Date('2024-01-01T00:00:00Z'))
  expect(new Date().toISOString()).toBe('2024-01-01T00:00:00.000Z')
  await new Promise((resolve) => setTimeout(resolve, 5))
  vi.useRealTimers()
  expect(new Date().getFullYear()).toBeGreaterThan(2024)
})
it('render() result', () => {
  expect(render(<button>Click</button>)).toMatchSnapshot()
})
it('container', () => {
  expect(render(<button>Click</button>).container).toMatchInlineSnapshot(`
    <div>
      <button>
        Click
      </button>
    </div>
  `)
})
it('hints', () => {
  expect('a').toMatchSnapshot('default')
  expect('b').toMatchSnapshot('disabled')
})
it('fixed clock and id', () => {
  vi.setSystemTime(new Date('2026-01-01T00:00:00Z'))
  vi.spyOn(crypto, 'randomUUID').mockReturnValue('00000000-0000-4000-8000-000000000000')
  expect({ id: crypto.randomUUID(), createdAt: new Date() }).toMatchObject({
    id: '00000000-0000-4000-8000-000000000000',
    createdAt: new Date('2026-01-01T00:00:00Z'),
  })
  vi.useRealTimers()
  vi.restoreAllMocks()
})
it('new file snapshot', () => {
  expect('new').toMatchSnapshot()
})
