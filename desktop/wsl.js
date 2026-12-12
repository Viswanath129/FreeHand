"use strict";
const { execFileSync } = require("node:child_process");
const path = require("node:path");

const distro = () => process.env.FREEHAND_WSL_DISTRO || "Ubuntu-24.04";
const executable = () => path.win32.join(process.env.SystemRoot || "C:\\Windows", "System32", "wsl.exe");

function run(args, execute = execFileSync) {
  return execute(executable(), ["--distribution", distro(), ...args],
    { encoding: "utf8", timeout: 10000, windowsHide: true }).trim();
}

function toLinuxPath(value, execute = execFileSync) {
  if (typeof value !== "string" || !value) throw new Error("A path is required.");
  if (value.startsWith("/")) return value;
  const converted = run(["--exec", "wslpath", "-u", value], execute);
  if (!converted.startsWith("/") || /[\r\n]/.test(converted)) throw new Error("WSL returned an invalid Linux path.");
  return converted;
}

function toWindowsPath(value, execute = execFileSync) {
  if (typeof value !== "string" || !value) throw new Error("A path is required.");
  if (!value.startsWith("/")) return value;
  const converted = run(["--exec", "wslpath", "-w", value], execute);
  if (!converted || /[\r\n]/.test(converted)) throw new Error("WSL returned an invalid Windows path.");
  return converted;
}

function dataFolder(execute = execFileSync) {
  return toWindowsPath(run(["--exec", "bash", "-lc", 'printf "%s/.freehand" "$HOME"'], execute), execute);
}

function serviceArgs(cwd, resourcesPath, version, execute = execFileSync) {
  const args = ["--distribution", distro(), "--cd", toLinuxPath(cwd, execute), "--exec"];
  if (!resourcesPath) return [...args, "/bin/bash", "-lc", "exec freehand web --background"];
  return [...args, "/bin/bash", toLinuxPath(path.win32.join(resourcesPath, "wsl-start.sh"), execute),
    toLinuxPath(path.win32.join(resourcesPath, "freehand"), execute), version, "web", "--background"];
}

module.exports = { dataFolder, executable, serviceArgs, toLinuxPath, toWindowsPath };
