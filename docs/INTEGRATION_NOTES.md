# Integration Notes — Verified Inputs

Recorded: 2026-12-21. These notes distinguish local executable evidence from fetched Omega documentation. No SDK package was installed and no live provider/service call was made.

## Local toolchain

| Tool | Verification | Observed result |
|---|---|---|
| Node.js | `node --version` | `v24.19.0` |
| npm | `npm.cmd --version` (PowerShell `npm --version` attempted the restricted `npm.ps1`) | `12.0.2` |
| Tirion | `tirion --version` | `tirion 0.5.0.983+a793bae22837` |
| Tirion bundled headless guide | `tirion help headless` | exited 0; output begins `headless --prompt runs and JSONL output` |

Verified Tirion invocation surface (from local `tirion --help`, `tirion help headless`, plus the cited reference):

- Headless prompt: `tirion --prompt "..."`.
- Machine stream: `--format jsonl`, newline-delimited, versioned stream beginning with `stream_header`; diagnostics to stderr.
- Resume is `--resume <session-id>`; `--continue` reopens the latest resumable session. Session ID can be obtained from machine-format/redirected-stderr startup output. `--ephemeral` is incompatible with resumption.
- The current CLI reference additionally documents `--result-file <FILE>` for a result-json aggregate, `--timeout <SECONDS>`, and access controls; refer to local CLI help before implementation.
- Exact local version and help commands above are the source of local claims. `tirion --help` output is long and the captured tool view was truncated, so this note does not claim an exhaustive flag inventory.

Tirion reference fetched: <https://www.tirioncode.com/reference/automate/headless/>. It documents `--prompt`, `--format jsonl`, resume examples, stream events, exit status, timeout and permission modes. Remote docs corroborate but do not replace the local binary’s help.

## Omega documentation read

Repository: <https://github.com/future-agi/omega> (public, described by its README as Apache-2.0). Read the repository README, cookbook README/examples, and workflow execution documentation. No clone/checkout, dependency install or executable SDK test was performed. The repository page identifies Node.js ≥22.18.0 and documents `pnpm install && pnpm build`; package manager choice for EDITH remains **undecided** pending project bootstrap. The README also states Windows support is partial; treat live Omega execution on this Windows workspace as an unverified risk.

Sources fetched:

- <https://github.com/future-agi/omega>
- <https://github.com/future-agi/omega/blob/main/examples/cookbook/README.md>
- <https://docs.futureagi.com/docs/omega/orchestration/workflows-execution/>

Verified Omega API behavior from the workflow docs/example:

- `new AgentWorkflowRunner({ runtime: app.runtime })` is shown to create a runner.
- The runner can save `workflow.checkpointed` events through awaited `onEvent`; checkpoint objects are passed to `runner.resume(workflow, { input }, { checkpoint })`.
- The `39 · Checkpointed workflow` cookbook recipe describes a real crash/resume harness and avoiding duplicate completed effects; side effects still need idempotency because an interrupted unfinished step can run again.
- Workflow execution/checkpoint concepts are verified from docs, not an exact installed Omega package/version. No stable package API pin has been selected; confirm against the selected version and its TypeScript declarations before coding an adapter.
- Cookbook readme identifies recipe 39 (checkpointed workflow), recipe 45 (handoffs), and recipes built/tested keyless using `node:test`; recipes use Omega packages by name. No cookbook recipe was executed here.

## Phase 1 status / assumptions

- Workspace started with only `README.md` containing `# EDITH`; no package manifest, CI config, source, tests, Sonar config, or docs existed in the observed tree. Therefore there is no existing build/lint/test command to run and no CI/Sonar project or gate result to report.
- The requested phase-1 gate is **not passed**: no project bootstrap, CI execution, SonarQube Cloud linkage, or passing `main` gate was evidenced. No credentials were sought or used.
- Package manager decision: **npm**, because the requested completion command is `npm test` and npm 12.0.2 is installed. Omega remains unpinned until its API and platform support are confirmed against the chosen release.
- User supplied SonarQube Cloud organization `111reihan` and project key `111Reihan_EDITH` (the angle brackets in the answer are treated as delimiters). These identifiers have not been validated against SonarQube Cloud; no scan has run and no token was requested.
- Remaining before phase 1 can pass: bootstrap files, install dependencies, create/enable CI and Sonar configuration, provide `SONAR_TOKEN` through GitHub repository secrets, run checks and record actual outcomes. Then phase 2: implement Zod inter-agent contracts, SQLite schema/migrations/repositories, transactionally validated task-state transitions, checkpoint/idempotency API, and unit tests including legal/illegal transitions, no-op replay and durability/error cases; measure required ≥80% line coverage across state/safety/orchestrator once those modules exist.

## Commands and outputs

```text
node --version
v24.19.0

npm --version
npm : AuthorizationManager check failed. (PowerShell execution-policy blocked npm.ps1)

npm.cmd --version
12.0.2

tirion --version
tirion 0.5.0.983+a793bae22837

tirion help headless
headless --prompt runs and JSONL output
(exit 0)

git status --short --branch (initial inspection)
## main...origin/main

Current branch after initial documentation commit: `docs/build-brief`; commit `766a2e8` (documentation only).
```

The docs source content was retrieved on 2026-12-21. No external citations are represented as local runtime evidence.
