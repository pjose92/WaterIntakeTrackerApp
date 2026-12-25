import "@testing-library/jest-dom/vitest"
import { cleanup } from "@testing-library/react"
import { beforeEach, afterEach, vi } from "vitest"

// Prevent accidental network requests during unit tests.
beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockRejectedValue(new Error("Unexpected network request during test")),
  )
})

// Reset the DOM and global mocks between tests.
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})
