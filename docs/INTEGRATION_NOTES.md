# Integration Notes — Verified Inputs

Recorded: 2026-12-21. These notes distinguish local executable evidence from fetched Omega documentation. No SDK package was installed and no live provider/service call was made.

## Local toolchain

| Tool                          | Verification                                                                        | Observed result                                                   |
| ----------------------------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Node.js                       | `node --version`                                                                    | `v24.19.0`                                                        |
| npm                           | `npm.cmd --version` (PowerShell `npm --version` attempted the restricted `npm.ps1`) | `12.0.2`                                                          |
| Tirion                        | `tirion --version`                                                                  | `tirion 0.5.0.983+a793bae22837`                                   |
| Tirion bundled headless guide | `tirion help headless`                                                              | exited 0; output begins `headless --prompt runs and JSONL output` |

Verified Tirion invocation surface (from local `tirion --help`, `tirion help headless`, plus the cited reference):

- Headless prompt: `tirion --prompt "..."`.
- Machine stream: `--format jsonl`, newline-delimited, versioned stream beginning with `stream_header`; diagnostics to stderr.
- Resume is `--resume <session-id>`; `--continue` reopens the latest resumable session. Session ID can be obtained from machine-format/redirected-stderr startup output. `--ephemeral` is incompatible with resumption.
- The current CLI reference additionally documents `--result-file <FILE>` for a result-json aggregate, `--timeout <SECONDS>`, and access controls; refer to local CLI help before implementation.
- Exact local version and help commands above are the source of local claims. `tirion --help` output is long and the captured tool view was truncated, so this note does not claim an exhaustive flag inventory.

Tirion reference fetched: <https://www.tirioncode.com/reference/automate/headless/>. It documents `--prompt`, `--format jsonl`, resume examples, stream events, exit status, timeout and permission modes. Remote docs corroborate but do not replace the local binary’s help.

## Omega documentation read

Repository: <https://github.com/future-agi/omega> (public, described by its README as Apache-2.0). Read the repository README, cookbook README/examples, and workflow execution documentation. The official published package is **`@future-agi/omega-core`**, verified with `npm.cmd view @future-agi/omega-core name version repository.url --json`; registry returned version `1.9.0` and repository `git+https://github.com/future-agi/omega.git`. This confirms the package is published from the official Future AGI repository, not a similarly named look-alike. No clone/checkout, dependency install or executable SDK test was performed. The repository README identifies Node.js ≥22.18.0 and documents `pnpm install && pnpm build`; EDITH independently selected npm. The README also states Windows support is partial; treat live Omega execution on this Windows workspace as an unverified risk.

Sources fetched / verified:

- Official repository: <https://github.com/future-agi/omega>
- Official npm package: <https://www.npmjs.com/package/@future-agi/omega-core> (registry metadata verified by the command/output below)
- <https://github.com/future-agi/omega/blob/main/examples/cookbook/README.md>
- <https://docs.futureagi.com/docs/omega/orchestration/workflows-execution/>

Verified Omega API behavior from the workflow docs/example:

- `new AgentWorkflowRunner({ runtime: app.runtime })` is shown to create a runner.
- The runner can save `workflow.checkpointed` events through awaited `onEvent`; checkpoint objects are passed to `runner.resume(workflow, { input }, { checkpoint })`.
- The `39 · Checkpointed workflow` cookbook recipe describes a real crash/resume harness and avoiding duplicate completed effects; side effects still need idempotency because an interrupted unfinished step can run again.
- `@future-agi/omega-core` is the official package name, and npm reported `1.9.0`; the dependency is not installed/pinned in EDITH, so inspect that package version's TypeScript declarations before coding an adapter.
- Workflow execution/checkpoint concepts are verified from docs, not an executed SDK. `new AgentWorkflowRunner({ runtime: app.runtime })` and `runner.resume(workflow, { input }, { checkpoint })` are documented API examples; their compatibility with npm `1.9.0` has not been verified.
- Cookbook readme identifies recipe 39 (checkpointed workflow), recipe 45 (handoffs), and recipes built/tested keyless using `node:test`; recipes use Omega packages by name. No cookbook recipe was executed here.

Exact npm registry verification:

```text
npm.cmd view @future-agi/omega-core name version repository.url --json
[{"name":"@future-agi/omega-core","version":"1.9.0","repository.url":"git+https://github.com/future-agi/omega.git"}]
```

## Phase 1 status / assumptions

- Workspace initially contained only `README.md` with `# EDITH`; the TypeScript/npm/ESLint/Prettier/Vitest bootstrap, minimal honest CLI, Sonar configuration, CI workflow, and `.env.example` have now been added. The CI workflow has not run on GitHub.
- The phase-1 gate is **not passed**: no remote CI result, validated SonarQube Cloud linkage, Sonar scan, or passing `main` gate is evidenced. `SONAR_TOKEN` has not been supplied or used.
- Package manager decision: **npm**. Omega is confirmed as `@future-agi/omega-core` version `1.9.0` in the registry, but is not installed or pinned in EDITH; its TypeScript declarations/API need checking before adapter implementation.
- User supplied SonarQube Cloud organization `111reihan` and project key `111Reihan_EDITH`; they are set in `sonar-project.properties`. Their validity has not been checked with SonarQube Cloud.
- User narrowed phases 2–6 to SonarQube Cloud issues only. Flaky-test analysis and dependency upgrades are excluded. Next: configure `SONAR_TOKEN` as a GitHub secret and run the workflow/scan; phase 2 should implement only the state/contract/checkpoint pieces needed for Sonar work items, with applicable tests and required coverage.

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

## Local bootstrap verification

```text
npm.cmd install (after upgrading Vitest and ESLint)
added 10 packages, removed 23 packages, changed 16 packages, and audited 144 packages
found 0 vulnerabilities

npm.cmd ci
added 143 packages, audited 144 packages
found 0 vulnerabilities

npm.cmd ls --depth=0
@eslint/js@10.0.1; @types/node@24.19.5; @vitest/coverage-v8@5.1.2
eslint@10.17.0; prettier@3.10.3; typescript-eslint@8.77.0
typescript@5.9.3; vitest@5.1.2

npm.cmd run typecheck
exit 0
npm.cmd run lint
exit 0
npm.cmd run format:check
All matched files use Prettier code style!
npm.cmd test
3 passed, 0 failed
npm.cmd run test:coverage
3 passed, 0 failed; V8 coverage: 63.63% lines for the bootstrap CLI (no state/safety/orchestrator modules exist yet)
npm.cmd run build
exit 0
node dist/cli.js --help
EDITH — overnight repository maintenance; bootstrap-only note; usage printed; exit 0
node dist/cli.js --version
edith 0.1.0
```

The initial Vitest 3 install audit reported 2 critical and 5 moderate vulnerabilities in its dependency tree. Vitest and `@vitest/coverage-v8` were upgraded to `^5.1.2` without `--force`; ESLint 9 was also upgraded to supported ESLint `^10.17.0` with `@eslint/js` `^10.0.1` after npm reported ESLint 9 deprecated. The compatible `typescript-eslint` peer range accepts ESLint 10. Subsequent installs and clean `npm ci` reported zero vulnerabilities. The first CLI runtime smoke exposed a wrong output-path assumption; the build was changed to emit `dist/cli.js`, and the corrected smoke passed.

Current registry checks:

```text
npm.cmd view eslint version engines --json
[{"version":"10.17.0","engines":{"node":"^20.19.0 || ^22.13.0 || >=24"}}]
npm.cmd view typescript-eslint version peerDependencies --json
[{"version":"8.77.0","peerDependencies":{"eslint":"^8.57.0 || ^9.0.0 || ^10.0.0","typescript":">=4.8.4 <6.1.0"}}]
npm.cmd view @eslint/js version
10.0.1
```

The docs source content was retrieved on 2026-12-21. No external citations are represented as local runtime evidence.
