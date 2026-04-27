export function formatTextReport(result, options = {}) {
  const lines = [];
  const color = options.color !== false;

  lines.push("repo-health report");
  lines.push(`Root: ${result.root}`);
  lines.push(`Scanned files: ${result.scannedFiles}`);
  lines.push("");
  lines.push(
    `Findings: ${result.summary.total} (${paint(result.summary.high, "red", color)} high, ${paint(
      result.summary.medium,
      "yellow",
      color
    )} medium, ${paint(result.summary.low, "blue", color)} low)`
  );

  if (result.findings.length === 0) {
    lines.push("");
    lines.push(`${paint("OK", "green", color)} no issues found by the current checks`);
    return `${lines.join("\n")}\n`;
  }

  for (const item of result.findings) {
    lines.push("");
    lines.push(`${label(item.severity, color)} ${item.message}`);
    lines.push(`  code: ${item.code}`);
    lines.push(`  fix:  ${item.recommendation}`);
  }

  return `${lines.join("\n")}\n`;
}

export function formatJsonReport(result) {
  return `${JSON.stringify(result, null, 2)}\n`;
}

function label(severity, color) {
  const upper = severity.toUpperCase();
  const map = {
    high: "red",
    medium: "yellow",
    low: "blue"
  };

  return paint(upper, map[severity], color);
}

function paint(value, name, enabled) {
  if (!enabled) {
    return String(value);
  }

  const codes = {
    red: 31,
    yellow: 33,
    blue: 34,
    green: 32
  };

  return `\u001B[${codes[name]}m${value}\u001B[0m`;
}

