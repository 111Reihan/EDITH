# EDITH — Build Master Brief

Lead engineer brief for the WeMakeDevs Night Shift hackathon. Ship production-quality work: no placeholders, stubs represented as complete, TODO-later delivered paths, or faked results. Diagnose hard parts, try real alternatives, and record limits. Hard deadline: **Wed 23 Dec 2026, 11:59 PM IST**; the unattended six-hour run must finish and be logged before then.

> **Scope amendment from the user (2026-12-22):** Phases 2–6 are limited to SonarQube Cloud issues. Flaky/failing-test detection and outdated-dependency scanning/upgrades are excluded from this build. This amendment overrides conflicting details below.

## Working rules

1. Read before building. Read the Future AGI Omega README, examples and API, plus Tirion headless help/docs. Do not invent APIs. Record exact commands, flags, signatures and versions in `docs/INTEGRATION_NOTES.md`.
2. Small verified steps; run applicable build, lint and tests after each. Report real command output only.
3. Small Conventional Commits on a feature branch. Merge to `main` only after tests and SonarQube gate pass.
4. Append timestamp, changes, rationale, verification and next step to `docs/DEVLOG.md`.
5. No scope creep/dead code. Justify each module in one line.
6. Security by default: no secrets in source/logs/commits/prompts; env vars and `.env.example`; agents never push to `main`.
7. Ask only when blocked on an irreversible or ambiguous decision. Otherwise choose a sensible default, record it and continue.
8. State limits honestly; never claim a test, metric or run that did not happen.

## Competition checklist (non-negotiable)

- [ ] Public GitHub repository started during 17–23 Dec 2026; README explains agents and running.
- [ ] Tirion is the primary coding tool. List any other AI/model in README; never bulk-paste code from other tools.
- [ ] Agents run on Omega; Omega owns agent roles and saved progress, not a homemade scheduler that merely imports it.
- [ ] SonarQube Cloud linked; quality gate passes on `main`.
- [ ] Run log proves ≥6 unattended hours during the event.
- [ ] Reproducible one-command pull-the-plug test: kill mid-job, restart from last checkpoint, no repeated completed work.
- [ ] Demo video ≤3 minutes: Tirion building, agents working, pull-the-plug.
- [ ] Feedback form submitted for Tirion and Omega; notes in `docs/FEEDBACK_NOTES.md`.
- [ ] No employer code, data or secrets.
- [ ] Optimize judging: Tirion+Sonar 25, Omega 25, integration 20, real-team unattended credibility 20, demo 10; optional Morning Report bonus.

## Product scope

One chore: overnight repository maintenance on one target repository. Scan actionable work, fix on isolated branches using Tirion, verify each fix, and deliver a Morning Report with draft PRs for human approval.

In scope: SonarQube Cloud bugs, code smells and vulnerabilities. Flaky/failing-test detection and dependency upgrades are excluded. Also out of scope: dashboards, auto-merge, multi-repo and multi-language. CLI plus Markdown/HTML report is enough.

Ship `fixtures/demo-target/`, a small deliberately imperfect TypeScript project with Sonar-detectable seeded issues and a genuinely passing baseline suite. Do not seed flaky tests or outdated dependencies. CLI accepts `--target <path-or-git-url>`.

## Stack and layout

TypeScript, Node ≥22, **npm** (selected and recorded), Vitest, ESLint+Prettier, Zod, SQLite via `better-sqlite3`, pino JSONL; no unnecessary dependencies.

Create exactly this layout (any adjustment needs a DEVLOG note):

```text
src/
  orchestrator/   # Omega workflow wiring, graph, resume logic
  agents/         # scout/ smith/ verifier/ scribe/
  adapters/       # tirion.ts omega.ts sonar.ts git.ts (thin, mockable)
  state/          # sqlite schema, migrations, repositories, checkpoint API
  contracts/      # Zod schemas for every inter-agent message
  safety/         # policy checks, path allowlist, diff limits, secret scan
  obs/            # logger, metrics, run-log writer
  report/         # Morning Report generator
  cli.ts
tests/            # unit/ integration/ e2e/
fixtures/demo-target/
scripts/          # soak.sh, plug-pull.sh, verify-run-log.ts
docs/             # BUILD_BRIEF, INTEGRATION_NOTES, DEVLOG, ARCHITECTURE,
                  # FEEDBACK_NOTES, RUNBOOK
.github/workflows/ci.yml
sonar-project.properties
```

## Agents and workflow

| Agent                | Responsibility                                                                                             | Writes code?   |
| -------------------- | ---------------------------------------------------------------------------------------------------------- | -------------- |
| Orchestrator (Omega) | Workflow graph, queue, retries, checkpoints, resume                                                        | No             |
| Scout                | Scan Sonar issues only; emit deduplicated/prioritized `WorkItem`s                                          | No             |
| Smith                | One work item, branch `edith/<id>`, run Tirion headless to fix                                             | Through Tirion |
| Verifier             | Independent context; build/lint/tests, changed-code Sonar, diff-size/safety; accept or reject with reasons | No             |
| Scribe               | Morning Report from DB and logs                                                                            | No             |

Verifier must be a separate role/context from Smith. Rejections return to Smith with reasons, max three attempts; then `needs-human`.

## Durability and recovery

Task states: `discovered → queued → in_progress(step) → verifying → accepted | rejected(retry n) | needs_human | failed`. Persist transitions atomically; illegal transitions throw. Checkpoint after every step. Smith: `branch_created → tirion_started → tirion_finished → committed`. Verifier: `build_ok → lint_ok → tests_ok → sonar_ok`.

Idempotency key: `sha256(target + workItemType + workItemKey + step)`. Re-running a completed step is a no-op returning stored result. Branches, commits, Sonar calls and report writes must be repeat-safe.

On start, load incomplete runs and resume after last completed task step. If interrupted inside Tirion, resume with its verified `--resume`; otherwise start clean from last committed state. SQLite WAL, fsync checkpoint, atomic JSONL append, heartbeat leases and stale in-progress reclaim. Transient network/rate-limit/provider errors retry with exponential backoff+jitter; permanent errors become `needs_human`; one bad task must not stop run. Configured fallback model on primary error/quota, logged. SIGINT/SIGTERM finish atomic step if <10s, flush logs, release leases. Budget flags: `--max-hours`, `--max-tasks`, `--max-cost` (token estimate); stop cleanly at limit.

## Safety

Only `edith/*` branches in separate Git worktrees, never touch `main`; draft PR allowed, human merge only. Verifier-enforced policy: path allowlist (disallow `.github/`, `.env*`, CI secrets and lockfile changes); default 300 changed-line task limit, configurable; secret scan via Sonar CLI if available else regex+entropy; reject added network calls in tests, disabled tests, introduced `skip`/`only`/`@ts-ignore`, lowered Sonar/lint thresholds. Human approval for over-limit files and any policy finding. Child processes receive argument arrays, timeouts and scrubbed environments.

## Observability

JSONL `runs/<runId>/run.jsonl`, one event per line with `ts,runId,taskId,agent,step,event,durationMs,attempt,level,data`; rotate by size, never truncate. Periodically update `runs/<runId>/metrics.json` (state counts, retries, Tirion calls/tokens when reported, accepted fixes, Sonar before/after counts). Heartbeat every 60s.

`scripts/verify-run-log.ts` reports first/last timestamps, duration, max heartbeat gap, restarts, human-input presence; nonzero if <6h or gap >5 min (except logged intentional kills). Log every verifier decision and reasons.

## Integrations

Thin/mockable adapters: (a) Omega real agent definitions/workflow/checkpoint persistence; EDITH SQLite is task truth, Omega saved progress is workflow-position truth; (b) Tirion headless with verified flags, parse JSONL, enforce timeout and capture transcript to `runs/<runId>/tirion/<taskId>.jsonl`; typed result; (c) SonarQube Cloud Web API with `SONAR_TOKEN`, issue pagination/rate limits, quality gate/measures for branch/PR; (d) Git/GitHub worktrees/branches/commits/push `edith/*` and draft PR through `gh` or least-scope token. `--dry-run` means no push/PR. `--stub` fakes Tirion/Sonar for fast tests only; never use for soak/demo.

## Morning Report

Scribe generates `runs/<runId>/MORNING_REPORT.md` and `.html`: headline counts; accepted fixes with branch/diff/test/Sonar evidence; rejected attempts/reasons; human-needed items; Sonar issues before/after; restart timeline; next actions; PR links. Readable in two minutes.

## Testing and CI

Build tests alongside implementation. Unit tests: state transitions, idempotency, policies, contracts, report and backoff; ≥80% line coverage for `src/state`, `src/safety`, `src/orchestrator`. Stub-adapter integration runs whole demo pipeline and checks DB/report. Crash/resume e2e kills at every checkpoint boundary, restarts, proves completion, no duplicate side-effect markers and same final result as uninterrupted run. Live smoke: one real Tirion + real Sonar task on demo. `scripts/soak.sh`: real agents ≥6h, periodically reseed demo issues; then verify log. CI `.github/workflows/ci.yml`: install, typecheck, lint, unit+integration with lcov, Sonar scan using `sonar-project.properties` (`sonar.javascript.lcov.reportPaths`). `main` stays green.

## Phase gates

| #   | Phase                                                                                                        | Gate                                                               |
| --- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| 1   | Bootstrap: TS/lint/tests/CI/Sonar config/README skeleton/DEVLOG/integration notes after reading Omega/Tirion | CI green; Sonar gate on main                                       |
| 2   | Contracts, SQLite state machine/checkpoints and unit tests                                                   | tests pass, coverage met                                           |
| 3   | Git/Sonar/Tirion/Omega adapters and stubs/contracts                                                          | each adapter tested; one real service call each in DEVLOG          |
| 4   | Scout + demo fixture                                                                                         | all seeded items found, deduped/prioritized, repeat scan adds none |
| 5   | Smith + Verifier + safety + retry                                                                            | one real accepted fix; one bad fix correctly rejected              |
| 6   | Omega orchestration, resume, leases, shutdown, budgets                                                       | crash/resume e2e at every boundary                                 |
| 7   | Observability, Morning Report, log verifier                                                                  | report from real run; verifier works                               |
| 8   | Hardening, fallback, limits, failure injection/security, fix EDITH Sonar issues                              | green gate, no blocker/critical                                    |
| 9   | Start six-hour soak                                                                                          | log verifies ≥6h                                                   |
| 10  | README/RUNBOOK/ARCHITECTURE Mermaid/demo/video/feedback/submit                                               | Section 1 checklist complete                                       |

## Timeline (IST)

- Mon 21 Dec night: phases 1–2.
- Tue 22 Dec 12:00: phases 3–6 live.
- Tue 22 Dec 15:00: start soak; finish by ~Wed 08:00 including deliberate logged plug-pull/restart.
- Tue night/Wed morning: phases 7–8 during soak; do not edit its code; separate worktree for fixes.
- Wed 23 Dec: verify log, record demo, README/feedback; submit by 18:00 with buffer.

## Definition of done

All competition boxes and phase gates pass; `npm test` and e2e pass; `main` green on CI and Sonar; log verifies; `scripts/plug-pull.sh` demonstrates duplicate-free resume; stranger can run demo in <10 min.

## First actions and reporting

1. Confirm Node/tooling; read Omega repository and Tirion headless help; write `docs/INTEGRATION_NOTES.md`.
2. Complete phase 1 and show actual CI/Sonar results.
3. Report verified facts, assumptions and exact phase 2 plan.

At each phase end report changes, exact commands and real output, test results, open risks and next step. Do not claim completion without evidence.
