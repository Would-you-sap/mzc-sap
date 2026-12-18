#!/usr/bin/env node
/**
 * Script runner for mzc-sap hook scripts.
 * Executes the specified ESM script with proper error handling.
 * Usage: node run.cjs <script-path> [args...]
 */
'use strict';

const { execFile } = require('child_process');
const path = require('path');

const scriptPath = process.argv[2];
if (!scriptPath) {
  process.exit(0);
}

const args = process.argv.slice(3);
const resolved = path.resolve(scriptPath);

const child = execFile('node', ['--experimental-vm-modules', resolved, ...args], {
  env: { ...process.env },
  timeout: 30000,
  maxBuffer: 1024 * 1024,
}, (error, stdout, stderr) => {
  if (stdout) process.stdout.write(stdout);
  if (stderr) process.stderr.write(stderr);
  if (error) {
    // Hook scripts should not block the user's workflow on failure
    // Log the error but exit cleanly
    if (process.env.MZC_SAP_DEBUG) {
      console.error(`[mzc-sap] Script error: ${error.message}`);
    }
  }
  process.exit(0);
});

// Forward the hook payload (delivered on our stdin) to the child script.
// Without this the child blocks ~5s waiting for stdin, tripping the hook
// timeouts once the script is actually reached.
if (child.stdin) {
  child.stdin.on('error', () => {}); // child may ignore/close stdin early
  process.stdin.on('error', () => {});
  process.stdin.pipe(child.stdin);
}
