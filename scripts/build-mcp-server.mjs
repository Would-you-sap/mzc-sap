#!/usr/bin/env node
/**
 * Build script for the abap-mcp-adt MCP server in vendor/abap-mcp-adt.
 *
 * The server ships INSIDE the plugin (source and built dist). Only its npm
 * dependencies are installed on the user's PC; the server itself is never cloned.
 *
 * Usage:
 *   node scripts/build-mcp-server.mjs          # install missing npm dependencies (rebuild only if the launcher is missing)
 *   node scripts/build-mcp-server.mjs --update # rebuild from the bundled source
 *   node scripts/build-mcp-server.mjs --check  # verify installation only
 *
 * The pinned-SHA steps below apply only when vendor/abap-mcp-adt is a git
 * checkout (a maintainer's working copy); the bundled folder has no .git.
 *
 * Supply-chain notes:
 *   - DEFAULT_PINNED_SHA below is the only vendor revision mzc-sap installs. Bump
 *     it (and document the change in release notes) when shipping a vetted vendor
 *     upgrade; end users pick up the new vendor on the next mzc-sap update.
 *   - Override with env MZC_SAP_MCP_ADT_PIN=<40-hex SHA> for maintainer testing.
 *   - npm is invoked with --ignore-scripts so a compromised transitive dep cannot
 *     run arbitrary code at install time. `npm run build` is still invoked
 *     explicitly because the vendor launcher must be built.
 */

import { execSync } from 'child_process';
import { existsSync, readFileSync, writeFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const VENDOR_DIR = resolve(ROOT, 'vendor', 'abap-mcp-adt');
const LAUNCHER = resolve(VENDOR_DIR, 'dist', 'server', 'launcher.js');

// A maintainer's working copy is a git checkout; the folder teammates receive is not.
function isGitVendor() {
  return existsSync(resolve(VENDOR_DIR, '.git'));
}

// The bundled server source: enough to rebuild dist without downloading the server.
function hasBundledSource() {
  return existsSync(resolve(VENDOR_DIR, 'package.json')) && existsSync(resolve(VENDOR_DIR, 'src'));
}

// Pinned upstream commit of abap-mcp-adt. Every mzc-sap installation
// checks out exactly this SHA so a compromised upstream main cannot push code
// into user machines. Bump this on a vetted vendor upgrade, cut a new mzc-sap
// release, document the old → new SHA in release notes.
const DEFAULT_PINNED_SHA = '7d818dcfb19dcc72f6c0827a4e161a980fdcd805';
// Env override for maintainers / CI testing an unreleased vendor commit. Must
// be a 40-hex SHA; anything else is rejected so the override cannot be an
// accidental branch name like "main".
const SHA_RE = /^[0-9a-f]{40}$/;
const PINNED_SHA = (() => {
  const override = process.env.MZC_SAP_MCP_ADT_PIN;
  if (!override) return DEFAULT_PINNED_SHA;
  if (!SHA_RE.test(override)) {
    console.error(`[mzc-sap] MZC_SAP_MCP_ADT_PIN must be a 40-hex commit SHA (got ${JSON.stringify(override)}).`);
    process.exit(1);
  }
  console.warn(`[mzc-sap] WARNING: using override pin ${override} (default is ${DEFAULT_PINNED_SHA}).`);
  return override;
})();

const args = process.argv.slice(2);
const isUpdate = args.includes('--update');
const isCheck = args.includes('--check');
const isCheckout = args.includes('--checkout');

function run(cmd, cwd) {
  console.log(`[mzc-sap] $ ${cmd}`);
  execSync(cmd, { cwd, stdio: 'inherit' });
}

function capture(cmd, cwd) {
  return execSync(cmd, { cwd, encoding: 'utf-8' }).trim();
}

// Fetch the pinned SHA (no ref update), hard-checkout to it, verify HEAD matches.
// Uses `git -c advice.detachedHead=false` to suppress the detached-HEAD hint — a
// detached HEAD is exactly what we want here.
function checkoutPinnedSha() {
  run(`git fetch --depth 1 origin ${PINNED_SHA}`, VENDOR_DIR);
  run(`git -c advice.detachedHead=false checkout --detach ${PINNED_SHA}`, VENDOR_DIR);
  const head = capture('git rev-parse HEAD', VENDOR_DIR);
  if (head !== PINNED_SHA) {
    console.error(`[mzc-sap] Vendor HEAD mismatch after checkout. expected=${PINNED_SHA} got=${head}`);
    process.exit(1);
  }
  console.log(`[mzc-sap] Vendor pinned to ${PINNED_SHA}.`);
}

// Install dependencies without running lifecycle scripts (preinstall / install /
// postinstall). A compromised transitive dep cannot execute arbitrary code during
// install; the vendor's own `npm run build` is still invoked explicitly below.
function installVendorDeps() {
  const hasLock = existsSync(resolve(VENDOR_DIR, 'package-lock.json'));
  // --install-links materializes the vendored `file:` @mzc-sap deps as COPIES
  // rather than symlinks. Symlink creation needs admin/Developer Mode on Windows
  // (EPERM otherwise), so copying keeps the install working on stock Windows.
  if (hasLock) {
    run('npm ci --install-links --ignore-scripts --no-audit --no-fund', VENDOR_DIR);
  } else {
    console.warn('[mzc-sap] No package-lock.json in vendor — falling back to npm install --install-links --ignore-scripts.');
    run('npm install --install-links --ignore-scripts --no-audit --no-fund', VENDOR_DIR);
  }
}

// First production dependency of the server that is not installed, or null.
// Checks package.json rather than the folder: an empty folder is not an install.
function findMissingDep() {
  let pkg;
  try {
    pkg = JSON.parse(readFileSync(resolve(VENDOR_DIR, 'package.json'), 'utf-8'));
  } catch {
    return null;
  }
  for (const dep of Object.keys(pkg.dependencies || {})) {
    if (!existsSync(resolve(VENDOR_DIR, 'node_modules', ...dep.split('/'), 'package.json'))) return dep;
  }
  return null;
}

function listMissingDeps() {
  let pkg;
  try {
    pkg = JSON.parse(readFileSync(resolve(VENDOR_DIR, 'package.json'), 'utf-8'));
  } catch {
    return [];
  }
  return Object.keys(pkg.dependencies || {}).filter(
    (dep) => !existsSync(resolve(VENDOR_DIR, 'node_modules', ...dep.split('/'), 'package.json')),
  );
}

// Runtime dependencies only. The built dist ships with the plugin, so the dev
// toolchain (typescript, biome, jest) is not needed to run the server.
function installRuntimeDeps() {
  run('npm install --omit=dev --install-links --ignore-scripts --no-audit --no-fund', VENDOR_DIR);
  // The server's package.json lists pino and pino-pretty under both dependencies
  // and devDependencies, and npm skips those with --omit=dev while still reporting
  // success. Install whatever is left by name (same fallback as bridge/mcp-server.cjs).
  const missing = listMissingDeps();
  if (missing.length > 0) {
    console.log(`[mzc-sap] Installing ${missing.length} dependency(ies) npm skipped: ${missing.join(', ')}`);
    const names = missing.map((d) => JSON.stringify(d)).join(' ');
    run(`npm install ${names} --install-links --ignore-scripts --no-save --no-audit --no-fund`, VENDOR_DIR);
  }
}

// Verify both the launcher AND the pinned SHA. Returns one of:
//   'ok'            — launcher present, HEAD matches PINNED_SHA
//   'drift'         — launcher present, HEAD != PINNED_SHA (user needs --update)
//   'unverified'    — launcher present, vendor has no .git (packaged cache install);
//                     we cannot cryptographically confirm the pin but the install
//                     is likely intact. Treated as a non-fatal WARN by callers.
//   'not_installed' — launcher missing
function checkInstallation() {
  if (!existsSync(LAUNCHER)) {
    console.error('[mzc-sap] abap-mcp-adt is NOT installed.');
    console.error('[mzc-sap] Fix: node scripts/build-mcp-server.mjs');
    return 'not_installed';
  }

  if (!isGitVendor()) {
    // Bundled install: the server came with the plugin, so there is no pin to compare.
    const missing = findMissingDep();
    if (missing) {
      console.error(`[mzc-sap] abap-mcp-adt launcher present, but its npm dependencies are not installed (${missing}).`);
      console.error('[mzc-sap] Fix: node scripts/build-mcp-server.mjs');
      return 'not_installed';
    }
    console.log('[mzc-sap] abap-mcp-adt is installed (bundled with the plugin) ✓');
    return 'ok';
  }

  let head;
  try {
    head = capture('git rev-parse HEAD', VENDOR_DIR);
  } catch (e) {
    console.warn(`[mzc-sap] abap-mcp-adt launcher present, but git HEAD read failed (${e.message}).`);
    return 'unverified';
  }

  if (head !== PINNED_SHA) {
    console.error('[mzc-sap] abap-mcp-adt vendor drift detected.');
    console.error(`[mzc-sap]   expected: ${PINNED_SHA}`);
    console.error(`[mzc-sap]   current:  ${head}`);
    console.error('[mzc-sap] Fix: node scripts/build-mcp-server.mjs --update');
    return 'drift';
  }

  console.log(`[mzc-sap] abap-mcp-adt is installed and pinned to ${PINNED_SHA} ✓`);
  return 'ok';
}

// The plugin-root package.json has "type": "module" because several
// bridge/script files are ESM. The vendor launcher is CommonJS — if vendor's
// own package.json is missing (plugin-pack step can strip files), Node
// inherits "type": "module" and crashes. Write a minimal sentinel to pin
// the vendor subtree to CommonJS.
function ensureVendorPackageJson() {
  const vendorPkg = resolve(VENDOR_DIR, 'package.json');
  if (existsSync(vendorPkg)) return;
  writeFileSync(
    vendorPkg,
    JSON.stringify(
      {
        type: 'commonjs',
        _comment:
          'mzc-sap sentinel — overrides parent plugin-root "type": "module" so the CommonJS vendor launcher at dist/server/launcher.js loads correctly under Node 20+.',
      },
      null,
      2,
    ) + '\n',
  );
  console.log('[mzc-sap] Wrote vendor/abap-mcp-adt/package.json CommonJS sentinel.');
}

async function main() {
  if (isCheck) {
    const status = checkInstallation();
    // Exit codes consumed by /mzc-sap:sap-doctor and /mzc-sap:mcp-setup:
    //   0 — ok or unverified (non-fatal; `unverified` surfaces as WARN upstream)
    //   1 — vendor not installed at all
    //   2 — vendor installed but pinned SHA drift
    const exitCode = status === 'not_installed' ? 1 : status === 'drift' ? 2 : 0;
    process.exit(exitCode);
  }

  if (isCheckout) {
    // Fast pin correction: git fetch + checkout the pinned SHA ONLY — no npm, no
    // build. The committed dist is the already-built engine and node_modules is
    // stable across pin bumps that only touch the top vendor's src/dist, so a
    // checkout alone fixes a stale-copied cache. This avoids npm ci, which is
    // fragile on Windows (file locks). Falls back to --update only if a dep is
    // genuinely missing (handled by the bridge's node_modules self-heal).
    if (!existsSync(resolve(VENDOR_DIR, '.git'))) {
      console.error('[mzc-sap] vendor has no .git — cannot --checkout; run a full build.');
      process.exit(1);
    }
    checkoutPinnedSha();
    ensureVendorPackageJson();
    console.log('[mzc-sap] Vendor checked out to the pinned SHA (fast; no dep reinstall).');
    return;
  }

  if (isUpdate) {
    if (!isGitVendor()) {
      if (!hasBundledSource()) {
        console.error('[mzc-sap] vendor/abap-mcp-adt has no bundled source to rebuild. Copy the mzc-sap folder again, including vendor/.');
        process.exit(1);
      }
      console.log('[mzc-sap] Rebuilding abap-mcp-adt from the bundled source...');
      installVendorDeps();
      run('npm run build', VENDOR_DIR);
      ensureVendorPackageJson();
      console.log('[mzc-sap] Update complete.');
      return;
    }
    console.log(`[mzc-sap] Updating abap-mcp-adt to pinned SHA ${PINNED_SHA}...`);
    const currentHead = capture('git rev-parse HEAD', VENDOR_DIR);
    if (currentHead === PINNED_SHA && existsSync(LAUNCHER)) {
      console.log('[mzc-sap] Already at pinned SHA with build artifacts present. Nothing to do.');
      return;
    }
    checkoutPinnedSha();
    installVendorDeps();
    run('npm run build', VENDOR_DIR);
    ensureVendorPackageJson();
    console.log('[mzc-sap] Update complete.');
    return;
  }

  // Fresh install
  if (existsSync(LAUNCHER)) {
    const missing = findMissingDep();
    if (!missing) {
      console.log('[mzc-sap] abap-mcp-adt already installed. Use --update to refresh.');
      return;
    }
    // A fresh clone has the built launcher but no node_modules.
    console.log(`[mzc-sap] Launcher present, npm dependencies missing (${missing}). Installing them (about a minute)...`);
    installRuntimeDeps();
    const still = findMissingDep();
    if (still) {
      console.error(`[mzc-sap] Dependency install finished but ${still} is still missing. See the npm output above.`);
      process.exit(1);
    }
    ensureVendorPackageJson();
    console.log('[mzc-sap] abap-mcp-adt dependencies installed.');
    return;
  }

  if (isGitVendor()) {
    console.log(`[mzc-sap] Repo exists but not built. Running checkout (pinned ${PINNED_SHA}) + install + build...`);
    checkoutPinnedSha();
  } else if (hasBundledSource()) {
    console.log('[mzc-sap] Launcher missing. Building abap-mcp-adt from the bundled source...');
  } else {
    // The server is never downloaded: it is part of the plugin folder.
    console.error('[mzc-sap] vendor/abap-mcp-adt is missing from the plugin folder.');
    console.error(`[mzc-sap] Expected: ${VENDOR_DIR}`);
    console.error('[mzc-sap] Fix: copy the mzc-sap folder again, including vendor/, then reinstall the plugin.');
    process.exit(1);
  }

  installVendorDeps();
  run('npm run build', VENDOR_DIR);

  if (!existsSync(LAUNCHER)) {
    console.error('[mzc-sap] Build completed but launcher not found at expected path.');
    console.error(`[mzc-sap] Expected: ${LAUNCHER}`);
    process.exit(1);
  }

  ensureVendorPackageJson();
  console.log('[mzc-sap] abap-mcp-adt installed successfully.');
}

main().catch((e) => {
  console.error('[mzc-sap] Build failed:', e.message);
  process.exit(1);
});
