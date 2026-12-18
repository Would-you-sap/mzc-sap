"""매뉴얼 원고(.md)를 SAP 가이드 스타일 Word 로 만들고 쪽 배치를 점검한다.

사용:
  python build.py <원고.md> [--out 결과.docx] [--work 작업폴더] [--once] [--width 키=폭 ...] [--dpi 55]

하는 일:
  1. 원고의 스크린샷 줄에 crop= 이 있으면 그 캡처를 잘라 작업폴더/crop 에 둔다 (원본은 그대로)
  2. md2docx.js 로 docx 를 만들고 Word(COM)로 필드·목차를 갱신해 저장하고 PDF 로 내보낸다
  3. PDF 에서 쪽마다 끝 여백을 재고, 큰 여백 다음 쪽 첫머리로 밀린 그림이 있으면 그 그림 폭을 8%씩 줄여 다시 만든다
     (--once 이면 줄이지 않고 한 번만 만든다). 줄여도 여백이 줄지 않으면 되돌린다
  4. 결과 docx 를 --out(기본: 원고 옆 같은 이름 .docx)으로 복사하고, 쪽 PNG 를 작업폴더/pages 에 그린다
  5. 쪽별 끝 여백·첫 블록·그림 위치를 출력한다

그림 폭은 작업폴더/widths.json 에 남아 다음 빌드에도 쓰인다. --width S07=490 처럼 직접 정할 수 있다.
필요한 것: Windows + Microsoft Word, Node.js, Python 패키지 pymupdf·Pillow.
"""
import sys, os, re, json, shutil, subprocess, argparse, tempfile, hashlib
sys.stdout.reconfigure(encoding="utf-8")

HERE = os.path.dirname(os.path.abspath(__file__))
CM = 72 / 2.54
MARGIN = 2 * CM
STEP = 0.92
MIN_SHOT, MIN_FIG = 520, 500  # 자동 축소의 하한(px). 이보다 작게는 줄이지 않는다 (한눈에 보여야 한다)

ap = argparse.ArgumentParser()
ap.add_argument("md")
ap.add_argument("--out")
ap.add_argument("--work")
ap.add_argument("--once", action="store_true", help="쪽 맞춤 반복 없이 한 번만 만든다")
ap.add_argument("--width", action="append", default=[], help="그림 폭 지정 (키=px). 키는 S03 같은 스크린샷 번호나 그림 대체 텍스트")
ap.add_argument("--reset-widths", action="store_true", help="저장된 그림 폭을 지우고 시작한다")
ap.add_argument("--dpi", type=int, default=55, help="쪽 PNG 해상도")
args = ap.parse_args()

MD = os.path.abspath(args.md)
stem = os.path.splitext(os.path.basename(MD))[0]
OUT = os.path.abspath(args.out) if args.out else os.path.join(os.path.dirname(MD), stem + ".docx")
WORK = os.path.abspath(args.work) if args.work else os.path.join(os.path.dirname(MD), ".build", stem)
os.makedirs(WORK, exist_ok=True)
CROP = os.path.join(WORK, "crop")
PAGES = os.path.join(WORK, "pages")
WJ = os.path.join(WORK, "widths.json")
# Word COM 은 한글이 섞인 경로에서 PDF 내보내기가 실패한 적이 있어 ASCII 임시 폴더(%TEMP%\sap-guide-docx-xxxx)에서
# 변환하고 끝나면 지운다
TMP = os.path.join(tempfile.gettempdir(), "sap-guide-docx-" + hashlib.md5(MD.encode("utf-8")).hexdigest()[:8])
os.makedirs(TMP, exist_ok=True)
DOCX, PDF = os.path.join(TMP, "manual.docx"), os.path.join(TMP, "manual.pdf")

# ---- 의존성 ----
if not os.path.isdir(os.path.join(HERE, "node_modules", "docx")) or not os.path.isdir(os.path.join(HERE, "node_modules", "jszip")):
    print("node 패키지 설치 (처음 한 번)")
    subprocess.run("npm install --no-audit --no-fund", cwd=HERE, shell=True, check=True)
import pymupdf
from PIL import Image

text = open(MD, encoding="utf-8").read()
base = os.path.dirname(MD)

# ---- 원고에서 그림 목록 ----
SHOT_RE = re.compile(r"^> 스크린샷 (S\d+) \((.+?)\): (.*)$", re.M)
FIG_RE = re.compile(r"^!\[(.*?)\]\((.*?)\)\s*$", re.M)
shots = {}  # id -> (파일, 원고 폭, crop, hcrop)
for sid, inside, _ in SHOT_RE.findall(text):
    parts = [p.strip() for p in inside.split(",")]
    w = next((int(p) for p in parts[1:] if p.isdigit()), None)
    crop = next((p.split("=", 1)[1] for p in parts[1:] if p.startswith("crop=")), None)
    hcrop = next((p.split("=", 1)[1] for p in parts[1:] if p.startswith("hcrop=")), None)
    shots[sid] = (parts[0], w, crop, hcrop)
figures = {alt: (f.split(",")[0].strip(), next((int(x) for x in f.split(",")[1:] if x.strip().isdigit()), None)) for alt, f in FIG_RE.findall(text)}

# ---- 1. 캡처 자르기 ----
os.makedirs(CROP, exist_ok=True)
for f in os.listdir(CROP):
    os.remove(os.path.join(CROP, f))
def span(v):
    if not v:
        return 0.0, 1.0
    if "-" in v:
        a, b = (float(x) for x in v.split("-"))
        return a, b
    return 0.0, float(v)

for sid, (f, _, crop, hcrop) in shots.items():
    p = os.path.join(base, f)
    if not (crop or hcrop) or not os.path.exists(p):
        continue
    top, bot = span(crop)
    left, right = span(hcrop)
    im = Image.open(p)
    w, h = im.size
    # 픽셀을 옮기지 않고 잘라내기만 한다(다시 그리면 Word 가 PDF 에서 JPEG 로 바꾼다)
    out = im.crop((int(w * left), int(h * top), int(w * right), int(h * bot)))
    if f.lower().endswith((".jpg", ".jpeg")):
        out.convert("RGB").save(os.path.join(CROP, os.path.basename(f)), "JPEG", quality=95)
    else:
        out.save(os.path.join(CROP, os.path.basename(f)), "PNG", optimize=True)
    print(f"자름 {sid}: 위 {top:.2f} ~ {bot:.2f}, 왼쪽 {left:.2f} ~ {right:.2f}")

# ---- 그림 폭 ----
widths = {} if args.reset_widths or not os.path.exists(WJ) else json.load(open(WJ, encoding="utf-8"))
for kv in args.width:
    k, v = kv.rsplit("=", 1)
    widths[k.strip()] = int(v)

def default_width(key):
    if key in shots:
        return shots[key][1] or 640
    if key in figures:
        return figures[key][1] or 640
    return 640

nbuild = 0
def build():
    global nbuild
    nbuild += 1
    print(f"빌드 {nbuild}: docx 생성 → Word 필드 갱신·PDF 변환 중…", flush=True)
    json.dump(widths, open(WJ, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    env = dict(os.environ, IMG_WIDTHS=WJ, IMG_OVERRIDE=CROP)
    r = subprocess.run(["node", os.path.join(HERE, "md2docx.js"), MD, DOCX], env=env, cwd=HERE, capture_output=True, text=True, encoding="utf-8")
    if r.returncode != 0:
        print(r.stdout, r.stderr)
        sys.exit("md2docx 실패")
    if os.path.exists(PDF):
        os.remove(PDF)
    d, p = DOCX.replace("\\", "/"), PDF.replace("\\", "/")
    ps = (f"$w = New-Object -ComObject Word.Application; $w.Visible = $false; $d = $w.Documents.Open('{d}'); "
          f"$d.Fields.Update() | Out-Null; foreach ($t in $d.TablesOfContents) {{ $t.Update() | Out-Null }}; "
          f"$d.Save(); $d.ExportAsFixedFormat('{p}', 17); $d.Close(0); $w.Quit()")
    r = subprocess.run(["powershell", "-NoProfile", "-Command", ps], capture_output=True, text=True)
    if r.returncode != 0 or not os.path.exists(PDF):
        print(r.stdout, r.stderr)
        sys.exit("Word 변환 실패 (Word 설치·열린 대화상자 확인)")

def analyze():
    doc = pymupdf.open(PDF)
    pages = []
    for i, pg in enumerate(doc):
        h = pg.rect.height
        bottom, first_img_top, caption, items = 0, None, None, []
        for b in pg.get_text("blocks"):
            x0, y0, x1, y1, txt = b[:5]
            if y0 > h - MARGIN:  # 꼬리글
                continue
            bottom = max(bottom, y1)
            items.append((y0, y1, txt.strip().replace("\n", " ")))
            m = re.search(r"그림 (S\d+)\.", txt)
            if m and caption is None:
                caption = m.group(1)
            if caption is None and txt.strip() in figures:
                caption = txt.strip()
        for im in pg.get_image_info():
            x0, y0, x1, y1 = im["bbox"]
            bottom = max(bottom, y1)
            items.append((y0, y1, "[그림]"))
            if first_img_top is None or y0 < first_img_top:
                first_img_top = y0
        # 장 시작 = 쪽 맨 위 글자가 18pt 이상(장 제목 20pt, 목차 제목 20pt)
        spans = [s for b in pg.get_text("dict")["blocks"] for l in b.get("lines", []) for s in l["spans"] if s["text"].strip() and s["bbox"][1] < h - MARGIN]
        top_span = min(spans, key=lambda s: s["bbox"][1]) if spans else None
        chapter = bool(top_span and top_span["size"] >= 18 and top_span["bbox"][1] < MARGIN + 2 * CM)
        # 쪽 요약용: 장·절 제목(13pt 이상 줄), 캡션 첫 줄, 그림 위치를 위에서부터. 같은 높이의 번호와 제목은 한 줄로 합친다
        lines = []
        for b in pg.get_text("dict")["blocks"]:
            for l in b.get("lines", []):
                sp = [x for x in l["spans"] if x["text"].strip()]
                if sp and l["bbox"][1] < h - MARGIN:
                    txt = " ".join(pg.get_textbox(pymupdf.Rect(l["bbox"])).split())
                    lines.append((round(l["bbox"][1]), l["bbox"][0], txt, max(x["size"] for x in sp)))
        marks = [(y, x, t) for y, x, t, sz in lines if sz >= 13]
        # 머리글 번호("3.1")는 제목과 다른 줄로 읽힐 때가 있어 가장 가까운 제목 앞에 붙인다
        nums = [m for m in marks if re.fullmatch(r"(\d+(\.\d+)*|[A-Z]\.\d+)", m[2])]
        titles = [m for m in marks if m not in nums]
        for ny, nx, nt in nums:
            near = min(titles, key=lambda m: abs(m[0] - ny), default=None)
            if near and abs(near[0] - ny) <= 8 and not near[2].startswith(nt + " "):
                titles[titles.index(near)] = (near[0], near[1], f"{nt} {near[2]}")
            elif not near or abs(near[0] - ny) > 8:
                titles.append((ny, nx, nt))
        marks = titles
        marks += [(round(y0), 0, t) for y0, _, t in items if re.match(r"^그림 S\d+\.", t) or t == "[그림]"]
        merged = []
        for y, x, t in sorted(marks, key=lambda m: (m[0] // 4, m[1])):
            if merged and abs(merged[-1][0] - y) <= 3 and not t.startswith(("그림", "[그림]")) and not merged[-1][1].startswith(("그림", "[그림]")):
                merged[-1] = (merged[-1][0], merged[-1][1] + " " + t)
            else:
                merged.append((y, t))
        items.sort()
        pages.append({"n": i + 1, "gap_cm": round((h - MARGIN - bottom) / CM, 1),
                      "img_top_cm": None if first_img_top is None else round((first_img_top - MARGIN) / CM, 1),
                      "caption": caption, "chapter": chapter, "items": items, "marks": [t for _, t in merged]})
    return pages

frozen, attempts = set(), []
def check_attempts(pages):
    reverted = False
    for sid, prev, pn, gap in attempts:
        now = pages[pn - 1]["gap_cm"] if pn - 1 < len(pages) else 0
        if now > gap - 0.5:
            widths[sid] = prev
            frozen.add(sid)
            reverted = True
            print(f"되돌림: {sid} → {prev}px ({pn}쪽 여백 {gap}→{now}cm, 효과 없음)")
    attempts.clear()
    return reverted

for it in range(1 if args.once else 7):
    build()
    pages = analyze()
    reverted = check_attempts(pages)
    if args.once:
        break
    changed = False
    for a, b in zip(pages, pages[1:]):
        if b["chapter"]:  # 다음 쪽이 장 시작이면 앞 쪽 여백은 장 끝 여백
            continue
        sid = b["caption"]
        # 쪽 끝 여백이 4cm 넘고 다음 쪽 위 6cm 안에 그림이 있으면(제목·소개 문단과 함께 밀린 그림) 그 그림을 줄인다
        if a["gap_cm"] > 4 and b["img_top_cm"] is not None and b["img_top_cm"] < 6.0 and sid and sid not in frozen:
            cur = widths.get(sid, default_width(sid))
            new = int(cur * STEP)
            if new >= (MIN_SHOT if sid in shots else MIN_FIG):
                widths[sid] = new
                attempts.append((sid, cur, a["n"], a["gap_cm"]))
                changed = True
                print(f"반복 {it + 1}: {a['n']}쪽 여백 {a['gap_cm']}cm → {sid} {cur}→{new}px")
    if not changed:
        if reverted:
            build()
            pages = analyze()
        break
if attempts:
    build()
    if check_attempts(analyze()):
        build()
    pages = analyze()

# ---- 4. 결과 복사·쪽 그림 ----
try:
    shutil.copyfile(DOCX, OUT)
    print("결과:", OUT)
except PermissionError:
    alt = os.path.splitext(OUT)[0] + "_new.docx"
    shutil.copyfile(DOCX, alt)
    print(f"결과 파일이 Word 에 열려 있어 덮어쓰지 못했다. 새 파일: {alt}")
shutil.copyfile(PDF, os.path.join(WORK, stem + ".pdf"))
os.makedirs(PAGES, exist_ok=True)
for f in os.listdir(PAGES):
    os.remove(os.path.join(PAGES, f))
doc = pymupdf.open(PDF)
for i, pg in enumerate(doc):
    pg.get_pixmap(dpi=args.dpi).save(os.path.join(PAGES, f"p{i + 1:02d}.png"))
doc.close()
shutil.rmtree(TMP, ignore_errors=True)
print("쪽 그림:", PAGES)
print("그림 폭:", json.dumps(widths, ensure_ascii=False))

# ---- 5. 쪽별 보고 ----
print(f"\n총 {len(pages)}쪽 (여백 = 본문 아래 빈 높이, ★ = 장 시작 쪽)")
for p in pages:
    flag = "  <-- 여백 큼" if p["gap_cm"] > 4 and p["n"] < len(pages) and not (p["n"] < len(pages) and pages[p["n"]]["chapter"]) else ""
    star = "★" if p["chapter"] else " "
    first = p["items"][0][2][:20] if p["items"] else ""
    print(f"{p['n']:2d}{star} 끝 여백 {p['gap_cm']:5.1f}cm | 첫: {first:20s} | " + " · ".join(h[:24] for h in p["marks"])[:160] + flag)
    if flag and p["n"] < len(pages):
        nxt = pages[p["n"]]
        cap = nxt["caption"]
        if nxt["img_top_cm"] is None or nxt["img_top_cm"] >= 6.0 or not cap:
            print("      └ 다음 쪽 첫머리가 표·제목·문단 덩어리라 자동 조정 대상이 아니다. "
                  "앞쪽 그림을 줄이거나(--width) 캡처를 자르거나(crop) 소개 문단·표 설명을 줄이거나 표를 둘로 나눈다")
        elif cap in frozen:
            print(f"      └ {cap} 를 줄여도 여백이 줄지 않아 되돌렸다. 그림과 함께 넘어가는 제목·소개 문단까지 들어갈 자리가 없다는 뜻이다. "
                  "앞쪽 그림·캡처를 줄이거나 자르고, 안 되면 남겨 둔다")
        elif widths.get(cap, default_width(cap)) * STEP < (MIN_SHOT if cap in shots else MIN_FIG):
            key = cap if cap in shots else f'"{cap}"'
            print(f"      └ {cap} 는 자동 축소 하한에 걸렸다. 꼭 붙여야 하면 --width {key}=<폭> 으로 직접 줄인다(400 아래는 비권장)")

# ---- 6. 넘길 목록: 아직 없는 스크린샷, 확인 필요 메모 ----
missing = [(sid, f, crop) for sid, (f, _, crop, _h) in shots.items() if not os.path.exists(os.path.join(base, f))]
desc = {m[0]: m[2] for m in SHOT_RE.findall(text)}
if missing:
    print(f"\n찍을 스크린샷 {len(missing)}장 (원고 폴더 기준 경로로 저장 후 다시 빌드)")
    for sid, f, crop in missing:
        d = desc.get(sid, "")
        title, _, rest = d.partition(". ")
        hint = ""
        if crop:
            top, bot = (crop.split("-") if "-" in crop else ("0", crop))
            hint = f" 창 전체를 찍는다(위 {float(top):.0%}~{float(bot):.0%}만 쓴다)."
        print(f"- {sid} {f}: {title.rstrip('.')}. {rest}{hint}")
todo = [(n + 1, " ".join(m.group(1).split())) for n, line in enumerate(text.split("\n"))
        for m in re.finditer(r"<!--\s*확인 필요[:：]?\s*(.*?)-->", line)]
if todo:
    print(f"\n확인 필요 {len(todo)}건 (원고의 <!-- 확인 필요 --> 메모)")
    for n, t in todo:
        print(f"- {n}행: {t}")
