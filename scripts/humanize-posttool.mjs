#!/usr/bin/env node

/**
 * mzc-sap PostToolUse Hook: humanize-ko 게이트
 * Write/Edit/MultiEdit 로 한글 문서(.md/.txt)를 저장한 직후 AI 티를 검사한다.
 * 티가 있으면 decision=block + reason 으로 보고서를 Claude 에게 되돌려 지목 문장만 고치게 한다.
 * (PostToolUse 의 block 은 이미 실행된 도구를 되돌리지 않는다 — reason 을 Claude 에게 전달할 뿐이다.)
 *
 * 제외: 한글 문서가 아닌 파일, 지원 확장자 외, 규칙집·CLAUDE.md·memory·_workspace·node_modules 경로.
 * 끄기: HUMANIZE_HOOK=0 또는 DISABLE_MZC_SAP=1. 장르: HUMANIZE_GENRE=doc|essay (기본 doc).
 */

import { existsSync, readFileSync } from 'fs';
import { extname } from 'path';
import { readStdin } from './lib/stdin.mjs';
import { check } from './humanize/ai-tell-check.mjs';

const EXT = new Set(['.md', '.markdown', '.txt']);
const SKIP_PARTS = ['humanize-ko', '/memory/', '\\memory\\', 'claude.md', '_workspace', 'node_modules', '/.git/', '\\.git\\', 'rules.md', '/fixtures/', '\\fixtures\\'];

function pass(suppress = true) {
  console.log(JSON.stringify({ continue: true, suppressOutput: suppress }));
}

async function main() {
  if (process.env.DISABLE_MZC_SAP === '1' || process.env.HUMANIZE_HOOK === '0') return pass();
  try {
    const input = await readStdin();
    let data = {};
    try { data = JSON.parse(input); } catch {}

    const toolName = data.tool_name || data.toolName || '';
    if (!['Write', 'Edit', 'MultiEdit'].includes(toolName)) return pass();

    const filePath = (data.tool_input || {}).file_path || '';
    const low = filePath.toLowerCase();
    if (!filePath || !EXT.has(extname(low))) return pass();
    if (SKIP_PARTS.some(p => low.includes(p))) return pass();
    if (!existsSync(filePath)) return pass();

    const text = readFileSync(filePath, 'utf-8');
    const genre = process.env.HUMANIZE_GENRE === 'essay' ? 'essay' : 'doc';
    const r = check(text, { genre, label: filePath });
    if (r.skipped || !r.failed) return pass();

    const reason =
      'humanize-ko 게이트: 방금 저장한 한글 문서에 AI 티가 남아 있습니다. ' +
      '아래 항목을 해당 문장만 국소 수정해 다시 저장하십시오 (내용·수치·고유명사·SAP 용어 불변, 전면 재작성 금지). ' +
      '수정 후 이 hook 이 다시 검사합니다.\n' + r.report;
    console.log(JSON.stringify({ decision: 'block', reason }));
  } catch {
    pass();
  }
}

main();
