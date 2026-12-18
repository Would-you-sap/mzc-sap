---
name: mzc-sap:add-system
description: Add a new SAP system (profile) to mzc-sap via a local web form — fill fields, click a button, and the profile + OS-keychain password + per-system work dir + active-profile pointer are created non-interactively (wraps sap-profile-cli add). A form-driven alternative to the interactive setup wizard's profile step.
level: 2
---

# MZC-SAP Add-System

Launches a small **localhost web form** for adding a SAP system to mzc-sap without the interactive Q&A wizard. The user fills connection details, clicks **저장 & 설치 실행**, and the form's backend creates everything by calling the plugin's own non-interactive engine (`scripts/sap-profile-cli.mjs add`).

<Response_Prefix>
Every response triggered by this skill MUST begin with `[Model: <main-model> · Dispatched: <sub-summary>]` per [`../../common/model-routing-rule.md`](../../common/model-routing-rule.md) § Response Prefix Convention.
</Response_Prefix>

<Purpose>
Adding a system with `/mzc-sap:setup` is a multi-step interactive wizard. This skill covers just the **profile-creation** part through a form: one screen of fields → one button → done. It is a thin launcher over `scripts/add-system-form.mjs`, which serves the form on `127.0.0.1` and, on submit, runs `sap-profile-cli.mjs add` (profile `sap.env` + `config.json` + OS-keychain password), then creates the per-system work dir (`<systemsRoot>/<sid>`) + `.mzc-sap/active-profile.txt` pointer and validates.
</Purpose>

<Use_When>
- User says "add system", "add a profile", "register a new SAP system", "새 시스템 추가", "시스템 등록 폼", "add-system", "프로파일 폼으로 추가".
- User wants the form-based (non-interactive) alternative to `/mzc-sap:setup`'s profile step.
- Do NOT use for editing/switching existing profiles → that is `/mzc-sap:sap-option`. Do NOT use for the full first-time plugin setup (MCP install, hooks, Z-objects) → that is `/mzc-sap:setup`.
</Use_When>

<Workflow>
1. Launch the form **in the background** (it is a long-running local server):
   ```bash
   node "${CLAUDE_PLUGIN_ROOT}/scripts/add-system-form.mjs"
   ```
   Run it with `run_in_background` so the session is not blocked. The default work-dir root is `<home>/sap` (e.g. `C:\Users\<user>\sap`; override with env `MZC_SAP_SYSTEMS_ROOT`); the form also exposes a "작업폴더 루트" field.
2. Read the printed URL (`http://127.0.0.1:47600/<nonce>`) and give it to the user. The script also tries to auto-open the default browser.
3. Tell the user to fill the fields and click **저장 & 설치 실행**. On submit the backend creates: `~/.mzc-sap/profiles/<alias>/{sap.env,config.json}`, the OS-keychain entry `mzc-sap/<alias>/<user>`, the work dir `<systemsRoot>/<sid>` + `active-profile.txt`, and runs `validate`. The form shows the result inline.
4. When the user says they are done, **stop the background process** (it holds the port).
5. Then hand off Phase 2 (needs a session bound to the new system — one-session=one-system): open a Code session in the created work dir `<systemsRoot>/<sid>` → cold-restart → `/mzc-sap:sap-doctor` for the live connection + Z-helper (9a/9b) status. The Z-helper install itself is NOT done by this skill.
</Workflow>

<Scope_Boundary>
- **Fully automated here**: profile `sap.env` + `config.json`, keychain password, work dir + active-profile pointer, `validate`.
- **NOT here**: live connection test and Z-helper (9a/9b) install — both require a session bound to the target system plus (for 9a) a manual SE37 RFC-enable and an RFC-backend registration. Direct the user to open the work dir + cold-restart + `/mzc-sap:sap-doctor` afterward.
- **Duplicate guard**: `sap-profile-cli add` refuses if the alias already exists — the form surfaces the error; nothing is overwritten.
</Scope_Boundary>

<Security>
- The password is entered into a form served only on `127.0.0.1` (loopback) and passed to `sap-profile-cli add` on stdin, which stores it in the OS keychain — it is never written to `sap.env` in plaintext (keychain-unavailable fallback aside) and never printed in chat.
- If the user enables "입력값 저장", only NON-secret fields are written to `<workdir>/<alias>.provision.json` (password is excluded).
- Never echo the entered password back to the user or into logs.
</Security>

<Notes>
- Plain-HTML form styled to *emulate* the Horizon look (SAP 72 font fallback, highlight-blue accent) — it is not a real UI5 app, so `sap.m` controls / `var(--sap*)` tokens do not apply.
- Port defaults to 47600 (override with env `MZC_SAP_ADDSYS_PORT`); server binds loopback only and gates requests behind a per-launch nonce path.
</Notes>
