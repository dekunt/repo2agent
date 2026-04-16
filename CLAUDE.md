# CLAUDE.md

## Project Overview
repo2agent is a cli-or-service repository. Turn any repository into an AI coding agent-ready workspace in seconds.

## Detected Stack
- Languages: Markdown, JavaScript, TypeScript
- Frameworks: not clearly detected
- Package manager: npm
- CI present: yes

## Important Paths
- `docs`
- `examples/basic-app/docs`
- `examples/basic-app/src`
- `src`
- `test`

## Common Commands
- `npm run score  # node ./src/cli.js score .`
- `npm run start  # node ./src/cli.js init . --print`
- `npm run test  # node --test`

## Infra And Ops Files
- None detected yet

## Tests And Validation
- `.github/workflows/test.yml`
- `test/repo2agent.test.js`

## Working Rules
- Start by reading the generated architecture summary before making edits.
- Prefer the listed project commands instead of inventing new local workflows.
- Avoid touching generated or build output directories unless a task explicitly requires it.
- Run the closest available test command after each meaningful change.
- Mirror local changes against the existing GitHub Actions workflow conventions.
