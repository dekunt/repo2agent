#!/usr/bin/env node

import path from "node:path";
import process from "node:process";

import { GENERATED_FILES } from "./constants.js";
import { buildFiles } from "./generate.js";
import { writeScoreBadgeToReadme } from "./readme.js";
import { scanRepo } from "./scan.js";
import { formatScoreReport, scoreRepo } from "./score.js";
import { writeFileSafe } from "./utils.js";

function printHelp() {
  console.log(`repo2agent

Usage:
  repo2agent init [path] [--force] [--print]
  repo2agent scan [path]
  repo2agent score [path] [--json|--badge|--write-readme]

Commands:
  init    Scan a repository and generate AI agent context files
  scan    Print the raw repository manifest JSON
  score   Calculate the repo's agent-readiness score and badge

Options:
  --force  Overwrite generated files
  --print  Print generated files to stdout instead of writing
  --json   Print score output as JSON
  --badge  Print score badge markdown only
  --write-readme  Insert or update the generated score badge in the root README
  -h       Show help
`);
}

function parseArgs(argv) {
  const rawArgs = argv.slice(2);
  let command = "init";
  let targetPath = ".";
  const flags = [];
  const commands = ["init", "scan", "score", "help"];

  for (const arg of rawArgs) {
    if (arg.startsWith("-")) {
      flags.push(arg);
      continue;
    }

    if (command === "init" && !commands.includes(arg) && targetPath === ".") {
      targetPath = arg;
      continue;
    }

    if (command === "init" && commands.includes(arg) && targetPath === ".") {
      command = arg;
      continue;
    }

    if (targetPath === ".") {
      targetPath = arg;
    }
  }

  const options = {
    command,
    targetPath,
    force: flags.includes("--force"),
    print: flags.includes("--print") || flags.includes("--stdout"),
    json: flags.includes("--json"),
    badge: flags.includes("--badge"),
    writeReadme: flags.includes("--write-readme")
  };

  if (command === "-h" || command === "--help" || flags.includes("-h") || flags.includes("--help")) {
    options.command = "help";
  }

  return options;
}

async function main() {
  const options = parseArgs(process.argv);

  if (options.command === "help") {
    printHelp();
    return;
  }

  if (!["init", "scan", "score"].includes(options.command)) {
    console.error(`Unknown command: ${options.command}`);
    printHelp();
    process.exitCode = 1;
    return;
  }

  const rootDir = path.resolve(process.cwd(), options.targetPath);
  const manifest = await scanRepo(rootDir);

  if (options.command === "scan") {
    console.log(JSON.stringify(manifest, null, 2));
    return;
  }

  if (options.command === "score") {
    const scorecard = await scoreRepo(rootDir, manifest);

    if (options.writeReadme) {
      const readmeUpdate = await writeScoreBadgeToReadme(rootDir, scorecard);
      console.log(`${readmeUpdate.changed ? "updated" : "kept"} ${readmeUpdate.readmePath}`);
    }

    if (options.badge) {
      console.log(scorecard.badgeMarkdown);
      return;
    }

    if (options.json) {
      console.log(JSON.stringify(scorecard, null, 2));
      return;
    }

    process.stdout.write(formatScoreReport(scorecard));
    return;
  }

  const scorecard = await scoreRepo(rootDir, manifest, { plannedFiles: GENERATED_FILES });
  const files = buildFiles(manifest, scorecard);

  if (options.print) {
    for (const filePath of GENERATED_FILES) {
      console.log(`\n=== ${filePath} ===\n`);
      process.stdout.write(files[filePath]);
      if (!files[filePath].endsWith("\n")) {
        process.stdout.write("\n");
      }
    }
    return;
  }

  for (const filePath of GENERATED_FILES) {
    await writeFileSafe(path.join(rootDir, filePath), files[filePath], options.force);
    console.log(`wrote ${filePath}`);
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
