import fs from "node:fs/promises";
import path from "node:path";

export async function pathExists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

export function uniqueSorted(values) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

export function toTitle(text) {
  return text
    .replace(/[-_]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (match) => match.toUpperCase());
}

export async function readJsonIfExists(filePath) {
  if (!(await pathExists(filePath))) {
    return null;
  }

  const raw = await fs.readFile(filePath, "utf8");
  return JSON.parse(raw);
}

export async function readTextIfExists(filePath) {
  if (!(await pathExists(filePath))) {
    return null;
  }

  return fs.readFile(filePath, "utf8");
}

export function relativeToRoot(rootDir, filePath) {
  const relative = path.relative(rootDir, filePath) || ".";
  return relative.split(path.sep).join("/");
}

export async function writeFileSafe(filePath, content, force) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });

  if (!force && (await pathExists(filePath))) {
    const error = new Error(`Refusing to overwrite existing file: ${filePath}`);
    error.code = "EEXIST";
    throw error;
  }

  await fs.writeFile(filePath, content, "utf8");
}
