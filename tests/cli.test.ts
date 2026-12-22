import { describe, expect, it, vi } from "vitest";
import { cliOutput, runCli } from "../src/cli.js";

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

  it("writes the version and exits successfully", () => {
    const stdout: string[] = [];
    const stderr: string[] = [];

    const exitCode = runCli(
      ["--version"],
      (text) => stdout.push(text),
      (text) => stderr.push(text),
    );

    expect(exitCode).toBe(0);
    expect(stdout).toEqual(["edith 0.1.0\n"]);
    expect(stderr).toEqual([]);
  });

  it("reports unsupported arguments and returns a failure exit code", () => {
    const stdout: string[] = [];
    const stderr: string[] = [];

    const exitCode = runCli(
      ["--target", "."],
      (text) => stdout.push(text),
      (text) => stderr.push(text),
    );

    expect(exitCode).toBe(2);
    expect(stdout).toEqual([]);
    expect(stderr).toEqual([
      "Unsupported arguments. Use --help for available commands.\n",
    ]);
  });

  it("uses the default stdout writer for successful CLI output", () => {
    const write = vi
      .spyOn(process.stdout, "write")
      .mockImplementation(() => true);

    try {
      expect(runCli(["--version"])).toBe(0);
      expect(write).toHaveBeenCalledWith("edith 0.1.0\n");
    } finally {
      write.mockRestore();
    }
  });

  it("uses the default stderr writer for CLI errors", () => {
    const write = vi
      .spyOn(process.stderr, "write")
      .mockImplementation(() => true);

    try {
      expect(runCli(["--target", "."])).toBe(2);
      expect(write).toHaveBeenCalledWith(
        "Unsupported arguments. Use --help for available commands.\n",
      );
    } finally {
      write.mockRestore();
    }
  });
});
