# repo-health

`repo-health` is a dependency-free CLI that scans a repository for practical maintenance issues. It is designed for quick local checks before publishing, sharing, or revisiting a project after time away.

I built this project for fun as a useful developer tool: a compact scanner that catches the obvious things people often forget when creating or cleaning up repos.

## Features

- Checks for baseline files like `README.md`, `LICENSE`, and `.gitignore`.
- Reviews `package.json` for useful metadata and scripts.
- Finds TODO-style markers in source and docs.
- Flags large files that may not belong in Git.
- Warns about sensitive-looking files such as `.env`, `.pem`, and private key names.
- Supports text and JSON output.
- Runs without third-party runtime dependencies.

## Quick Start

```bash
npm install
npm test
node bin/repo-health.js --help
```

Scan the current repository:

```bash
node bin/repo-health.js
```

Scan another folder:

```bash
node bin/repo-health.js --path ../my-project
```

Run the included sample:

```bash
node bin/repo-health.js --path fixtures/sample-repo --no-color --allow-high
```

## CLI Usage

```bash
repo-health [options]
```

| Option | Description |
| --- | --- |
| `--path <dir>` | Repository path to scan. Defaults to the current directory. |
| `--json` | Print JSON instead of a terminal report. |
| `--allow-high` | Exit `0` even when high-severity findings exist. |
| `--large-file <n>` | Large file threshold in bytes. Defaults to `1000000`. |
| `--max-files <n>` | Maximum files to scan. Defaults to `5000`. |
| `--max-todos <n>` | Maximum TODO findings to report. Defaults to `25`. |
| `--no-color` | Disable ANSI colors. |
| `-h, --help` | Show help. |

## Example Output

```text
repo-health report
Root: C:\projects\demo
Scanned files: 8

Findings: 3 (0 high, 2 medium, 1 low)

MEDIUM package.json has no test script
  code: missing-test-script
  fix:  Add a test script, even if it starts with a small smoke test.
```

## How It Works

The scanner walks a repository while skipping common generated folders such as `.git`, `node_modules`, `coverage`, `dist`, and `.next`. It builds a lightweight file inventory, runs focused checks, and formats the result as text or JSON.

Project layout:

```text
bin/repo-health.js   CLI entrypoint
src/cli.js           argument parsing and command orchestration
src/scanner.js       repository scan orchestration
src/checks.js        health checks
src/reporter.js      terminal and JSON reports
src/file-utils.js    file walking and readers
test/                node:test coverage
fixtures/            sample repository fixture
```

## Development

```bash
npm test
npm run check
```

The checks are intentionally conservative. They are meant to catch repository hygiene issues, not replace a linter, type checker, dependency auditor, or secret scanner.

## Roadmap

- Git status checks for uncommitted changes and untracked files.
- Config file support for custom rules and thresholds.
- Markdown link validation.
- Dependency age and package manager lockfile checks.
- GitHub Action wrapper.

## License

MIT
