import path from "node:path";

import { pathExists } from "./utils.js";

const SCORE_CRITERIA = [
  {
    id: "readme",
    label: "README",
    weight: 10,
    suggestion: "Add a README with quick start, demo output, and clear positioning.",
    check: async ({ manifest }) => manifest.readmeFiles.length > 0
  },
  {
    id: "license",
    label: "License",
    weight: 8,
    suggestion: "Add a LICENSE file so adopters know the usage terms immediately.",
    check: async ({ fileExists }) => (await fileExists("LICENSE")) || (await fileExists("LICENSE.md")) || (await fileExists("COPYING"))
  },
  {
    id: "description",
    label: "Package description",
    weight: 5,
    suggestion: "Add a concise repository or package description.",
    check: async ({ manifest }) => Boolean(manifest.packageJsonDescription)
  },
  {
    id: "commands",
    label: "Common commands",
    weight: 8,
    suggestion: "Expose at least a couple of common commands for build, dev, or test workflows.",
    check: async ({ manifest }) => manifest.commands.length >= 2
  },
  {
    id: "important-paths",
    label: "Important paths",
    weight: 8,
    suggestion: "Use recognizable directories like src, app, packages, or tests to make repo navigation obvious.",
    check: async ({ manifest }) => manifest.importantPaths.length >= 1
  },
  {
    id: "stack-detection",
    label: "Stack detection",
    weight: 5,
    suggestion: "Use standard manifest files and file extensions so tools can infer the stack accurately.",
    check: async ({ manifest }) => manifest.languages.length >= 1
  },
  {
    id: "tests",
    label: "Tests",
    weight: 12,
    suggestion: "Add tests or at least a runnable test script.",
    check: async ({ manifest }) => manifest.testPaths.length > 0 || Boolean(manifest.packageScripts.test)
  },
  {
    id: "ci",
    label: "CI workflow",
    weight: 8,
    suggestion: "Add a GitHub Actions workflow so contributors trust that changes are validated.",
    check: async ({ manifest }) => manifest.hasGitHubActions
  },
  {
    id: "contributing",
    label: "Contributing guide",
    weight: 5,
    suggestion: "Add CONTRIBUTING.md with local development and pull request expectations.",
    check: async ({ fileExists }) => fileExists("CONTRIBUTING.md")
  },
  {
    id: "code-of-conduct",
    label: "Code of conduct",
    weight: 4,
    suggestion: "Add CODE_OF_CONDUCT.md to show that the project is ready for broader community participation.",
    check: async ({ fileExists }) => fileExists("CODE_OF_CONDUCT.md")
  },
  {
    id: "claude-md",
    label: "CLAUDE.md",
    weight: 7,
    suggestion: "Generate CLAUDE.md so agent workflows have a repo-specific starting point.",
    check: async ({ fileExists }) => fileExists("CLAUDE.md")
  },
  {
    id: "agents-md",
    label: "AGENTS.md",
    weight: 7,
    suggestion: "Generate AGENTS.md so multi-agent tools know how to route work.",
    check: async ({ fileExists }) => fileExists("AGENTS.md")
  },
  {
    id: "copilot-instructions",
    label: "Copilot instructions",
    weight: 7,
    suggestion: "Generate .github/copilot-instructions.md so GitHub-native agents get repository instructions.",
    check: async ({ fileExists }) => fileExists(".github/copilot-instructions.md")
  },
  {
    id: "architecture-summary",
    label: "Architecture summary",
    weight: 6,
    suggestion: "Generate docs/ARCHITECTURE.md so humans and agents can ramp without re-scanning the tree.",
    check: async ({ fileExists }) => fileExists("docs/ARCHITECTURE.md")
  }
];

function normalizeRelativePath(filePath) {
  return filePath.split(path.sep).join("/");
}

function colorForScore(score) {
  if (score >= 90) {
    return "brightgreen";
  }
  if (score >= 75) {
    return "green";
  }
  if (score >= 60) {
    return "yellow";
  }
  if (score >= 40) {
    return "orange";
  }
  return "red";
}

function gradeForScore(score) {
  if (score >= 90) {
    return "A";
  }
  if (score >= 75) {
    return "B";
  }
  if (score >= 60) {
    return "C";
  }
  return "D";
}

export async function scoreRepo(rootDir, manifest, options = {}) {
  const plannedFiles = new Set((options.plannedFiles ?? []).map(normalizeRelativePath));

  async function fileExists(relativePath) {
    const normalized = normalizeRelativePath(relativePath);
    if (plannedFiles.has(normalized)) {
      return true;
    }
    return pathExists(path.join(rootDir, normalized));
  }

  const checks = [];

  for (const criterion of SCORE_CRITERIA) {
    const passed = await criterion.check({ rootDir, manifest, fileExists, plannedFiles });
    checks.push({
      id: criterion.id,
      label: criterion.label,
      weight: criterion.weight,
      passed,
      suggestion: criterion.suggestion
    });
  }

  const score = checks.reduce((total, check) => total + (check.passed ? check.weight : 0), 0);
  const maxScore = checks.reduce((total, check) => total + check.weight, 0);
  const color = colorForScore(score);
  const grade = gradeForScore(score);
  const badgePath = `https://img.shields.io/badge/agent_ready-${score}%2F${maxScore}-${color}`;
  const badgeMarkdown = `![Agent Ready Score](${badgePath})`;
  const passedCount = checks.filter((check) => check.passed).length;
  const suggestions = checks.filter((check) => !check.passed).map((check) => check.suggestion).slice(0, 5);

  return {
    score,
    maxScore,
    grade,
    color,
    passedCount,
    totalChecks: checks.length,
    summary: `${score}/${maxScore} (${grade})`,
    badgeUrl: badgePath,
    badgeMarkdown,
    suggestions,
    checks
  };
}

export function formatScoreReport(scorecard) {
  const lines = [
    `Agent readiness score: ${scorecard.score}/${scorecard.maxScore} (${scorecard.grade})`,
    `Passed checks: ${scorecard.passedCount}/${scorecard.totalChecks}`,
    "",
    "Badge markdown:",
    scorecard.badgeMarkdown
  ];

  if (scorecard.suggestions.length > 0) {
    lines.push("", "Top improvements:");
    for (const suggestion of scorecard.suggestions) {
      lines.push(`- ${suggestion}`);
    }
  }

  lines.push("", "Checks:");
  for (const check of scorecard.checks) {
    lines.push(`- [${check.passed ? "x" : " "}] ${check.label} (+${check.weight})`);
  }

  return `${lines.join("\n")}\n`;
}

export function buildScoreFiles(scorecard) {
  return {
    ".ai/score.json": `${JSON.stringify(scorecard, null, 2)}\n`,
    ".ai/README_BADGE.md": `# README Badge\n\n${scorecard.badgeMarkdown}\n\n\`\`\`md\n${scorecard.badgeMarkdown}\n\`\`\`\n`
  };
}
