import '@testing-library/jest-dom/vitest'
import { expect, it } from 'vitest'
it('jest-dom vitest entry', () => {
  expect(document.body).toBeInTheDocument()
})
