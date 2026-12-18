#!/usr/bin/env node

/**
 * mzc-sap Transport Gate Hook (PreToolUse) — SAP-SPECIFIC
 *
 * Goal: let LOCAL ($TMP) writes follow the normal permission flow (ask the
 * first time; the user may make them automatic via the native "always allow"),
 * while forcing every TRANSPORTABLE write to be confirmed every single time.
 *
 * Why a hook is needed: Claude Code's allow-list is per-TOOL-NAME, not
 * per-package. If the user picks "always allow" on a $TMP CreateProgram for
 * convenience, that would also auto-approve CreateProgram for transportable
 * packages — leaking the gate. This hook closes that leak.
 *
 * Decisions for SAP Create/Update/Delete tools:
 *   - input package is local ($TMP, $*, LOCAL)
 *       -> no decision; the normal permission flow applies (prompt first,
 *          automatic afterwards only if the user chose "always allow")
 *   - package is transportable, or not present in the tool input
 *       -> permissionDecision "ask" (always prompt; cannot be auto-approved
 *          away by an allow-list entry)
 *
 * Exception: CreateTransport is hard-denied by this hook (change requests are
 * created manually in SE09/SE10), which closes the case where the settings-level
 * deny rule uses a stale server prefix. Otherwise the hook never denies and never
 * silently allows. Package detection is reliable for Create ops (package is in
 * the args); Update and Delete usually omit it, so they fall into the "always
 * ask" branch by design (safe default).
 */

import { readStdin } from './lib/stdin.mjs';

// SAP repository write operations, matched on the tool's operation suffix.
const WRITE_OP = /^(Create|Update|Delete)[A-Za-z]*$/;
// Connected SAP MCP servers: mzc-sap plugin + raw abap-adt (both name variants).
const SAP_TOOL = /^mcp__(?:plugin_mzc-sap_sap|abap-adt|mcp-abap-adt)__(.+)$/;

function isLocalPackage(pkg) {
  if (!pkg) return false;
  const p = String(pkg).trim().toUpperCase();
  return p === '$TMP' || p === 'LOCAL' || p.startsWith('$');
}

function pass() {
  // No decision — normal permission flow (prompt, or auto if the user has
  // already chosen "always allow" for this tool).
  console.log(JSON.stringify({ continue: true, suppressOutput: true }));
}

async function main() {
  try {
    const input = await readStdin();
    if (!input.trim()) return pass();

    let data = {};
    try {
      data = JSON.parse(input);
    } catch {
      return pass();
    }

    const toolName = data.tool_name || data.toolName || '';
    const toolInput = data.tool_input || data.toolInput || {};

    const match = SAP_TOOL.exec(toolName);
    if (!match) return pass(); // not a SAP MCP tool
    const op = match[1];

    if (!WRITE_OP.test(op)) return pass(); // not a write op

    if (op === 'CreateTransport') {
      // Change requests are created manually (SE09/SE10). Hard-deny here so the
      // block holds across both SAP servers regardless of the settings prefix.
      console.log(
        JSON.stringify({
          continue: true,
          hookSpecificOutput: {
            hookEventName: 'PreToolUse',
            permissionDecision: 'deny',
            permissionDecisionReason:
              'CreateTransport is blocked: create the change request manually (SE09/SE10) and pass the existing transport number to the write tools.',
          },
        }),
      );
      return;
    }

    const pkg =
      toolInput.package || toolInput.devclass || toolInput.packageName || '';

    if (isLocalPackage(pkg)) {
      // Local ($TMP) write — no change request involved. Defer to the normal
      // permission flow so the user is asked the first time and can opt into
      // automatic approval natively.
      return pass();
    }

    // Transportable, or package not determinable from the input → always
    // confirm, even if the tool was added to the allow-list for $TMP work.
    const where = pkg ? `package "${pkg}"` : 'a transportable object';
    console.log(
      JSON.stringify({
        continue: true,
        hookSpecificOutput: {
          hookEventName: 'PreToolUse',
          permissionDecision: 'ask',
          permissionDecisionReason: `SAP write to ${where} must be confirmed each time (transportable change → change request). Approve only with the intended transport assigned.`,
        },
      }),
    );
  } catch {
    return pass();
  }
}

main();
