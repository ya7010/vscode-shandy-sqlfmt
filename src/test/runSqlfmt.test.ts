import { strict as assert } from "node:assert";
import { test } from "node:test";
import { runSqlfmt } from "../providers/runSqlfmt";

// Use Node as a stand-in for sqlfmt so the tests need neither VS Code nor Python.
const format = (script: string, input = "select 1") =>
  runSqlfmt(process.execPath, ["-e", script], input);

test("sends the document over stdin and trims the final line ending", async () => {
  const sql = "select '日本語'\nfrom example";
  const echo =
    "process.stdout.write(require('node:fs').readFileSync(0, 'utf8') + '\\r\\n')";
  assert.equal(await format(echo, sql), sql);
});

test("rejects blank output for non-empty SQL even on success", async () => {
  await assert.rejects(format("process.stdout.write('  \\n')"), /empty output/);
});

test("allows an empty document to stay empty", async () => {
  assert.equal(await format("", ""), "");
});

test("reports formatter failures instead of applying partial output", async () => {
  await assert.rejects(
    format(
      "process.stdout.write('partial'); process.stderr.write('failure'); process.exitCode = 1",
    ),
    /failure/,
  );
});

test("reports a formatter that cannot start", async () => {
  await assert.rejects(
    runSqlfmt("missing-sqlfmt-test-executable", [], "select 1"),
    { code: "ENOENT" },
  );
});
