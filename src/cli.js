import { scanRepository } from "./scanner.js";
import { formatJsonReport, formatTextReport } from "./reporter.js";

export async function runCli(args, io) {
  const options = parseArgs(args);

  if (options.help) {
    io.stdout.write(helpText());
    return;
  }

  const result = scanRepository({
    root: options.path ?? io.cwd,
    largeFileBytes: options.largeFileBytes,
    maxFiles: options.maxFiles,
    maxTodos: options.maxTodos
  });

  io.stdout.write(options.json ? formatJsonReport(result) : formatTextReport(result, { color: options.color }));

  if (result.summary.high > 0 && !options.allowHigh) {
    process.exitCode = 1;
  }
}

export function parseArgs(args) {
  const options = {
    path: undefined,
    json: false,
    color: !process.env.NO_COLOR,
    allowHigh: false,
    largeFileBytes: 1_000_000,
    maxFiles: 5000,
    maxTodos: 25,
    help: false
  };

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];

    if (arg === "-h" || arg === "--help") {
      options.help = true;
    } else if (arg === "--path") {
      options.path = readValue(args, ++index, arg);
    } else if (arg === "--json") {
      options.json = true;
    } else if (arg === "--no-color") {
      options.color = false;
    } else if (arg === "--allow-high") {
      options.allowHigh = true;
    } else if (arg === "--large-file") {
      options.largeFileBytes = readNumber(args, ++index, arg);
    } else if (arg === "--max-files") {
      options.maxFiles = readNumber(args, ++index, arg);
    } else if (arg === "--max-todos") {
      options.maxTodos = readNumber(args, ++index, arg);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return options;
}

function readValue(args, index, flag) {
  const value = args[index];

  if (!value || value.startsWith("--")) {
    throw new Error(`${flag} requires a value`);
  }

  return value;
}

function readNumber(args, index, flag) {
  const value = Number(readValue(args, index, flag));

  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`${flag} requires a positive number`);
  }

  return value;
}

function helpText() {
  return `repo-health

Scan a repository for practical maintenance issues.

Usage:
  repo-health [options]

Options:
  --path <dir>       Repository path to scan (default: current directory)
  --json             Print JSON instead of text
  --allow-high       Exit 0 even when high-severity findings exist
  --large-file <n>   Large file threshold in bytes (default: 1000000)
  --max-files <n>    Maximum files to scan (default: 5000)
  --max-todos <n>    Maximum TODO findings to report (default: 25)
  --no-color         Disable ANSI colors
  -h, --help         Show help

Examples:
  repo-health
  repo-health --path ../my-app --json
  repo-health --large-file 500000
`;
}

