#!/usr/bin/env node

/**
 * mzc-sap Stop Hook: humanize-ko 채팅 답변 게이트
 * 파일이 아닌 채팅 답변도 문서로 쓰이는 경우(설명·요약·보고)를 위한 안전망.
 * 마지막 user 메시지 이후의 assistant 텍스트를 transcript 에서 모아, 한글 400자 이상이고
 * S1 패턴이 2종 이상일 때만 decision=block 으로 국소 수정 지시를 돌려준다.
 *
 * Safety rules (context-guard-stop.mjs 와 동일):
 *   - stop_hook_active 면 즉시 통과 (무한 루프 방지)
 *   - context_limit / 사용자 중단 stop 은 절대 block 하지 않는다
 *
 * 끄기: HUMANIZE_STOP_HOOK=0 또는 DISABLE_MZC_SAP=1. 임계: HUMANIZE_STOP_MIN_HANGUL (기본 400).
 */

import { existsSync, readFileSync } from 'fs';
import { readStdin } from './lib/stdin.mjs';
import { check, stripNoise } from './humanize/ai-tell-check.mjs';

function isContextLimitStop(data) {
  const reasons = [data.stop_reason, data.stopReason, data.end_turn_reason, data.endTurnReason, data.reason]
    .filter(v => typeof v === 'string' && v.trim()).map(v => v.toLowerCase().replace(/[\s-]+/g, '_'));
  return reasons.some(r => ['context_limit', 'context_window', 'context_exceeded', 'context_full', 'max_context', 'token_limit'].some(p => r.includes(p)));
}

function isUserAbort(data) {
  if (data.user_requested || data.userRequested) return true;
  return [data.stop_reason, data.stopReason, data.reason].filter(v => typeof v === 'string').some(r => /cancel|abort|interrupt|ctrl.c/i.test(r));
}

/** transcript JSONL 에서 마지막 user 메시지 이후의 assistant 텍스트를 이어 붙인다. */
export function lastAssistantText(transcriptPath) {
  let chunks = [];
  let lines;
  try { lines = readFileSync(transcriptPath, 'utf-8').split('\n'); } catch { return ''; }
  for (const line of lines) {
    if (!line.trim()) continue;
    let rec;
    try { rec = JSON.parse(line); } catch { continue; }
    const msg = rec.message || {};
    const role = msg.role || rec.type;
    const content = msg.content;
    if (role === 'user') {
      // tool_result 만 담긴 user 레코드는 턴 경계가 아니다.
      if (Array.isArray(content) && content.length && content.every(c => c && c.type === 'tool_result')) continue;
      chunks = [];
      continue;
    }
    if (role === 'assistant' && Array.isArray(content)) {
      for (const c of content) if (c && c.type === 'text' && c.text) chunks.push(c.text);
    }
  }
  return chunks.join('\n\n');
}

function pass() {
  console.log(JSON.stringify({ continue: true, suppressOutput: true }));
}

async function main() {
  if (process.env.DISABLE_MZC_SAP === '1' || process.env.HUMANIZE_STOP_HOOK === '0') return pass();
  try {
    const input = await readStdin();
    let data = {};
    try { data = JSON.parse(input); } catch {}
    if (data.stop_hook_active || isContextLimitStop(data) || isUserAbort(data)) return pass();

    const path = data.transcript_path || '';
    if (!path || !existsSync(path)) return pass();
    const text = lastAssistantText(path);
    if (!text) return pass();

    const minHangul = parseInt(process.env.HUMANIZE_STOP_MIN_HANGUL || '400', 10);
    const hangul = (stripNoise(text).match(/[가-힣]/g) || []).length;
    if (hangul < minHangul) return pass();

    const r = check(text, { genre: 'doc', label: '마지막 답변' });
    if (r.skipped) return pass();
    const s1 = r.findings.filter(f => f.severity === 'S1');
    if (s1.length < 2) return pass();

    // S1 만 추려 보고 (채팅 답변은 문서보다 관대하게)
    const { formatReport } = await import('./humanize/ai-tell-check.mjs');
    const reason =
      'humanize-ko 게이트: 방금 답변에 한글 AI 티가 남아 있습니다. 답변 전체를 다시 쓰지 말고, ' +
      '아래 문장만 고친 최종본을 짧게 다시 제시하십시오 (내용·수치·고유명사 불변).\n' +
      formatReport(s1, r.stats, '마지막 답변');
    console.log(JSON.stringify({ decision: 'block', reason }));
  } catch {
    pass();
  }
}

main();
