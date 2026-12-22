import { expect, it, vi } from 'vitest'
import { read } from './cached-api'
import { source } from './cached-dep'

vi.mock('./cached-dep', () => ({ source: () => 'mock' }))
it('own import', () => expect(source()).toBe('mock'))
it('import through a cached module', () => expect(read()).toBe('mock'))
