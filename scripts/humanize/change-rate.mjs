#!/usr/bin/env node
/**
 * mzc-sap humanize-ko — 윤문 전후 변경률 게이트 (과윤문 방지, LLM 0콜).
 *
 * 문자 바이그램 Dice 유사도의 보수(1 - dice)를 변경률로 쓴다. 한국어는 교착어라 어절 단위로
 * 세면 가벼운 수정("달했으며"→"였고")도 어절 전체 교체로 잡혀 과대평가된다 — im-not-ai 운영 교훈.
 *
 *   node change-rate.mjs --before 원문.md --after 윤문.md [--ignore-markup]
 *
 * exit: 0 수렴(<30%) / 1 경고(30~50%) / 2 중단(>=50%, 윤문본 채택 금지) / 3 오류
 */

import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';

export const WARN = 0.30;
export const ABORT = 0.50;

const MARKUP_LINE = /^\s*(?:```.*|---+|\|[\s:|-]+\|)\s*$/;
const LINE_HEAD = /^\s*(?:#{1,6}\s+|[-*+]\s+|\d+[.)]\s+|>\s+)/;

export function stripMarkup(t) {
  return t.split('\n').filter(l => !MARKUP_LINE.test(l)).map(l => l.replace(LINE_HEAD, '')).join('\n');
}

function bigrams(s) {
  const m = new Map();
  const chars = [...s.replace(/\s+/g, ' ')];
  for (let i = 0; i < chars.length - 1; i++) {
    const k = chars[i] + chars[i + 1];
    m.set(k, (m.get(k) || 0) + 1);
  }
  return m;
}

export function changeRate(before, after, ignoreMarkup = false) {
  if (ignoreMarkup) { before = stripMarkup(before); after = stripMarkup(after); }
  if (!before && !after) return 0;
  const a = bigrams(before), b = bigrams(after);
  let inter = 0, total = 0;
  for (const [k, v] of a) { total += v; inter += Math.min(v, b.get(k) || 0); }
  for (const v of b.values()) total += v;
  if (total === 0) return 0;
  return 1 - (2 * inter) / total;
}

export function classify(rate) {
  if (rate < WARN) return { code: 0, label: '수렴' };
  if (rate < ABORT) return { code: 1, label: '경고 — 과윤문 의심' };
  return { code: 2, label: '중단 — 윤문본 채택 금지' };
}

function cli(argv) {
  const args = { before: null, after: null, ignoreMarkup: false };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--before') args.before = argv[++i];
    else if (argv[i] === '--after') args.after = argv[++i];
    else if (argv[i] === '--ignore-markup') args.ignoreMarkup = true;
  }
  if (!args.before || !args.after) { process.stderr.write('usage: --before <file> --after <file> [--ignore-markup]\n'); return 3; }
  let b, a;
  try { b = readFileSync(args.before, 'utf-8'); a = readFileSync(args.after, 'utf-8'); }
  catch (e) { process.stderr.write(`error: ${e.message}\n`); return 3; }
  const r = changeRate(b, a, args.ignoreMarkup);
  const c = classify(r);
  process.stdout.write(`[humanize-ko] 변경률 ${(r * 100).toFixed(1)}% → ${c.label}\n`);
  return c.code;
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) process.exit(cli(process.argv.slice(2)));
