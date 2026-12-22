#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const packageJson = JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url), "utf8"),
) as { version: string };

export function cliOutput(args: readonly string[]): string {
  if (args.length === 1 && args[0] === "--version") {
    return `edith ${packageJson.version}`;
  }

  if (args.length === 0 || (args.length === 1 && args[0] === "--help")) {
    return [
      "EDITH — overnight repository maintenance",
      "",
      "Bootstrap only: target scanning and agent workflows are not implemented yet.",
      "Usage: edith --help | --version",
    ].join("\n");
  }

  throw new Error("Unsupported arguments. Use --help for available commands.");
}

export function runCli(
  args: readonly string[],
  writeStdout: (text: string) => void = (text) => {
    process.stdout.write(text);
  },
  writeStderr: (text: string) => void = (text) => {
    process.stderr.write(text);
  },
): number {
  try {
    writeStdout(`${cliOutput(args)}\n`);
    return 0;
  } catch (error) {
    writeStderr(`${error instanceof Error ? error.message : String(error)}\n`);
    return 2;
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  process.exitCode = runCli(process.argv.slice(2));
}
