import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import assert from "node:assert/strict";

import { buildFiles } from "../src/generate.js";
import { injectScoreBadge } from "../src/readme.js";
import { scanRepo } from "../src/scan.js";
import { scoreRepo } from "../src/score.js";

async function makeFixture() {
  const rootDir = await fs.mkdtemp(path.join(os.tmpdir(), "repo2agent-"));

  await fs.mkdir(path.join(rootDir, "src"), { recursive: true });
  await fs.mkdir(path.join(rootDir, "app"), { recursive: true });
  await fs.mkdir(path.join(rootDir, ".github", "workflows"), { recursive: true });

  await fs.writeFile(
    path.join(rootDir, "package.json"),
    JSON.stringify(
      {
        name: "demo-app",
        description: "Demo repository for testing.",
        private: true,
        scripts: {
          dev: "next dev",
          build: "next build",
          test: "node --test"
        },
        dependencies: {
          next: "15.0.0",
          react: "19.0.0"
        }
      },
      null,
      2
    )
  );

  await fs.writeFile(path.join(rootDir, "src", "index.ts"), "export const ok = true;\n");
  await fs.writeFile(path.join(rootDir, "app", "page.tsx"), "export default function Page() { return null; }\n");
  await fs.writeFile(path.join(rootDir, "README.md"), "# Demo App\n");
  await fs.writeFile(path.join(rootDir, ".github", "workflows", "ci.yml"), "name: ci\n");

  return rootDir;
}

test("scanRepo detects frameworks, commands and paths", async () => {
  const rootDir = await makeFixture();
  const manifest = await scanRepo(rootDir);

  assert.equal(manifest.packageManager, "npm");
  assert.deepEqual(manifest.frameworks, ["Next.js", "React"]);
  assert.ok(manifest.commands.some((command) => command.startsWith("npm run build")));
  assert.ok(manifest.importantPaths.includes("app"));
  assert.ok(manifest.importantPaths.includes("src"));
  assert.equal(manifest.hasGitHubActions, true);
});

test("buildFiles returns all generated outputs", async () => {
  const rootDir = await makeFixture();
  const manifest = await scanRepo(rootDir);
  const scorecard = await scoreRepo(rootDir, manifest, {
    plannedFiles: [
      "CLAUDE.md",
      "AGENTS.md",
      ".github/copilot-instructions.md",
      "docs/ARCHITECTURE.md"
    ]
  });
  const files = buildFiles(manifest, scorecard);

  assert.match(files["CLAUDE.md"], /Project Overview/);
  assert.match(files["AGENTS.md"], /Routing Guide/);
  assert.match(files[".github/copilot-instructions.md"], /Copilot Instructions/);
  assert.match(files["docs/ARCHITECTURE.md"], /Architecture Summary/);
  assert.match(files[".ai/manifest.json"], /demo-app/);
  assert.match(files[".ai/score.json"], /"score":/);
  assert.match(files[".ai/README_BADGE.md"], /Agent Ready Score/);
});

test("scoreRepo returns a badge and actionable suggestions", async () => {
  const rootDir = await makeFixture();
  const manifest = await scanRepo(rootDir);
  const scorecard = await scoreRepo(rootDir, manifest);

  assert.match(scorecard.badgeMarkdown, /img\.shields\.io/);
  assert.ok(scorecard.score > 0);
  assert.ok(scorecard.suggestions.length > 0);
});

test("injectScoreBadge inserts once and updates in place", async () => {
  const original = "# Demo\n\nHello world.\n";
  const first = injectScoreBadge(original, {
    badgeMarkdown: "![Agent Ready Score](https://img.shields.io/badge/agent_ready-65%2F100-yellow)"
  });
  const second = injectScoreBadge(first, {
    badgeMarkdown: "![Agent Ready Score](https://img.shields.io/badge/agent_ready-80%2F100-green)"
  });

  assert.match(first, /repo2agent:score:start/);
  assert.match(second, /80%2F100-green/);
  assert.equal((second.match(/repo2agent:score:start/g) ?? []).length, 1);
});
