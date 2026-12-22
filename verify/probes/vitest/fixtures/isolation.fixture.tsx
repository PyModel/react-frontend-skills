import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

const api = { fetchUser: async () => 'real' }
describe('spyOn', () => {
  it('a: sets a spy', async () => {
    vi.spyOn(api, 'fetchUser').mockResolvedValue('mocked')
    expect(await api.fetchUser()).toBe('mocked')
  })
  it('b: spy is gone', async () => {
    expect(await api.fetchUser()).toBe('real')
  })
})
const log = vi.fn()
describe('vi.fn history', () => {
  it('a: one call', () => {
    log()
    expect(log).toHaveBeenCalledOnce()
  })
  it('b: one call again', () => {
    log()
    expect(log).toHaveBeenCalledOnce()
  })
})
const isAdmin = vi.fn(() => false)
describe('vi.fn implementation', () => {
  it('a: overrides it', () => {
    isAdmin.mockReturnValue(true)
    expect(isAdmin()).toBe(true)
  })
  it('b: override is gone', () => {
    expect(isAdmin()).toBe(false)
  })
})
describe('env', () => {
  it('a: stubs it', () => {
    vi.stubEnv('PROBE_ENV', 'stubbed')
    expect(process.env.PROBE_ENV).toBe('stubbed')
  })
  it('b: stub is gone', () => {
    expect(process.env.PROBE_ENV).toBeUndefined()
  })
})
describe('Testing Library cleanup', () => {
  it('a: renders', () => {
    render(<p>Alice</p>)
    expect(screen.getAllByText('Alice')).toHaveLength(1)
  })
  it('b: document is empty', () => {
    expect(screen.queryAllByText('Alice')).toHaveLength(0)
  })
})
