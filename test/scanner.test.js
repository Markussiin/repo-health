import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { scanRepository } from "../src/scanner.js";

test("reports missing baseline repository files", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "repo-health-"));
  const result = scanRepository({ root });

  assert.equal(result.summary.high, 1);
  assert.equal(result.summary.medium, 2);
  assert.deepEqual(
    result.findings.map((finding) => finding.code).sort(),
    ["missing-gitignore", "missing-license", "missing-readme"].sort()
  );
});

test("reports package metadata and todo markers", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "repo-health-"));
  fs.writeFileSync(path.join(root, "README.md"), "# Example\n");
  fs.writeFileSync(path.join(root, "LICENSE"), "MIT\n");
  fs.writeFileSync(path.join(root, ".gitignore"), "node_modules\n");
  fs.writeFileSync(path.join(root, "package.json"), JSON.stringify({ name: "demo", scripts: {} }, null, 2));
  fs.writeFileSync(path.join(root, "index.js"), `// ${"TO"}DO: improve this\n`);

  const result = scanRepository({ root });
  const codes = result.findings.map((finding) => finding.code);

  assert.equal(result.summary.high, 0);
  assert.ok(codes.includes("weak-description"));
  assert.ok(codes.includes("missing-package-license"));
  assert.ok(codes.includes("missing-test-script"));
  assert.ok(codes.includes("missing-check-script"));
  assert.ok(codes.includes("todo-marker"));
});

test("reports sensitive files and large files", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "repo-health-"));
  fs.writeFileSync(path.join(root, "README.md"), "# Example\n");
  fs.writeFileSync(path.join(root, "LICENSE"), "MIT\n");
  fs.writeFileSync(path.join(root, ".gitignore"), "node_modules\n");
  fs.writeFileSync(path.join(root, ".env"), "TOKEN=secret\n");
  fs.writeFileSync(path.join(root, "large.bin"), Buffer.alloc(120));

  const result = scanRepository({ root, largeFileBytes: 100 });
  const codes = result.findings.map((finding) => finding.code);

  assert.ok(codes.includes("sensitive-file"));
  assert.ok(codes.includes("large-file"));
});
