# -*- coding: utf-8 -*-
"""plan-to-spec FD 빌더 스켈레톤 (SAP GUI Quartz 테마 계열 서식)

사용법: .mzc-sap/specs/_td/build_fd_<KEY>.py 로 복사한 뒤 SPEC 부와 [FILL] 지점을 채워 실행한다.
사양: fd-funcspec.md. 색, 서체, 도우미 함수는 이 파일이 기준이다 (fd-funcspec.md 5장, 7장).
화면 그림: sapgui-mockup 시안을 capture_screens.py 로 뽑아 이 파일 옆 img_<KEY>/ 에 둔 뒤 shot("이름") 으로 넣는다.
문서 수정은 항상 이 스크립트를 고쳐 재생성한다. Excel 직접 편집 금지.
"""
import os, math, shutil, warnings
warnings.filterwarnings("ignore")
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter
from openpyxl.drawing.image import Image as XLImage

# ══════════════════════════════ SPEC: 오브젝트 메타 [FILL]
HERE = os.path.dirname(os.path.abspath(__file__))
KEY = os.path.splitext(os.path.basename(__file__))[0].replace("build_fd_", "")

def find_template():
    """FD 템플릿을 찾는다. PC 가 바뀌어도 되도록 절대 경로를 적지 않는다. 찾는 순서:
    1) 환경 변수 MZC_SAP_FD_TEMPLATE 에 적은 파일
    2) 이 빌더 기준 ../../templates/FD_Template_ProgramSpec*.xlsx (프로젝트의 .mzc-sap/templates/.
       여럿이면 프로젝트 서식 FD_Template_ProgramSpec_<이름>.xlsx 가 먼저, 기본 템플릿이 마지막)
    3) 이 파일 옆 assets/FD_Template_ProgramSpec.xlsx (스킬 폴더에서 바로 돌릴 때)"""
    import glob
    proj_dir = os.path.abspath(os.path.join(HERE, "..", "..", "templates"))
    cands = [os.environ.get("MZC_SAP_FD_TEMPLATE", "")]
    found = glob.glob(os.path.join(proj_dir, "FD_Template_ProgramSpec*.xlsx"))
    # 프로젝트 서식(FD_Template_ProgramSpec_<이름>.xlsx)이 스킬에서 복사해 둔 기본 템플릿보다 먼저다
    cands += sorted(found, key=lambda p: (os.path.basename(p) == "FD_Template_ProgramSpec.xlsx", os.path.basename(p)))
    cands += [os.path.join(HERE, "assets", "FD_Template_ProgramSpec.xlsx")]
    for p in cands:
        if p and os.path.isfile(p): return os.path.abspath(p)
    raise SystemExit("FD 템플릿 없음. plan-to-spec 스킬 폴더의 assets/FD_Template_ProgramSpec.xlsx 를 "
                     + proj_dir + " 에 복사한 뒤 다시 실행한다")

TPL = find_template()
OUT_DIR = r"[FILL] 출력 폴더"
FM = {"id": "[FILL] ZXX_...", "name_ko": "[FILL]", "name_en": "[FILL]",
      "module": "[FILL]", "devno": "TBD", "gapid": "GAP-XX-TBD", "tcode": "TBD", "ptype": "[FILL] R / RF / ...",
      "version": "V0.1", "date": "[FILL] YYYY-MM-DD", "author": "", "requester": ""}
DST = os.path.join(OUT_DIR, "(SAP 모듈 %s)_%s_Program Spec_%s - %s_%s.xlsx"
                   % (FM["module"], FM["devno"], FM["id"], FM["name_ko"], FM["version"]))
# 환경 변수 FD_OUT_SUFFIX 를 주면 파일 이름 끝에 붙인다 (기존 파일을 덮어쓰지 않고 견줄 때)
if os.environ.get("FD_OUT_SUFFIX"): DST = DST.replace(".xlsx", os.environ["FD_OUT_SUFFIX"] + ".xlsx")
IMG_DIR = os.path.join(HERE, "img_" + KEY)          # capture_screens.py 의 출력 폴더

def L(s): return s.strip("\n").split("\n")          # 여러 줄 문자열 → 줄 목록 (dcode, qcode 용)
def units(t): return sum(2 if ord(ch) > 127 else 1 for ch in str(t))   # 행 높이 계산용 (한글 2, 영문 1)

assert os.path.exists(TPL), "프로젝트 FD 템플릿 없음: " + TPL
assert os.path.isdir(OUT_DIR), "OUT_DIR 을 채운다 (출력 폴더 없음): " + OUT_DIR
shutil.copyfile(TPL, DST)
wb = openpyxl.load_workbook(DST)
for name in list(wb.sheetnames):                    # 템플릿의 예시 시트 제거
    if name.startswith(("별첨.", "2.(예시)", "(예시)", "2.Func Spec")):
        del wb[name]

# ══════════════════════════════ 서체·색 (SAP GUI Quartz 테마 계열. 바꾸지 않는다)
# 화면 그림은 화면 시안(Quartz 테마)에서 뽑아 넣고 문서 틀은 같은 테마의 색으로 맞춘다.
#   머리 막대 354A5F, 글자 32363A, 보조 글자 6A6D70, 선 D9D9D9, 화면 바탕 F7F7F7, 선택 0854A0
#   표 머리는 머리 막대 색을 옅게 푼 D9E1EA 에 남색 굵은 글자와 남색 아래 선이다
#   빨강 BB0000 은 설계 주석에만 쓴다. 화면 그림 안의 번호 표시와 같은 색이다
INK, GRAY, NAVY, BLUE, NOTE_RED, WHITE = "32363A", "6A6D70", "354A5F", "0854A0", "BB0000", "FFFFFF"
KF = "맑은 고딕"
def _f(size, bold=False, color=INK, name=KF): return Font(name=name, size=size, bold=bold, color=color)
CAL11  = _f(10)                          # 본문
CAL11B = _f(10, True)
CHF    = _f(10.5, True, WHITE)           # 장 머리
SUBH   = _f(11, True, NAVY)              # 소제목 (2.1, 4.1)
KO     = _f(9.5)                         # 표·설계서 본문
KOB    = _f(10, True)
KOG    = _f(9, False, GRAY)              # 보조 설명
SEC    = _f(12, True, NAVY)              # 절 머리 (STEP, 5.x)
SUB    = _f(10, True, NAVY)
SEC11  = _f(11, True, NAVY)              # 별첨·테스트 시트의 절 머리
TTL    = _f(12, True, WHITE)             # 시트 제목
TH     = _f(9.5, True, NAVY)             # 표 머리
MONO   = _f(9, name="Consolas")
MONOB  = _f(9, True, NAVY, "Consolas")
NOTEF  = _f(9)
OKF    = _f(9.5, True)
AR     = _f(9.5)                         # 화면 안 글자
ARL    = _f(9.5, False, GRAY)            # 화면 레이블
ARTAB  = _f(9.5, True, BLUE)             # 선택된 탭
RED    = _f(9, False, NOTE_RED)          # 설계 주석
CALLN  = _f(12, False, NOTE_RED)         # 그림 번호 (❶ ❷ ❸)
WHT    = _f(11, False, WHITE)            # 화면 제목 막대
FLOWB  = _f(8, False, GRAY)

def _p(c): return PatternFill("solid", fgColor=c)
F_CH    = _p(NAVY)       # 장 머리, 시트 제목, 화면 제목 막대
F_CODE  = _p("F7F7F7")   # 코드
F_KEY   = _p("EBF5FE")   # 산식, 메모
F_TH    = _p("D9E1EA")   # 표 머리
F_ALT   = _p("FAFAFA")   # 줄무늬 (테스트 시트)
F_HIT   = _p("E5F0FA")   # 강조 행 (테스트 시트)
F_SCR   = _p("F7F7F7")   # 화면 바탕
F_HDR   = _p("F2F2F2")   # 화면 그리드 머리 (실제 화면과 같은 회색)
F_FLOW  = _p("F2F2F2")   # 처리 흐름의 단계 이름
F_WHITE = _p(WHITE)

gr = Side(style="thin", color="D9D9D9"); dk = Side(style="thin", color="89919A")
nv = Side(style="thin", color=NAVY); bl = Side(style="medium", color=BLUE)
hd = Side(style="thin", color="B4BFCB"); g3 = Side(style="thin", color="A6A6A6")
BOX  = Border(left=gr, right=gr, top=gr, bottom=gr)   # 표
BOXD = Border(left=dk, right=dk, top=dk, bottom=dk)   # 화면 입력필드
BOXH = Border(left=hd, right=hd, top=hd, bottom=nv)   # 표 머리
BOX3 = Border(left=g3, right=g3, top=g3, bottom=g3)   # 3_테이블 목록 (템플릿 서식 그대로)
RULE = Border(bottom=nv)                              # 절 머리 밑줄
TAB_ON = Border(bottom=bl); TAB_OFF = Border(bottom=gr)
EDGE_L = Border(left=gr); EDGE_R = Border(right=gr)
CTR  = Alignment(horizontal="center", vertical="center", wrap_text=True)
LFT  = Alignment(horizontal="left", vertical="center", indent=1)
RGT  = Alignment(horizontal="right", vertical="center", indent=1)
WRP  = Alignment(horizontal="left", vertical="top", wrap_text=True, indent=1)
MID  = Alignment(horizontal="left", vertical="center", wrap_text=True, indent=1)

# ══════════════════════════════ 0.표지 / 1. 개요: 템플릿 셀 채움 [FILL]
# 두 시트와 3_테이블 목록은 프로젝트 템플릿 서식 그대로 둔다. 값만 넣는다.
wsc = wb["0.표지"]
wsc["A18"] = "%s    %s" % (FM["id"], FM["name_ko"]); wsc["A18"].font = Font(name="Calibri", size=14, bold=True)
wsc["A19"] = FM["name_en"]; wsc["A19"].font = Font(name="Calibri", size=11, color="808080")
wsc["A21"] = "Module %s  /  유형 %s  /  개발번호 %s  /  %s  /  %s" % (
    FM["module"], FM["ptype"], FM["devno"], FM["version"], FM["date"])
wsc["A21"].font = Font(name="Calibri", size=11)

wso = wb["1. 개요"]
wso["C5"] = FM["version"]; wso["D5"] = FM["date"]; wso["E5"] = FM["author"]; wso["G5"] = "최초작성"
for c in ["B6", "C6", "D6", "E6", "G6"]: wso[c] = None      # 템플릿의 예시 개정 이력 줄
wso["C9"]  = FM["name_ko"]                                   # 프로그램명
wso["C10"] = FM["id"]; wso["H10"] = FM["gapid"]              # Program ID, GAP ID
wso["C11"] = "[FILL] 프로그램 상세 (목적 한두 문장)"
wso["C12"] = FM["ptype"]; wso["F12"] = FM["requester"]; wso["H12"] = FM["date"]   # 프로그램 유형, 요청인, 요청일
wso["C13"] = FM["tcode"]; wso["F13"] = FM["author"]; wso["H13"] = FM["date"]      # T-Code, 작성인, 작성일
wso["C14"] = "1) [FILL] 요구 사항 (5줄 안팎, 줄마다 번호)"
wso.row_dimensions[11].height = 60; wso.row_dimensions[14].height = 150

# ══════════════════════════════ 2.Func Spec: 시트와 도우미
ws = wb.create_sheet("2.Func Spec", 2)
ws.sheet_view.showGridLines = False
C2 = 74                                              # 본문 오른쪽 끝 열 (BV)
ws.column_dimensions["A"].width = 4.1
ws.column_dimensions["B"].width = 2.2
ws.column_dimensions["C"].width = 4
ws.column_dimensions["D"].width = 4
for c in range(5, C2 + 1): ws.column_dimensions[get_column_letter(c)].width = 2.2
def colw(c): return {1: 4.1, 2: 2.2, 3: 4, 4: 4}.get(c, 2.2)
def wsum(c1, c2): return sum(colw(c) for c in range(c1, c2 + 1))
# 열 폭(px). 통합 문서 기본 서체(Calibri 11) 기준으로 폭 4.1 → 29, 2.2 → 15, 4 → 28. D ~ BV 가 1078px 이다
def colpx(c): return {1: 29, 2: 15, 3: 28, 4: 28}.get(c, 15)
R = [0]                                              # 지금 행

def m(r, c1, c2, v="", font=CAL11, fill=None, al=WRP, border=None, h=None):
    if c2 > c1: ws.merge_cells(start_row=r, start_column=c1, end_row=r, end_column=c2)
    cell = ws.cell(r, c1, v); cell.font = font; cell.alignment = al
    for c in range(c1, c2 + 1):
        cc = ws.cell(r, c)
        if fill: cc.fill = fill
        if border: cc.border = border
    if h: ws.row_dimensions[r].height = h
    return cell
def autoh(r, text, c1, c2, lh=14.5, pad=3, cap=14):
    lines = max(1, math.ceil(units(text) / max(10, wsum(c1, c2) * 1.18 - 3)))
    ws.row_dimensions[r].height = lh * min(lines, cap) + pad
def gap(n=1): R[0] += n
def chapter(title):                                  # 장 머리: 남색 띠
    R[0] += 2; m(R[0], 2, C2, title, CHF, F_CH, MID, None, 21)
def lead(text, font=CAL11B):                         # 장 머리 바로 아래 한 줄
    R[0] += 1; m(R[0], 3, C2, text, font, None, MID, None, 17)
def txt(text, col=3, font=CAL11):                    # 본문 문단
    R[0] += 1; m(R[0], col, C2, text, font); autoh(R[0], text, col, C2)
def subhead(title, col=3):                           # 소제목 (2.1, 4.1)
    R[0] += 1; m(R[0], col, C2, title, SUBH, None, MID, None, 19)
def gray(text, col=3):                               # 보조 설명
    R[0] += 1; m(R[0], col, C2, text, KOG); autoh(R[0], text, col, C2)
def rule_head(title):                                # 절 머리: 굵은 글자와 밑줄, 아래에 좁은 여백 한 줄
    R[0] += 2; m(R[0], 3, C2, title, SEC, None, LFT, RULE, 22)
    R[0] += 1; ws.row_dimensions[R[0]].height = 5
def step(title): rule_head(title)                    # 3장의 STEP n
def dsec(title): rule_head(title)                    # 5장의 5.n

def flow(steps):                                     # 처리 흐름: [(단계 이름, 내용), ...]
    for i, (label, body) in enumerate(steps):
        if i:
            R[0] += 1; m(R[0], 4, 14, "▼", FLOWB, None, CTR, None, 11)
        R[0] += 1
        m(R[0], 4, 14, label, KOB, F_FLOW, CTR, BOX)
        m(R[0], 15, C2, body, KO, None, MID, BOX)
        lines = max(1, math.ceil(units(body) / (wsum(15, C2) * 1.05 - 3)))
        ws.row_dimensions[R[0]].height = 14.5 * lines + 6

# ── 화면 그림: 화면 시안(Quartz)에서 뽑은 PNG 를 넣는다 (sapgui-mockup 의 capture_screens.py)
SHOT_SCALE = 2                                       # capture_screens.py 의 --scale 과 같게
def shot(name, col=4):
    path = os.path.join(IMG_DIR, name + ".png")
    assert os.path.exists(path), "화면 그림 없음: %s (capture_screens.py 를 먼저 실행)" % path
    img = XLImage(path)
    w, h = img.width / SHOT_SCALE, img.height / SHOT_SCALE
    maxw = sum(colpx(c) for c in range(col, C2 + 1))
    if w > maxw: w, h = maxw, h * maxw / w
    img.width, img.height = int(round(w)), int(round(h))
    R[0] += 1
    ws.add_image(img, "%s%d" % (get_column_letter(col), R[0]))
    n = math.ceil(h / 20)                            # 15pt 행 = 20px
    for i in range(n): ws.row_dimensions[R[0] + i].height = 15
    R[0] += n; ws.row_dimensions[R[0]].height = 12
def callouts(rows, head=("#", "항목", "설계 주석")):  # 그림 안의 빨간 번호에 대응하는 설계 주석
    nums = "❶❷❸❹❺❻❼❽❾❿"
    assert len(rows) <= len(nums), "callouts 는 한 그림에 10개까지다. 화면을 나눠 찍는다"
    dtable([(4, 5), (6, 20), (21, C2)], list(head), [[nums[i], a, b] for i, (a, b) in enumerate(rows)],
           center_cols=(0,), fonts={0: CALLN})

# ── SE11·SE37 화면: 필드 이름을 복사할 수 있도록 셀로 그린다. 색과 배치는 Quartz 테마
S1, SCR_END, NOTE_C = 3, 50, 52                      # 화면 왼쪽 끝, 오른쪽 끝, 설계 주석 시작 열
BASE_END = 55
def scale_spans(spans):                              # 55열 기준으로 잡은 열 범위를 화면 폭에 맞춘다
    if spans[-1][1] <= SCR_END: return spans
    f = (SCR_END - 4) / (BASE_END - 4)
    bd = [a for (a, b) in spans] + [spans[-1][1] + 1]
    sc = [4 + round((x - 4) * f) for x in bd]
    return [(sc[i], sc[i + 1] - 1) for i in range(len(spans))]
def band(r, c1=S1, c2=SCR_END, fill=F_SCR, h=17):
    for c in range(c1, c2 + 1): ws.cell(r, c).fill = fill
    ws.cell(r, c1).border = EDGE_L; ws.cell(r, c2).border = EDGE_R
    ws.row_dimensions[r].height = h
def screen_open(title):                              # 화면 제목 막대
    R[0] += 1; m(R[0], S1, SCR_END, "  " + title, WHT, F_CH, LFT, None, 25)
    R[0] += 1; band(R[0], h=8)
def field(label, value, lw=9, vw=17, tail="", note=""):   # 레이블 + 입력필드. note 는 오른쪽 빨간 주석
    R[0] += 1; band(R[0], h=19)
    vw = min(int(vw * 0.85), SCR_END - 3 - S1 - lw - 1)
    m(R[0], S1 + 1, S1 + lw, label + ":", ARL, F_SCR, RGT)
    m(R[0], S1 + lw + 1, S1 + lw + vw, value, AR, F_WHITE, LFT, BOXD)
    if tail: m(R[0], S1 + lw + vw + 2, min(S1 + lw + vw + 7, SCR_END - 1), tail, ARL, F_SCR, LFT)
    if note:
        m(R[0], NOTE_C, C2, "◀ " + note, RED, None, MID)
        ln = math.ceil(units(note) / (wsum(NOTE_C, C2) * 1.1))
        if ln > 1: ws.row_dimensions[R[0]].height = 14 * ln + 3
def tabs(names, active, w=7):                        # 탭 줄. active 는 선택된 탭 순번 (0부터)
    R[0] += 1; band(R[0], h=8)
    R[0] += 1; band(R[0], h=22); c = S1 + 1
    for x in range(S1 + 1, SCR_END): ws.cell(R[0], x).border = TAB_OFF
    spans = [max(w, int(len(n) * 0.62) + 3) for n in names]
    avail = SCR_END - 1 - c - (len(names) - 1)
    if sum(spans) > avail:
        f = avail / sum(spans); spans = [max(4, int(x * f)) for x in spans]
    for i, n in enumerate(names):
        on = i == active
        m(R[0], c, c + spans[i], n, ARTAB if on else AR, F_SCR, CTR, TAB_ON if on else TAB_OFF)
        c += spans[i] + 1
    R[0] += 1; band(R[0], h=8)
def grid(spans, headers, rows, blanks=2, note_rows=None):
    # 필드·컴포넌트·파라미터 그리드. 데이터 행 뒤에 빈 행 blanks 줄. note_rows = {행 순번: 설계 주석}
    spans = scale_spans(spans)
    R[0] += 1; band(R[0], h=19)
    for (a, b), t in zip(spans, headers):
        m(R[0], a, b, t, AR, F_HDR, CTR if b - a <= 2 else LFT, BOX)
    short = [0 < j < len(spans) - 1 and all(len(str(rv[j])) <= 6 for rv in rows) for j in range(len(spans))]
    for i, rv in enumerate(rows):
        R[0] += 1; band(R[0], h=17); mx = 1
        for j, ((a, b), v) in enumerate(zip(spans, rv)):
            m(R[0], a, b, v, AR, F_WHITE, CTR if short[j] else MID, BOX)
            mx = max(mx, min(4, math.ceil(units(v) / max(6, wsum(a, b) * 1.12 - 2))))
        if note_rows and i in note_rows:
            m(R[0], NOTE_C, C2, "◀ " + note_rows[i], RED, None, MID)
            mx = max(mx, min(4, math.ceil(units(note_rows[i]) / (wsum(NOTE_C, C2) * 1.1))))
        if mx > 1: ws.row_dimensions[R[0]].height = 14.5 * mx + 4
    for _ in range(blanks):
        R[0] += 1; band(R[0], h=17)
        for (a, b) in spans: m(R[0], a, b, "", AR, F_WHITE, CTR, BOX)
def screen_close():                                  # 아래 여백 한 줄과 창 아래 선
    R[0] += 1; band(R[0], h=10)
    for c in range(S1, SCR_END + 1):
        ws.cell(R[0], c).border = Border(bottom=gr, left=gr if c == S1 else None, right=gr if c == SCR_END else None)
    R[0] += 1; ws.row_dimensions[R[0]].height = 5
def snote(text):                                     # 화면·표 아래 보조 설명
    R[0] += 1; m(R[0], S1, C2, text, KOG, None, MID, None, 14); autoh(R[0], text, S1, C2, 14, 2)
def memo(text):                                      # 눈에 띄어야 하는 메모 한 줄
    R[0] += 1; m(R[0], S1, C2, text, KO, F_KEY, MID, BOX, 17); autoh(R[0], text, S1, C2, 14.5, 4)

# ── 설계서 서술 블록 (5장)
def dpara(text, ind=4, font=KO):
    R[0] += 1; m(R[0], ind, C2, text, font); autoh(R[0], text, ind, C2)
def dsub(title):
    R[0] += 1; m(R[0], 4, C2, title, SUB, None, LFT, None, 17)
def dcode(lines, title=""):                          # 조회문: 절마다 셀 하나 (복사 편의)
    if title:
        R[0] += 1; m(R[0], 5, C2, title, MONOB, None, LFT, None, 14.5)
    R[0] += 1; m(R[0], 5, C2, "\n".join(lines), MONO, F_CODE, WRP, BOX, 13.5 * len(lines) + 6)
def dformula(lines):                                 # 산식: 줄마다 셀 하나
    for ln in lines:
        R[0] += 1; m(R[0], 5, C2, ln, MONO, F_KEY, LFT, BOX, 16)
def dtable(spans, headers, rows, center_cols=(), fonts=None):
    R[0] += 1
    for (a, b), t in zip(spans, headers): m(R[0], a, b, t, TH, F_TH, CTR, BOXH, 20)
    for rv in rows:
        R[0] += 1; mx = 1
        for j, ((a, b), v) in enumerate(zip(spans, rv)):
            m(R[0], a, b, v, (fonts or {}).get(j, KO), None, CTR if j in center_cols else MID, BOX)
            mx = max(mx, min(8, math.ceil(units(v) / max(8, wsum(a, b) * 1.05 - 3))))
        ws.row_dimensions[R[0]].height = 14.5 * mx + 5

# ══════════════════════════════ 2.Func Spec: 본문 [FILL]
# 장 순서와 필수 규약은 fd-funcspec.md 1장, 2장. 아래 호출은 모양을 보이는 예이며 내용을 채워 늘린다.
chapter("1. (필수) A. Desired Functionality")
txt("1. [FILL] 요구 요약 (번호 목록 3~6개)")
txt("2. [FILL] 범위 밖: 호출 프로그램이나 다른 프로그램이 할 일")
gap(); subhead("문서 구성")
dtable([(4, 16), (17, 39), (40, C2)], ["구분", "위치", "내용"],
       [["[FILL]", "[FILL] 3장 STEP n", "[FILL]"]])

chapter("2. 업무 및 데이터 Flow")
subhead("2.1 업무 배경")
txt("· [FILL] 이 기능이 필요한 까닭 (업무 용어로 3~5줄)")
gap(); subhead("2.2 처리 흐름")
flow([("[FILL] 입력", "[FILL]"), ("① [FILL]", "[FILL]"), ("② [FILL]", "[FILL]")])
gap(); subhead("2.3 용어")
dtable([(4, 16), (17, C2)], ["용어", "뜻"], [["[FILL]", "[FILL]"]])

chapter("3. (필수) B. Input Data/Screen (필요 시 별도 워크시트로 작성)")
lead("[Input Screen] - [FILL] 이 장에서 정의하는 것")
gap()
snote("화면 그림은 함께 전달하는 HTML 시안과 같다. 그림의 빨간 번호와 표 오른쪽의 빨간 글씨는 설계 주석이다.")

# 화면이 있는 유형(리포트 등): 시안에서 뽑은 그림과 번호 주석 표. 함수처럼 화면이 없으면 이 STEP 을 뺀다
step("STEP 1.  선택화면  ▶  SE38  [FILL] 프로그램 ID")
# shot("sel")
# callouts([("[FILL] 화면 레이블", "[FILL] 필드명 (타입). 필수 여부. 기본값. 허용 값")])
snote("[FILL] 실행 방법, 표시 형식처럼 그림에 없는 규칙")

# DDIC 생성 STEP 은 만드는 순서로 둔다: 도메인 · 데이터 엘리먼트 → 테이블. SE11 입력값을 모두 적는다 (fd-funcspec.md 7.3)
# 새 도메인과 데이터 엘리먼트가 없으면(표준 것만 쓰면) STEP 2 를 빼고 번호를 당긴다
step("STEP 2.  도메인 · 데이터 엘리먼트 생성  ▶  SE11")
dsub("도메인")
# 새 도메인마다 한 줄. 설명은 프로젝트가 쓰는 언어마다 열 하나. 소수 자리가 있는 타입은 Decimal Places 열을 더한다
dtable([(4, 13), (14, 19), (20, 27), (28, 35), (36, 54), (55, C2)],
       ["도메인", "Data Type", "No. Characters", "Output Length", "Short Description (EN)", "Short Description (KO)"],
       [["[FILL] ZD...", "CHAR", "1", "1", "[FILL]", "[FILL]"]], center_cols=(1, 2, 3))
dsub("도메인 고정값 (Value Range 탭의 Fixed Values)")
# 고정값마다 한 줄, 넣는 순서대로. 고정값이 없는 도메인만 있으면 이 표를 뺀다
dtable([(4, 13), (14, 19), (20, 35), (36, 49), (50, C2)],
       ["도메인", "Fix.Val.", "Short Descript. (EN)", "Short Descript. (KO)", "비고"],
       [["[FILL] ZD...", "[FILL]", "[FILL]", "[FILL]", "[FILL] 없으면 빈칸"]], center_cols=(1,))
dsub("데이터 엘리먼트 (Field Label 탭의 네 가지 레이블 포함)")
# 새 데이터 엘리먼트마다 언어별 한 줄. 레이블 길이 한도는 Short 10, Medium 20, Long 40, Heading 55
dtable([(4, 14), (15, 22), (23, 29), (30, 32), (33, 43), (44, 49), (50, 57), (58, 67), (68, C2)],
       ["데이터 엘리먼트", "도메인", "쓰는 필드", "언어", "Short Description", "Short (10)", "Medium (20)", "Long (40)", "Heading"],
       [["[FILL] ZE...", "[FILL] ZD...", "[FILL]", "EN", "[FILL]", "[FILL]", "[FILL]", "[FILL]", "[FILL]"],
        ["[FILL] ZE...", "[FILL] ZD...", "[FILL]", "KO", "[FILL]", "[FILL]", "[FILL]", "[FILL]", "[FILL]"]],
       center_cols=(3,))
snote("설명과 레이블은 만들 때의 로그온 언어 줄을 입력한다. 다른 언어 줄은 번역(SE63)으로 넣는다.")
snote("[FILL] 데이터 엘리먼트를 나눈 기준, 레이블 길이처럼 표에 없는 규칙")

step("STEP 3.  [FILL] 테이블 생성  ▶  SE11  [FILL] 테이블 이름")
screen_open("Dictionary: Change Table")
field("Transparent Table", "[FILL]", 9, 17, "New")
field("Short Description", "[FILL]", 9, 30)
field("Delivery Class", "A", 9, 5, "", "Application table")
tabs(["Attributes", "Delivery and Maintenance", "Fields", "Input Help/Check", "Currency/Quantity Fields"], 2)
# 마지막 열은 그 필드에 넣는 값의 뜻이다. 열 이름을 Short Description 으로 바꾸지 않는다 (SE11 입력값으로 읽힌다)
grid([(4, 14), (15, 16), (17, 26), (27, 30), (31, 33), (34, 36), (37, 50)],
     ["Field", "Key", "Data element / Type", "Type", "Len", "Dec", "Meaning"],
     [["MANDT", "☑", "MANDT", "CLNT", "3", "0", "Client"],
      ["[FILL]", "☑", "[FILL]", "CHAR", "4", "0", "[FILL]"],
      ["[FILL]", "", "[FILL]", "CURR", "23", "2", "[FILL] 금액"],
      ["[FILL]", "", "[FILL]", "QUAN", "13", "3", "[FILL] 수량"],
      ["[FILL]", "", "[FILL]", "CUKY", "5", "0", "[FILL] 통화 키"],
      ["[FILL]", "", "[FILL]", "UNIT", "3", "0", "[FILL] 단위"]],
     note_rows={1: "[FILL] 이 필드의 설계 주석"})
screen_close()
snote("SE11의 Short Description 칸에는 데이터 엘리먼트의 설명이 자동으로 나온다. 그림의 Meaning 열은 그 필드에 넣는 값의 뜻이다.")
snote("[FILL] 테이블 전체에 걸리는 규칙")
# CURR · QUAN 필드를 하나도 빼지 않고 탭의 줄 순서(Fields 탭의 필드 순서)대로. 없는 테이블은 표와 아래 주석을 뺀다
dsub("Currency/Quantity Fields 탭 입력값 ([FILL] 테이블 이름, 화면의 줄 순서)")
dtable([(4, 16), (17, 23), (24, 35), (36, 44), (45, C2)],
       ["Field", "Data Type", "Reference table", "Ref. field", "참조하는 값"],
       [["[FILL]", "CURR", "[FILL] 테이블 이름", "[FILL] 통화 키", "[FILL] 회사코드 통화"],
        ["[FILL]", "QUAN", "[FILL] 테이블 이름", "[FILL] 단위", "[FILL] 기본 단위"]], center_cols=(1,))
snote("Reference table에는 통화 키와 단위 필드가 있는 테이블 이름을 넣는다. 같은 테이블에 있으면 자기 테이블 이름이다.")

chapter("4. (필수) C. Output Data/Screen (필요 시 별도 워크시트로 작성)")
lead("[Output Data] - [FILL] 출력 전수 (화면, 팝업, 저장 테이블, 메시지)")
gap()
subhead("4.1 [FILL] 결과 화면")
# shot("result")
dtable([(4, 5), (6, 14), (15, 22), (23, C2)], ["#", "컬럼", "필드", "내용"],
       [["1", "[FILL]", "[FILL]", "[FILL]"]], center_cols=(0,))

chapter("5. (필수) Dev 설계서 [ 처리 로직 ]")
lead("■ 처리 조건 상세", KOB)
txt("- [FILL] 처리 단위, 저장 단위, 중단 시 동작")
dsec("5.1  처리 개요")
dtable([(4, 6), (7, 40), (41, 58), (59, C2)], ["순서", "내용", "FORM", "설계 위치"],
       [["1", "[FILL]", "[FILL]", "5.2"]], center_cols=(0,))
dsec("5.2  [FILL] 조회 소절")
dpara("[FILL] 무엇을 왜 읽는지. 조건마다 이유를 적는다 (산문과 조회문의 조건은 같아야 한다)")
dcode(L('''
SELECT [FILL]
  FROM [FILL]
  WHERE [FILL]
'''))
dformula(["[FILL] 결과 = 수량 × 단가 ÷ 가격단위"])
dsec("5.6  예외 처리")
dtable([(4, 22), (23, 36), (37, 41), (42, C2)], ["상황", "처리", "번호", "Message (EN)"],
       [["[FILL]", "[FILL] E / W, 제외 단위", "[FILL]", "[FILL]"]], center_cols=(2,))

chapter("A. 업무 이슈 (확정 사항 · 결정 대기)")
lead("* 확정 사항")
dtable([(4, 6), (7, C2)], ["#", "내용"], [["C1", "[FILL] 확정 내용 (확정 일자, 확정 주체)"]], center_cols=(0,))
gap()
lead("* 결정 대기 (답이 오기 전에는 임시 규칙으로 구현한다)")
dtable([(4, 6), (7, 11), (12, 30), (31, 56), (57, C2)], ["#", "확인", "항목", "임시 규칙", "답에 따라 고칠 곳"],
       [["1", "[FILL]", "[FILL]", "[FILL]", "[FILL]"]], center_cols=(0, 1))

# ══════════════════════════════ 별첨. 조회 로직 [FILL]
wsq = wb.create_sheet("별첨. 조회 로직", 3)
wsq.sheet_view.showGridLines = False
wsq.column_dimensions["A"].width = 2.2; wsq.column_dimensions["B"].width = 2.4
wsq.column_dimensions["C"].width = 160; wsq.column_dimensions["D"].width = 2.4
Q = [0]
def qm(r, c1, c2, v, font, fill=None, al=LFT, border=None, h=None):
    if c2 > c1: wsq.merge_cells(start_row=r, start_column=c1, end_row=r, end_column=c2)
    cell = wsq.cell(r, c1, v); cell.font = font; cell.alignment = al
    for c in range(c1, c2 + 1):
        cc = wsq.cell(r, c)
        if fill: cc.fill = fill
        if border: cc.border = border
    if h: wsq.row_dimensions[r].height = h
def qtitle(t): Q[0] += 1; qm(Q[0], 2, 4, t, TTL, F_CH, LFT, None, 24)
def qpara(t): Q[0] += 1; qm(Q[0], 3, 3, t, KOG, None, WRP, None, 14.5 * max(1, math.ceil(units(t) / 190)) + 4)
def qsec(t): Q[0] += 2; qm(Q[0], 2, 4, t, SEC11, None, LFT, RULE, 21)
def qcode(lines): Q[0] += 1; qm(Q[0], 3, 3, "\n".join(lines), MONO, F_CODE, WRP, BOX, 13.5 * len(lines) + 8)
def qnote(t): Q[0] += 1; qm(Q[0], 3, 3, t, NOTEF, F_KEY, WRP, BOX, 14.5 * max(1, math.ceil(units(t) / 300)) + 3)
qtitle("별첨. 조회 로직")
Q[0] += 1
qpara("Open SQL 초안이다. 변수명과 문법은 구현 때 조정할 수 있으나 조건은 5장 본문과 같아야 한다. "
      "조회문은 Step 단위로 셀 하나에 담았으므로 복사할 때는 F2로 편집 모드에 들어가 내부 텍스트를 선택한다.")
qsec("Step 0.   [FILL] 입력 정규화")
qcode(L('''
[FILL]
'''))
# qsec("Step 1.   ..."); qcode(L('''...'''))   5장 본문과 조건이 같아야 한다
# 검증용 조회(DB SQL, MANDT 명기)는 따로 절을 두고 qnote("프로그램에는 넣지 않는다") 를 붙인다

# ══════════════════════════════ 3_테이블 목록: 템플릿 시트에 값만 [FILL]
ws3 = wb["3_테이블 목록"]
ws3.column_dimensions["B"].width = 24; ws3.column_dimensions["C"].width = 40; ws3.column_dimensions["F"].width = 96
for row in ws3.iter_rows(min_row=5, max_row=40):
    for c in row: c.value = None
TABLES = [   # Table ID | Description | 구분(T/S/F/C/P) | CRUD | 처리 명세(본문 절 번호와 쓰는 필드). 언급한 오브젝트 전량
    ["[FILL]", "[FILL]", "T", "R", "[FILL] 5.2 ..."],
]
for i, rv in enumerate(TABLES):
    r3 = 5 + i
    for j, v in enumerate(rv):
        c = ws3.cell(r3, 2 + j, v); c.font = Font(name="Calibri", size=10); c.border = BOX3
        c.alignment = Alignment(wrap_text=True, vertical="center", horizontal="center" if j == 3 else "left")
    ln = max(math.ceil(units(rv[0]) / 26), math.ceil(units(rv[1]) / 46), math.ceil(units(rv[4]) / 125))
    ws3.row_dimensions[r3].height = 15 * max(1, ln) + 6
ws3.cell(5 + len(TABLES) + 1, 2, "* 구분 - T(Table), S(Structure), F(Function Module), C(Class), P(Program)").font = Font(name="Calibri", size=8, bold=True)

# ══════════════════════════════ 4. 개발 시 테스트 Data [FILL]
ws4 = wb["4. 개발 시 테스트 Data"]
for mr in list(ws4.merged_cells.ranges): ws4.unmerge_cells(str(mr))
for row in ws4.iter_rows():
    for c in row: c.value = None
ws4.sheet_view.showGridLines = False
G1, G2, GW = 2, 66, 2.2
ws4.column_dimensions["A"].width = 2
for c in range(G1, G2 + 1): ws4.column_dimensions[get_column_letter(c)].width = GW
T = [0]
def tm(r, c1, c2, v="", font=KO, fill=None, al=LFT, border=None, h=None):
    if c2 > c1: ws4.merge_cells(start_row=r, start_column=c1, end_row=r, end_column=c2)
    cell = ws4.cell(r, c1, v); cell.font = font; cell.alignment = al
    for c in range(c1, c2 + 1):
        cc = ws4.cell(r, c)
        if fill: cc.fill = fill
        if border: cc.border = border
    if h: ws4.row_dimensions[r].height = h
def tsec(t): T[0] += 2; tm(T[0], G1, G2, t, SEC11, None, LFT, RULE, 21)
def tpara(t, ind=1, font=KOG):
    T[0] += 1; w = (G2 - (G1 + ind) + 1) * GW - 3
    tm(T[0], G1 + ind, G2, t, font, None, WRP, None, 14.5 * max(1, math.ceil(units(t) / w)) + 4)
def tkey(t, ind=1):                                  # 검산식처럼 눈에 띄어야 하는 줄
    T[0] += 1; w = (G2 - (G1 + ind) + 1) * GW - 3
    tm(T[0], G1 + ind, G2, t, MONO, F_KEY, WRP, BOX, 14.5 * max(1, math.ceil(units(t) / w)) + 5)
def ttable(spans, headers, rows, center_cols=(), mono_cols=(), hit_rows=()):
    # hit_rows: 최종 기대값처럼 강조할 행 순번
    T[0] += 1
    for (a, b), t in zip(spans, headers): tm(T[0], a, b, t, TH, F_TH, CTR, BOXH, 20)
    for i, rv in enumerate(rows):
        T[0] += 1
        fill = F_HIT if i in hit_rows else (F_ALT if i % 2 == 1 else None)
        mx = 1
        for j, ((a, b), v) in enumerate(zip(spans, rv)):
            fnt = MONO if j in mono_cols else KO
            if i in hit_rows and j == len(spans) - 1: fnt = OKF
            tm(T[0], a, b, v, fnt, fill, CTR if j in center_cols else MID, BOX)
            mx = max(mx, min(6, math.ceil(units(v) / ((b - a + 1) * GW - 3))))
        ws4.row_dimensions[T[0]].height = 14 * mx + 5
tm(1, G1, G2, "4. 개발 시 테스트 Data", TTL, F_CH, LFT, None, 24)
T[0] = 2
tpara("[FILL] 기준 서버, 클라이언트, 기준 일자. 기대값은 실제 자료를 단계별로 따라가 확인한 값이다.")
tsec("4.1   [FILL] 케이스 A: 단계별 기대값")
ttable([(2, 13), (14, 35), (36, 66)], ["단계", "조회 조건 · 입력", "기대값"],
       [["[FILL]", "[FILL]", "[FILL] 전표·오더 번호와 값"],
        ["결과", "[FILL] 키", "[FILL] 최종 기대값"]], center_cols=(0,), hit_rows=(1,))
# tkey("검산: ...")  /  경계 데이터 전수 절  /  마지막에 테스트 케이스 표 (fd-funcspec.md 3장)

# ══════════════════════════════ 시트 순서 · 저장 · 검증
order = ["0.표지", "1. 개요", "2.Func Spec", "3_테이블 목록", "4. 개발 시 테스트 Data", "별첨. 조회 로직"]
rest = [n for n in wb.sheetnames if n not in order]
wb._sheets = [wb[n] for n in order] + [wb[n] for n in rest]
wb.active = 0
wb.save(DST)
print("saved:", DST)

def restore_cover_images():
    # openpyxl 은 템플릿 표지의 그림을 읽지 못해 저장하면 로고가 빠진다. 템플릿의 drawing 을 zip 단위로 다시 붙인다.
    # 본문 시트의 화면 그림과 이름이 겹치지 않게 표지 그림은 drawingCover.xml, cover_*.png 로 넣는다
    import zipfile, re
    def first_sheet_path(z):
        wbx = z.read("xl/workbook.xml").decode("utf-8")
        rid = re.search(r'<sheet\b[^>]*\br:id="([^"]+)"', wbx).group(1)
        rels = z.read("xl/_rels/workbook.xml.rels").decode("utf-8")
        for el in re.findall(r"<Relationship\b[^>]*/>", rels):
            if 'Id="%s"' % rid in el:
                t = re.search(r'Target="([^"]+)"', el).group(1)
                return t[1:] if t.startswith("/") else "xl/" + t
    zt = zipfile.ZipFile(TPL)
    tsheet = first_sheet_path(zt)
    trels_path = tsheet.replace("worksheets/", "worksheets/_rels/") + ".rels"
    if trels_path not in zt.namelist(): return print("cover images restored: 0 (템플릿 표지에 그림 없음)")
    hit = re.search(r'Target="([^"]*drawings/[^"]+)"', zt.read(trels_path).decode("utf-8"))
    if not hit: return print("cover images restored: 0 (템플릿 표지에 그림 없음)")
    dname = hit.group(1).split("/")[-1]
    dxml = zt.read("xl/drawings/" + dname)
    drels = zt.read("xl/drawings/_rels/" + dname + ".rels").decode("utf-8")
    media = ["xl/media/" + t.split("/")[-1] for t in re.findall(r'Target="([^"]+)"', drels)]
    for mp in media: drels = drels.replace("/" + mp.split("/")[-1], "/cover_" + mp.split("/")[-1])
    cmedia = {mp: "xl/media/cover_" + mp.split("/")[-1] for mp in media}
    dname = "drawingCover.xml"
    zo = zipfile.ZipFile(DST)
    osheet = first_sheet_path(zo)
    orels_path = osheet.replace("worksheets/", "worksheets/_rels/") + ".rels"
    items = {n: zo.read(n) for n in zo.namelist()}
    zo.close()
    sx = items[osheet].decode("utf-8")
    if "xmlns:r=" not in sx[:600]:
        sx = sx.replace("<worksheet ", '<worksheet xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ', 1)
    tag = '<drawing r:id="rIdCover1"/>'
    for before in ("<legacyDrawing", "<tableParts", "<extLst", "</worksheet>"):
        if before in sx:
            sx = sx.replace(before, tag + before, 1); break
    items[osheet] = sx.encode("utf-8")
    rel = ('<Relationship Id="rIdCover1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" '
           'Target="../drawings/%s"/>' % dname)
    if orels_path in items:
        items[orels_path] = items[orels_path].decode("utf-8").replace("</Relationships>", rel + "</Relationships>").encode("utf-8")
    else:
        items[orels_path] = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
                             '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
                             + rel + "</Relationships>").encode("utf-8")
    items["xl/drawings/" + dname] = dxml
    items["xl/drawings/_rels/" + dname + ".rels"] = drels.encode("utf-8")
    for mp in media: items[cmedia[mp]] = zt.read(mp)
    ct = items["[Content_Types].xml"].decode("utf-8")
    if 'Extension="png"' not in ct:
        ct = ct.replace("<Default ", '<Default Extension="png" ContentType="image/png"/><Default ', 1)
    ct = ct.replace("</Types>", '<Override PartName="/xl/drawings/%s" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/></Types>' % dname)
    items["[Content_Types].xml"] = ct.encode("utf-8")
    with zipfile.ZipFile(DST, "w", zipfile.ZIP_DEFLATED) as zw:
        for n, b in items.items(): zw.writestr(n, b)
    print("cover images restored:", len(media))
restore_cover_images()

def verify():
    import zipfile
    wb2 = openpyxl.load_workbook(DST)
    text = " ".join(str(c.value) for w in wb2 for row in w.iter_rows() for c in row if c.value is not None)
    bad = [w for w in ("[FILL]", "(생략)", "~ 등", "주요 ", "—") if w in text]
    names = zipfile.ZipFile(DST).namelist()
    print("sheets:", wb2.sheetnames)
    print("FuncSpec rows:", wb2["2.Func Spec"].max_row, "| 별첨:", wb2["별첨. 조회 로직"].max_row,
          "| 테스트:", wb2["4. 개발 시 테스트 Data"].max_row)
    print("그림:", len([n for n in names if n.startswith("xl/media/")]), "개 (표지 %d)" % len([n for n in names if "/cover_" in n]))
    print("금지·미완 표현:", bad if bad else "0건")
    print("verify:", "PASS" if not bad else "FAIL: [FILL] 또는 금지 표현이 남아 있다")
verify()
