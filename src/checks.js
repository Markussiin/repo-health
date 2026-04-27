import fs from "node:fs";
import path from "node:path";
import { exists, readJson, readTextFile } from "./file-utils.js";

const TODO_PATTERN = /\b(TODO|FIXME|HACK):/i;
const SECRET_FILE_PATTERN = /(^|\/)(\.env|\.env\.[^/]+|id_rsa|id_dsa|.*\.pem|.*\.key)$/i;
const TEXT_EXTENSIONS = new Set([
  ".js",
  ".ts",
  ".jsx",
  ".tsx",
  ".json",
  ".md",
  ".css",
  ".html",
  ".py",
  ".go",
  ".rs",
  ".java",
  ".yml",
  ".yaml"
]);

export function runChecks(context) {
  return [
    ...checkRequiredFiles(context),
    ...checkPackageJson(context),
    ...checkTodos(context),
    ...checkLargeFiles(context),
    ...checkSensitiveFiles(context)
  ].sort((left, right) => severityRank(right.severity) - severityRank(left.severity));
}

function checkRequiredFiles(context) {
  const findings = [];

  if (!exists(context.root, ["README.md", "readme.md"])) {
    findings.push(finding("high", "missing-readme", "README.md is missing", "Add a README with setup, usage, and project purpose."));
  }

  if (!exists(context.root, ["LICENSE", "LICENSE.md"])) {
    findings.push(finding("medium", "missing-license", "License file is missing", "Add a license so reuse terms are explicit."));
  }

  if (!exists(context.root, [".gitignore"])) {
    findings.push(finding("medium", "missing-gitignore", ".gitignore is missing", "Add ignore rules for build output, dependencies, and local secrets."));
  }

  return findings;
}

function checkPackageJson(context) {
  const packagePath = path.join(context.root, "package.json");

  if (!fs.existsSync(packagePath)) {
    return [];
  }

  const findings = [];
  let pkg;

  try {
    pkg = readJson(packagePath);
  } catch {
    return [finding("high", "invalid-package-json", "package.json is not valid JSON", "Fix JSON syntax so tooling can parse package metadata.")];
  }

  if (!pkg.description || pkg.description.trim().length < 12) {
    findings.push(finding("low", "weak-description", "package.json has a weak description", "Add a specific one-sentence description."));
  }

  if (!pkg.license) {
    findings.push(finding("medium", "missing-package-license", "package.json has no license field", "Set a license field that matches the repository license."));
  }

  if (!pkg.scripts || !pkg.scripts.test) {
    findings.push(finding("medium", "missing-test-script", "package.json has no test script", "Add a test script, even if it starts with a small smoke test."));
  }

  if (!pkg.scripts || !pkg.scripts.check) {
    findings.push(finding("low", "missing-check-script", "package.json has no check script", "Add a check script for linting, type checking, or syntax checks."));
  }

  return findings;
}

function checkTodos(context) {
  const findings = [];

  for (const file of context.files) {
    if (!isTextCandidate(file)) {
      continue;
    }

    const lines = readTextFile(file.absolutePath).split(/\r?\n/);
    lines.forEach((line, index) => {
      if (TODO_PATTERN.test(line)) {
        findings.push(
          finding("low", "todo-marker", `TODO-style marker in ${file.relativePath}:${index + 1}`, "Resolve it or track it in an issue.")
        );
      }
    });
  }

  return findings.slice(0, context.options.maxTodos);
}

function checkLargeFiles(context) {
  return context.files
    .filter((file) => file.size >= context.options.largeFileBytes)
    .map((file) =>
      finding(
        "medium",
        "large-file",
        `Large file detected: ${file.relativePath} (${formatBytes(file.size)})`,
        "Confirm it belongs in Git or move it to release artifacts/storage."
      )
    );
}

function checkSensitiveFiles(context) {
  return context.files
    .filter((file) => SECRET_FILE_PATTERN.test(file.relativePath))
    .map((file) =>
      finding(
        "high",
        "sensitive-file",
        `Potentially sensitive file tracked: ${file.relativePath}`,
        "Remove secrets from Git history and commit a safe example file instead."
      )
    );
}

function finding(severity, code, message, recommendation) {
  return {
    severity,
    code,
    message,
    recommendation
  };
}

function isTextCandidate(file) {
  return TEXT_EXTENSIONS.has(path.extname(file.name).toLowerCase());
}

function severityRank(severity) {
  return {
    high: 3,
    medium: 2,
    low: 1
  }[severity] ?? 0;
}

function formatBytes(bytes) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
