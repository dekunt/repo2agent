import { buildScoreFiles } from "./score.js";

function listBlock(items, emptyLabel = "- None detected yet") {
  if (!items || items.length === 0) {
    return emptyLabel;
  }

  return items.map((item) => `- \`${item}\``).join("\n");
}

function sentenceList(items) {
  if (!items || items.length === 0) {
    return "not clearly detected";
  }

  return items.join(", ");
}

function withArticle(text) {
  return /^[aeiou]/i.test(text) ? `an ${text}` : `a ${text}`;
}

function stackSentence(manifest) {
  return `This repository is ${withArticle(manifest.projectType)} built with ${sentenceList(manifest.languages)} and ${sentenceList(manifest.frameworks)}.`;
}

function bestOverview(manifest) {
  const repoLabel = manifest.packageJsonName ?? manifest.repoName;
  const description = manifest.packageJsonDescription ?? "No description found in package metadata.";

  return `${repoLabel} is ${withArticle(manifest.projectType)} repository. ${description}`;
}

function buildWorkingRules(manifest) {
  const rules = [
    "Start by reading the generated architecture summary before making edits.",
    "Prefer the listed project commands instead of inventing new local workflows.",
    "Avoid touching generated or build output directories unless a task explicitly requires it."
  ];

  if (manifest.testPaths.length > 0 || manifest.packageScripts.test) {
    rules.push("Run the closest available test command after each meaningful change.");
  }

  if (manifest.hasGitHubActions) {
    rules.push("Mirror local changes against the existing GitHub Actions workflow conventions.");
  }

  return rules.map((rule) => `- ${rule}`).join("\n");
}

function readinessBlock(scorecard) {
  if (!scorecard) {
    return "- Score: not generated";
  }

  const improvements = scorecard.suggestions.length > 0
    ? scorecard.suggestions.slice(0, 3).map((item) => `- ${item}`).join("\n")
    : "- No obvious gaps detected";

  return `- Score: ${scorecard.score}/${scorecard.maxScore} (${scorecard.grade})
- Badge: \`${scorecard.badgeMarkdown}\`
- Passed checks: ${scorecard.passedCount}/${scorecard.totalChecks}
${improvements}`;
}

export function buildClaudeMd(manifest) {
  return `# CLAUDE.md

## Project Overview
${bestOverview(manifest)}

## Detected Stack
- Languages: ${sentenceList(manifest.languages)}
- Frameworks: ${sentenceList(manifest.frameworks)}
- Package manager: ${manifest.packageManager}
- CI present: ${manifest.hasGitHubActions ? "yes" : "no"}

## Important Paths
${listBlock(manifest.importantPaths)}

## Common Commands
${listBlock(manifest.commands)}

## Infra And Ops Files
${listBlock(manifest.infraFiles)}

## Tests And Validation
${listBlock(manifest.testPaths)}

## Working Rules
${buildWorkingRules(manifest)}
`;
}

export function buildAgentsMd(manifest) {
  return `# AGENTS.md

## Routing Guide
- Use this repository manifest as the first-pass map for any coding agent.
- Work from the closest relevant directory instead of editing the root blindly.
- Treat the commands below as the default execution surface.

## Where To Look
${listBlock(manifest.importantPaths)}

## Commands
${listBlock(manifest.commands)}

## Notes
- Primary languages: ${sentenceList(manifest.languages)}
- Primary frameworks: ${sentenceList(manifest.frameworks)}
- Package manager: ${manifest.packageManager}
`;
}

export function buildCopilotInstructions(manifest) {
  return `# Copilot Instructions

${stackSentence(manifest)}

Focus areas:
${listBlock(manifest.importantPaths)}

Preferred commands:
${listBlock(manifest.commands)}

Editing expectations:
- Keep changes aligned with existing repository structure.
- Add or update tests when behavior changes.
- Prefer minimal, localized patches over broad rewrites.
`;
}

export function buildArchitectureMd(manifest, scorecard) {
  return `# Architecture Summary

## Topology
- Repository name: \`${manifest.repoName}\`
- Project type: \`${manifest.projectType}\`
- Languages: ${sentenceList(manifest.languages)}
- Frameworks: ${sentenceList(manifest.frameworks)}

## Primary Areas
${listBlock(manifest.importantPaths)}

## Command Surface
${listBlock(manifest.commands)}

## Agent Readiness
${readinessBlock(scorecard)}

## Signals For Contributors
- Generated from repository scan at \`${manifest.scannedAt}\`
- Package metadata: ${manifest.packageJsonName ?? "not found"}
- README files: ${manifest.readmeFiles.length > 0 ? manifest.readmeFiles.map((item) => `\`${item}\``).join(", ") : "not found"}
`;
}

export function buildFiles(manifest, scorecard) {
  return {
    "CLAUDE.md": buildClaudeMd(manifest),
    "AGENTS.md": buildAgentsMd(manifest),
    ".github/copilot-instructions.md": buildCopilotInstructions(manifest),
    "docs/ARCHITECTURE.md": buildArchitectureMd(manifest, scorecard),
    ".ai/manifest.json": `${JSON.stringify(manifest, null, 2)}\n`,
    ...(scorecard ? buildScoreFiles(scorecard) : {})
  };
}
