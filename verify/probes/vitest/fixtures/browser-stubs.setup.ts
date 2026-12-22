import { vi } from 'vitest'

class ObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
Object.assign(globalThis, { ResizeObserver: ObserverStub })
vi.stubGlobal('IntersectionObserver', ObserverStub)
