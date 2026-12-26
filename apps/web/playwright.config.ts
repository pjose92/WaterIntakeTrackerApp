import { defineConfig } from "@playwright/test"

export default defineConfig({
  testDir: "./tests/e2e",

  use: {
    baseURL: "http://127.0.0.1:4173",
    browserName: "chromium",
    trace: "retain-on-failure",
  },

  webServer: {
    command: "pnpm build && pnpm preview --port 4173",
    url: "http://127.0.0.1:4173",
    env: {
      VITE_SUPABASE_URL: "https://hydrotracker-test.invalid",
      VITE_SUPABASE_ANON_KEY: "test-anon-key",
    },
    reuseExistingServer: false,
    timeout: 120000,
  },
})
