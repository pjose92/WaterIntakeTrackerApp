import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

describe("Supabase environment configuration", () => {
  beforeEach(() => {
    vi.resetModules()
    vi.stubEnv("VITE_SUPABASE_URL", "https://hydrotracker-test.invalid")
    vi.stubEnv("VITE_SUPABASE_ANON_KEY", "test-anon-key")
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it("loads configuration from environment variables", async () => {
    const config = await import("../../src/app/utils/supabase/info")

    expect(config.supabaseUrl).toBe("https://hydrotracker-test.invalid")
    expect(config.publicAnonKey).toBe("test-anon-key")
  })

  it("normalizes whitespace and trailing slashes", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", " https://hydrotracker-test.invalid/ ")

    const config = await import("../../src/app/utils/supabase/info")

    expect(config.supabaseUrl).toBe("https://hydrotracker-test.invalid")
  })

  it("rejects a missing Supabase URL", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "")

    await expect(import("../../src/app/utils/supabase/info")).rejects.toThrow(
      "Missing Supabase configuration",
    )
  })

  it("rejects a missing anonymous key", async () => {
    vi.stubEnv("VITE_SUPABASE_ANON_KEY", "")

    await expect(import("../../src/app/utils/supabase/info")).rejects.toThrow(
      "Missing Supabase configuration",
    )
  })

  it("rejects an unsupported URL protocol", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "ftp://hydrotracker-test.invalid")

    await expect(import("../../src/app/utils/supabase/info")).rejects.toThrow(
      "Invalid Supabase URL protocol",
    )
  })

  it("supports a local Supabase instance", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "http://127.0.0.1:54321")

    const config = await import("../../src/app/utils/supabase/info")

    expect(config.supabaseUrl).toBe("http://127.0.0.1:54321")
  })
})
