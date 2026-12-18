// 매뉴얼 원고(.md) → SAP 가이드 스타일 Word(.docx)
// 사용: node md2docx.js <원고.md> <출력.docx>
//   환경 변수 IMG_WIDTHS = 그림 폭 JSON 파일({"S05": 588, "<그림 대체 텍스트>": 560}), build.py 가 넘긴다
//   환경 변수 IMG_OVERRIDE = 자른 캡처 폴더(같은 파일 이름이 있으면 그것을 쓴다), build.py 가 넘긴다
// 원고 문법은 references/md-syntax.md 참고.
// SAP 스타일 요소: 표지(로고·보안 등급·문서 버전·제목·부제, 한 쪽) / 목차(다음 쪽, 점선 리더) /
//   장마다 새 쪽, 번호<탭>제목 머리글(장 20pt, 절 15pt) / 본문 9pt / 표는 가로선만(머리글 아래 굵은 선, 8pt) /
//   메모는 회색 상자에 파란 왼쪽 띠 / 꼬리글은 문서 제목·현재 장 / 보안 등급 / 쪽 번호
const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, Tab, Table, TableRow, TableCell, HeadingLevel,
  AlignmentType, WidthType, BorderStyle, ShadingType, LevelFormat, VerticalAlign, ImageRun,
  PageBreak, TableOfContents, Footer, PageNumber, SimpleField, TabStopType,
  HorizontalPositionRelativeFrom, VerticalPositionRelativeFrom, TextWrappingType,
} = require("docx");
const JSZip = require("jszip");

const src = process.argv[2];
const out = process.argv[3];
if (!src || !out) { console.error("usage: node md2docx.js <manual.md> <out.docx>"); process.exit(2); }
let md = fs.readFileSync(src, "utf8").split(/\r?\n/);
const base = path.dirname(path.resolve(src));
const WIDTHS = process.env.IMG_WIDTHS && fs.existsSync(process.env.IMG_WIDTHS)
  ? JSON.parse(fs.readFileSync(process.env.IMG_WIDTHS, "utf8")) : {};

// ---- 머리말(front matter): 원고 맨 위 --- ... --- 사이의 "키: 값" ----
const today = new Date().toISOString().slice(0, 10);
const META = { version: "1.0", date: today, security: "INTERNAL", logo: "sap", program: "" };
if (md[0] && md[0].trim() === "---") {
  const end = md.indexOf("---", 1);
  if (end > 0) {
    for (const l of md.slice(1, end)) {
      const m = l.match(/^\s*([A-Za-z_]+)\s*:\s*(.*?)\s*$/);
      if (m) META[m[1].toLowerCase()] = m[2].replace(/^["']|["']$/g, "");
    }
    md = md.slice(end + 1);
  }
}
let DOC_TITLE = META.title || "";           // 첫 "# " 줄이 있으면 그것으로 채운다
const SECURITY = META.security.toUpperCase(); // PUBLIC / INTERNAL / CONFIDENTIAL
const VERSION_LINE = `문서 버전: ${META.version} – ${META.date}`;
const AUTHOR_LINE = META.author ? `작성자: ${META.author}` : "";

// 영문·숫자는 Arial, 한글은 맑은 고딕 (SAP 원본의 BentonSans 대신)
const FONT = { ascii: "Arial", hAnsi: "Arial", eastAsia: "Malgun Gothic", cs: "Arial" };
const MONO = "Consolas";
const PAGE_W = 11906, PAGE_H = 16838, MARGIN = 1134, CONTENT_W = PAGE_W - 2 * MARGIN; // A4, 2cm 여백
const BLACK = "000000", CAPTION = "44546A", NOTE_BLUE = "469AD2", NOTE_FILL = "EBEBEB";
const DEFAULT_SHOT_W = 640, DEFAULT_FIG_W = 640;  // 본문 폭(약 17cm)에 맞춘 그림 기본 폭(px)

const RULE = { style: BorderStyle.SINGLE, size: 8, color: BLACK };        // 1pt 가로선
const HEAD_RULE = { style: BorderStyle.SINGLE, size: 18, color: BLACK };  // 머리글 아래 2.25pt
const THIN = { style: BorderStyle.SINGLE, size: 6, color: BLACK };
const NONE = { style: BorderStyle.NONE, size: 0, color: "auto" };
const NO_BORDERS = { top: NONE, bottom: NONE, left: NONE, right: NONE };
const NO_TBL_BORDERS = { ...NO_BORDERS, insideHorizontal: NONE, insideVertical: NONE };

const isComment = (l) => /^\s*<!--.*-->\s*$/.test(l) && !/^\s*<!-- (pagebreak|toc|nobreak) -->\s*$/.test(l);
const stripComments = (t) => t.replace(/<!--.*?-->/g, "").replace(/\s{2,}/g, " ").trim();

// 판정 신호등: 원고의 🔴🟡🟢는 SAP GUI 신호등과 같은 모양의 특수문자(빨강 ●, 노랑 ▲, 초록 ■)에 색을 입혀 넣는다
// 이모지를 그대로 두면 PDF·인쇄에서 흑백이 된다
// 세 기호의 크기를 맞추려고 맑은 고딕으로 쓴다(Arial의 ●는 ▲·■보다 작다)
const SYMBOL_FONT = { ascii: "Malgun Gothic", hAnsi: "Malgun Gothic", eastAsia: "Malgun Gothic", cs: "Malgun Gothic" };
const LIGHTS = {
  "\u{1F534}": { text: "●", color: "E02020" },
  "\u{1F7E1}": { text: "▲", color: "F0B400" },
  "\u{1F7E2}": { text: "■", color: "1E9E3C" },
};

function runs(text, opts = {}) {
  text = text.includes("<!--") ? stripComments(text) : text;
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\u{1F534}|\u{1F7E1}|\u{1F7E2})/gu).filter(Boolean);
  return parts.map((p) => {
    if (LIGHTS[p]) {
      return new TextRun({ text: LIGHTS[p].text, font: SYMBOL_FONT, size: opts.size || 18, color: LIGHTS[p].color });
    }
    if (p.startsWith("`") && p.endsWith("`")) {
      return new TextRun({ text: p.slice(1, -1), font: MONO, size: (opts.size || 18) - 1 });
    }
    if (p.startsWith("**") && p.endsWith("**")) {
      return new TextRun({ text: p.slice(2, -2), font: FONT, size: opts.size || 18, bold: true, color: opts.color });
    }
    return new TextRun({ text: p, font: FONT, size: opts.size || 18, bold: opts.bold, color: opts.color });
  });
}

// 문단: 원고에서 줄을 나눈 곳은 Word 줄바꿈(Shift+Enter)이 된다.
// 뒤 간격은 다음 블록이 목록·표·그림이면 붙이고(60) 아니면 한 줄 분량(220)
function para(lines, opts = {}) {
  const children = lines.flatMap((l, k) => (k ? [new TextRun({ text: "", break: 1, font: FONT, size: 18 }), ...runs(l, opts)] : runs(l, opts)));
  return new Paragraph({ children, keepLines: true, spacing: { before: 60, after: opts.attached ? 60 : 220, line: 276 }, ...opts.p });
}

// "1. 업무 흐름" → ["1", "업무 흐름"], "1.1 공임" → ["1.1", "공임"], "부록 A. 요약" → ["부록 A", "요약"], "B.1 탭1" → ["B.1", "탭1"]
function splitNumber(text) {
  let m = text.match(/^(\d+(?:\.\d+)*)\.?\s+(.+)$/);
  if (m) return [m[1], m[2]];
  m = text.match(/^(부록 [A-Z])\.?\s+(.+)$/);
  if (m) return [m[1], m[2]];
  m = text.match(/^([A-Z]\.\d+)\s+(.+)$/);
  if (m) return [m[1], m[2]];
  return [null, text];
}

// ## → Heading 1(장, 20pt, 새 쪽), ### → Heading 2(절, 15pt), #### → Heading 3. 번호<탭>제목 꼴
// <!-- nobreak --> 바로 뒤의 장은 새 쪽에서 시작하지 않는다 (예외용)
function heading(text, level, nobreak = false) {
  const [num, title] = splitNumber(text);
  const lv = { 2: HeadingLevel.HEADING_1, 3: HeadingLevel.HEADING_2 }[level] || HeadingLevel.HEADING_3;
  const hang = num && num.length > 3 ? 1500 : 851; // "부록 A"처럼 긴 번호는 들여쓰기를 넓힌다
  const children = num
    ? [new TextRun({ children: [num, new Tab(), title], font: FONT })]
    : [new TextRun({ text: title, font: FONT })];  // 번호 없는 장(문서 개요)은 왼쪽에 붙인다
  return new Paragraph({
    heading: lv, keepNext: true, keepLines: true, children,
    indent: num ? { left: hang, hanging: hang } : undefined,
    tabStops: num ? [{ type: TabStopType.LEFT, position: hang }] : undefined,
    spacing: level === 2 ? { before: nobreak ? 480 : 120, after: 320, line: 276 } : { before: 440, after: 200, line: 276 },
    pageBreakBefore: level === 2 && !nobreak,
  });
}

// 목록: 항목 사이는 촘촘히, 목록의 마지막 항목 뒤는 한 줄 분량을 띄운다.
// keep = 다음 항목과 같은 쪽(첫 항목, 끝에서 둘째 항목): 항목 하나만 쪽 끝이나 다음 쪽 첫머리에 홀로 남지 않게
function bullet(text, last = false, keep = false) {
  return new Paragraph({ children: runs(text), numbering: { reference: "bullets", level: 0 }, keepLines: true, keepNext: keep,
    spacing: { before: 30, after: last ? 220 : 30, line: 276 } });
}

function numbered(num, text, last = false, keep = false) {
  return new Paragraph({ children: [new TextRun({ text: num + ".", font: FONT, size: 18 }), new TextRun({ children: [new Tab()], font: FONT, size: 18 }), ...runs(text)],
    indent: { left: 341, hanging: 284 }, tabStops: [{ type: TabStopType.LEFT, position: 341 }], keepLines: true, keepNext: keep,
    spacing: { before: 40, after: last ? 220 : 40, line: 276 } });
}

// 목록 안에서의 위치. 작성 메모 주석 줄은 목록을 끊지 않는다
function listKeep(from, isItem) {
  let after = 0, j = from + 1;
  while (j < md.length && (isItem(md[j]) || isComment(md[j]))) { if (isItem(md[j])) after++; j++; }
  let before = 0; j = from - 1;
  while (j >= 0 && (isItem(md[j]) || isComment(md[j]))) { if (isItem(md[j])) before++; j--; }
  return (before === 0 && after >= 1) || after === 1;
}

// 다음 블록의 첫 줄 (빈 줄과 작성 메모 주석은 건너뛴다)
function nextLine(from) {
  let j = from;
  while (j < md.length && (md[j].trim() === "" || isComment(md[j]))) j++;
  return j < md.length ? md[j] : "";
}
function nextIndex(from) {
  let j = from;
  while (j < md.length && (md[j].trim() === "" || isComment(md[j]))) j++;
  return j;
}
const PLAIN = (l) => l.trim() !== "" && !/^(#{1,4} |- |\d+\. |\||```|!\[|> |<!--)/.test(l.trim());

function codeBlock(lines) {
  return lines.map((l) => new Paragraph({
    children: [new TextRun({ text: l.length ? l : " ", font: MONO, size: 16 })],
    spacing: { before: 0, after: 0, line: 240 }, keepNext: true, keepLines: true,
    shading: { type: ShadingType.CLEAR, fill: "F3F3F3", color: "auto" }, indent: { left: 200 },
  }));
}

// SAP 메모 상자(SAP_Note): 회색 바탕, 왼쪽 파란 띠, "참고" 굵게
function note(text) {
  const cell = new TableCell({
    width: { size: CONTENT_W, type: WidthType.DXA },
    shading: { type: ShadingType.CLEAR, fill: NOTE_FILL, color: "auto" },
    borders: { top: THIN, bottom: THIN, right: THIN, left: { style: BorderStyle.SINGLE, size: 24, color: NOTE_BLUE } },
    margins: { top: 80, bottom: 80, left: 140, right: 140 },
    children: [new Paragraph({ spacing: { before: 0, after: 0, line: 264 },
      children: [new TextRun({ text: "참고 ", font: FONT, size: 18, bold: true }), ...runs(text)] })],
  });
  return [new Table({ width: { size: CONTENT_W, type: WidthType.DXA }, columnWidths: [CONTENT_W], rows: [new TableRow({ cantSplit: true, children: [cell] })] }),
    new Paragraph({ spacing: { before: 0, after: 60 } })];
}

function pngSize(buf) { return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) }; }
// JPEG 는 SOF 마커에서 크기를 읽는다. JPEG 그대로 넣으면 Word 가 PDF 로 바꿀 때 다시 압축하지 않는다
function isJpeg(buf) { return buf[0] === 0xff && buf[1] === 0xd8; }
function jpegSize(buf) {
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xff) { i++; continue; }
    const m = buf[i + 1];
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { w: buf.readUInt16BE(i + 7), h: buf.readUInt16BE(i + 5) };
    i += 2 + buf.readUInt16BE(i + 2);
  }
  throw new Error("JPEG 크기를 읽지 못함");
}

// 그림 + 캡션(첫 줄 굵게 "그림 Sxx. 제목" 또는 대체 텍스트, 둘째 줄 설명). SAP 캡션 색(text2)
function image(alt, file, caption, maxW, desc = "") {
  const ov = process.env.IMG_OVERRIDE ? path.join(process.env.IMG_OVERRIDE, path.basename(file)) : "";
  const buf = fs.readFileSync(ov && fs.existsSync(ov) ? ov : path.resolve(base, file));
  const jpg = isJpeg(buf);
  const { w, h } = jpg ? jpegSize(buf) : pngSize(buf);
  const width = maxW, height = Math.round((maxW * h) / w);
  const cap = [new TextRun({ text: caption || alt, font: FONT, size: 17, bold: true, color: CAPTION })];
  if (desc) cap.push(new TextRun({ text: desc, font: FONT, size: 16, color: CAPTION, break: 1 }));
  return [
    new Paragraph({ alignment: AlignmentType.LEFT, spacing: { before: 60, after: 60 }, keepNext: true, keepLines: true,
      children: [new ImageRun({ type: jpg ? "jpg" : "png", data: buf, transformation: { width, height } })] }),
    new Paragraph({ alignment: AlignmentType.LEFT, spacing: { before: 0, after: 200, line: 260 }, keepLines: true, children: cap }),
  ];
}

// > 스크린샷 S03 (screens/a.png[, 폭][, crop=0.58]): 제목. 설명
// 파일이 있으면 그림 + 두 줄 캡션, 없으면 찍을 화면을 적은 회색 자리 상자
function screenshot(id, inside, desc) {
  const parts = inside.split(",").map((s) => s.trim());
  const file = parts[0];
  const inlineW = parts.slice(1).map((s) => parseInt(s, 10)).find((n) => Number.isFinite(n));
  const p = path.resolve(base, file);
  if (fs.existsSync(p)) {
    const m = desc.match(/^(.+?)\.\s+(.+)$/);
    const title = (m ? m[1] : desc).replace(/\.$/, "");
    const rest = m ? m[2] : "";
    const w = WIDTHS[id] || inlineW || DEFAULT_SHOT_W;
    return image(desc, file, `그림 ${id}. ${title}`, w, rest);
  }
  const box = { style: BorderStyle.DASHED, size: 8, color: "8C8C8C" };
  return [new Paragraph({
    children: [
      new TextRun({ text: `[스크린샷 ${id} 자리]  `, font: FONT, size: 18, bold: true, color: "595959" }),
      new TextRun({ text: `파일 ${file}`, font: MONO, size: 16, color: "595959" }),
      new TextRun({ text: `찍을 화면: ${desc}`, font: FONT, size: 17, color: "595959", break: 1 }),
    ],
    alignment: AlignmentType.LEFT, spacing: { before: 80, after: 160, line: 260 },
    shading: { type: ShadingType.CLEAR, fill: "EDEDED", color: "auto" },
    border: { top: box, bottom: box, left: box, right: box },
    indent: { left: 120, right: 120 }, keepLines: true,
  }), new Paragraph({ style: "Spacer" })];
}

function splitRow(line) {
  line = line.includes("<!--") ? line.replace(/<!--.*?-->/g, "") : line;
  return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
}

// 글자 폭 추정(DXA, 8pt 기준): 한글 170, 영문·숫자 95, 공백 55, 그 밖 100
function textWidth(s) {
  let w = 0;
  for (const ch of s.replace(/`|\*\*/g, "")) {
    if (/[ᄀ-ᇿ㄰-㆏가-힯一-鿿]/.test(ch)) w += 170;
    else if (/[A-Za-z0-9]/.test(ch)) w += 95;
    else if (ch === " ") w += 55;
    else w += 100;
  }
  return w;
}

// 열 폭: 가장 긴 셀의 자연 폭을 기준으로 잡고, 본문 폭을 넘으면 긴 열만 줄인다.
// 짧은 열(구분·순서·담당 등)은 내용 폭 그대로 두어 표가 본문 안에서 균형 있게 보이게 한다.
// 줄어든 긴 열은 최소 2700 을 보장해 낱말마다 줄이 바뀌지 않게 한다
function colWidths(rows) {
  const n = Math.max(...rows.map((r) => r.length));
  const nat = Array(n).fill(0);
  rows.forEach((r) => r.forEach((c, i) => { nat[i] = Math.max(nat[i], textWidth(c) + 200); }));
  const MIN = 800, SHORT = 2100, FLEX_MIN = 2700;
  for (let i = 0; i < n; i++) nat[i] = Math.max(nat[i], MIN);
  const total = nat.reduce((a, b) => a + b, 0);
  if (total <= CONTENT_W) return nat;
  const fixedSum = nat.filter((w) => w <= SHORT).reduce((a, b) => a + b, 0);
  const flexSum = total - fixedSum;
  const avail = CONTENT_W - fixedSum;
  if (flexSum <= 0 || avail < 1400 * nat.filter((w) => w > SHORT).length) {
    return nat.map((w) => Math.floor((w * CONTENT_W) / total));
  }
  const outW = nat.map((w) => (w <= SHORT ? w : Math.floor((w * avail) / flexSum)));
  for (let i = 0; i < n; i++) {
    const floor = Math.min(nat[i], FLEX_MIN);
    if (nat[i] > SHORT && outW[i] < floor) {
      const need = floor - outW[i];
      const big = outW.indexOf(Math.max(...outW));
      if (big !== i && outW[big] - need >= FLEX_MIN) { outW[big] -= need; outW[i] = floor; }
    }
  }
  return outW;
}

// SAP 표준 표(SAP_StandardTable): 세로선 없음, 행 사이 1pt 가로선, 머리글 행 아래 2.25pt 선, 바탕색 없음, 8pt
// 쪽 사이 분리: 4행 이하는 통째로, 그 밖은 머리글 행을 첫 행과, 마지막 두 행을 서로 묶는다
function table(rows, keepLast = false) {
  const widths = colWidths(rows);
  const tableW = widths.reduce((a, b) => a + b, 0);
  const small = rows.length <= 4;
  const keepRow = (k) => (k === rows.length - 1 ? keepLast : small ? true : (k === 0 || k === rows.length - 2));
  const mk = (cells, k, keep) => new TableRow({
    tableHeader: k === 0, cantSplit: true,
    children: widths.map((wd, i) => new TableCell({
      width: { size: wd, type: WidthType.DXA },
      borders: { top: NONE, left: NONE, right: NONE, bottom: k === 0 ? HEAD_RULE : RULE },
      verticalAlign: VerticalAlign.CENTER,
      margins: { top: 40, bottom: 40, left: 57, right: 57 },
      children: [new Paragraph({ children: runs(cells[i] || "", { size: 16, bold: k === 0 }), spacing: { before: 0, after: 0, line: 240 }, keepNext: keep })],
    })),
  });
  return new Table({ width: { size: tableW, type: WidthType.DXA }, columnWidths: widths,
    rows: rows.map((r, k) => mk(r, k, keepRow(k))) });
}

// 표지: 로고 왼쪽 위(쪽 왼쪽 1cm·위 1.5cm, 폭 3.2cm), 쪽 위 10.5cm부터 글 블록
// (보안 등급 / 문서 버전 / 제목 22pt 굵게 / 부제 14pt 굵게, 쪽 왼쪽 가장자리에서 1cm). 사진·가로선 없음. 목차는 다음 쪽
function logoPath() {
  const v = (META.logo || "").trim();
  if (!v || v.toLowerCase() === "none") return null;
  if (v.toLowerCase() === "sap") return path.join(__dirname, "..", "assets", "sap_logo.png");
  const p = path.resolve(base, v);
  return fs.existsSync(p) ? p : null;
}
function cover(title, subtitle) {
  const line = (text, size, extra = {}) => new TextRun({ text, font: FONT, size, ...extra });
  const spacerChildren = [];
  const LOGO = logoPath();
  if (LOGO && fs.existsSync(LOGO)) {
    const buf = fs.readFileSync(LOGO);
    const { w: lw, h: lh } = pngSize(buf);
    const wcm = 3.2, hcm = (wcm * lh) / lw, EMU = 360000;
    spacerChildren.push(new ImageRun({ type: "png", data: buf, transformation: { width: Math.round(wcm / 2.54 * 96), height: Math.round(hcm / 2.54 * 96) },
      floating: { horizontalPosition: { relative: HorizontalPositionRelativeFrom.PAGE, offset: Math.round(1.0 * EMU) },
                  verticalPosition: { relative: VerticalPositionRelativeFrom.PAGE, offset: Math.round(1.5 * EMU) },
                  wrap: { type: TextWrappingType.NONE }, behindDocument: false, allowOverlap: true, lockAnchor: true } }));
  }
  const spacer = Math.round((10.5 - MARGIN / 567) * 567); // 쪽 위 10.5cm 까지 (위 여백 제외, DXA)
  const ind = { left: -567 };                              // 쪽 왼쪽 가장자리에서 1cm
  return [
    new Paragraph({ spacing: { before: 0, after: 0, line: spacer, lineRule: "exact" }, children: spacerChildren }),
    new Paragraph({ indent: ind, spacing: { before: 0, after: 60 }, children: [line(SECURITY, 20, { bold: true, characterSpacing: 20 })] }),
    new Paragraph({ indent: ind, spacing: { before: 0, after: AUTHOR_LINE ? 60 : 700 }, children: [line(VERSION_LINE, 20)] }),
    ...(AUTHOR_LINE ? [new Paragraph({ indent: ind, spacing: { before: 0, after: 700 }, children: [line(AUTHOR_LINE, 20)] })] : []),
    new Paragraph({ indent: ind, spacing: { before: 0, after: 80 }, children: [line(title, 44, { bold: true })] }),
    new Paragraph({ indent: ind, spacing: { before: 0, after: 0 }, children: [line(subtitle || "", 28, { bold: true })] }),
  ];
}

// 꼬리글: 왼쪽 문서 제목 + 현재 장, 오른쪽 보안 등급, 쪽 번호. 표지에는 꼬리글이 없다
// 현재 장은 STYLEREF 필드. 한국어 Word 는 스타일 이름이 "제목 1"이라 영어 "Heading 1"로 쓰면 오류 문구가 나온다
function footer() {
  const P = (children, align = AlignmentType.LEFT) => new Paragraph({ style: "FooterSmall", alignment: align, children });
  const cell = (w, children, align) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders: NO_BORDERS,
    verticalAlign: VerticalAlign.BOTTOM, margins: { top: 0, bottom: 0, left: 0, right: 0 }, children: children.map((c) => P(c, align)) });
  const widths = [6400, 2400, CONTENT_W - 8800];
  const styleName = process.env.HEADING1_NAME || "제목 1";
  const tbl = new Table({ width: { size: CONTENT_W, type: WidthType.DXA }, columnWidths: widths, borders: NO_TBL_BORDERS, rows: [new TableRow({ children: [
    cell(widths[0], [[new TextRun({ text: DOC_TITLE })], [new SimpleField(` STYLEREF "${styleName}" \\* MERGEFORMAT `, " ")]]),
    cell(widths[1], [[new TextRun({ text: SECURITY, characterSpacing: 12 })]], AlignmentType.RIGHT),
    cell(widths[2], [[new TextRun({ children: [PageNumber.CURRENT] })]], AlignmentType.RIGHT),
  ] })] });
  return new Footer({ children: [tbl] });
}

const children = [];
let i = 0;
let titleDone = false;
let nobreak = false;
while (i < md.length) {
  const line = md[i];
  const t = line.trim();
  if (t === "<!-- pagebreak -->") { children.push(new Paragraph({ children: [new PageBreak()] })); i++; continue; }
  if (t === "<!-- nobreak -->") { nobreak = true; i++; continue; }
  if (t === "<!-- toc -->") { children.push(new TableOfContents("목차", { hyperlink: true, headingStyleRange: "1-2" })); i++; continue; }
  if (/^<!--.*-->$/.test(t)) { i++; continue; } // 그 밖의 주석은 무시
  if (line.startsWith("```")) {
    const buf = [];
    i++;
    while (i < md.length && !md[i].startsWith("```")) { buf.push(md[i]); i++; }
    i++;
    children.push(...codeBlock(buf));
    children.push(new Paragraph({ style: "Spacer" }));
    continue;
  }
  if (/^# /.test(line) && !titleDone) {
    titleDone = true;
    const title = line.replace(/^# /, "").trim();
    if (!DOC_TITLE) DOC_TITLE = title;
    i++;
    while (i < md.length && md[i].trim() === "") i++;
    let subtitle = META.subtitle || "";
    if (i < md.length && !/^(#|\||-|<!--|>|!\[)/.test(md[i].trim())) { if (!subtitle) subtitle = md[i].trim(); i++; }
    children.push(...cover(title, subtitle));
    continue;
  }
  if (/^#{2,4} /.test(line)) {
    const level = line.match(/^(#+) /)[1].length;
    const text = line.replace(/^#+ /, "").trim();
    if (text === "목차") {
      // 목차 제목은 머리글 스타일을 쓰지 않아 목차 안에 자기 자신이 들어가지 않는다
      children.push(new Paragraph({ spacing: { before: 120, after: 400 }, keepNext: true, children: [new TextRun({ text, font: FONT, size: 40, bold: true })] }));
    } else {
      children.push(heading(text, level, nobreak));
    }
    nobreak = false;
    i++; continue;
  }
  if (t.startsWith("|")) {
    const rows = [];
    while (i < md.length && md[i].trim().startsWith("|")) {
      const cells = splitRow(md[i]);
      if (!cells.every((c) => /^:?-+:?$/.test(c))) rows.push(cells);
      i++;
    }
    // 표 뒤 짧은 문단(2줄 이하, 표의 보충 설명)은 표와 떨어지지 않게 한다.
    // 그 문단 바로 다음이 목록·표·코드·그림이면 다음 블록의 소개 문단이므로 묶지 않는다.
    // 묶으면 앞 표 마지막 행 + 소개 문단 + 다음 표(4행 이하는 통째)가 한 덩어리가 되어 앞 표가 쪽 끝에서 끊긴다
    let keepLast = false;
    const j = nextIndex(i);
    if (j < md.length && PLAIN(md[j])) {
      let n = 0, k = j;
      while (k < md.length && PLAIN(md[k])) { n++; k++; }
      const introOfNext = /^(- |\d+\. |\||```|!\[|> )/.test(nextLine(k).trim());
      keepLast = n <= 2 && !introOfNext;
    }
    children.push(table(rows, keepLast));
    children.push(new Paragraph({ style: "Spacer", keepNext: keepLast }));
    continue;
  }
  if (line.startsWith("- ")) {
    const isB = (l) => l.startsWith("- ");
    children.push(bullet(line.slice(2), !isB(nextLine(i + 1)), listKeep(i, isB))); i++; continue;
  }
  const nm = line.match(/^(\d+)\. (.*)$/);
  if (nm) {
    const isN = (l) => /^\d+\. /.test(l);
    children.push(numbered(nm[1], nm[2], !isN(nextLine(i + 1)), listKeep(i, isN))); i++; continue;
  }
  const sc = line.match(/^> 스크린샷 (S\d+) \((.+?)\): (.*)$/);
  if (sc) { children.push(...screenshot(sc[1], sc[2], sc[3])); i++; continue; }
  if (line.startsWith("> ")) { children.push(...note(line.slice(2))); i++; continue; }
  const im = line.match(/^!\[(.*?)\]\((.*?)\)\s*$/);
  if (im) {
    const [file, wHint] = im[2].split(",").map((s) => s.trim());
    children.push(...image(im[1], file, im[1], WIDTHS[im[1]] || parseInt(wHint, 10) || DEFAULT_FIG_W)); i++; continue;
  }
  if (t === "") { i++; continue; }
  const buf = [line];
  i++;
  while (i < md.length && md[i].trim() !== "" && (isComment(md[i]) || !/^(#{1,4} |- |\d+\. |\||```|!\[|> |<!--)/.test(md[i].trim()))) {
    if (!isComment(md[i])) buf.push(md[i]);
    i++;
  }
  // 다음 블록이 목록·표·코드·그림이면 소개 문단이므로 붙인다.
  // 그림·표 앞의 소개 문단은 그 그림·표(표는 첫 행)와 같은 쪽에 둔다: 제목과 소개 글만 쪽 끝에 남고 내용이 다음 쪽으로 가지 않게
  const nx = nextLine(i);
  const attached = /^(- |\d+\. |\||```|!\[|> )/.test(nx);
  const beforeFigure = /^(!\[|> 스크린샷 |\|)/.test(nx);
  children.push(para(buf.map((l) => l.trim()), { attached, ...(beforeFigure ? { p: { keepNext: true } } : {}) }));
}

const doc = new Document({
  creator: META.author || META.program || "sap-guide-docx",
  title: DOC_TITLE,
  features: { updateFields: true },
  styles: {
    default: { document: { run: { font: FONT, size: 18, color: BLACK }, paragraph: { spacing: { before: 60, after: 60, line: 276 } } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { size: 40, bold: true, font: FONT, color: BLACK }, paragraph: { outlineLevel: 0, keepNext: true, keepLines: true } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { size: 30, bold: true, font: FONT, color: BLACK }, paragraph: { outlineLevel: 1, keepNext: true, keepLines: true } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true, run: { size: 22, bold: true, font: FONT, color: BLACK }, paragraph: { outlineLevel: 2, keepNext: true, keepLines: true } },
      // 목차: 번호 칸 640("부록 A"까지 들어감), 장 항목 굵게. 점선 리더 오른쪽 탭은 아래에서 styles.xml 에 덧붙인다
      { id: "TOC1", name: "toc 1", basedOn: "Normal", next: "Normal", run: { size: 18, font: FONT, bold: true }, paragraph: { spacing: { before: 200, after: 0, line: 264 }, indent: { left: 640, hanging: 640 }, leftTabStop: 640, keepNext: true } },
      { id: "TOC2", name: "toc 2", basedOn: "Normal", next: "Normal", run: { size: 18, font: FONT }, paragraph: { spacing: { before: 0, after: 0, line: 264 }, indent: { left: 640, hanging: 640 }, leftTabStop: 640 } },
      { id: "FooterSmall", name: "Footer Small", basedOn: "Normal", run: { size: 14, font: FONT, color: BLACK }, paragraph: { spacing: { before: 0, after: 0, line: 200 } } },
      // 표·코드 뒤 간격: 2pt 높이 빈 문단 + 뒤 간격 (본문 한 줄을 차지하지 않는다)
      { id: "Spacer", name: "Spacer", basedOn: "Normal", run: { size: 4 }, paragraph: { spacing: { before: 0, after: 200, line: 240 } } },
    ],
  },
  numbering: {
    config: [{ reference: "bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 341, hanging: 284 } } } }] }],
  },
  sections: [{
    properties: { page: { size: { width: PAGE_W, height: PAGE_H }, margin: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN, footer: 560 } }, titlePage: true },
    footers: { default: footer(), first: new Footer({ children: [new Paragraph({ spacing: { before: 0, after: 0 } })] }) },
    children,
  }],
});

// docx 라이브러리 스타일에는 탭 리더를 줄 수 없어, 만든 파일의 styles.xml 에서 목차 스타일(TOC1·TOC2) 탭 묶음에
// 점선 리더 오른쪽 탭을 덧붙인다 (SAP 가이드 목차처럼 "제목 ....... 쪽 번호")
Packer.toBuffer(doc).then(async (buf) => {
  const zip = await JSZip.loadAsync(buf);
  let st = await zip.file("word/styles.xml").async("string");
  const tocTabs = '<w:tabs><w:tab w:val="left" w:pos="640"/></w:tabs>';
  st = st.split(tocTabs).join('<w:tabs><w:tab w:val="left" w:pos="640"/><w:tab w:val="right" w:leader="dot" w:pos="' + CONTENT_W + '"/></w:tabs>');
  zip.file("word/styles.xml", st);
  const patched = await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
  fs.writeFileSync(out, patched);
  console.log("written", out, patched.length, "bytes,", children.length, "blocks");
});
