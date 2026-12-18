# -*- coding: utf-8 -*-
"""program-to-spec 기본 빌더 — As-Built Technical Design 표준 템플릿 (6시트 단일 Func Spec)
구 8시트 분리형 스켈레톤 대체 (2026-07-15). 구조 사양은 td-asbuilt.md.
기준: 검증된 As-Built TD 완성형(2026-07-14) — 구조·레이아웃·디자인·색상·작성 문법 고정

사용법:
  1) 이 파일을 .mzc-sap/specs/_td/build_td_<프로그램ID>.py 로 복사
  2) PROG / SRC / DST 를 채우고, 각 장의 [TODO] 를 소스 실측·FD 내용으로 채운다
     (작성 사양은 mzc-sap program-to-spec 스킬의 td-asbuilt.md — 단, 시트 구조는 본 템플릿이 우선)
  3) FORMS_CHECK / SYMS_CHECK / KEYOBJ_CHECK 에 프로그램별 전수 목록을 채운다 (완전성 기계검증용)
  4) python 실행 → verify() PASS 확인. 문서 수정은 항상 이 스크립트를 고쳐 재생성 (xlsx 직접 편집 금지)

고정 구조 (6시트 — 변경 금지):
  0.표지 / 1. 개요(개정 이력·프로그램 개요·확정 사항·오픈 이슈) /
  2.Func Spec_(목차 → 용어 범례 → A-0~R 순차 단일시트) / 3_테이블 목록 / 4. 개발 시 테스트 Data / (Opt.)※유의사항(원본 계승)
"""
import os, shutil, math
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

# ── [TODO] 프로그램별 입력 ───────────────────────────────────────
SRC  = r""                                    # 원본 문서(FD/기존 TD) xlsx — "(Opt.)" 시트 계승용. 없으면 ""
DST  = r"<생성할 TD xlsx 전체 경로 — _V1.0 포함>"   # [TODO] (SAP 모듈 XX)_<개발번호>_Technical Design_..._V1.0.xlsx
PROG = {"id": "Z_____",                        # [TODO] 프로그램 ID
        "title": "<프로그램 국문 제목>",        # [TODO]
        "title_en": "<영문 제목>",              # [TODO]
        "module": "XX",                        # [TODO] FI/SD/MM ...
        "devno": "0000",                       # [TODO] 개발번호 (예: 1074)
        "version": "V1.0", "date": "YYYY-MM-DD",   # [TODO] 작성일
        "author": "SWDEV01",                   # 기본 작성자 (필요 시 변경)
        "project": ""}                         # [TODO] 표지 머리글에 찍을 프로젝트/시스템명.
                                               # 비우면 머리글에서 프로젝트 부분이 생략된다.

# 완전성 기계검증 목록 — [TODO] 프로그램별 전수 채움 (비우면 해당 검사 생략)
FORMS_CHECK  = []   # 예: ["get_data", "alv_fieldcat", ...] — F01의 FORM 전수
SYMS_CHECK   = []   # 예: ["b01","e01"] + [f"m{i:02d}" for i in range(42)] + ...
KEYOBJ_CHECK = []   # 예: ["zfi_doc_posting","zfit1810", ...] — 핵심 FM/테이블

if SRC and os.path.exists(SRC):
    try:
        shutil.copyfile(SRC, DST)
    except PermissionError:
        DST = DST.replace("_V1.0", "_V1.1")
        shutil.copyfile(SRC, DST)
    wb = openpyxl.load_workbook(DST)
    for name in list(wb.sheetnames):           # (Opt.) 시트만 원본 유지
        if name.startswith("(Opt.)"):
            continue
        del wb[name]
else:
    wb = openpyxl.Workbook()
    del wb[wb.sheetnames[0]]

# ── 스타일 (확정 체계 — 변경 금지) ─────────────────
F_SEC  = Font(name="맑은 고딕", size=12, bold=True, color="1F3864")
F_SUB  = Font(name="맑은 고딕", size=10, bold=True, color="1F3864")
F_HDR  = Font(name="맑은 고딕", size=9,  bold=True)
F_N    = Font(name="맑은 고딕", size=9)
F_B    = Font(name="맑은 고딕", size=9,  bold=True)
F_NOTE = Font(name="맑은 고딕", size=9,  bold=True, color="C00000")
F_GRAY = Font(name="맑은 고딕", size=9,  italic=True, color="808080")
F_TTL  = Font(name="맑은 고딕", size=10, bold=True, color="FFFFFF")
F_BTN  = Font(name="맑은 고딕", size=8,  bold=True, color="1F3864")
F_A8   = Font(name="맑은 고딕", size=8)
F_A8B  = Font(name="맑은 고딕", size=8, bold=True)
F_DOT_G = Font(name="맑은 고딕", size=11, bold=True, color="00B050")
F_DOT_Y = Font(name="맑은 고딕", size=11, bold=True, color="FFC000")
F_DOT_R = Font(name="맑은 고딕", size=11, bold=True, color="FF0000")
FILL_SEC = PatternFill("solid", fgColor="DDEBF7")
TITLE_BG = "32363A"; TOOL_BG = "F0F0F0"; BTN_BG = "E1E6EB"
AHDR_BG  = "D8DDE3"; L1A = "DCE6F1"; L1B = "FFFFFF"; L2 = "FFF2A8"
POP_BG   = "4472C4"; NAVY = "1F3864"
BOX_SCR  = "DDEBF7"; BOX_DB = "FFF2CC"; BOX_UPD = "E2EFDA"; BOX_BTN = "F2F2F2"
F_ARR    = Font(name="맑은 고딕", size=9, italic=True, color="808080")
thin = Side(style="thin", color="A6A6A6")
BOX  = Border(left=thin, right=thin, top=thin, bottom=thin)
WRAP = Alignment(wrap_text=True, vertical="top")
TOPL = Alignment(vertical="center", horizontal="left")
CTR  = Alignment(horizontal="center", vertical="center", wrap_text=True)
CTRV = Alignment(horizontal="center", vertical="center")
RGT  = Alignment(horizontal="right", vertical="center")

COLW = 9.5
NCOL_FIRST = 3
NCOL_LAST  = 19

def units(t):
    return sum(2 if ord(ch) > 127 else 1 for ch in str(t))

def fillhex(h): return PatternFill("solid", fgColor=h)

class W:
    """작성 헬퍼 — sec(섹션 띠)/sub/free/note(빨간 주석)/mcell(병합)/table(자동 행높이)"""
    def __init__(self, ws):
        self.ws = ws; self.r = 1
    def blank(self, n=1): self.r += n
    def sec(self, text):
        self.r += 2
        c = self.ws.cell(self.r, 2, text); c.font = F_SEC; c.fill = FILL_SEC
        for col in range(3, NCOL_LAST + 1):
            self.ws.cell(self.r, col).fill = FILL_SEC
        self.ws.row_dimensions[self.r].height = 20
        self.r += 1
    def sub(self, text):
        self.r += 1
        self.ws.cell(self.r, 2, text).font = F_SUB
    def free(self, text, col=3, font=None):
        self.r += 1
        c = self.ws.cell(self.r, col, text)
        c.font = font or F_N; c.alignment = TOPL
    def note(self, text, col, row=None):
        rr = row if row else self.r
        c = self.ws.cell(rr, col, text); c.font = F_NOTE; c.alignment = TOPL
    def mcell(self, row, c1, c2, v, font=F_N, bg=None, al=None, border=BOX):
        if c2 > c1:
            self.ws.merge_cells(start_row=row, start_column=c1, end_row=row, end_column=c2)
        x = self.ws.cell(row, c1, v); x.font = font
        if bg: x.fill = fillhex(bg)
        x.alignment = al or WRAP
        if border:
            for c in range(c1, c2 + 1):
                self.ws.cell(row, c).border = border
                if bg: self.ws.cell(row, c).fill = fillhex(bg)
        return x
    def table(self, spans, headers, rows):
        self.r += 1
        for (c1, c2), h in zip(spans, headers):
            self.mcell(self.r, c1, c2, h, F_HDR, "EDEDED", CTR)
        self.ws.row_dimensions[self.r].height = 18
        for rowvals in rows:
            self.r += 1
            maxlines = 1
            for (c1, c2), v in zip(spans, rowvals):
                self.mcell(self.r, c1, c2, v, F_N, None, WRAP)
                span_chars = (c2 - c1 + 1) * COLW - 2
                maxlines = max(maxlines, min(8, math.ceil(max(1, units(v)) / span_chars)))
            self.ws.row_dimensions[self.r].height = 13.5 * maxlines + 3

def make_sheet(title, idx):
    ws = wb.create_sheet(title, idx)
    ws.sheet_view.showGridLines = False
    ws.column_dimensions["A"].width = 2
    ws.column_dimensions["B"].width = 3
    for c in range(NCOL_FIRST, NCOL_LAST + 1):
        ws.column_dimensions[get_column_letter(c)].width = COLW
    return ws

# ════════════════════════════════════════════════════════════════
# 0.표지 — 좌측 정렬, 상·하단 네이비 바 (머리글은 PROG["project"]로 가변)
# ════════════════════════════════════════════════════════════════
F_CV1 = Font(name="맑은 고딕", size=28, bold=True, color=NAVY)
F_CV2 = Font(name="맑은 고딕", size=14, bold=True, color=NAVY)
F_CV3 = Font(name="맑은 고딕", size=11, color="808080")
ws = make_sheet("0.표지", 0); w = W(ws)
for c in range(NCOL_FIRST, NCOL_LAST + 1): ws.cell(4, c).fill = fillhex(NAVY)
ws.row_dimensions[4].height = 8
_cover_head = "  ·  ".join(x for x in [PROG.get("project", ""),
                                       "SAP 모듈 %s" % PROG["module"],
                                       PROG["devno"]] if x)
w.mcell(8,  3, 19, _cover_head, F_CV3, None, TOPL, None)
w.mcell(12, 3, 19, "Technical Design", F_CV1, None, TOPL, None); ws.row_dimensions[12].height = 42
w.mcell(14, 3, 19, "( As-Built — 구현 완료 기준 )", F_CV3, None, TOPL, None)
w.mcell(18, 3, 19, "%s  —  %s" % (PROG["id"], PROG["title"]), F_CV2, None, TOPL, None); ws.row_dimensions[18].height = 26
w.mcell(19, 3, 19, PROG["title_en"], F_CV3, None, TOPL, None)
for _r, _l, _v in [(24, "Module / T-Code", "%s  /  %s" % (PROG["module"], PROG["id"])),
                   (25, "Version / Date",  "%s  /  %s" % (PROG["version"], PROG["date"])),
                   (26, "작성",            PROG["author"]),
                   (27, "기준",            "%s Program Spec 서식 · 구현 소스(As-Built)" % PROG["devno"])]:
    w.mcell(_r, 3, 5,  _l, F_HDR, "EDEDED", TOPL)
    w.mcell(_r, 6, 15, _v, F_N, None, TOPL)
    ws.row_dimensions[_r].height = 18
_bar = 30
for c in range(NCOL_FIRST, NCOL_LAST + 1): ws.cell(_bar, c).fill = fillhex(NAVY)
ws.row_dimensions[_bar].height = 8
ws.sheet_properties.tabColor = NAVY

# ════════════════════════════════════════════════════════════════
# 1. 개요 — 개정 이력 / 프로그램 개요 / 확정 사항 / 오픈 이슈
# ════════════════════════════════════════════════════════════════
ws = make_sheet("1. 개요", 1); w = W(ws)
ws.cell(1, 2, "%s 개요 — 개정 이력 · 프로그램 개요 · 확정 사항 · 오픈 이슈" % PROG["id"]).font = F_SEC
w.sec("1. 개정 이력")
w.table([(3, 3), (4, 5), (6, 7), (8, 9), (10, 19)], ["No", "Version", "작성일", "작성자", "변경 내용"], [
    ["1", "V1.0", PROG["date"], PROG["author"], "최초 작성 (As-Built Technical Design)"],
])
w.sec("2. 프로그램 개요")
w.table([(3, 5), (6, 19)], ["항목", "내용"], [
    ["프로그램명", "[TODO] 국문 프로그램명 (영문명)"],
    ["Program ID / T-Code", "[TODO] %s / %s  (Module %s, 유형 O/R 등, 개발번호 %s)" % (PROG["id"], PROG["id"], PROG["module"], PROG["devno"])],
    ["프로그램 상세(FD)", "[TODO] 정의서 '2. 개요' 원문 인용 — \"...\""],
    ["목적", "[TODO] 업무 목적 3~5문장 (As-Built 기준)"],
    ["주요 기능", "[TODO] ① ... ② ... ③ ... (번호 나열)"],
    ["화면 구성", "[TODO] 선택화면 → Screen NNNN + 팝업 n종 — 목업은 '2.Func Spec_' C·G·H·I·J장"],
    ["데이터", "[TODO] 주요 테이블 요약 — '3_테이블 목록' 시트 참조"],
])
w.sec("3. 확정 사항 (컨설턴트/사용자 협의)")
w.table([(3, 6), (7, 19)], ["항목", "확정 내용"], [
    ["[TODO] 확정 항목", "[TODO] 확정 내용 — 반드시 (YYYY-MM-DD) 날짜 포함. FD 대비 변경점 전부 기록. 소스 주석의 '확정 대기'가 이후 확정됐는지 검증"],
])
w.sec("4. 오픈 이슈 (확정 대기)")
w.table([(3, 3), (4, 10), (11, 19)], ["#", "이슈", "현재 상태 / 방향"], [
    ["1", "[TODO] 이슈 — 소스 도출 리스크(부호·abs 조합, 잔재 코드, DDIC 오지정, 권한 부재 등)도 반드시 채번", "[TODO] 현재 상태 / 확인 주체·방향"],
])
w.blank()
w.free("※ 상세 로직·화면·기술 사양은 '2.Func Spec_' 시트 (상단 목차 A~R 참조). 해결된 이슈는 '3. 확정 사항'으로 이동.", font=F_GRAY)
ws.freeze_panes = "A2"
ws.sheet_properties.tabColor = "8EA9DB"

# ════════════════════════════════════════════════════════════════
# 2.Func Spec_ — 단일 시트, A-0~R 순차
# ════════════════════════════════════════════════════════════════
ws = make_sheet("2.Func Spec_", 2); w = W(ws)
ws.cell(1, 2, "%s Technical Design — Functional / Technical Spec (As-Built, %s / %s)" % (PROG["id"], PROG["version"], PROG["date"])).font = F_SEC
w.sub("목차 (Contents)")
w.table([(3, 3), (4, 10), (11, 11), (12, 19)], ["장", "내용", "장", "내용"], [
    ["A-0", "업무 배경과 사용 흐름", "A", "구현 기능 개요"],
    ["B", "업무 및 데이터 Flow (도식)", "C", "선택화면 (목업)"],
    ["D", "데이터 조회 로직", "E", "핵심 계산/판정 규칙"],
    ["F", "조회필드 매핑 (As-Built)", "G", "화면 설계 — 메인 ALV (목업)"],
    ["H", "갱신(전기) 로직 (팝업 목업)", "I", "취소(역분개) 로직 (팝업 목업)"],
    ["J", "이력 테이블 설계 (팝업 목업)", "K", "주요 메시지 사용처"],
    ["L", "FORM 루틴 목록", "M", "데이터 사전 (상수/변수/타입)"],
    ["N", "ALV 필드카탈로그", "O", "이벤트 흐름 · 모듈 · GUI"],
    ["P", "함수 모듈 인터페이스 (실측)", "Q", "Z테이블 필드 정의"],
    ["R", "텍스트 심볼 전체 목록", "", ""],
])
w.free("구성: A~L 기능 명세(화면 목업 본문 포함) / M~R 기술 상세(재구현용 데이터·카탈로그·인터페이스). 확정 사항·오픈 이슈는 '1. 개요' 시트 참조", font=F_GRAY)
w.free("※ 조회 전용 프로그램이면 H·I·J장은 생략/축소하고 목차에서 '(해당 없음)' 표기", font=F_GRAY)
w.sub("용어·약어 (본문 공통)")
w.table([(3, 4), (5, 10), (11, 12), (13, 19)], ["용어", "의미", "용어", "의미"], [
    ["[TODO] 용어", "[TODO] 의미 — 반복 용어 10~16개(2열 페어). 같은 글자가 두 뜻이면 반드시 구분 명시 (예: KOART 'S' vs SHKZG 'S')", "기술필드", "화면에 표시하지 않고(no_out+tech) 프로그램 내부 로직에서만 쓰는 필드"],
])

w.sec("A-0. 업무 배경과 사용 흐름")
w.free("[TODO] '누가·언제·왜' — 담당 조직의 업무 사이클 관점 서술 (① ② ③ 단계, 기술 Flow와 별개의 업무 관점)", font=F_B)
w.free("[TODO] 흐름의 목적 1문장", font=F_B)
w.free("[TODO] 근거: FD 절 번호·원문. FD 없이 역추론한 서술에는 이 회색 주석 필수 — \"소스 동작에서 역추론 — 현업 확인 요망\"", font=F_GRAY)

w.sec("A. Implemented Functionality (구현 기능 개요)")
w.free("[TODO] 1. 주기능 (번호 목록 3~5개 + 하위 1.1~)")
w.free("[TODO]    1.1  하위 기능")
w.free("※ 원 요구사항 출처: [TODO] 정의서 'A. Desired Functionality' 어느 절 — 원문 인용. 본 TD는 그 요구의 As-Built 구체화.", font=F_GRAY)

w.sec("B. 업무 및 데이터 Flow (도식)")
# 범례 (4색 고정)
w.r += 1
w.mcell(w.r, 3, 6,  "화면 / 사용자", F_N, BOX_SCR, CTR)
w.mcell(w.r, 7, 10, "DB 조회", F_N, BOX_DB, CTR)
w.mcell(w.r, 11, 14, "갱신 / 전기 처리", F_N, BOX_UPD, CTR)
w.mcell(w.r, 15, 19, "버튼 분기", F_N, BOX_BTN, CTR)
w.ws.row_dimensions[w.r].height = 17
w.blank()
# 선택화면 (전폭 박스)
w.r += 1
w.mcell(w.r, 3, 19, "[TODO] 선택화면  —  주요 조건 나열", F_B, BOX_SCR, CTR)
w.ws.row_dimensions[w.r].height = 22
w.r += 1
w.mcell(w.r, 3, 19, "▼  [TODO] START-OF-SELECTION → 메인 FORM (화살표 라벨은 회색 이탤릭)", F_ARR, None, CTRV, None)
w.ws.row_dimensions[w.r].height = 15
# 조회 소스 4분할 병렬 (필요 수만큼 분할 조정)
w.r += 1
w.mcell(w.r, 3, 6,  "[TODO] ① 조회 소스\n요약", F_N, BOX_DB, CTR)
w.mcell(w.r, 7, 10, "[TODO] ② 조회 소스\n요약", F_N, BOX_DB, CTR)
w.mcell(w.r, 11, 14, "[TODO] ③ 조회 소스\n요약", F_N, BOX_DB, CTR)
w.mcell(w.r, 15, 19, "[TODO] ④ 조회 소스\n요약", F_N, BOX_DB, CTR)
w.ws.row_dimensions[w.r].height = 46
w.r += 1
w.mcell(w.r, 3, 19, "▼  [TODO] 중간 산출물 구성", F_ARR, None, CTRV, None)
w.ws.row_dimensions[w.r].height = 15
# 메인 화면 (전폭 박스)
w.r += 1
w.mcell(w.r, 3, 19, "[TODO] 화면 NNNN  —  메인 ALV 설명", F_B, BOX_SCR, CTR)
w.ws.row_dimensions[w.r].height = 22
w.blank()
# 버튼 분기 2단: [버튼(회색, C~F)] + [처리(카테고리 색, G~S)]
for btn, act, bg in [
    ("[TODO 버튼]", "[TODO] 처리 FORM — 설명 (조회성=연노랑 BOX_DB)", BOX_DB),
    ("[TODO 버튼]", "[TODO] 처리 FORM — 설명 (갱신/전기=연초록 BOX_UPD)", BOX_UPD),
    ("[TODO 버튼]", "[TODO] 처리 FORM — 설명 (화면 이동 등=회색 BOX_BTN)", BOX_BTN),
]:
    w.r += 1
    w.mcell(w.r, 3, 6, btn, F_B, BOX_BTN, CTR)
    w.mcell(w.r, 7, 19, act, F_N, bg, TOPL)
    w.ws.row_dimensions[w.r].height = 18

w.sec("C. Input Data — 선택화면 (목업)")
w.free("[Input Screen]  ※ 우측 빨간 주석 = 연결 로직", font=F_GRAY)
w.r += 1
w.mcell(w.r, 3, 10, "[TODO] 선택화면 블록 타이틀 (TEXT-b01)", F_TTL, TITLE_BG, TOPL); w.ws.row_dimensions[w.r].height = 18
w.r += 1
w.mcell(w.r, 3, 10, "⏵ 실행(F8)    저장    뒤로", F_BTN, TOOL_BG, TOPL)
for lbl, v1, tld, v2, req, note in [
    ("[TODO] 필드라벨", "[TODO] 값", "",  "",          "필수", "◀ [TODO] 파라미터명 — 기본값·검증 메시지·초기화 로직"),
    ("[TODO] 기간형",  "[TODO] 시작", "~", "[TODO] 끝", "",    "◀ [TODO] SELECT-OPTIONS — INITIALIZATION 기본값"),
]:
    w.r += 1
    w.mcell(w.r, 3, 4, lbl, F_N, None, TOPL, None)
    w.mcell(w.r, 5, 6, v1, F_N, "FFFFFF", TOPL, BOX)
    w.mcell(w.r, 7, 7, tld, F_N, None, CTRV, None)
    w.mcell(w.r, 8, 9, v2, F_N, "FFFFFF" if tld else None, TOPL, BOX if tld else None)
    w.mcell(w.r, 10, 10, req, F_B, None, CTRV, None)
    w.note(note, 11)
    w.ws.row_dimensions[w.r].height = 16
w.blank()
w.free("[TODO] 동작: 실행(F8) → 검증 → 메인 조회 → 화면 호출 흐름 1줄")

w.sec("D. 데이터 조회 로직 — FORM <메인 조회 FORM>")
w.free("[TODO] 구조 요약 1줄 (예: 오케스트레이터 — 일괄 CLEAR 후 하위 FORM 순차 수행)", font=F_NOTE)
w.table([(3, 3), (4, 6), (7, 9), (10, 19)], ["#", "FORM", "처리", "상세"], [
    ["1", "[TODO]", "[TODO]", "[TODO] 조인 키·WHERE·집계·폴백까지 소스 그대로 — 단계 10±3"],
])

w.sec("E. 핵심 계산/판정 규칙")
w.sub("E-1. [TODO] 분류/판정 규칙")
w.table([(3, 9), (10, 19)], ["조건", "분류"], [
    ["[TODO] 조건", "[TODO] 분류·부호 처리"],
])
w.sub("E-2. [TODO] 컬럼별 산식")
w.table([(3, 5), (6, 12), (13, 19)], ["컬럼", "산식", "비고"], [
    ["[TODO] 컬럼", "[TODO] 산식 (업무 언어 + 변수명 병기)", "[TODO] 예외(부호·반올림·부분처리) / FD 산식과 관계(계승/변경)"],
])

w.sec("F. 조회필드 매핑 — 구현 기준 (As-Built)")
w.free("[레벨] 1 = 헤더 행 / 2 = 상세 행 / 1·2 = 양쪽 표시하되 산식 다름 — 프로그램에 맞게 범례 수정", font=F_GRAY)
w.table([(3, 5), (6, 9), (10, 10), (11, 13), (14, 19)],
        ["조회필드", "원천 / 설명", "레벨", "Table-Field", "처리방법"], [
    ["[TODO]", "[TODO]", "1", "[TODO]", "[TODO]"],
])

w.sec("G. 화면 설계 — 메인 ALV (목업)")
w.free("[Screen NNNN]  ※ 데이터 = 실측값 원칙 — 실측 없으면 \"예시값\" 명시 표기. 상세 행 = 노랑", font=F_GRAY)
w.r += 1
w.mcell(w.r, 3, 19, "[TODO] 화면 타이틀", F_TTL, TITLE_BG, TOPL); w.ws.row_dimensions[w.r].height = 18
w.r += 1
for i, btn in enumerate(["[TODO버튼1]", "[TODO버튼2]"]):
    w.mcell(w.r, 3 + i, 3 + i, btn, F_BTN, BTN_BG, CTRV)
w.note("◀ GUI Status 구성 — 버튼·ALV 자체 툴바 설명", 6)
w.ws.row_dimensions[w.r].height = 16
# [TODO] ALV 그리드: 헤더 17컬럼(C~S) + 데이터 행 — 아래 문법 유지
ALV_HDR = ["[TODO]"] * 3 + [""] * 14                     # [TODO] 17개 헤더로 교체
ALV_ROWS = [
    (1, ["예시값"] * 17),                                 # (1=헤더 행 줄무늬, 2=상세 행 노랑)
    (2, ["예시값"] * 17),
]
w.r += 1
for i, h in enumerate(ALV_HDR):
    x = w.ws.cell(w.r, 3 + i, h); x.font = F_A8B; x.fill = fillhex(AHDR_BG); x.border = BOX; x.alignment = CTRV
w.ws.row_dimensions[w.r].height = 15
stripe = 0
for lvl, vals in ALV_ROWS:
    w.r += 1
    if lvl == 1:
        bg = L1A if stripe % 2 == 0 else L1B; stripe += 1
    else:
        bg = L2
    for i, v in enumerate(vals):
        x = w.ws.cell(w.r, 3 + i, v); x.font = F_A8; x.fill = fillhex(bg); x.border = BOX
        x.alignment = CTRV if i < 9 else RGT
    w.ws.row_dimensions[w.r].height = 14
w.blank()
w.note("[TODO] ① 동작 주석 — ①~⑤ 빨간 주석으로 화면 동작·산식 연결", 3); w.r += 1

w.sec("H. 갱신(전기) 로직")
w.sub("H-1. 처리 순서")
w.table([(3, 3), (4, 6), (7, 19)], ["#", "처리", "상세"], [
    ["1", "[TODO]", "[TODO] 선택/검증/생성/후처리 순서 — 안전장치(스킵·한도)까지"],
])
w.blank()
w.free("[팝업 H] 확인 팝업 (POPUP_TO_CONFIRM)", font=F_GRAY)
w.r += 1
w.mcell(w.r, 3, 10, "[TODO] 팝업 타이틀", F_TTL, POP_BG, TOPL); w.ws.row_dimensions[w.r].height = 17
w.r += 1
w.mcell(w.r, 3, 10, "[TODO] 확인 문구", F_N, "FFFFFF", TOPL)
w.note("◀ [TODO] 분기 설명", 11)
w.r += 1
w.mcell(w.r, 3, 10, "      [ Yes ]      [ No ]", F_BTN, "FFFFFF", TOPL)
w.blank(2)
w.free("[팝업 K] 처리결과 (신호등 ALV) — 아래 색상 ● 문법 유지", font=F_GRAY)
w.r += 1
w.mcell(w.r, 3, 14, "Processing Result", F_TTL, POP_BG, TOPL); w.ws.row_dimensions[w.r].height = 17
spans_k = [(3, 3), (4, 4), (5, 6), (7, 8), (9, 14)]
w.r += 1
for (c1, c2), h in zip(spans_k, ["상태", "처리구분", "[TODO]키", "결과", "메시지"]):
    w.mcell(w.r, c1, c2, h, F_A8B, AHDR_BG, CTRV)
w.ws.row_dimensions[w.r].height = 15
for dot_font, a, b, c, d in [
    (F_DOT_G, "[TODO]", "예시값", "예시값", "성공 메시지 (녹=S)"),
    (F_DOT_Y, "[TODO]", "예시값", "",       "스킵·경고 메시지 (황=W)"),
    (F_DOT_R, "[TODO]", "예시값", "",       "오류 메시지 (적=E)"),
]:
    w.r += 1
    w.mcell(w.r, 3, 3, "●", dot_font, "FFFFFF", CTRV)
    w.mcell(w.r, 4, 4, a, F_A8, "FFFFFF", CTRV)
    w.mcell(w.r, 5, 6, b, F_A8, "FFFFFF", TOPL)
    w.mcell(w.r, 7, 8, c, F_A8, "FFFFFF", TOPL)
    w.mcell(w.r, 9, 14, d, F_A8, "FFFFFF", TOPL)
    w.ws.row_dimensions[w.r].height = 15
w.note("◀ 녹=성공(S) / 황=스킵·경고(W) / 적=오류(E)", 15, w.r - 2)
w.blank()
w.sub("H-2. [TODO] 특성·파생값 매핑 (해당 시)")
w.table([(3, 5), (6, 8), (9, 19)], ["필드", "원천", "의미"], [
    ["[TODO]", "[TODO]", "[TODO]"],
])
w.sub("H-3. 전표 구조와 갱신 목적 — 왜 하는가 (비개발자용 배경, 필수)")
w.table([(3, 5), (6, 19)], ["구분", "내용"], [
    ["문제", "[TODO] 어떤 업무 문제가 있는가"],
    ["해결(구조)", "[TODO] 어떤 구조로 해결하는가"],
    ["왜 리포트만으론 부족한가", "[TODO]"],
    ["역할 요약", "[TODO]"],
])

w.sec("I. 취소(역분개) 로직")
w.table([(3, 3), (4, 6), (7, 19)], ["#", "처리", "상세"], [
    ["1", "[TODO]", "[TODO] 순서표 + 판정 규칙"],
])
w.blank()
w.free("[팝업 I] [TODO] 입력 팝업 (POPUP_GET_VALUES 등)", font=F_GRAY)
w.r += 1
w.mcell(w.r, 3, 10, "[TODO] 팝업 타이틀", F_TTL, POP_BG, TOPL); w.ws.row_dimensions[w.r].height = 17
w.r += 1
w.mcell(w.r, 3, 5, "[TODO] 라벨 :", F_N, "FFFFFF", TOPL)
w.mcell(w.r, 6, 8, "[TODO] 값", F_N, "FFFFFF", TOPL, BOX)
w.note("◀ [TODO] 기본값·판정 규칙", 10)

w.sec("J. 이력 테이블 설계")
w.table([(3, 7), (8, 13), (14, 19)], ["필드", "의미", "기록 시점"], [
    ["[TODO]", "[TODO]", "[TODO]"],
])
w.free("[TODO] 활성 상태 판정 규칙 (재실행 차단·복원)", font=F_B)

w.sec("K. 주요 메시지 사용처 (전체 심볼 목록은 R장)")
w.table([(3, 5), (6, 19)], ["Sym", "내용"], [
    ["[TODO]", "[TODO] 핵심 메시지만 — 상세는 R장 상호참조"],
])

w.sec("L. FORM 루틴 목록")
w.table([(3, 4), (5, 11), (12, 19)], ["분류", "FORM", "역할"], [
    ["[TODO] 분류", "[TODO] FORM 전수 — 누락 금지", "[TODO] 역할. dead code는 '호출 경로 없는 미사용 코드' 명시"],
])

w.sec("M. 데이터 사전 — 전역 상수 / 변수 / 타입")
w.sub("M-1. 선택화면 오브젝트")
w.table([(3, 5), (6, 9), (10, 12), (13, 19)], ["오브젝트", "선언", "필수", "설명"], [
    ["[TODO]", "[TODO]", "", "[TODO]"],
])
w.sub("M-2. 전역 상수 (CONSTANTS) — 값 + 업무 의미")
w.table([(3, 6), (7, 9), (10, 19)], ["상수명", "값", "용도"], [
    ["[TODO]", "[TODO]", "[TODO]"],
])
w.sub("M-3. 전역 변수 (DATA)")
w.table([(3, 7), (8, 11), (12, 19)], ["변수명", "타입", "용도"], [
    ["[TODO]", "[TODO]", "[TODO]"],
])
w.sub("M-4. 메인 구조 전 필드 (어느 레벨에서 채워지고 어디 쓰이는지)")
w.free("[채움/비고] 범례 — 프로그램에 맞게 수정", font=F_GRAY)
w.table([(3, 6), (7, 9), (10, 14), (15, 19)], ["필드", "타입", "설명", "채움/비고"], [
    ["[TODO]", "[TODO]", "[TODO]", "[TODO]"],
])
w.sub("M-5. 보조 타입")
w.table([(3, 6), (7, 14), (15, 19)], ["타입", "필드", "용도"], [
    ["[TODO]", "[TODO]", "[TODO]"],
])

w.sec("N. ALV 필드카탈로그 (fieldcat FORM 순서 그대로 전 컬럼)")
w.free("[특수 속성] do_sum / cfieldname / no_out+tech / hotspot — 프로그램에 맞게 범례 수정", font=F_GRAY)
w.table([(3, 3), (4, 6), (7, 7), (8, 11), (12, 14), (15, 19)],
        ["No", "필드명", "Key", "헤더 (TEXT 심볼)", "참조 (ref_table-field)", "특수 속성"], [
    ["1", "[TODO]", "", "[TODO]", "[TODO]", "[TODO]"],
])

w.sec("O. 이벤트 흐름 · 모듈 · GUI 오브젝트")
w.sub("O-1. 리포트 이벤트")
w.table([(3, 6), (7, 10), (11, 19)], ["이벤트", "PERFORM", "처리"], [
    ["[TODO]", "[TODO]", "[TODO]"],
])
w.sub("O-2. 화면 모듈 (PBO/PAI) + 다이나프로 속성")
w.table([(3, 6), (7, 10), (11, 19)], ["모듈", "구분", "처리"], [
    ["[TODO]", "PBO/PAI", "[TODO]"],
])
w.sub("O-3. OK코드 / 툴바 기능 + GUI Status 구성")
w.table([(3, 5), (6, 9), (10, 19)], ["기능코드", "위치", "처리"], [
    ["[TODO]", "[TODO]", "[TODO]"],
])
w.sub("O-4. ALV 이벤트 (핸들러 → FORM 위임)")
w.table([(3, 6), (7, 10), (11, 19)], ["이벤트", "FORM", "처리"], [
    ["[TODO]", "[TODO]", "[TODO]"],
])

w.sec("P. 호출 함수 모듈 인터페이스 (커스텀 FM — ReadFunctionModule 실측)")
w.sub("P-1. [TODO] FM명 (그룹 [TODO]) — 역할")
w.table([(3, 7), (8, 11), (12, 19)], ["파라미터", "타입", "설명 / 본 프로그램 사용값"], [
    ["[TODO] 풀 시그니처 전체 — OPTIONAL/DEFAULT/미사용 포함, 호출부 기준 금지", "[TODO]", "[TODO] 실제 전달값 / 미사용 표기"],
])
w.free("내부 처리(소스 확인): [TODO] 커밋 위치·사전검증 오류코드·권한 우회 플래그·특수 규약까지", font=F_GRAY)

w.sec("Q. Z테이블 필드 정의 (GetTable 실측)")
w.table([(3, 3), (4, 7), (8, 8), (9, 11), (12, 19)], ["No", "필드", "Key", "타입", "설명"], [
    ["1", "[TODO]", "X", "[TODO]", "[TODO] (.INCLUDE는 한 행 요약 가능)"],
])
w.free("[TODO] 활성 판정·DML 안전장치(subrc/COMMIT) 규칙", font=F_B)

w.sec("R. 텍스트 심볼 전체 목록 (SE38 텍스트 요소)")
R_SYMS = [
    ("[TODO]", "[TODO] 심볼 전수 — 미사용/중복 심볼도 표기"),
]
pairs = []
half = math.ceil(len(R_SYMS) / 2)
for i in range(half):
    left = R_SYMS[i]
    right = R_SYMS[i + half] if i + half < len(R_SYMS) else ("", "")
    pairs.append([left[0], left[1], right[0], right[1]])
w.table([(3, 3), (4, 10), (11, 11), (12, 19)], ["Sym", "텍스트", "Sym", "텍스트"], pairs)
ws.freeze_panes = "A2"
ws.sheet_properties.tabColor = "FFC7CE"

# ════════════════════════════════════════════════════════════════
# 3_테이블 목록 / 4. 개발 시 테스트 Data
# ════════════════════════════════════════════════════════════════
ws = make_sheet("3_테이블 목록", 3); w = W(ws)
ws.cell(1, 2, "Related Table / Function List (As-Built)").font = F_SEC
w.sec("1. 테이블 목록")
w.table([(3, 4), (5, 7), (8, 8), (9, 9), (10, 19)],
        ["Table ID", "Description", "구분", "CRUD", "주요처리명세"], [
    ["[TODO]", "[TODO]", "T", "R", "[TODO] SELECT/INSERT/UPDATE 전수 — Z테이블은 DML 안전장치까지"],
])
w.free("* 구분 - T(Table), V(View), S(Structure) / CRUD - Create·Read·Update·Delete", font=F_GRAY)
w.sec("2. 호출 Function Module")
w.table([(3, 6), (7, 19)], ["Function", "역할"], [
    ["[TODO]", "[TODO] — 커스텀 FM 상세 계약은 P장"],
])
ws.sheet_properties.tabColor = "FF0000"

ws = make_sheet("4. 개발 시 테스트 Data", 4); w = W(ws)
ws.cell(1, 2, "테스트 Data 및 검증 결과 ([TODO] 회사코드/기간/시스템)").font = F_SEC
w.sec("검증 결과")
w.table([(3, 4), (5, 5), (6, 11), (12, 19)],
        ["키(전표 등)", "유형", "케이스", "검증 결과"], [
    ["[TODO]", "[TODO]", "[TODO] 검증된 케이스만 — 수치와 ✓ 포함", "[TODO]"],
])
w.sec("수행 상태 요약 (정직 표기)")
w.table([(3, 7), (8, 11), (12, 19)], ["구분", "상태", "비고"], [
    ["[TODO] 항목", "수행 / 재수행 필요 / 미수행", "[TODO] 증빙 종류(캡처/SQL/엑셀 대사) 또는 미수행 사유 병기"],
])
ws.sheet_properties.tabColor = "92D050"

# ════════════════════════════════════════════════════════════════
# 저장 + 검증
# ════════════════════════════════════════════════════════════════
try:
    wb.save(DST)
    print("saved:", DST)
except PermissionError:
    alt = DST.replace("_V1.0", "_V1.1")
    wb.save(alt)
    DST = alt
    print("대상 파일 열려 있어 대체 저장:", alt)

def verify():
    wb2 = openpyxl.load_workbook(DST)
    ws2 = wb2["2.Func Spec_"]
    secs = []
    for r in ws2.iter_rows(min_col=2, max_col=2):
        v = r[0].value
        if isinstance(v, str) and len(v) > 2 and v[0].isupper() and (v[1] == "." or v.startswith("A-0.")):
            secs.append(v.split(".")[0])
    exp = ["A-0", "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R"]
    print("2.Func Spec_ 장 순서:", secs, "→", "OK" if secs == exp else "NG")
    wrap = sum(1 for name in wb2.sheetnames for r in wb2[name].iter_rows(min_col=2, max_col=2)
               for c in r if c.value and c.alignment.wrap_text)
    print("B열 wrap 셀(0이어야 정상):", wrap)
    print("시트:", wb2.sheetnames)
    all_text = " ".join(str(c.value) for name in wb2.sheetnames for row in wb2[name].iter_rows()
                        for c in row if c.value is not None).lower()
    missing_forms = [f for f in FORMS_CHECK if f.lower() not in all_text]
    missing_syms = [s for s in SYMS_CHECK if s.lower() not in all_text]
    missing_obj = [k for k in KEYOBJ_CHECK if k.lower() not in all_text]
    todo = all_text.count("[todo]")
    print("FORM 누락:", missing_forms or ("0건" if FORMS_CHECK else "(목록 미설정 — 생략)"))
    print("심볼 누락:", missing_syms or ("0건" if SYMS_CHECK else "(목록 미설정 — 생략)"))
    print("핵심 오브젝트 누락:", missing_obj or ("0건" if KEYOBJ_CHECK else "(목록 미설정 — 생략)"))
    print("[TODO] 잔존:", todo, "건 — 완성 문서는 0이어야 함 (템플릿 샘플은 잔존 정상)")
    ok = (secs == exp) and wrap == 0 and not missing_forms and not missing_syms and not missing_obj
    print("verify(구조):", "PASS" if ok else "FAIL")
verify()
