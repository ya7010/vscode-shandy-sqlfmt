import { spawn } from "node:child_process";

export function runSqlfmt(
  command: string,
  args: string[],
  input: string,
  cwd?: string,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd });
    let stdout = "";
    let stderr = "";

    child.once("error", reject);
    child.stdin.once("error", reject);
    child.stdout.setEncoding("utf8").on("data", (chunk) => {
      stdout += chunk;
    });
    child.stderr.setEncoding("utf8").on("data", (chunk) => {
      stderr += chunk;
    });

    child.once("close", (code) => {
      if (code !== 0) {
        reject(new Error(stderr || `sqlfmt exited with code ${code}`));
      } else if (input.trim() && !stdout.trim()) {
        reject(
          new Error(
            "sqlfmt returned empty output. The document was not changed.",
          ),
        );
      } else {
        resolve(stdout.replace(/\r?\n$/, ""));
      }
    });

    child.stdin.end(input, "utf8");
  });
}
