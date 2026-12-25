import { test, expect } from "@playwright/test"

test.beforeEach(async ({ page }) => {
  // Prevent browser tests from accessing the live backend.
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url())

    if (url.origin === "http://127.0.0.1:4173") {
      await route.continue()
    } else {
      await route.abort()
    }
  })
})

test("displays the login page", async ({ page }) => {
  await page.goto("/")

  await expect(page).toHaveTitle("HydroTracker")

  await expect(page.getByLabel("Email")).toBeVisible()
  await expect(page.getByLabel("Password")).toBeVisible()
})

test("opens the registration form", async ({ page }) => {
  await page.goto("/")

  await page
    .getByRole("button", {
      name: "Don't have an account? Sign Up",
    })
    .click()

  await expect(page.getByLabel("Name")).toBeVisible()
})
