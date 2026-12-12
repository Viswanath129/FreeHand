"use strict";
const { spawnSync } = require("node:child_process");
const path = require("node:path");

const desktop = path.resolve(__dirname, "..");
const wsl = path.win32.join(process.env.SystemRoot || "C:\\Windows", "System32", "wsl.exe");
const distro = process.env.FREEHAND_WSL_DISTRO || "Ubuntu-24.04";

function run(command, args, options = {}) {
  const result = spawnSync(command, args, { windowsHide: true, ...options });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
  return result;
}

const converted = run(wsl, ["--distribution", distro, "--exec", "wslpath", "-u", desktop],
  { encoding: "utf8", stdio: "pipe" });
const linuxDesktop = (converted.stdout || "").trim();
if (!linuxDesktop.startsWith("/")) throw new Error("Could not map the desktop folder into WSL.");

const architecture = run(wsl, ["--distribution", distro, "--exec", "uname", "-m"],
  { encoding: "utf8", stdio: "pipe" }).stdout.trim();
if (!["aarch64", "arm64"].includes(architecture)) {
  throw new Error(`The WSL distribution must be ARM64; found ${architecture || "unknown"}.`);
}

run(wsl, ["--distribution", distro, "--user", "root", "--cd", linuxDesktop, "--exec", "/bin/bash", "-lc",
  "export PATH=/root/.local/bin:$PATH UV_PROJECT_ENVIRONMENT=/tmp/freehand-win-arm64-build; " +
  "tr -d '\\r' < scripts/bundle-cli.sh | env FREEHAND_ROOT=\"$PWD/..\" bash -s"],
  { stdio: "inherit" });
run(process.execPath, [require.resolve("electron-builder/cli.js"), "--win", "nsis", "--arm64", "--publish", "never"],
  { cwd: desktop, stdio: "inherit" });
