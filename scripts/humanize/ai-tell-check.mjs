#!/usr/bin/env node
/**
 * mzc-sap humanize-ko — 한글 텍스트 'AI 티' 결정적 탐지기 (Node 표준 모듈만 사용, LLM 0콜).
 *
 * im-not-ai (epoko77-ai, MIT) 의 ai-tell-taxonomy / quick-rules 에서 정규식으로 잡을 수 있는
 * 패턴만 추려 압축했다. 스킬 자체 점검, PostToolUse hook, Stop hook 이 이 엔진을 공유한다.
 *
 * CLI:
 *   node ai-tell-check.mjs <file.md> [--genre doc|essay] [--json] [--quiet] [--force]
 *   node ai-tell-check.mjs --text "..."
 *   cat file | node ai-tell-check.mjs -
 *
 * exit: 0 통과(또는 한글 문서 아님) / 1 AI 티 발견 / 3 오류
 *
 * genre:
 *   doc   (기본) 기술·업무 문서. 헤딩·불릿·번호·표는 정상이므로 구조 규칙(C-1/C-9/C-10) 미적용.
 *   essay 칼럼·에세이·블로그. 구조 규칙까지 적용.
 */

import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';

// ---------------------------------------------------------------------------
// 전처리
// ---------------------------------------------------------------------------

const CODE_FENCE_RE = /```[\s\S]*?```/g;
const INLINE_CODE_RE = /`[^`\n]+`/g;
const URL_RE = /https?:\/\/\S+/g;
const HTML_COMMENT_RE = /<!--[\s\S]*?-->/g;
const HANGUL_RE = /[가-힣]/g;
const LETTER_RE = /[가-힣A-Za-z]/g;
const HEADING_RE = /^\s{0,3}#{1,6}\s+(.*)$/;
const BULLET_RE = /^\s*(?:[-*+]|\d+[.)])\s+/;
const TABLE_ROW_RE = /^\s*\|.*\|\s*$/;

export function stripNoise(text) {
  return text
    .replace(HTML_COMMENT_RE, ' ')
    .replace(CODE_FENCE_RE, ' ')
    .replace(INLINE_CODE_RE, ' ')
    .replace(URL_RE, ' ');
}

function count(re, s) {
  const m = s.match(re);
  return m ? m.length : 0;
}

export function isKoreanDocument(text, minHangul = 200, minRatio = 0.3) {
  const hangul = count(HANGUL_RE, text);
  const letters = count(LETTER_RE, text);
  if (hangul < minHangul || letters === 0) return false;
  return hangul / letters >= minRatio;
}

export function splitSentences(text) {
  const out = [];
  for (let line of text.split('\n')) {
    line = line.trim();
    if (!line || TABLE_ROW_RE.test(line) || HEADING_RE.test(line)) continue;
    line = line.replace(BULLET_RE, '');
    for (const s of line.split(/(?<=[.!?…])\s+/)) {
      const t = s.trim();
      if (t.length >= 4) out.push(t);
    }
  }
  return out;
}

export function paragraphs(text) {
  return text.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
}

// ---------------------------------------------------------------------------
// 규칙 — [id, severity, name, regex, threshold, fix]
// threshold: 문서 전체 매치 수가 이 값 이상이면 발동
// ---------------------------------------------------------------------------

const LEXICAL_RULES = [
  // A. 번역투
  ['A-3', 'S1', "'~에 있어(서)'", /에\s?있어서?(?=[\s,])/gm, 1, "'~에서' 또는 '~을 볼 때'로"],
  ['A-7', 'S1', "'가지고 있다' 소유 직역", /가지고\s?있/gm, 1, "'X가 있다' / 'X가 강하다'로 환원"],
  ['A-8', 'S1', '이중 피동 (~되어진다/~여진다)', /되어지|되어진|여진다|여졌다|보여진|쓰여진|잊혀진|불려진/gm, 1, "단일 피동 또는 능동으로 ('판단되어진다'→'판단된다')"],
  ['A-9', 'S2', "'~에 의해' 피동", /에\s?의해(?:서)?\s+\S{0,12}?(?:되|받|당하)/gm, 3, "행위자를 주어로 ('AI에 의해 생성'→'AI가 만든')"],
  ['A-19', 'S2', '이중 조사 (~에서의/~으로의/~로부터의)', /(?:에서|에로|으로|에|로부터|으로부터)의\s/gm, 2, '절·구로 풀어쓰기'],
  ['A-21', 'S2', "'단순한 X를 넘어 Y' 범위 상승", /단순한\s?\S{1,20}[을를]\s?넘어/gm, 1, "'X만이 아니라 Y다'로"],
  ['A-22', 'S2', "'~은 명확하다/분명하다' 평가 술어", /[은는]\s?(?:명확|분명)하다/gm, 1, '평가 술어를 걷고 명제를 직접 단언'],
  ['A-23', 'S2', '기반 마련 공식 (발판·토대·지평)', /(?:발판|토대|초석)[을를]\s?(?:마련|다지|놓)|지평[을를]\s?열/gm, 1, '실제 변화·행위를 서술'],
  ['A-24', 'S2', "'더 이상 ~ 않다/아니다'", /더\s?이상\s/gm, 2, "'이제'로 환원하거나 변화 동사로"],
  // D. AI 관용구
  ['D-1a', 'S1', '결산 라벨 (결론적으로/요약하면/정리하자면/종합하면)', /결론적으로|요약하(?:면|자면)|정리하자면|종합하면|요컨대/gm, 1, '라벨 삭제 — 마지막 문단 자체가 결론'],
  ['D-1b', 'S2', '결산 접속 (따라서/그러므로/이를 통해)', /(?:^|\s)(?:따라서|그러므로|이를\s?통해)/gm, 4, '일부만 남기고 삭제, 인과가 자명하면 제거'],
  ['D-2', 'S1', '의의 과장 (시사하는 바가 크다/주목할 만하다/매우 중요하다)', /시사하는\s?바|주목할\s?만하|매우\s?중요|반드시\s?기억|의미가\s?크다|중요한\s?역할을/gm, 1, '삭제하거나 구체 결론·근거로 대체'],
  ['D-3', 'S2', '열거 도입구 (크게 N가지로/다음과 같은)', /크게\s?(?:두|세|네|다섯|\d)\s?가지|다음과\s?같(?:은|이)/gm, 3, '도입구 삭제 후 바로 본론'],
  ['D-4', 'S2', 'hype 어휘 (혁신적/획기적/압도적/전례 없는)', /혁신적|획기적|압도적|파격적|폭발적|전례\s?없는|게임\s?체인저/gm, 2, '구체 수치·사실로 환원'],
  ['D-6', 'S1', '결말 공식 (~할 때입니다/시점입니다)', /(?:할|될|나아갈)\s?(?:때|시점|순간)(?:입니다|이다)/gm, 1, '구체 동사 단언으로'],
  ['D-7', 'S2', '변환 공식 (X에서 Y로의 전환/X를 넘어 Y로)', /(?:으로|로)의\s?(?:전환|진화|도약|이동)|[을를]\s?넘어\s?\S{1,12}(?:으로|로)\s/gm, 2, '직접 단언으로, 문서당 1회 이하'],
  ['D-8a', 'S1', "분열문 '필요한/중요한 것은 ~이다'", /^(?:가장\s?|진짜\s?|정말\s?|더\s?)?(?:필요한|중요한|핵심적인|주목할)\s?것은\s/gm, 1, "주어-서술 직결 ('중요한 것은 방향이다'→'방향이 중요하다')"],
  ['D-8b', 'S2', "분열문 명사 변종 '핵심은/관건은/문제는 ~이다' (문두)", /^(?:그\s?)?(?:핵심은|관건은|문제는|답은|본질은|해답은)\s/gm, 2, "주어-서술 직결 ('핵심은 속도다'→'속도가 관건이다' 또는 서술문)"],
  ['D-9a', 'S2', '인과 결산 (~로 이어진다/~에 직결된다)', /(?:으로|로)\s?이어(?:진다|질|집니다)|에\s?직결/gm, 2, '인과 경로를 구체로, 또는 단문 단언'],
  ['D-9b', 'S2', "논리 결산용 '결국'", /(?:^|\s)결국\s/gm, 2, '1회만 남긴다'],
  ['D-10', 'S1', "'~하는 이유다' 도치 결산", /(?:는|인|한|된|일)\s?이유(?:다|이다|입니다)[.\s]/gm, 1, "순방향 단언 ('그래서 ~다')"],
  ['D-12', 'S1', '빈 반론 슬롯 (과제도 남아 있다/한계도 분명하다)', /과제도\s?남아|한계도\s?(?:분명|있|존재)|아쉬운\s?점도/gm, 1, '문패 삭제, 실제 과제를 첫 문장으로'],
  ['D-13', 'S2', '성찰 부사 (어쩌면/비로소)', /(?:^|\s)(?:어쩌면|비로소)\s/gm, 2, '부사를 빼고 구체 서술'],
  // F. 수식
  ['F-1', 'S2', '정도부사 (매우/정말/대단히/굉장히)', /(?:^|\s)(?:매우|정말|대단히|굉장히|극히|엄청나게)\s/gm, 4, '삭제. 강조가 필요하면 수치·비교'],
  ['F-2', 'S2', '동의어 이중 수식 (중요하고 핵심적인)', /중요하고\s?핵심적|핵심적이고\s?중요|필수적이고\s?중요/gm, 1, '하나만 남긴다'],
  // G. 완곡
  ['G-2', 'S1', '이중·삼중 완곡', /가능성이\s?있을\s?수\s?있|보여질\s?수\s?있|있을\s?것으로\s?보(?:인다|입니다)|할\s?수\s?있을\s?것으로/gm, 1, '완곡 하나만 남긴다 (유보 강도는 유지)'],
  ['G-3', 'S2', '균형 lexicon (양쪽 모두/장점도 있지만/신중하게)', /양쪽\s?모두|두\s?가지\s?모두|장점도\s?있지만|신중하게|균형\s?잡힌|균형을\s?맞/gm, 3, '한쪽 단언, 구체 비교, 조건부로'],
  // H. 접속사
  ['H-4', 'S2', "'즉' 남발", /(?:^|\s)즉[,\s]/gm, 3, "'곧'·'말하자면'으로 변주하거나 생략, 2회 이하"],
  // I. 형식명사
  ['I-2', 'S2', "'주목할 점은' 형식명사 강조", /주목(?:할|해야\s?할)\s?점은|눈여겨볼\s?점은|흥미로운\s?점은/gm, 1, "'X는 ~다' 직설로"],
  ['I-3', 'S2', "'~다는 것이다/~다는 뜻이다' 결말", /다는\s?(?:것이다|것입니다|뜻이다|뜻입니다|의미다|의미이다|의미입니다)/gm, 2, "'~다' 직접 종결로"],
  ['I-5', 'S2', "'~이 필요하다/~할 필요가 있다' 남발", /필요가\s?있|[이가]\s?필요하/gm, 4, "주체·동사로 구체화 ('~하자', '~한다')"],
  // Z. 챗봇 잔재
  ['Z-1', 'S1', '챗봇 프레임 문장', /물론입니다|다음은\s?\S{0,30}입니다[:：]|도움이\s?되셨|추가\s?질문이|요청하신\s?(?:내용|대로)|알려\s?드리겠습니다|정리해\s?드리/gm, 1, '문서 본문이 아니므로 삭제'],
];

const ESSAY_ONLY_RULES = [
  ['C-1', 'S2', "기계적 병렬 '첫째/둘째/셋째'", /첫째|둘째|셋째/gm, 3, "'우선/이어서/마지막으로' 변주 또는 산문으로"],
  ['C-9', 'S2', "숫자 괄호 인덱싱 '1) 2) 3)'", /(?<!\d)\d\)\s/gm, 3, '본문에 녹이기'],
];

const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{1F000}-\u{1F2FF}\u{2600}-\u{27BF}\u{2B50}\u{2B55}\u{2705}\u{274C}\u{2714}\u{2716}\u{203C}\u{2049}\u{3030}\u{303D}\u{3297}\u{3299}\u{FE0F}]/gu;
const CONNECTIVE_COMMA_RE = /(?:하고|이고|되고|며|이며|지만|면서|아서|어서|해서|는데|인데|자)\s?,/;
const QUOTE_EMPHASIS_RE = /["“‘']([가-힣A-Za-z0-9 ]{1,12})["”’']/g;
const SPEECH_MARK_RE = /(?:라고|고)\s?(?:말|밝|설명|강조|주장|전|답|언급)/;
const EMDASH_RE = /\s?[—–]\s?/g;
const SENT_CONNECTIVE_RE = /^(?:또한|따라서|즉|나아가|아울러|게다가|더욱이|그러므로|한편|더불어|이에\s?따라)[,\s]/;
const SENT_META_RE = /^(?:이는|이\s?점에서|이\s?관점에서|이\s?말은)\s/;
// '아니라서'(이유 연결형)는 제외. 사람도 흔히 쓰는 수사이므로 '연쇄' 로 몰릴 때만 잡는다.
const ANTITHESIS_RE = /[가이]\s?아니라(?!서)\s|것은\s?아니다|인가,\s?\S{1,15}인가/g;
const PAREN_EN_RE = /[가-힣]+\s?\(([A-Za-z][A-Za-z .&/-]{1,40})\)/g;
const HEADING_COLON_RE = /^\s{0,3}#{1,6}\s+[^:\n]{2,40}[:：]\s+\S/;
const GEOTIDA_RE = /것(?:이다|입니다)[.!]?$/;
const ENDING_RE = /([가-힣]{2})[.!?]?$/;
const TIME_HORIZON_RE = /^(?:향후|앞으로|중장기적으로|장기적으로)[,\s]/;
const JEOK_CHAIN_RE = /[가-힣]{1,4}적\s[가-힣]{1,6}/g;

function firstSamples(re, sentences, n = 3) {
  const out = [];
  const probe = new RegExp(re.source, re.flags.replace('g', ''));
  for (const s of sentences) {
    if (probe.test(s)) {
      out.push(s.slice(0, 80));
      if (out.length >= n) break;
    }
  }
  return out;
}

function finding(id, severity, name, cnt, threshold, fix, samples = []) {
  return { id, severity, name, count: cnt, threshold, fix, samples };
}

export function analyze(text, genre = 'doc') {
  const raw = text;
  const clean = stripNoise(text);
  const sents = splitSentences(clean);
  const paras = paragraphs(clean);
  const findings = [];

  const rules = genre === 'essay' ? [...LEXICAL_RULES, ...ESSAY_ONLY_RULES] : [...LEXICAL_RULES];
  const body = sents.join('\n') + '\n';

  for (const [id, sev, name, re, thr, fix] of rules) {
    const n = count(re, body);
    if (n >= thr) findings.push(finding(id, sev, name, n, thr, fix, firstSamples(re, sents)));
  }

  // B-1 같은 영어 괄호 병기 반복
  const parenTerms = new Map();
  for (const m of clean.matchAll(PAREN_EN_RE)) {
    const k = m[1].trim().toLowerCase();
    parenTerms.set(k, (parenTerms.get(k) || 0) + 1);
  }
  const repeated = [...parenTerms].filter(([, v]) => v >= 2);
  if (repeated.length) {
    findings.push(finding('B-1', 'S2', '같은 영어 괄호 병기 반복', repeated.reduce((a, [, v]) => a + v, 0), 2,
      '첫 등장만 병기, 이후 한글만', repeated.slice(0, 3).map(([k, v]) => `(${k}) ×${v}`)));
  }

  // C-5 이모지 (장르 무관 — 업무 문서에서 이모지는 강한 티)
  const emojiN = count(EMOJI_RE, raw);
  if (emojiN >= 3) findings.push(finding('C-5', 'S1', '이모지 사용', emojiN, 3, '문서에서 전부 삭제'));

  // C-8 대구 연쇄: 한 문장에 2개 / 한 문단에 2문장+ / 문서 전체 3문장+
  const antiProbe = new RegExp(ANTITHESIS_RE.source);
  const anti = sents.filter(s => antiProbe.test(s));
  const chain = sents.filter(s => count(ANTITHESIS_RE, s) >= 2);
  const paraCluster = paras.some(p => splitSentences(p).filter(s => antiProbe.test(s)).length >= 2);
  if (chain.length || paraCluster || anti.length >= 3) {
    findings.push(finding('C-8', 'S1', "대구 연쇄 ('A가 아니라 B' / 'A인가, B인가' 몰림)", anti.length, 2,
      '한 번만 살리고 나머지는 비대칭 평서문·직접 단언으로',
      [...chain, ...anti.filter(a => !chain.includes(a))].slice(0, 3).map(s => s.slice(0, 80))));
  }

  // C-10 콜론 부제 헤딩 (essay 만)
  if (genre === 'essay') {
    const colonHeads = raw.split('\n').filter(l => HEADING_COLON_RE.test(l));
    if (colonHeads.length >= 2) {
      findings.push(finding('C-10', 'S2', "콜론 부제 헤딩 'X: Y' 반복", colonHeads.length, 2,
        '헤딩을 단일 명사구로', colonHeads.slice(0, 3).map(l => l.trim().slice(0, 60))));
    }
  }

  // C-11 연결어미 뒤 쉼표
  const cc = sents.filter(s => CONNECTIVE_COMMA_RE.test(s));
  if (sents.length && (cc.length >= 6 || (cc.length >= 3 && cc.length / sents.length >= 0.25))) {
    findings.push(finding('C-11', 'S1', '연결어미(-고/-며/-지만/-면서/-아서/-는데) 뒤 쉼표', cc.length, 3,
      '쉼표 제거 (KatFish 최강 분리 신호)', cc.slice(0, 3).map(s => s.slice(0, 80))));
  }

  // D-11 결말부 시간 지평
  if (sents.length) {
    const tail = sents.slice(Math.floor(sents.length * 0.7));
    const th = tail.filter(s => TIME_HORIZON_RE.test(s));
    if (th.length) {
      findings.push(finding('D-11', 'S2', "결말부 문두 '향후/앞으로/중장기적으로'", th.length, 1,
        '시간어 삭제 또는 실제 시점·조건으로', th.slice(0, 3).map(s => s.slice(0, 80))));
    }
  }

  // E-2 동일 종결어미 5문장+ 연속
  {
    let run = 1, best = 1, bestEnd = '', prev = null;
    for (const s of sents) {
      const m = s.match(ENDING_RE);
      const end = m ? m[1] : null;
      if (end && end === prev) { run += 1; if (run > best) { best = run; bestEnd = end; } }
      else run = 1;
      prev = end;
    }
    if (best >= 5) {
      findings.push(finding('E-2', 'S2', `동일 종결어미 '${bestEnd}' ${best}문장 연속`, best, 5,
        '종결어미 다양화 (~다/~았다/~인 것/명사형)'));
    }
  }

  // F-5 '~적 N' 체인
  const jeok = body.match(JEOK_CHAIN_RE) || [];
  if (jeok.length >= 6) {
    findings.push(finding('F-5', 'S2', "'~적 N' 추상 체인", jeok.length, 6,
      "'전략적 함의'→'전략 함의' 식으로 풀거나 명사+명사", jeok.slice(0, 4)));
  }

  // H-1 / H-3 문단 내 문두 접속사·메타 진입 3회+
  {
    let h1Max = 0, h3Max = 0, h1Sample = [];
    for (const p of paras) {
      const ps = splitSentences(p);
      const c1 = ps.filter(s => SENT_CONNECTIVE_RE.test(s));
      const c3 = ps.filter(s => SENT_META_RE.test(s));
      if (c1.length > h1Max) { h1Max = c1.length; h1Sample = c1.slice(0, 3).map(s => s.slice(0, 60)); }
      h3Max = Math.max(h3Max, c3.length);
    }
    if (h1Max >= 3) findings.push(finding('H-1', 'S2', '한 문단 내 문두 접속사 3회+ (또한/따라서/즉/나아가)', h1Max, 3, '그 문단에서 절반가량 삭제', h1Sample));
    if (h3Max >= 3) findings.push(finding('H-3', 'S2', "한 문단 내 '이는 ~' 메타 진입 3회+", h3Max, 3, '일부만 본 서술로 직진'));
  }

  // I-1 '것이다' 연속 3회+
  {
    let run = 0, best = 0;
    for (const s of sents) {
      if (GEOTIDA_RE.test(s)) { run += 1; best = Math.max(best, run); } else run = 0;
    }
    if (best >= 3) findings.push(finding('I-1', 'S1', "'~것이다' 종결 3문장+ 연속", best, 3, "일부만 확정 서술 '~다'로"));
  }

  // J-2 따옴표 강조 (발화 인용 제외)
  const qSents = sents.filter(s => count(QUOTE_EMPHASIS_RE, s) > 0 && !SPEECH_MARK_RE.test(s));
  const qN = qSents.reduce((a, s) => a + count(QUOTE_EMPHASIS_RE, s), 0);
  if (qN >= 5) findings.push(finding('J-2', 'S2', '따옴표 강조 5회+', qN, 5, '진짜 인용만 남기고 평어로', qSents.slice(0, 3).map(s => s.slice(0, 80))));

  // J-3 대시(—)
  const dashN = count(EMDASH_RE, body);
  if (dashN >= 3) findings.push(finding('J-3', 'S1', '대시(—/–) 부가 설명', dashN, 3, '쉼표·괄호·문장 분리로 (문서당 1~2회 이하)'));

  const stats = { sentences: sents.length, paragraphs: paras.length, hangul_chars: count(HANGUL_RE, raw), genre };
  const order = { S1: 0, S2: 1, S3: 2 };
  findings.sort((a, b) => (order[a.severity] - order[b.severity]) || a.id.localeCompare(b.id));
  return { findings, stats };
}

export function verdict(findings) {
  const s1 = findings.filter(f => f.severity === 'S1');
  const s2 = findings.filter(f => f.severity === 'S2');
  const failed = s1.length > 0 || s2.length >= 3;
  let grade;
  if (!findings.length) grade = 'A';
  else if (!s1.length && s2.length <= 2) grade = 'B';
  else if (s1.length <= 2) grade = 'C';
  else grade = 'D';
  return { failed, grade };
}

export function formatReport(findings, stats, path = '') {
  const { failed, grade } = verdict(findings);
  const lines = [`[humanize-ko] ${path || 'text'} — 문장 ${stats.sentences} / 등급 ${grade} / ${failed ? 'AI 티 발견' : '통과'}`];
  for (const f of findings) {
    lines.push(`  [${f.severity}] ${f.id} ${f.name} ×${f.count} → ${f.fix}`);
    for (const s of f.samples) lines.push(`        · ${s}`);
  }
  if (failed) lines.push('  → S1 항목은 전부, S2 는 지배 패턴 위주로 국소 수정하십시오. 내용·수치·고유명사는 건드리지 않습니다.');
  return lines.join('\n');
}

/** 하나의 텍스트를 검사해 {skipped, failed, grade, findings, stats, report} 를 돌려준다. */
export function check(text, { genre = 'doc', force = false, label = '' } = {}) {
  if (!force && !isKoreanDocument(stripNoise(text))) return { skipped: true, failed: false, grade: 'A', findings: [], stats: null, report: '' };
  const { findings, stats } = analyze(text, genre);
  const { failed, grade } = verdict(findings);
  return { skipped: false, failed, grade, findings, stats, report: formatReport(findings, stats, label) };
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

async function cli(argv) {
  const args = { path: null, text: null, genre: 'doc', json: false, quiet: false, force: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--text') args.text = argv[++i];
    else if (a === '--genre') args.genre = argv[++i];
    else if (a === '--json') args.json = true;
    else if (a === '--quiet') args.quiet = true;
    else if (a === '--force') args.force = true;
    else args.path = a;
  }
  let text;
  try {
    if (args.text !== null) text = args.text;
    else if (!args.path || args.path === '-') text = readFileSync(0, 'utf-8');
    else text = readFileSync(args.path, 'utf-8');
  } catch (e) {
    process.stderr.write(`error: ${e.message}\n`);
    return 3;
  }
  const r = check(text, { genre: args.genre, force: args.force, label: args.path || '' });
  if (r.skipped) {
    if (args.json) process.stdout.write(JSON.stringify({ skipped: true, reason: 'not a Korean document' }) + '\n');
    else if (!args.quiet) process.stdout.write('[humanize-ko] 한글 문서가 아니거나 너무 짧아 검사하지 않음\n');
    return 0;
  }
  if (args.json) process.stdout.write(JSON.stringify({ failed: r.failed, grade: r.grade, stats: r.stats, findings: r.findings }, null, 1) + '\n');
  else if (r.failed || !args.quiet) process.stdout.write(r.report + '\n');
  return r.failed ? 1 : 0;
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) cli(process.argv.slice(2)).then(code => process.exit(code));
