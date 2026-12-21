# EDITH

EDITH is an overnight repository-maintenance project for the WeMakeDevs Night Shift hackathon. The intended workflow scans one target repository, proposes isolated fixes, verifies them, and prepares a morning report for human review. It will not merge changes automatically.

## Project status

Bootstrap is in progress. Current scope is SonarQube Cloud issues only; flaky-test analysis and dependency upgrades are excluded. The state machine, Omega agent workflow, SonarQube integration, Tirion fix adapter, safety policy, demo fixture, reports, and unattended-run evidence are **not yet implemented or verified**. Do not use this repository as an autonomous maintenance service yet.

## Development

Requirements: Node.js 22 or newer and npm. Install dependencies with `npm ci`; run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`.

The eventual CLI will accept `--target <path-or-git-url>`. This option is not available yet. See [`docs/BUILD_BRIEF.md`](docs/BUILD_BRIEF.md) for the product contract, and [`docs/INTEGRATION_NOTES.md`](docs/INTEGRATION_NOTES.md) for checked integration facts and limits.

## Agents and tools

The planned roles are Orchestrator (Omega), Scout, Smith (through Tirion), Verifier, and Scribe. No operational agents are available in this bootstrap. Tirion is the intended primary coding tool; Omega is the intended workflow runtime. No other AI coding tool/model has been used for implementation in this workspace.

## Security

Never commit tokens or credentials. The SonarQube Cloud project key and organization are configured in `sonar-project.properties`; provide `SONAR_TOKEN` through the GitHub repository secret. Do not run this bootstrap against a production target.
