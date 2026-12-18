#!/usr/bin/env node
/**
 * mzc-sap Add-System Form — backend for the /mzc-sap:add-system skill.
 *
 * Launches a small localhost web form (Horizon-flavored) for adding a SAP
 * system non-interactively. On submit it calls the sibling engine
 * `sap-profile-cli.mjs add` (same scripts/ dir), then creates the per-system
 * work dir + active-profile pointer and validates.
 *
 * Fully automated: sap.env + config.json + OS keychain + work dir + pointer +
 * validate.  NOT here (needs a session bound to the target system):
 * live connection test + Z-helper (9a/9b) install.
 *
 * Usage:  node "${CLAUDE_PLUGIN_ROOT}/scripts/add-system-form.mjs"
 *         (optional) MZC_SAP_SYSTEMS_ROOT=D:\sap  → default work-dir root
 */

import http from 'node:http';
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { homedir } from 'node:os';

const HERE = dirname(fileURLToPath(import.meta.url));
const CLI = join(HERE, 'sap-profile-cli.mjs');           // sibling engine
if (!existsSync(CLI)) { console.error('sap-profile-cli.mjs not found next to this script'); process.exit(2); }

const DEFAULT_ROOT = process.env.MZC_SAP_SYSTEMS_ROOT || join(homedir(), 'sap');
const PORT = Number(process.env.MZC_SAP_ADDSYS_PORT) || 47600;
const NONCE = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

// --- provisioning ------------------------------------------------------------
function provision(p) {
  const alias = String(p.alias || '').trim();
  if (!/^[A-Z0-9_-]+$/i.test(alias)) throw new Error('alias는 [A-Z0-9_-] 형식이어야 합니다');
  const req = ['host', 'client', 'username', 'password', 'version', 'abapRelease', 'industry', 'tier'];
  const missing = req.filter((k) => !String(p[k] || '').trim());
  if (missing.length) throw new Error('필수 항목 누락: ' + missing.join(', '));

  const payload = {
    alias, tier: p.tier, host: p.host, client: p.client, username: p.username,
    password: p.password, version: p.version, abapRelease: p.abapRelease,
    industry: p.industry, language: p.language || 'EN', description: p.description || '',
  };
  let addOut;
  try {
    addOut = execFileSync('node', [CLI, 'add'], { input: JSON.stringify(payload), encoding: 'utf8' });
  } catch (e) {
    throw new Error('프로파일 생성 실패: ' + (e.stderr || e.stdout || e.message || '').toString().trim());
  }

  const root = String(p.systemsRoot || DEFAULT_ROOT).trim() || DEFAULT_ROOT;
  const sid = (alias.split('-')[0] || alias).toLowerCase();
  const workdir = join(root, sid);
  mkdirSync(join(workdir, '.mzc-sap'), { recursive: true });
  writeFileSync(join(workdir, '.mzc-sap', 'active-profile.txt'), alias);

  let validate;
  try { validate = JSON.parse(execFileSync('node', [CLI, 'validate', alias], { encoding: 'utf8' })); }
  catch (e) { validate = { ok: false, error: (e.stdout || e.message || '').toString() }; }

  let savedTo = null;
  if (p.saveInput) {
    const { password, ...safe } = payload;
    savedTo = join(workdir, `${alias}.provision.json`);
    writeFileSync(savedTo, JSON.stringify(safe, null, 2) + '\n');
  }

  return {
    ok: true, alias, tier: p.tier, workdir,
    pointer: join(workdir, '.mzc-sap', 'active-profile.txt'),
    add: safeParse(addOut), validate, savedTo,
  };
}
function safeParse(s) { try { return JSON.parse(s); } catch { return String(s).trim(); } }

// --- HTML form (Horizon-flavored, plain HTML — no UI5 runtime) ---------------
function page() {
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>mzc-sap · Add SAP System</title>
<style>
/* Horizon 룩 흉내 — 순수 HTML이라 UI5 var(--sap*) 미존재 → Horizon 값을 직접 미러링 */
:root{
  color-scheme:light;
  --brand:#0070f2;--brand-hover:#0064d9;
  --page:#f5f6f7;--card:#fff;
  --text:#223548;--label:#5b738b;--muted:#8a9bad;
  --field-border:#89919a;--line:#e5e9ed;
  --ok-text:#256f3a;--ok-bg:#f0f8f0;--ok-line:#abd0ab;
  --err-text:#aa0808;--err-bg:#fdf3f3;--err-line:#e5b0b0;
}
*{box-sizing:border-box}
html{background:var(--page)}
body{font-family:"72","72full","72override","Segoe UI",system-ui,-apple-system,sans-serif;
  color:var(--text);max-width:660px;margin:28px auto;background:var(--card);
  border:1px solid var(--line);border-radius:12px;padding:22px 26px 26px;line-height:1.5}
h1{font-size:1.125rem;font-weight:700;margin:0 0 2px;color:var(--text)}
.sub{color:var(--label);font-size:.8125rem;margin:0 0 16px;padding-bottom:14px;border-bottom:2px solid var(--brand)}
form{display:grid;gap:11px}
.row{display:grid;grid-template-columns:148px 1fr;align-items:center;gap:10px}
.row3{display:grid;grid-template-columns:148px 1fr 1fr 1fr;align-items:center;gap:10px}
label{font-size:.8125rem;color:var(--label);font-weight:600}
input,select{font-family:inherit;font-size:.875rem;color:var(--text);padding:6px 9px;
  border:1px solid var(--field-border);border-radius:6px;width:100%;background:#fff}
input:hover,select:hover{border-color:var(--brand)}
input:focus,select:focus{outline:none;border-color:var(--brand);box-shadow:0 0 0 1px var(--brand)}
input::placeholder{color:var(--muted)}
button{margin-top:6px;padding:10px;font-family:inherit;font-size:.9375rem;font-weight:700;
  border:0;border-radius:6px;background:var(--brand);color:#fff;cursor:pointer}
button:hover{background:var(--brand-hover)}
button:disabled{opacity:.5;cursor:default}
.hint{font-size:.75rem;color:var(--muted)}
#result{margin-top:16px;padding:12px 14px;border-radius:8px;white-space:pre-wrap;font-size:.8125rem;
  display:none;border:1px solid;border-left-width:4px}
.ok{background:var(--ok-bg);border-color:var(--ok-line);border-left-color:var(--ok-text);color:var(--ok-text)}
.err{background:var(--err-bg);border-color:var(--err-line);border-left-color:var(--err-text);color:var(--err-text)}
.chk{display:flex;align-items:center;gap:8px;font-size:.8125rem;color:var(--label)}
.chk input{width:auto}
</style></head><body>
<h1>mzc-sap · SAP 시스템 추가</h1>
<p class="sub">값을 채우고 <b>저장 &amp; 설치 실행</b>을 누르면 프로파일·keychain·작업폴더·포인터가 자동 생성됩니다.</p>
<form id="f">
  <div class="row"><label>Alias (SID-TIER)</label><input name="alias" placeholder="예: S4H-DEV" required></div>
  <div class="row"><label>Host (HTTPS URL)</label><input name="host" placeholder="https://호스트:44300" required></div>
  <div class="row3"><label>Client / User / Pw</label>
    <input name="client" placeholder="100" required>
    <input name="username" placeholder="user" required>
    <input name="password" type="password" placeholder="비밀번호" required></div>
  <div class="row3"><label>Version / Release / Tier</label>
    <select name="version"><option>S4</option><option>ECC</option></select>
    <input name="abapRelease" placeholder="758" required>
    <select name="tier"><option>DEV</option><option>QA</option><option>PRD</option></select></div>
  <div class="row3"><label>Industry / Lang</label>
    <input name="industry" value="other" required>
    <select name="language"><option>EN</option><option>KO</option></select>
    <span class="hint">industry: other/retail/…</span></div>
  <div class="row"><label>Description</label><input name="description" placeholder="예: MZC [S4H] S/4HANA 2023"></div>
  <div class="row"><label>작업폴더 루트</label><input name="systemsRoot" value="${DEFAULT_ROOT.replace(/\\/g, '\\\\')}"></div>
  <label class="chk"><input type="checkbox" name="saveInput"> 입력값을 &lt;alias&gt;.provision.json 으로 저장 (비번 제외)</label>
  <button type="submit" id="go">저장 &amp; 설치 실행</button>
</form>
<div id="result"></div>
<script>
var f=document.getElementById('f'),go=document.getElementById('go'),out=document.getElementById('result');
f.addEventListener('submit',function(ev){
  ev.preventDefault();
  var d={}; new FormData(f).forEach(function(v,k){d[k]=v;});
  d.saveInput=f.saveInput.checked;
  go.disabled=true; go.textContent='실행 중…';
  fetch('/provision/${NONCE}',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)})
    .then(function(r){return r.json();})
    .then(function(j){
      out.style.display='block';
      if(j.ok){
        out.className='ok';
        out.textContent='생성 완료 · '+j.alias+' (tier '+j.tier+')\\n'
          +'작업폴더: '+j.workdir+'\\n'
          +'포인터: '+j.pointer+'\\n'
          +'validate: '+(j.validate&&j.validate.ok?'0 err/0 warn':JSON.stringify(j.validate))+'\\n'
          +(j.savedTo?('입력 저장: '+j.savedTo+'\\n'):'')
          +'\\n다음: 이 폴더로 Code 세션 열고 콜드 재시작 → /mzc-sap:sap-doctor 로 실연결/Z헬퍼 확인 (대상 서버 켜져 있어야 함).';
      } else { out.className='err'; out.textContent='실패 · '+(j.error||'알 수 없는 오류'); }
      go.disabled=false; go.textContent='저장 & 설치 실행';
    })
    .catch(function(e){out.style.display='block';out.className='err';out.textContent='실패 · '+e;go.disabled=false;go.textContent='저장 & 설치 실행';});
});
</script>
</body></html>`;
}

// --- server ------------------------------------------------------------------
const server = http.createServer((rq, rs) => {
  if (rq.method === 'GET' && rq.url === `/${NONCE}`) {
    rs.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return rs.end(page());
  }
  if (rq.method === 'POST' && rq.url === `/provision/${NONCE}`) {
    let body = '';
    rq.on('data', (c) => (body += c));
    rq.on('end', () => {
      rs.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      try { rs.end(JSON.stringify(provision(JSON.parse(body)))); }
      catch (e) { rs.end(JSON.stringify({ ok: false, error: e.message })); }
    });
    return;
  }
  rs.writeHead(404); rs.end('not found');
});

server.listen(PORT, '127.0.0.1', () => {
  const url = `http://127.0.0.1:${PORT}/${NONCE}`;
  console.log('mzc-sap Add-System form:  ' + url);
  console.log('engine:  ' + CLI);
  console.log('(작업 끝나면 이 프로세스를 종료하세요)');
  try { spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' }).unref(); } catch { /* open manually */ }
});
