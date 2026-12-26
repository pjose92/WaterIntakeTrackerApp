import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { LoginPage } from "../../src/app/components/LoginPage"

const mocks = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
  resetPasswordForEmail: vi.fn(),
}))

// Replace the real authentication client.
vi.mock("../../src/app/utils/supabase/client", () => ({
  supabase: {
    auth: mocks,
  },
}))

// Avoid loading real backend configuration.
vi.mock("../../src/app/utils/supabase/info", () => ({
  supabaseUrl: "https://hydrotracker-test.invalid",
  publicAnonKey: "test-key",
}))

describe("LoginPage", () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it("renders the sign-in form", () => {
    render(<LoginPage />)

    expect(
      screen.getByRole("heading", {
        name: "HydroTracker",
      }),
    ).toBeInTheDocument()

    expect(screen.getByLabelText("Email")).toBeInTheDocument()

    expect(screen.getByLabelText("Password")).toBeInTheDocument()
  })

  it("submits login credentials", async () => {
    const user = userEvent.setup()

    mocks.signInWithPassword.mockResolvedValue({
      error: null,
    })

    render(<LoginPage />)

    await user.type(screen.getByLabelText("Email"), "test@example.test")

    await user.type(screen.getByLabelText("Password"), "test-password")

    await user.click(screen.getByRole("button", { name: "Sign In" }))

    await waitFor(() => {
      expect(mocks.signInWithPassword).toHaveBeenCalledWith({
        email: "test@example.test",
        password: "test-password",
      })
    })
  })

  it("handles invalid login credentials", async () => {
    const user = userEvent.setup()

    mocks.signInWithPassword.mockResolvedValue({
      error: { message: "Invalid login credentials" },
    })

    render(<LoginPage />)

    await user.type(screen.getByLabelText("Email"), "test@example.test")

    await user.type(screen.getByLabelText("Password"), "invalid-password")

    await user.click(screen.getByRole("button", { name: "Sign In" }))

    expect(
      await screen.findByText("Incorrect email or password. Please try again."),
    ).toBeInTheDocument()

    expect(screen.getByLabelText("Password")).toHaveValue("")
  })

  it("opens the registration form", async () => {
    const user = userEvent.setup()

    render(<LoginPage />)

    await user.click(
      screen.getByRole("button", {
        name: "Don't have an account? Sign Up",
      }),
    )

    expect(screen.getByLabelText("Name")).toBeInTheDocument()
  })

  it("handles password reset", async () => {
    const user = userEvent.setup()

    mocks.resetPasswordForEmail.mockResolvedValue({
      error: null,
    })

    render(<LoginPage />)

    await user.click(
      screen.getByRole("button", {
        name: "Forgot Password?",
      }),
    )

    await user.type(screen.getByLabelText("Email"), "test@example.test")

    await user.click(
      screen.getByRole("button", {
        name: "Send Reset Link",
      }),
    )

    expect(await screen.findByText(/Reset link sent/)).toBeInTheDocument()

    expect(mocks.resetPasswordForEmail).toHaveBeenCalledWith(
      "test@example.test",
      { redirectTo: window.location.origin },
    )
  })
})
