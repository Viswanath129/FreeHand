"use strict";
const assert = require("node:assert/strict");
const path = require("node:path");
const wsl = require("../desktop/wsl");

const calls = [];
function fakeWsl(_executable, args, options) {
  calls.push({ args, options });
  if (args.includes("wslpath")) {
    const value = args.at(-1);
    if (args.includes("-u")) return value.replace(/^([A-Za-z]):\\/, (_, drive) => `/mnt/${drive.toLowerCase()}/`)
      .replace(/\\/g, "/");
    if (args.includes("-w")) return "B:\\work tree";
  }
  if (args.at(-1).includes("printf")) return "/home/test/.freehand";
  throw new Error(`Unexpected WSL call: ${args.join(" ")}`);
}

assert.equal(wsl.executable(), path.win32.join(process.env.SystemRoot || "C:\\Windows", "System32", "wsl.exe"));
assert.equal(wsl.toLinuxPath("B:\\work tree", fakeWsl), "/mnt/b/work tree");
assert.equal(wsl.toLinuxPath("/mnt/b/work tree", fakeWsl), "/mnt/b/work tree");
assert.equal(wsl.toWindowsPath("/mnt/b/work tree", fakeWsl), "B:\\work tree");
assert.equal(wsl.dataFolder(fakeWsl), "B:\\work tree");
assert.throws(() => wsl.toLinuxPath(""), /path is required/i);

const args = wsl.serviceArgs("B:\\work tree", "B:\\app resources", "0.1.5", fakeWsl);
assert.deepEqual(args, [
  "--distribution", "Ubuntu-24.04", "--cd", "/mnt/b/work tree", "--exec", "/bin/bash",
  "/mnt/b/app resources/wsl-start.sh", "/mnt/b/app resources/freehand", "0.1.5", "web", "--background",
]);
assert.equal(calls.at(-1).options.timeout, 10000);

const development = wsl.serviceArgs("/home/test/project", null, "0.1.5", fakeWsl);
assert.deepEqual(development, [
  "--distribution", "Ubuntu-24.04", "--cd", "/home/test/project", "--exec", "/bin/bash", "-lc",
  "exec freehand web --background",
]);

console.log("Windows WSL bridge tests passed.");
