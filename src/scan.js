import fs from "node:fs/promises";
import path from "node:path";

import {
  DIRECTORY_HINTS,
  GO_FRAMEWORK_HINTS,
  LANGUAGE_BY_EXTENSION,
  PACKAGE_FRAMEWORK_HINTS,
  PYTHON_FRAMEWORK_HINTS,
  RUST_FRAMEWORK_HINTS,
  SKIP_DIRS
} from "./constants.js";
import { pathExists, readJsonIfExists, readTextIfExists, relativeToRoot, uniqueSorted } from "./utils.js";

function addCounts(map, key) {
  map.set(key, (map.get(key) ?? 0) + 1);
}

function detectFrameworksFromNames(names, hints) {
  const frameworks = [];
  for (const [packageName, frameworkName] of hints) {
    if (names.includes(packageName)) {
      frameworks.push(frameworkName);
    }
  }
  return frameworks;
}

function parseMakeTargets(makefileText) {
  return uniqueSorted(
    makefileText
      .split("\n")
      .map((line) => line.match(/^([A-Za-z0-9._-]+):(?:\s|$)/)?.[1])
  ).filter((target) => !target.startsWith("."));
}

async function walkDirectory(rootDir, currentDir, state) {
  const entries = await fs.readdir(currentDir, { withFileTypes: true });

  for (const entry of entries) {
    if (entry.name.startsWith(".") && entry.name !== ".github") {
      if (entry.isDirectory() && SKIP_DIRS.has(entry.name)) {
        continue;
      }
    }

    const fullPath = path.join(currentDir, entry.name);
    const relativePath = relativeToRoot(rootDir, fullPath);

    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) {
        continue;
      }

      if (DIRECTORY_HINTS.includes(entry.name)) {
        state.importantPaths.push(relativePath);
      }

      await walkDirectory(rootDir, fullPath, state);
      continue;
    }

    const extension = path.extname(entry.name);
    if (LANGUAGE_BY_EXTENSION.has(extension)) {
      addCounts(state.languageCounts, LANGUAGE_BY_EXTENSION.get(extension));
    }

    if (["Dockerfile", "docker-compose.yml", "docker-compose.yaml"].includes(entry.name)) {
      state.infraFiles.push(relativePath);
    }

    if (["README.md", "README.mdx"].includes(entry.name)) {
      state.readmeFiles.push(relativePath);
    }

    if (entry.name.startsWith("test") || entry.name.endsWith(".test.js") || entry.name.endsWith(".spec.ts")) {
      state.testPaths.push(relativePath);
    }
  }
}

function summarizeLanguages(languageCounts) {
  return [...languageCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([language]) => language);
}

function guessProjectType({ packageJson, hasPyproject, hasCargo, hasGoMod, importantPaths }) {
  if (importantPaths.includes("packages") || importantPaths.includes("apps")) {
    return "monorepo";
  }

  if (packageJson?.private && packageJson?.workspaces) {
    return "monorepo";
  }

  if (packageJson?.bin || hasCargo || hasGoMod) {
    return "cli-or-service";
  }

  if (hasPyproject || packageJson?.main || packageJson?.module) {
    return "library-or-app";
  }

  return "application";
}

function formatCommands(commands) {
  return uniqueSorted(commands).map((item) => item.trim());
}

function buildCommandList(packageJson, makeTargets) {
  const commands = [];

  if (packageJson?.scripts) {
    for (const [scriptName, scriptValue] of Object.entries(packageJson.scripts)) {
      commands.push(`npm run ${scriptName}  # ${scriptValue}`);
    }
  }

  for (const target of makeTargets) {
    commands.push(`make ${target}`);
  }

  return formatCommands(commands);
}

export async function scanRepo(rootDir) {
  const packageJsonPath = path.join(rootDir, "package.json");
  const pyprojectPath = path.join(rootDir, "pyproject.toml");
  const cargoPath = path.join(rootDir, "Cargo.toml");
  const goModPath = path.join(rootDir, "go.mod");
  const makefilePath = path.join(rootDir, "Makefile");

  const packageJson = await readJsonIfExists(packageJsonPath);
  const pyprojectText = await readTextIfExists(pyprojectPath);
  const cargoText = await readTextIfExists(cargoPath);
  const goModText = await readTextIfExists(goModPath);
  const makefileText = await readTextIfExists(makefilePath);

  const state = {
    importantPaths: [],
    infraFiles: [],
    readmeFiles: [],
    testPaths: [],
    languageCounts: new Map()
  };

  await walkDirectory(rootDir, rootDir, state);

  const packageNames = Object.keys({
    ...(packageJson?.dependencies ?? {}),
    ...(packageJson?.devDependencies ?? {}),
    ...(packageJson?.peerDependencies ?? {})
  });

  const frameworks = uniqueSorted([
    ...detectFrameworksFromNames(packageNames, PACKAGE_FRAMEWORK_HINTS),
    ...detectFrameworksFromNames(pyprojectText ?? "", PYTHON_FRAMEWORK_HINTS),
    ...detectFrameworksFromNames(cargoText ?? "", RUST_FRAMEWORK_HINTS),
    ...detectFrameworksFromNames(goModText ?? "", GO_FRAMEWORK_HINTS)
  ]);

  const makeTargets = makefileText ? parseMakeTargets(makefileText) : [];
  const commands = buildCommandList(packageJson, makeTargets);
  const languages = summarizeLanguages(state.languageCounts);
  const packageManager = await detectPackageManager(rootDir, packageJson);

  return {
    scannedAt: new Date().toISOString(),
    rootDir,
    repoName: path.basename(rootDir),
    projectType: guessProjectType({
      packageJson,
      hasPyproject: Boolean(pyprojectText),
      hasCargo: Boolean(cargoText),
      hasGoMod: Boolean(goModText),
      importantPaths: state.importantPaths
    }),
    packageManager,
    languages,
    frameworks,
    importantPaths: uniqueSorted(state.importantPaths).slice(0, 12),
    commands: commands.slice(0, 20),
    infraFiles: uniqueSorted(state.infraFiles).slice(0, 12),
    readmeFiles: uniqueSorted(state.readmeFiles),
    testPaths: uniqueSorted(state.testPaths).slice(0, 12),
    packageJsonName: packageJson?.name ?? null,
    packageJsonDescription: packageJson?.description ?? null,
    hasGitHubActions: await pathExists(path.join(rootDir, ".github", "workflows")),
    packageScripts: packageJson?.scripts ?? {},
    workspaces: packageJson?.workspaces ?? null
  };
}

async function detectPackageManager(rootDir, packageJson) {
  const candidates = [
    ["pnpm-lock.yaml", "pnpm"],
    ["yarn.lock", "yarn"],
    ["package-lock.json", "npm"],
    ["bun.lockb", "bun"],
    ["uv.lock", "uv"],
    ["poetry.lock", "poetry"],
    ["Cargo.lock", "cargo"]
  ];

  for (const [fileName, packageManager] of candidates) {
    if (await pathExists(path.join(rootDir, fileName))) {
      return packageManager;
    }
  }

  if (packageJson) {
    return "npm";
  }

  return "unknown";
}
