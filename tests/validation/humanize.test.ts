import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync, writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';
import { execFileSync, spawnSync } from 'child_process';

const ROOT = join(__dirname, '..', '..');
const ENGINE = join(ROOT, 'scripts', 'humanize', 'ai-tell-check.mjs');
const RATE = join(ROOT, 'scripts', 'humanize', 'change-rate.mjs');
const POST_HOOK = join(ROOT, 'scripts', 'humanize-posttool.mjs');
const STOP_HOOK = join(ROOT, 'scripts', 'humanize-stop.mjs');
const FIX = join(ROOT, 'tests', 'fixtures', 'humanize');
const AI = join(FIX, 'ai-sample.md');
const HUMAN = join(FIX, 'human-sample.md');

function runNode(script: string, args: string[], stdin?: string) {
  const r = spawnSync('node', [script, ...args], { input: stdin, encoding: 'utf-8' });
  return { code: r.status, out: r.stdout, err: r.stderr };
}

describe('humanize-ko skill', () => {
  it('skill files exist', () => {
    expect(existsSync(join(ROOT, 'skills', 'humanize-ko', 'SKILL.md'))).toBe(true);
    expect(existsSync(join(ROOT, 'skills', 'humanize-ko', 'references', 'rules.md'))).toBe(true);
    expect(existsSync(ENGINE)).toBe(true);
    expect(existsSync(RATE)).toBe(true);
  });

  it('hooks.json registers posttool and stop hooks', () => {
    const hooks = JSON.parse(readFileSync(join(ROOT, 'hooks', 'hooks.json'), 'utf-8')).hooks;
    const cmds = (ev: string) => hooks[ev].flatMap((e: any) => e.hooks.map((h: any) => h.command)).join('\n');
    expect(cmds('PostToolUse')).toContain('humanize-posttool.mjs');
    expect(cmds('Stop')).toContain('humanize-stop.mjs');
  });

  it('detector flags the AI-heavy fixture (grade D, exit 1)', () => {
    const r = runNode(ENGINE, [AI, '--json']);
    expect(r.code).toBe(1);
    const d = JSON.parse(r.out);
    expect(d.failed).toBe(true);
    expect(d.grade).toBe('D');
    const ids = d.findings.map((f: any) => f.id);
    for (const must of ['Z-1', 'D-1a', 'D-2', 'A-8', 'C-11', 'C-8', 'D-10', 'I-1']) {
      expect(ids, `expected pattern ${must}`).toContain(must);
    }
  });

  it('detector passes the human-written fixture (grade A, exit 0)', () => {
    const r = runNode(ENGINE, [HUMAN, '--json']);
    expect(r.code).toBe(0);
    const d = JSON.parse(r.out);
    expect(d.failed).toBe(false);
    expect(d.grade).toBe('A');
  });

  it('detector skips non-Korean input', () => {
    const r = runNode(ENGINE, [ENGINE, '--json']);
    expect(r.code).toBe(0);
    expect(JSON.parse(r.out).skipped).toBe(true);
  });

  it('change-rate gate: identical=0, full replace>=50%', () => {
    expect(runNode(RATE, ['--before', HUMAN, '--after', HUMAN]).code).toBe(0);
    expect(runNode(RATE, ['--before', HUMAN, '--after', AI]).code).toBe(2);
  });

  // The hook deliberately skips paths under tests/fixtures (they contain AI tells on purpose),
  // so hook tests run against temp copies that look like ordinary user documents.
  const TMP = join(tmpdir(), 'mzc-sap-humanize-test');
  mkdirSync(TMP, { recursive: true });
  const TMP_AI = join(TMP, 'spec-draft.md');
  const TMP_HUMAN = join(TMP, 'meeting-note.md');
  writeFileSync(TMP_AI, readFileSync(AI, 'utf-8'), 'utf-8');
  writeFileSync(TMP_HUMAN, readFileSync(HUMAN, 'utf-8'), 'utf-8');

  it('posttool hook blocks on AI-heavy document and passes human-written document', () => {
    const blocked = runNode(POST_HOOK, [], JSON.stringify({ tool_name: 'Write', tool_input: { file_path: TMP_AI } }));
    const b = JSON.parse(blocked.out.trim().split('\n').pop()!);
    expect(b.decision).toBe('block');
    expect(b.reason).toContain('D-1a');

    const passed = runNode(POST_HOOK, [], JSON.stringify({ tool_name: 'Write', tool_input: { file_path: TMP_HUMAN } }));
    const p = JSON.parse(passed.out.trim().split('\n').pop()!);
    expect(p.decision).toBeUndefined();
    expect(p.continue).toBe(true);
  });

  it('posttool hook ignores non-document tools, fixture paths, and kill switch', () => {
    const r1 = runNode(POST_HOOK, [], JSON.stringify({ tool_name: 'Bash', tool_input: { command: 'ls' } }));
    expect(JSON.parse(r1.out).continue).toBe(true);
    const r2 = runNode(POST_HOOK, [], JSON.stringify({ tool_name: 'Write', tool_input: { file_path: AI } }));
    expect(JSON.parse(r2.out).decision, 'fixture paths must be skipped').toBeUndefined();
    const r3 = spawnSync('node', [POST_HOOK], {
      input: JSON.stringify({ tool_name: 'Write', tool_input: { file_path: TMP_AI } }),
      encoding: 'utf-8', env: { ...process.env, HUMANIZE_HOOK: '0' },
    });
    expect(JSON.parse(r3.stdout).decision).toBeUndefined();
  });

  it('stop hook blocks on AI-heavy last answer and respects stop_hook_active', () => {
    const dir = join(tmpdir(), 'mzc-sap-humanize-test');
    mkdirSync(dir, { recursive: true });
    const transcript = join(dir, 'transcript.jsonl');
    const body = readFileSync(AI, 'utf-8');
    const recs = [
      { type: 'user', message: { role: 'user', content: '개선 방안 써줘' } },
      { type: 'assistant', message: { role: 'assistant', content: [{ type: 'tool_use', name: 'Read', input: {} }] } },
      { type: 'user', message: { role: 'user', content: [{ type: 'tool_result', content: '...' }] } },
      { type: 'assistant', message: { role: 'assistant', content: [{ type: 'text', text: body }] } },
    ];
    writeFileSync(transcript, recs.map(r => JSON.stringify(r)).join('\n') + '\n', 'utf-8');

    const blocked = runNode(STOP_HOOK, [], JSON.stringify({ transcript_path: transcript, stop_hook_active: false }));
    expect(JSON.parse(blocked.out).decision).toBe('block');

    const loopGuard = runNode(STOP_HOOK, [], JSON.stringify({ transcript_path: transcript, stop_hook_active: true }));
    expect(JSON.parse(loopGuard.out).decision).toBeUndefined();

    const ctxLimit = runNode(STOP_HOOK, [], JSON.stringify({ transcript_path: transcript, stop_reason: 'context_limit' }));
    expect(JSON.parse(ctxLimit.out).decision).toBeUndefined();
  });

  it('hook output survives the run.cjs wrapper (stdin forwarded, stdout passed through)', () => {
    const out = execFileSync('node', [join(ROOT, 'scripts', 'run.cjs'), POST_HOOK], {
      input: JSON.stringify({ tool_name: 'Write', tool_input: { file_path: TMP_AI } }), encoding: 'utf-8',
    });
    expect(JSON.parse(out.trim().split('\n').pop()!).decision).toBe('block');
  });
});
