# repo2agent

[English](./README.md) | [简体中文](./README.zh-CN.md)

<!-- repo2agent:score:start -->
![Agent Ready Score](https://img.shields.io/badge/agent_ready-100%2F100-brightgreen)
<!-- repo2agent:score:end -->

> Make any repo agent-ready in 5 seconds.

![No API Key](https://img.shields.io/badge/api-none-lightgrey)
![Zero Dependencies](https://img.shields.io/badge/deps-0-blue)

Generate `CLAUDE.md`, `AGENTS.md`, Copilot instructions, architecture docs, and an Agent Ready Score from a real repository scan.

`repo2agent` scans a codebase and generates the context files most teams still maintain by hand:

- `CLAUDE.md`
- `AGENTS.md`
- `.github/copilot-instructions.md`
- `docs/ARCHITECTURE.md`
- `.ai/manifest.json`
- `.ai/score.json`
- `.ai/README_BADGE.md`

This is a narrow tool for a fast-growing workflow: teams want Claude Code, Codex, Copilot, and other coding agents to understand a repo immediately without burning tokens or guessing project structure.

## Why this is timely

- AI coding agents are a breakout developer workflow.
- MCP and agent tooling are now entering the GitHub mainstream.
- Most repositories still do not have clean, agent-friendly context files.
- The pain is obvious in one sentence, so the project is easy to demo and easy to share.

## What it does

- Detects languages, frameworks, package manager, commands, test surfaces, and important paths.
- Generates a consistent agent context pack from a real repository scan.
- Calculates an `agent-ready` score and outputs a README badge.
- Works without an API key.
- Uses only built-in Node.js modules.

## Quick start

```bash
git clone https://github.com/your-name/repo2agent.git
cd repo2agent
node ./src/cli.js init .
```

Print without writing:

```bash
node ./src/cli.js init . --print
```

Scan only:

```bash
node ./src/cli.js scan .
```

Score a repository:

```bash
node ./src/cli.js score .
```

Print badge markdown only:

```bash
node ./src/cli.js score . --badge
```

Write the badge into the root README automatically:

```bash
node ./src/cli.js score . --write-readme
```

After publishing to npm:

```bash
npx repo2agent init .
```

## Demo

Run against the included example app:

```bash
node ./src/cli.js init ./examples/basic-app --print
```

Generated output includes:

```md
## Detected Stack
- Languages: TypeScript
- Frameworks: React, Vite
- Package manager: npm

## Common Commands
- `npm run build  # vite build`
- `npm run dev  # vite`
- `npm run test  # node --test`
```

Score output includes:

```txt
Agent readiness score: 77/100 (B)
Passed checks: 10/14

Badge markdown:
![Agent Ready Score](https://img.shields.io/badge/agent_ready-77%2F100-green)
```

## How it works

1. Walk the repository tree.
2. Infer the stack from common files and dependency manifests.
3. Extract a compact set of paths and commands.
4. Score the repository against agent-readiness signals.
5. Generate agent-facing docs with a predictable structure.

## Ideal users

- Teams adopting Claude Code or Codex across multiple repositories.
- OSS maintainers who want contributors and coding agents to ramp fast.
- Developer tool builders who need a default repo context layer.

## Viral loop

- Run `repo2agent score .` and screenshot the result.
- Run `repo2agent score . --write-readme` and commit the injected badge.
- Compare before and after on a recognizable OSS repo.
- Share a one-command demo instead of a long explanation.

## Roadmap

- Add framework-specific templates for monorepos, Next.js, Python backends, and Rust services.
- Add GitHub Action support to refresh generated files on pull requests.
- Add a public leaderboard mode for repos that want to show their score.

## Launch angle

This repo is designed to be promoted with before/after demos:

- "I pointed this at a messy repo and got `CLAUDE.md`, `AGENTS.md`, Copilot instructions, and architecture docs in 5 seconds."
- "Stop hand-writing agent context files for every repo."
- "Make your codebase ready for Claude Code, Codex, and Copilot with one command."

The launch plan lives in [LAUNCH_WEEK.md](/Users/dekun/mine/projects/repo2agent/LAUNCH_WEEK.md).
Cover text options live in [assets/README_COVER_COPY.md](/Users/dekun/mine/projects/repo2agent/assets/README_COVER_COPY.md).

## Development

```bash
npm test
```

## License

MIT
