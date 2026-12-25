import { describe, expect, it } from "vitest"
import { cn } from "../../src/app/components/ui/utils"

describe("cn utility", () => {
  it("combines class names", () => {
    expect(cn("text-blue-500", "font-bold")).toBe("text-blue-500 font-bold")
  })

  it("resolves conflicting Tailwind classes", () => {
    expect(cn("p-2", "p-4")).toBe("p-4")
  })

  it("ignores falsy class names", () => {
    expect(cn("block", false, null, undefined)).toBe("block")
  })
})
