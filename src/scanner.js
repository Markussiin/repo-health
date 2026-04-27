import path from "node:path";
import { runChecks } from "./checks.js";
import { walkFiles } from "./file-utils.js";

export function scanRepository(options) {
  const root = path.resolve(options.root ?? process.cwd());
  const files = walkFiles(root, { maxFiles: options.maxFiles });
  const findings = runChecks({
    root,
    files,
    options: {
      largeFileBytes: options.largeFileBytes ?? 1_000_000,
      maxTodos: options.maxTodos ?? 25
    }
  });

  return {
    root,
    scannedFiles: files.length,
    summary: summarize(findings),
    findings
  };
}

function summarize(findings) {
  return findings.reduce(
    (summary, item) => {
      summary[item.severity] += 1;
      summary.total += 1;
      return summary;
    },
    {
      total: 0,
      high: 0,
      medium: 0,
      low: 0
    }
  );
}

