import fs from "node:fs";
import path from "node:path";

const DEFAULT_IGNORE = new Set([
  ".git",
  "node_modules",
  "coverage",
  "dist",
  "build",
  ".next",
  ".turbo",
  ".cache",
  "fixtures"
]);

export function walkFiles(root, options = {}) {
  const maxFiles = options.maxFiles ?? 5000;
  const files = [];

  visit(root);
  return files;

  function visit(directory) {
    if (files.length >= maxFiles) {
      return;
    }

    const entries = fs.readdirSync(directory, { withFileTypes: true });

    for (const entry of entries) {
      if (files.length >= maxFiles) {
        return;
      }

      if (entry.isDirectory() && DEFAULT_IGNORE.has(entry.name)) {
        continue;
      }

      const absolutePath = path.join(directory, entry.name);
      const relativePath = path.relative(root, absolutePath).replaceAll(path.sep, "/");

      if (entry.isDirectory()) {
        visit(absolutePath);
      } else if (entry.isFile()) {
        const stat = fs.statSync(absolutePath);
        files.push({
          name: entry.name,
          absolutePath,
          relativePath,
          size: stat.size
        });
      }
    }
  }
}

export function readTextFile(file, maxBytes = 256_000) {
  const stat = fs.statSync(file);

  if (stat.size > maxBytes) {
    return "";
  }

  return fs.readFileSync(file, "utf8");
}

export function exists(root, candidates) {
  return candidates.some((candidate) => fs.existsSync(path.join(root, candidate)));
}

export function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}
