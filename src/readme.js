import fs from "node:fs/promises";
import path from "node:path";

import { pathExists } from "./utils.js";

const BADGE_START = "<!-- repo2agent:score:start -->";
const BADGE_END = "<!-- repo2agent:score:end -->";

function badgeBlock(scorecard) {
  return `${BADGE_START}
${scorecard.badgeMarkdown}
${BADGE_END}`;
}

export function injectScoreBadge(readmeText, scorecard) {
  const block = badgeBlock(scorecard);
  const existingBlock = new RegExp(`${BADGE_START}[\\s\\S]*?${BADGE_END}`, "m");

  if (existingBlock.test(readmeText)) {
    return readmeText.replace(existingBlock, block);
  }

  const headingMatch = readmeText.match(/^# .*(?:\r?\n)+/);
  if (headingMatch) {
    return `${headingMatch[0]}${block}\n\n${readmeText.slice(headingMatch[0].length)}`.replace(/\n{3,}/g, "\n\n");
  }

  return `${block}\n\n${readmeText}`.replace(/\n{3,}/g, "\n\n");
}

export async function resolveReadmePath(rootDir) {
  const candidates = ["README.md", "README.mdx", "readme.md"];

  for (const candidate of candidates) {
    const fullPath = path.join(rootDir, candidate);
    if (await pathExists(fullPath)) {
      return fullPath;
    }
  }

  throw new Error(`No root README found in ${rootDir}. Expected one of: ${candidates.join(", ")}`);
}

export async function writeScoreBadgeToReadme(rootDir, scorecard) {
  const readmePath = await resolveReadmePath(rootDir);
  const original = await fs.readFile(readmePath, "utf8");
  const updated = injectScoreBadge(original, scorecard);

  if (updated !== original) {
    await fs.writeFile(readmePath, updated, "utf8");
  }

  return {
    readmePath,
    changed: updated !== original
  };
}
