import assert from "node:assert/strict";
import test from "node:test";
import { parseArgs } from "../src/cli.js";

test("parses CLI options", () => {
  const options = parseArgs([
    "--path",
    "demo",
    "--json",
    "--allow-high",
    "--large-file",
    "42",
    "--max-files",
    "100",
    "--max-todos",
    "3",
    "--no-color"
  ]);

  assert.equal(options.path, "demo");
  assert.equal(options.json, true);
  assert.equal(options.allowHigh, true);
  assert.equal(options.largeFileBytes, 42);
  assert.equal(options.maxFiles, 100);
  assert.equal(options.maxTodos, 3);
  assert.equal(options.color, false);
});

