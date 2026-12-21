import { describe, expect, it } from "vitest";
import { cliOutput } from "../src/cli.js";

describe("CLI bootstrap", () => {
  it("prints the package version", () => {
    expect(cliOutput(["--version"])).toBe("edith 0.1.0");
  });

  it("explains that the operational workflow is not implemented", () => {
    expect(cliOutput(["--help"])).toContain("not implemented yet");
  });

  it("rejects unsupported arguments", () => {
    expect(() => cliOutput(["--target", "."])).toThrow("Unsupported arguments");
  });
});
