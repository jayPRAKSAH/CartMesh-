// Use Node directly so the same command works from Windows, macOS and Linux.
import { spawn, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createServer } from "node:net";
import { join } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const dirs = ["inventoryServices", "orderServices"].map((name) =>
  join(root, "..", "services", name),
);
for (const cwd of dirs) {
  if (!existsSync(join(cwd, "server.js"))) {
    console.error(
      "Missing " +
        cwd +
        ". Extract frontend beside services in the CartMesh root.",
    );
    process.exit(1);
  }
  if (!existsSync(join(cwd, "node_modules", "express", "package.json"))) {
    const command = existsSync(join(cwd, "package-lock.json"))
      ? "ci"
      : "install";
    console.log("Installing service dependencies in " + cwd);
    const result = spawnSync(
      process.execPath,
      [process.env.npm_execpath, command],
      { cwd, stdio: "inherit" },
    );
    if (result.status !== 0) process.exit(1);
  }
}
for (const port of [4002, 4001, 3000]) {
  await new Promise((resolve) => {
    const server = createServer();
    server.on("error", () => {
      console.error(
        "Port " +
          port +
          " is unavailable. If both APIs are running use npm run dev.",
      );
      process.exit(1);
    });
    server.listen(port, "127.0.0.1", () => server.close(resolve));
  });
}
const children = [];
let stopping = false;
function stop(code) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  for (const child of children) if (child.exitCode === null) child.kill();
}
function launch(cwd, ...args) {
  const child = spawn(process.execPath, args, { cwd, stdio: "inherit" });
  children.push(child);
  child.on("error", (error) => {
    console.error(error);
    stop(1);
  });
  child.on("exit", (code) => stop(code ?? 1));
}
process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));
for (const cwd of dirs) launch(cwd, "server.js");
launch(
  root,
  "node_modules/next/dist/bin/next",
  "dev",
  "--webpack",
  "-H",
  "127.0.0.1",
  "-p",
  "3000",
);
