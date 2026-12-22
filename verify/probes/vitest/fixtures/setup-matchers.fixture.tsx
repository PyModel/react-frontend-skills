import '@testing-library/jest-dom'
import { expect, it } from 'vitest'
it('jest-dom main entry', () => {
  expect(document.body).toBeInTheDocument()
})
