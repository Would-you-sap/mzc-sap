# -*- coding: utf-8 -*-
"""function-to-spec 기본 빌더 — Function Module As-Built Technical Design (6시트 단일 Func Spec)
구조 사양은 fm-asbuilt.md. 서식·색상·빌더 규약은 program-to-spec의 td-skeleton.py와 동일하고
장 체계만 함수용(A-0~T)으로 재정의했다.

사용법:
  1) 이 파일을 .mzc-sap/specs/_td/build_fmtd_<FM명>.py 로 복사
  2) FM / SRC / DST 를 채우고, 각 장의 [TODO] 를 소스 실측·원본 문서 내용으로 채운다
  3) PARAMS_CHECK / FORMS_CHECK / SYMS_CHECK / KEYOBJ_CHECK 에 전수 목록을 채운다 (완전성 기계검증용)
  4) HAS_INTERFACE 로 T장 포함 여부를 지정 (SKILL.md <Interface_Chapter_Trigger> 판정 결과)
  5) python 실행 → verify() PASS 확인. 문서 수정은 항상 이 스크립트를 고쳐 재생성 (xlsx 직접 편집 금지)

고정 구조 (6시트 — 변경 금지):
  0.표지 / 1. 개요(개정 이력·함수 개요·확정 사항·오픈 이슈) /
  2.Func Spec_(목차 → 용어 범례 → A-0~T 순차) / 3_테이블 목록 / 4. 개발 시 테스트 Data / (Opt.)※유의사항(원본 계승)

필수 5장 (fm-asbuilt.md §0 계약 3 — '해당 없음' 불가):
  C 파라미터 계약 · K 반환 계약 · N 커밋 정책 · O 예외 매트릭스 · S 호출자
"""
import os, shutil, math
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

# ── [TODO] 함수별 입력 ───────────────────────────────────────────
SRC  = r""                                    # 원본 문서(Program Spec/기존 TD) xlsx — "(Opt.)" 시트 계승용. 없으면 ""
DST  = r"<생성할 TD xlsx 전체 경로 — _V1.0 포함>"   # [TODO] (SAP 모듈 XX)_<개발번호>_Technical Design_..._V1.0.xlsx
FM   = {"id": "Z_____",                        # [TODO] 함수 모듈명
        "group": "<함수 그룹>",                # [TODO] 예: ZXXFG100
        "title": "<함수 국문 제목>",           # [TODO]
        "title_en": "<영문 제목>",             # [TODO]
        "module": "XX",                        # [TODO] FI/SD/MM/CM ...
        "devno": "0000",                       # [TODO] 개발번호 (예: 0002)
        "gapid": "",                           # [TODO] GAP ID (없으면 "")
        "ptype": "RF",                         # [TODO] 유형 — RF(Remote Function)/NF(Normal Function)/I(Interface)
        "tcode": "해당 없음 (RFC)",            # 함수는 통상 T-Code 없음
        "version": "V1.0", "date": "YYYY-MM-DD",   # [TODO] 작성일
        "author": "SWDEV01",                   # 기본 작성자
        "project": ""}                         # [TODO] 표지 머리글 프로젝트/시스템명. 비우면 생략

HAS_INTERFACE = True    # [TODO] T장 포함 여부 — SKILL.md <Interface_Chapter_Trigger> 판정 결과
                        # False 면 T장이 "(해당 없음 — 내부 전용 FM)" 1줄로 렌더링된다 (장 순서는 유지)

# 완전성 기계검증 목록 — [TODO] 전수 채움 (비우면 해당 검사 생략)
PARAMS_CHECK = []   # 예: ["iv_uuid","iv_system",...] — 인터페이스 블록의 파라미터 전수 (EXCEPTIONS 포함)
FORMS_CHECK  = []   # 예: ["create_url","delete_url","set_return"] — 그룹 인클루드의 FORM 전수
SYMS_CHECK   = []   # 예: [f"m{i:02d}" for i in range(15)] — 텍스트 심볼 전수
KEYOBJ_CHECK = []   # 예: ["zcmt0100","so_object_insert",...] — 핵심 FM/테이블/클래스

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

# ── 스타일 (확정 체계 — 변경 금지) ───────────────────────────────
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
# 인터페이스 정의서 계승 색 (fm-asbuilt.md §4)
IF_HDR   = "E36C09"   # 인터페이스 헤더 (오렌지)
IF_LBL   = "FABF8F"   # 인터페이스 라벨 (살구)
IF_SRC   = "D99594"   # Source 매핑 헤더 (붉은)
IF_TGT   = "C2D69B"   # Target 매핑 헤더 (초록)
F_IFH    = Font(name="맑은 고딕", size=11, bold=True, color="FFFFFF")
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
    def table(self, spans, headers, rows, hdr_bg="EDEDED"):
        self.r += 1
        for (c1, c2), h in zip(spans, headers):
            self.mcell(self.r, c1, c2, h, F_HDR, hdr_bg, CTR)
        self.ws.row_dimensions[self.r].height = 18
        for rowvals in rows:
            self.r += 1
            maxlines = 1
            for (c1, c2), v in zip(spans, rowvals):
                self.mcell(self.r, c1, c2, v, F_N, None, WRAP)
                span_chars = (c2 - c1 + 1) * COLW - 2
                maxlines = max(maxlines, min(8, math.ceil(max(1, units(v)) / span_chars)))
            self.ws.row_dimensions[self.r].height = 13.5 * maxlines + 3
    def kv(self, label, value, l1=3, l2=5, v1=6, v2=19, bg="EDEDED"):
        """라벨-값 한 행 (표지 정보박스 / 인터페이스 헤더용)"""
        self.r += 1
        self.mcell(self.r, l1, l2, label, F_HDR, bg, TOPL)
        self.mcell(self.r, v1, v2, value, F_N, None, TOPL)
        self.ws.row_dimensions[self.r].height = 18

def make_sheet(title, idx):
    ws = wb.create_sheet(title, idx)
    ws.sheet_view.showGridLines = False
    ws.column_dimensions["A"].width = 2
    ws.column_dimensions["B"].width = 3
    for c in range(NCOL_FIRST, NCOL_LAST + 1):
        ws.column_dimensions[get_column_letter(c)].width = COLW
    return ws

# ════════════════════════════════════════════════════════════════
# 0.표지 — 좌측 정렬, 상·하단 네이비 바
# ════════════════════════════════════════════════════════════════
F_CV1 = Font(name="맑은 고딕", size=28, bold=True, color=NAVY)
F_CV2 = Font(name="맑은 고딕", size=14, bold=True, color=NAVY)
F_CV3 = Font(name="맑은 고딕", size=11, color="808080")
ws = make_sheet("0.표지", 0); w = W(ws)
for c in range(NCOL_FIRST, NCOL_LAST + 1): ws.cell(4, c).fill = fillhex(NAVY)
ws.row_dimensions[4].height = 8
_cover_head = "  ·  ".join(x for x in [FM.get("project", ""),
                                       "SAP 모듈 %s" % FM["module"],
                                       FM["devno"]] if x)
w.mcell(8,  3, 19, _cover_head, F_CV3, None, TOPL, None)
w.mcell(12, 3, 19, "Technical Design", F_CV1, None, TOPL, None); ws.row_dimensions[12].height = 42
w.mcell(14, 3, 19, "( As-Built — Function Module · 구현 완료 기준 )", F_CV3, None, TOPL, None)
w.mcell(18, 3, 19, "%s  —  %s" % (FM["id"], FM["title"]), F_CV2, None, TOPL, None); ws.row_dimensions[18].height = 26
w.mcell(19, 3, 19, FM["title_en"], F_CV3, None, TOPL, None)
for _r, _l, _v in [(24, "Module / 유형",   "%s  /  %s" % (FM["module"], FM["ptype"])),
                   (25, "함수 / 그룹",     "%s  /  %s" % (FM["id"], FM["group"])),
                   (26, "Version / Date",  "%s  /  %s" % (FM["version"], FM["date"])),
                   (27, "작성",            FM["author"]),
                   (28, "기준",            "%s Program Spec 서식 · 구현 소스(As-Built)" % FM["devno"])]:
    w.mcell(_r, 3, 5,  _l, F_HDR, "EDEDED", TOPL)
    w.mcell(_r, 6, 15, _v, F_N, None, TOPL)
    ws.row_dimensions[_r].height = 18
# 확정·오픈이슈 요약 박스 (1.개요 3·4절과 반드시 동기화)
w.mcell(31, 3, 15, "✓ 확정  |  [TODO] 확정 요약 3~4줄 (1.개요 3절과 일치)", F_N, "E2EFDA", TOPL)
w.mcell(32, 3, 15, "△ 오픈  |  [TODO] 오픈 이슈 n건 — 상세는 '1. 개요' 4절", F_N, "FFF2CC", TOPL)
w.mcell(34, 3, 19, "시트 구성: 0.표지 / 1.개요 / 2.Func Spec_(A-0~T) / 3_테이블 목록 / 4.테스트 Data",
        F_CV3, None, TOPL, None)
_bar = 36
for c in range(NCOL_FIRST, NCOL_LAST + 1): ws.cell(_bar, c).fill = fillhex(NAVY)
ws.row_dimensions[_bar].height = 8
ws.sheet_properties.tabColor = NAVY

# ════════════════════════════════════════════════════════════════
# 1. 개요
# ════════════════════════════════════════════════════════════════
ws = make_sheet("1. 개요", 1); w = W(ws)
ws.cell(1, 2, "%s 개요 — 개정 이력 · 함수 개요 · 확정 사항 · 오픈 이슈" % FM["id"]).font = F_SEC
w.sec("1. 개정 이력")
w.table([(3, 3), (4, 5), (6, 7), (8, 9), (10, 19)], ["No", "Version", "작성일", "작성자", "변경 내용"], [
    ["1", "V1.0", FM["date"], FM["author"], "최초 작성 (As-Built Technical Design)"],
])
w.free("※ GetRevisions 실측 이력이 있으면 버전별로 전수 기재 — 추측 이력 금지", font=F_GRAY)
w.sec("2. 함수 개요")
w.table([(3, 5), (6, 19)], ["항목", "내용"], [
    ["프로그램명", "[TODO] 국문명 (영문명)"],
    ["Program ID / 그룹", "%s / %s  (Module %s, 유형 %s, 개발번호 %s%s)" % (
        FM["id"], FM["group"], FM["module"], FM["ptype"], FM["devno"],
        ", GAP ID %s" % FM["gapid"] if FM["gapid"] else "")],
    ["T-Code", FM["tcode"]],
    ["프로그램 상세", "[TODO] 원본 정의서 '2. 개요' 원문 인용 — \"...\""],
    ["목적", "[TODO] 업무 목적 3~5문장 (As-Built 기준)"],
    ["주요 기능", "[TODO] ① ... ② ... ③ ..."],
    ["인터페이스", "[TODO] RFC 여부 · 연계 시스템 · 적용패턴 — 상세는 '2.Func Spec_' T장" if HAS_INTERFACE
                   else "내부 전용 FM — 외부 연계 없음 (T장 해당 없음)"],
    ["분석 범위", "[TODO] 대상 FM + 그룹 인클루드 n개 / 형제 FM n건(목록만)"],
    ["데이터", "[TODO] 주요 테이블 요약 — '3_테이블 목록' 시트 참조"],
])
w.free("* 유형 범례 — RF : Remote Function / NF : Normal Function / I : Interface / CL : Class", font=F_GRAY)
w.sec("3. 확정 사항 (컨설턴트/사용자 협의)")
w.table([(3, 6), (7, 19)], ["항목", "확정 내용"], [
    ["[TODO] 확정 항목", "[TODO] 확정 내용 — 반드시 (YYYY-MM-DD) 날짜 포함. 원본 문서 대비 변경점 전부 기록"],
])
w.sec("4. 오픈 이슈 (확정 대기)")
w.table([(3, 3), (4, 10), (11, 19)], ["#", "이슈", "현재 상태 / 방향"], [
    ["1", "[TODO] 이슈 — 도달 불가 분기, 예외 삼킴, 하드코딩 메시지, 정의서-구현 파라미터 불일치, "
          "미사용 파라미터, 호출자 0건 등 소스 도출 리스크도 반드시 채번", "[TODO] 현재 상태 / 확인 주체·방향"],
])
w.blank()
w.free("※ 상세 로직·계약·기술 사양은 '2.Func Spec_' 시트 (상단 목차 A-0~T 참조). 해결된 이슈는 '3. 확정 사항'으로 이동.", font=F_GRAY)
ws.freeze_panes = "A2"
ws.sheet_properties.tabColor = "8EA9DB"

# ════════════════════════════════════════════════════════════════
# 2.Func Spec_ — 단일 시트, A-0~T 순차
# ════════════════════════════════════════════════════════════════
ws = make_sheet("2.Func Spec_", 2); w = W(ws)
ws.cell(1, 2, "%s Technical Design — Function Module Spec (As-Built, %s / %s)"
        % (FM["id"], FM["version"], FM["date"])).font = F_SEC
w.sub("목차 (Contents)")
w.table([(3, 3), (4, 10), (11, 11), (12, 19)], ["장", "내용", "장", "내용"], [
    ["A-0", "업무 배경과 호출 맥락", "A", "구현 기능 개요"],
    ["B", "호출 · 데이터 Flow (도식)", "C", "인터페이스 계약 (파라미터 전수) ★"],
    ["D", "데이터 조회 로직", "E", "핵심 계산/판정 규칙"],
    ["F", "파라미터 · 필드 매핑", "G", "처리 분기별 로직"],
    ["H", "갱신 · 외부 연동 처리", "I", "취소/삭제 처리"],
    ["J", "로그 · 이력 테이블 설계", "K", "반환 계약 (BAPIRET2) ★"],
    ["L", "FORM / 서브루틴 목록", "M", "데이터 사전 (상수/변수/타입)"],
    ["N", "트랜잭션 · 커밋 정책 ★", "O", "예외 · 에러 매트릭스 ★"],
    ["P", "호출 외부 FM / 클래스 인터페이스", "Q", "Z테이블 필드 정의"],
    ["R", "텍스트 심볼 전체 목록", "S", "호출자 (Where-Used) ★"],
    ["T", "인터페이스 정의" + ("" if HAS_INTERFACE else " (해당 없음)"), "", ""],
])
w.free("★ = 필수 장 — 어떤 함수에서도 '해당 없음'이 될 수 없다 (호출자가 알아야 하는 계약)", font=F_NOTE)
w.free("구성: A-0~L 기능 명세 / M~T 기술·계약 상세(재구현 및 호출용). 확정 사항·오픈 이슈는 '1. 개요' 시트 참조", font=F_GRAY)
w.free("※ 성격상 없는 장(H·I·J 등)은 '해당 없음 — 사유' 표기하되 목차·순서는 유지", font=F_GRAY)
w.sub("용어·약어 (본문 공통)")
w.table([(3, 4), (5, 10), (11, 12), (13, 19)], ["용어", "의미", "용어", "의미"], [
    ["[TODO] 용어", "[TODO] 의미 — 반복 용어 10~16개(2열 페어). 같은 글자가 두 뜻이면 반드시 구분 명시",
     "미사용 파라미터", "인터페이스에 선언되어 있으나 본문에서 참조하지 않는 파라미터 (호환성 유지용일 수 있음 — 삭제 전 호출자 확인 필요)"],
])

w.sec("A-0. 업무 배경과 호출 맥락")
w.free("[TODO] '누가·언제·왜 이 함수를 부르는가' — 업무 사이클 관점 서술 (① ② ③ 단계, 기술 Flow와 별개)", font=F_B)
w.free("[TODO] 흐름의 목적 1문장", font=F_B)
w.free("[TODO] 근거: 정의서 절 번호·원문. 문서 없이 역추론한 서술에는 이 회색 주석 필수 — \"소스 동작에서 역추론 — 현업 확인 요망\"", font=F_GRAY)

w.sec("A. Implemented Functionality (구현 기능 개요)")
w.free("[TODO] 1. 주기능 (번호 목록 3~5개 + 하위 1.1~)")
w.free("[TODO]    1.1  하위 기능")
w.free("※ 원 요구사항 출처: [TODO] 정의서 'A. Desired Functionality' 어느 절 — 원문 인용. 본 TD는 그 요구의 As-Built 구체화.", font=F_GRAY)

w.sec("B. 호출 · 데이터 Flow (도식)")
w.r += 1
w.mcell(w.r, 3, 6,  "호출자 / 외부 시스템", F_N, BOX_SCR, CTR)
w.mcell(w.r, 7, 10, "DB · 설정 조회", F_N, BOX_DB, CTR)
w.mcell(w.r, 11, 14, "갱신 / 외부 연동", F_N, BOX_UPD, CTR)
w.mcell(w.r, 15, 19, "모드 분기", F_N, BOX_BTN, CTR)
w.ws.row_dimensions[w.r].height = 17
w.blank()
w.r += 1
w.mcell(w.r, 3, 19, "[TODO] 호출자  —  넘기는 주요 파라미터 나열", F_B, BOX_SCR, CTR)
w.ws.row_dimensions[w.r].height = 22
w.r += 1
w.mcell(w.r, 3, 19, "▼  [TODO] 함수 진입 → 파라미터 검증", F_ARR, None, CTRV, None)
w.ws.row_dimensions[w.r].height = 15
w.r += 1
w.mcell(w.r, 3, 8,  "[TODO] ① 설정/마스터 조회\n요약", F_N, BOX_DB, CTR)
w.mcell(w.r, 9, 13, "[TODO] ② 조회 소스\n요약", F_N, BOX_DB, CTR)
w.mcell(w.r, 14, 19, "[TODO] ③ 조회 소스\n요약", F_N, BOX_DB, CTR)
w.ws.row_dimensions[w.r].height = 46
w.r += 1
w.mcell(w.r, 3, 19, "▼  [TODO] 처리 대상 값 조립", F_ARR, None, CTRV, None)
w.ws.row_dimensions[w.r].height = 15
w.blank()
# 모드 분기 2단: [모드(회색, C~F)] + [처리(카테고리 색, G~S)]
for mode, act, bg in [
    ("[MODE=C]", "[TODO] 처리 FORM — 설명 (갱신/연동=연초록)", BOX_UPD),
    ("[MODE=U]", "[TODO] 처리 FORM — 설명", BOX_UPD),
    ("[MODE=D]", "[TODO] 처리 FORM — 설명. 도달 불가면 여기 명시", BOX_BTN),
]:
    w.r += 1
    w.mcell(w.r, 3, 6, mode, F_B, BOX_BTN, CTR)
    w.mcell(w.r, 7, 19, act, F_N, bg, TOPL)
    w.ws.row_dimensions[w.r].height = 18
w.r += 1
w.mcell(w.r, 3, 19, "▼  [TODO] 로그 기록 → 커밋 판정 → ES_RETURN 반환", F_ARR, None, CTRV, None)
w.ws.row_dimensions[w.r].height = 15

w.sec("C. 인터페이스 계약 — 파라미터 전수 (★ 필수 · 선언부 기준)")
w.free("※ ReadFunctionModule의 Local Interface 블록 전문 기준. 호출부가 넘기는 것만 적으면 오답 — "
       "OPTIONAL·DEFAULT·미사용 파라미터까지 전수", font=F_NOTE)
w.free("[전달방식] VALUE = 값 전달(함수 내 변경이 호출자에 반영 안 됨) / REFERENCE = 참조 전달", font=F_GRAY)
w.table([(3, 4), (5, 7), (8, 10), (11, 11), (12, 12), (13, 14), (15, 16), (17, 19)],
        ["구분", "Parameter Name", "TYPE", "필수", "전달방식", "DEFAULT", "검증 규칙", "비고 (업무 의미)"], [
    ["IMPORTING", "[TODO] 선언 순서 그대로 전수", "[TODO]", "Y/N", "VALUE", "-",
     "[TODO] 함수가 실제 수행하는 검사 + 위반 시 반환", "[TODO] 업무 의미"],
    ["EXPORTING", "[TODO]", "[TODO]", "Y", "VALUE", "-", "-", "[TODO]"],
    ["CHANGING", "[TODO] 없으면 행 삭제", "[TODO]", "", "", "", "", ""],
    ["TABLES", "[TODO] 없으면 행 삭제", "[TODO]", "", "", "", "", ""],
    ["EXCEPTIONS", "[TODO] 클래식 예외 — 없으면 '선언 없음 (반환 구조로 오류 전달)' 1행", "-", "", "", "",
     "[TODO] 발생 조건 · sy-subrc 값", "[TODO] 상세는 O장"],
])
w.blank()
w.free("[TODO] 도메인 고정값 전개 — 고정값을 가진 파라미터 타입마다 값 목록을 표로 (예: STATUS 도메인 C/D/P/H/R/A/X)", font=F_B)
w.table([(3, 5), (6, 7), (8, 19)], ["타입/도메인", "값", "의미"], [
    ["[TODO]", "[TODO]", "[TODO] — 모드 코드와 도메인 값이 우연히 겹치면 반드시 구분 경고"],
])

w.sec("D. 데이터 조회 로직")
w.free("[TODO] 구조 요약 1줄", font=F_NOTE)
w.table([(3, 3), (4, 7), (8, 10), (11, 19)], ["#", "대상", "처리", "상세"], [
    ["1", "[TODO]", "[TODO]", "[TODO] 조회 키·WHERE·폴백까지 소스 그대로. 설정값 부재 시 동작(오류 반환 여부)까지"],
])

w.sec("E. 핵심 계산/판정 규칙")
w.sub("E-1. [TODO] 조립/판정 규칙")
w.free("[TODO] 완성 문자열/키의 전체 구조 한 줄 제시 (예: <base>?PARAM1={..}&PARAM2={..})", font=F_B)
w.table([(3, 5), (6, 11), (12, 19)], ["세그먼트", "출처", "변환·비고"], [
    ["[TODO]", "[TODO] 파라미터/상수/설정 테이블", "[TODO] 대소문자·ALPHA·자릿수 변환"],
])
w.sub("E-2. [TODO] 판정 규칙")
w.table([(3, 9), (10, 19)], ["조건", "판정/분기"], [
    ["[TODO]", "[TODO]"],
])

w.sec("F. 파라미터 · 필드 매핑 (As-Built)")
w.table([(3, 5), (6, 9), (10, 13), (14, 19)],
        ["파라미터 / 원천", "내부 변수", "대상 Table-Field", "변환 · 처리방법"], [
    ["[TODO]", "[TODO]", "[TODO]", "[TODO]"],
])

w.sec("G. 처리 분기별 로직")
w.free("※ 전 분기 전수. 도달 불가 분기는 숨기지 말고 빨간 주석으로 명시 (fm-asbuilt.md §0-5)", font=F_GRAY)
w.sub("G-1. [TODO] 분기 (진입 조건)")
w.table([(3, 3), (4, 7), (8, 19)], ["#", "처리", "상세"], [
    ["1", "[TODO]", "[TODO] 호출 FORM → 처리 단계 → 성공/실패 반환"],
])
w.note("[TODO] ⚠ 구현됨 · 현재 도달 불가 — 사유(예: 상단 MODE 검증에서 차단). 오픈 이슈 채번 필수", 3); w.r += 1
w.blank()
w.free("[결과 반환 목업] 신호등 — 아래 색상 ● 문법 유지", font=F_GRAY)
w.r += 1
w.mcell(w.r, 3, 14, "Processing Result (ES_RETURN)", F_TTL, POP_BG, TOPL); w.ws.row_dimensions[w.r].height = 17
spans_k = [(3, 3), (4, 5), (6, 8), (9, 14)]
w.r += 1
for (c1, c2), h in zip(spans_k, ["TYPE", "모드", "상황", "MESSAGE"]):
    w.mcell(w.r, c1, c2, h, F_A8B, AHDR_BG, CTRV)
w.ws.row_dimensions[w.r].height = 15
for dot_font, a, b, c in [
    (F_DOT_G, "[TODO]", "[TODO] 정상 처리", "[TODO] 성공 메시지 (녹=S)"),
    (F_DOT_Y, "[TODO]", "[TODO] 본처리 성공·부가처리 실패", "[TODO] 경고 메시지 (황=W)"),
    (F_DOT_R, "[TODO]", "[TODO] 검증 실패·처리 오류", "[TODO] 오류 메시지 (적=E)"),
]:
    w.r += 1
    w.mcell(w.r, 3, 3, "●", dot_font, "FFFFFF", CTRV)
    w.mcell(w.r, 4, 5, a, F_A8, "FFFFFF", CTRV)
    w.mcell(w.r, 6, 8, b, F_A8, "FFFFFF", TOPL)
    w.mcell(w.r, 9, 14, c, F_A8, "FFFFFF", TOPL)
    w.ws.row_dimensions[w.r].height = 15
w.note("◀ 녹=성공(S) / 황=경고(W) / 적=오류(E) — 결정 규칙 전수는 K장", 15, w.r - 2)

w.sec("H. 갱신 · 외부 연동 처리")
w.sub("H-1. 처리 순서")
w.table([(3, 3), (4, 7), (8, 19)], ["#", "처리", "상세"], [
    ["1", "[TODO]", "[TODO] 호출 FM·클래스·DML 순서 — 안전장치까지"],
])
w.sub("H-2. 생성 객체 · 관계 키 구조")
w.table([(3, 6), (7, 10), (11, 19)], ["항목", "값 구성", "비고"], [
    ["[TODO]", "[TODO] 예: 폴더ID + 객체ID 결합", "[TODO] 어디에 보관되는가"],
])
w.sub("H-3. 왜 이 구조인가 (비개발자용 배경, 필수)")
w.table([(3, 5), (6, 19)], ["구분", "내용"], [
    ["문제", "[TODO] 어떤 업무 문제가 있는가"],
    ["해결(구조)", "[TODO] 어떤 구조로 해결하는가"],
    ["왜 다른 방법으론 부족한가", "[TODO]"],
    ["역할 요약", "[TODO]"],
])

w.sec("I. 취소 / 삭제 처리")
w.table([(3, 3), (4, 7), (8, 19)], ["#", "처리", "상세"], [
    ["1", "[TODO]", "[TODO] 순서 + 대상 판정 규칙"],
])
w.free("[TODO] 부분 실패 정책 — 한 건 실패 시 중단인가 CONTINUE인가 (반드시 명시)", font=F_NOTE)

w.sec("J. 로그 · 이력 테이블 설계")
w.table([(3, 6), (7, 12), (13, 19)], ["필드", "채우는 값", "기록 시점"], [
    ["[TODO]", "[TODO] 파라미터/산출값", "[TODO] INSERT / UPDATE"],
])
w.free("[TODO] 모드별 저장 방식 차이 (INSERT vs UPDATE) + 타임스탬프 처리", font=F_B)
w.free("[TODO] 로그 저장 실패가 함수 반환에 미치는 영향 (예: 본처리 성공 + 로그 실패 → W 반환)", font=F_NOTE)

w.sec("K. 반환 계약 (★ 필수)")
w.sub("K-1. 반환 구조 채움 필드 전수")
w.table([(3, 6), (7, 10), (11, 19)], ["필드", "채우는 지점", "값 / 비고"], [
    ["TYPE", "[TODO]", "[TODO]"],
    ["MESSAGE", "[TODO]", "[TODO] 원천: 텍스트 심볼 / 하드코딩 / 예외 get_text()"],
    ["[TODO] ID·NUMBER·MESSAGE_V1~V4·PARAMETER 등 나머지 전수", "[TODO]", "[TODO] 미사용 필드는 '미채움' 명시"],
])
w.sub("K-2. TYPE 결정 규칙 (전수)")
w.table([(3, 4), (5, 12), (13, 19)], ["TYPE", "발생 상황", "메시지 원천"], [
    ["E", "[TODO] 전수", "[TODO]"],
    ["W", "[TODO] 전수", "[TODO]"],
    ["S", "[TODO] 전수", "[TODO]"],
])
w.free("[TODO] 하드코딩 메시지가 있으면 다국어 미지원 — 오픈 이슈 후보로 채번", font=F_NOTE)

w.sec("L. FORM / 서브루틴 목록")
w.free("[공유] 형제 FM과 함께 쓰는 FORM은 수정 시 영향 범위 — 반드시 표시", font=F_GRAY)
w.table([(3, 4), (5, 9), (10, 11), (12, 19)], ["분류", "FORM", "공유", "역할"], [
    ["[TODO]", "[TODO] 그룹 인클루드 FORM 전수 — 누락 금지", "[TODO] 공유/전용",
     "[TODO] 역할. dead code는 '호출 경로 없는 미사용 코드' 명시"],
])
w.sub("L-2. 형제 FM 목록 (같은 그룹 · 목록만)")
w.table([(3, 7), (8, 19)], ["Function Module", "역할 (1줄)"], [
    ["[TODO]", "[TODO] — 본 TD의 문서화 대상 아님"],
])

w.sec("M. 데이터 사전 — 상수 / 타입 / 변수")
w.sub("M-1. 그룹 전역 상수 (CONSTANTS) — 값 + 업무 의미")
w.table([(3, 6), (7, 9), (10, 19)], ["상수명", "값", "용도"], [
    ["[TODO]", "[TODO]", "[TODO]"],
])
w.sub("M-2. 그룹 전역 타입 / 구조 (TYPES)")
w.table([(3, 6), (7, 12), (13, 19)], ["타입", "정의", "용도"], [
    ["[TODO]", "[TODO]", "[TODO]"],
])
w.sub("M-3. 함수 로컬 변수 (DATA) — 전량")
w.table([(3, 7), (8, 11), (12, 19)], ["변수명", "타입", "용도"], [
    ["[TODO]", "[TODO]", "[TODO]"],
])
w.sub("M-4. 사용 구조 전 필드")
w.table([(3, 6), (7, 9), (10, 14), (15, 19)], ["필드", "타입", "설명", "채움/비고"], [
    ["[TODO]", "[TODO]", "[TODO]", "[TODO] (INCLUDE 상속은 원천 명시)"],
])

w.sec("N. 트랜잭션 · 커밋 정책 (★ 필수 — 호출자를 위한 경고문)")
w.table([(3, 6), (7, 19)], ["항목", "내용"], [
    ["COMMIT 위치·조건", "[TODO] COMMIT WORK / ROLLBACK 문의 위치와 조건 전수"],
    ["커밋 억제 파라미터", "[TODO] 파라미터명 · 의미 · 호출자가 언제 켜야 하는가"],
    ["Update Task", "[TODO] IN UPDATE TASK 사용 여부"],
    ["DB 갱신 ↔ 커밋 간격", "[TODO] 그 사이 오류 시 무엇이 남는가"],
    ["부분 성공 정책", "[TODO] 일부 실패 시 앞선 갱신은 유지되는가"],
    ["호출자 주의사항", "[TODO] 예: 다건 루프 호출 시 커밋 억제 후 마지막에 한 번 커밋할 것"],
])

w.sec("O. 예외 · 에러 매트릭스 (★ 필수 — 모든 조기 RETURN 전수 채번)")
w.table([(3, 3), (4, 7), (8, 10), (11, 13), (14, 16), (17, 19)],
        ["#", "발생 조건 (소스 위치)", "검출 방법", "반환 / 예외", "메시지", "호출자 대응"], [
    ["1", "[TODO]", "[TODO] sy-subrc / TRY-CATCH / IS INITIAL", "[TODO]", "[TODO]", "[TODO]"],
])
w.blank()
w.free("[TODO] ⚠ 예외를 삼키는 지점 (CATCH 후 CONTINUE·무시 등) — 조용한 실패는 최우선 문서화 대상", font=F_NOTE)
w.table([(3, 7), (8, 12), (13, 19)], ["위치", "삼키는 예외", "결과 · 위험"], [
    ["[TODO]", "[TODO]", "[TODO] 호출자가 실패를 알 수 없음 → 오픈 이슈 채번"],
])

w.sec("P. 호출 외부 FM / 클래스 인터페이스 (실측 — 표준 포함)")
w.sub("P-1. [TODO] FM명 (그룹 [TODO]) — 역할")
w.table([(3, 7), (8, 11), (12, 19)], ["파라미터", "타입", "설명 / 본 함수 전달값"], [
    ["[TODO] 풀 시그니처 전체 — OPTIONAL/DEFAULT/미사용 포함, 호출부 기준 금지", "[TODO]", "[TODO] 실제 전달값 / 미사용 표기"],
])
w.free("내부 처리(소스 확인): [TODO] 커밋 위치·사전검증 오류코드·권한 우회 플래그·특수 규약까지", font=F_GRAY)

w.sec("Q. Z테이블 필드 정의 (GetTable 실측)")
w.table([(3, 3), (4, 7), (8, 8), (9, 11), (12, 19)], ["No", "필드", "Key", "타입", "설명"], [
    ["1", "[TODO]", "X", "[TODO]", "[TODO] (.INCLUDE는 한 행 요약 가능 — 원천 명시)"],
])
w.free("[TODO] 도메인 고정값을 가진 필드는 값 목록 전개", font=F_B)

w.sec("R. 텍스트 심볼 전체 목록")
w.free("※ 함수 그룹의 텍스트 심볼은 형제 FM과 공유 — '이 FM 미사용' 심볼이 정상적으로 존재한다. 미사용·중복도 전수 표기", font=F_GRAY)
R_SYMS = [
    ("[TODO]", "[TODO] 심볼 전수"),
]
pairs = []
half = math.ceil(len(R_SYMS) / 2)
for i in range(half):
    left = R_SYMS[i]
    right = R_SYMS[i + half] if i + half < len(R_SYMS) else ("", "")
    pairs.append([left[0], left[1], right[0], right[1]])
w.table([(3, 3), (4, 10), (11, 11), (12, 19)], ["Sym", "텍스트", "Sym", "텍스트"], pairs)

w.sec("S. 호출자 (Where-Used) (★ 필수)")
w.table([(3, 6), (7, 8), (9, 12), (13, 16), (17, 19)],
        ["호출 오브젝트", "유형", "호출 맥락", "넘기는 주요 값", "기대 동작"], [
    ["[TODO]", "[TODO] 프로그램/클래스/FM/외부", "[TODO]", "[TODO]", "[TODO]"],
])
w.free("[TODO] 호출자 0건이면 '현재 호출자 없음 — 외부 시스템 RFC 전용' 또는 '미사용 후보' 명시 + 오픈 이슈 채번", font=F_NOTE)

# ── T. 인터페이스 정의 (조건부) ──────────────────────────────────
w.sec("T. 인터페이스 정의")
if not HAS_INTERFACE:
    w.free("해당 없음 — 내부 전용 FM (RFC 미지원 · 외부 시스템 연계 없음). "
           "판정 근거: [TODO] SKILL.md <Interface_Chapter_Trigger> 전 신호 미적중", font=F_GRAY)
else:
    w.free("※ 인터페이스 정의서 서식 계승. Target 측 매핑은 C장 파라미터 계약과 반드시 일치해야 한다 (불일치는 오픈 이슈)", font=F_GRAY)
    w.sub("T-1. 인터페이스 헤더")
    w.r += 1
    w.mcell(w.r, 3, 19, "Interface Mapping Specification", F_IFH, IF_HDR, TOPL)
    w.ws.row_dimensions[w.r].height = 20
    for l1, v1, l2, v2 in [
        ("인터페이스 ID", "[TODO] IF_XX_0001", "Description", "[TODO] 인터페이스 설명"),
        ("Interface 방식", "[TODO] Sync / Async", "Event Type", "[TODO] Real Time / Batch"),
        ("Interface 주기", "[TODO] 수시 / 일 / 월", "전송 유형", "[TODO] 1:1"),
        ("1회 발생 건수", "[TODO]", "EAI / 직접연결", "[TODO] EAI"),
        ("적용패턴", "[TODO] 예: WEB2RFC", "EAI ID", "[TODO] (정의서 공란이면 '정의서 공란')"),
        ("작성자", "[TODO]", "EAI 담당자", "[TODO]"),
        ("작성일", "[TODO]", "", ""),
    ]:
        w.r += 1
        w.mcell(w.r, 3, 5,  l1, F_HDR, IF_LBL, TOPL)
        w.mcell(w.r, 6, 10, v1, F_N, None, TOPL)
        w.mcell(w.r, 11, 13, l2, F_HDR, IF_LBL if l2 else None, TOPL)
        w.mcell(w.r, 14, 19, v2, F_N, None, TOPL)
        w.ws.row_dimensions[w.r].height = 17

    w.sub("T-2. Source / Target 시스템 정보")
    w.r += 1
    w.mcell(w.r, 3, 10, "Source 시스템 정보", F_IFH, IF_HDR, CTR)
    w.mcell(w.r, 11, 19, "Target 시스템 정보", F_IFH, IF_HDR, CTR)
    w.ws.row_dimensions[w.r].height = 18
    for lbl_s, val_s, lbl_t, val_t in [
        ("시스템 구분", "[TODO]", "시스템 구분", "[TODO] SAP"),
        ("시스템 담당자(연락처)", "[TODO]", "시스템 담당자", "[TODO]"),
        ("Object Type", "[TODO] 예: Web Application", "Object Type", "[TODO] RFC"),
        ("송신Object명", "[TODO]", "수신Object명", FM["id"]),
        ("Operation", "[TODO]", "Operation", "[TODO] 예: UPDATE_INSERT"),
        ("I/F Adapter", "[TODO] 예: RESTful", "I/F Adapter", "[TODO] ABAP RFC"),
    ]:
        w.r += 1
        w.mcell(w.r, 3, 6,  lbl_s, F_HDR, "EDEDED", TOPL)
        w.mcell(w.r, 7, 10, val_s, F_N, None, TOPL)
        w.mcell(w.r, 11, 14, lbl_t, F_HDR, "EDEDED", TOPL)
        w.mcell(w.r, 15, 19, val_t, F_N, None, TOPL)
        w.ws.row_dimensions[w.r].height = 17

    # T-3 / T-4 매핑 표 — 좌(Source) / 우(Target) 대칭
    MAP_SPANS_S = [(3, 3), (4, 5), (6, 6), (7, 8), (9, 10)]
    MAP_SPANS_T = [(11, 11), (12, 13), (14, 14), (15, 16), (17, 19)]
    MAP_HDR = ["Seq", "Field", "필수\n(M/O)", "Type / Size", "Description"]

    def mapping_block(title, rows_s, rows_t):
        """rows_* = [[Seq, Field, M/O, Type/Size, Description], ...]"""
        w.r += 1
        w.mcell(w.r, 3, 10, "%s — Source" % title, F_A8B, IF_SRC, CTR)
        w.mcell(w.r, 11, 19, "%s — Target (SAP)" % title, F_A8B, IF_TGT, CTR)
        w.ws.row_dimensions[w.r].height = 17
        w.r += 1
        for (c1, c2), h in zip(MAP_SPANS_S, MAP_HDR):
            w.mcell(w.r, c1, c2, h, F_A8B, IF_SRC, CTR)
        for (c1, c2), h in zip(MAP_SPANS_T, MAP_HDR):
            w.mcell(w.r, c1, c2, h, F_A8B, IF_TGT, CTR)
        w.ws.row_dimensions[w.r].height = 24
        for i in range(max(len(rows_s), len(rows_t))):
            w.r += 1
            rs = rows_s[i] if i < len(rows_s) else [""] * 5
            rt = rows_t[i] if i < len(rows_t) else [""] * 5
            for (c1, c2), v in zip(MAP_SPANS_S, rs):
                w.mcell(w.r, c1, c2, v, F_A8, None, WRAP)
            for (c1, c2), v in zip(MAP_SPANS_T, rt):
                w.mcell(w.r, c1, c2, v, F_A8, None, WRAP)
            w.ws.row_dimensions[w.r].height = 15

    w.sub("T-3. INPUT 매핑")
    mapping_block("INPUT",
        [["1", "[TODO] 송신 필드", "M", "[TODO]", "[TODO]"]],
        [["1", "[TODO] IV_ 파라미터", "M", "[TODO] CHAR / 32", "[TODO] — C장과 일치해야 함"]])
    w.sub("T-4. OUTPUT 매핑")
    mapping_block("OUTPUT",
        [["1", "[TODO]", "", "", ""]],
        [["1", "[TODO] ES_RETURN-TYPE", "M", "CHAR / 1", "[TODO] Message type"]])

    w.sub("T-5. 상세내역")
    w.table([(3, 5), (6, 19)], ["구분", "내용"], [
        ["Rule / Condition", "[TODO] 1) ... 2) ... 3) ..."],
        ["참조", "[TODO] 예: 인터페이스 ID는 IF_모듈_시리얼번호 체계"],
    ])
    w.sub("T-6. 매핑 ↔ 파라미터 계약 대조 결과")
    w.table([(3, 6), (7, 11), (12, 19)], ["항목", "판정", "조치"], [
        ["[TODO] 정의서에만 있는 필드", "[TODO] 불일치", "[TODO] 오픈 이슈 #n 채번"],
        ["[TODO] 파라미터에만 있는 필드", "[TODO] 불일치", "[TODO] 오픈 이슈 #n 채번"],
        ["[TODO] 일치 건수", "[TODO] n/n 일치", "-"],
    ])
    w.free("※ 소스가 진실 — 정의서가 낡았으면 T장을 소스 기준으로 고치고 차이를 오픈 이슈로 남긴다", font=F_GRAY)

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
    ["[TODO]", "[TODO]", "T", "R", "[TODO] SELECT/INSERT/UPDATE/DELETE 전수 — Z테이블은 DML 안전장치까지"],
])
w.free("* 구분 - T(Table), V(View), S(Structure) / CRUD - Create·Read·Update·Delete", font=F_GRAY)
w.sec("2. 호출 Function Module / 클래스")
w.table([(3, 6), (7, 8), (9, 19)], ["Function / Class", "구분", "역할"], [
    ["[TODO]", "[TODO] 표준/커스텀", "[TODO] — 상세 계약은 P장"],
])
ws.sheet_properties.tabColor = "FF0000"

ws = make_sheet("4. 개발 시 테스트 Data", 4); w = W(ws)
ws.cell(1, 2, "테스트 Data 및 검증 결과 ([TODO] 시스템/클라이언트/기간)").font = F_SEC
w.sec("검증 결과")
w.table([(3, 4), (5, 6), (7, 12), (13, 19)],
        ["호출 키", "모드", "케이스 (파라미터 조합)", "검증 결과 (기대 ↔ 실제)"], [
    ["[TODO]", "[TODO]", "[TODO] 검증된 케이스만 — 실제 전달값 포함", "[TODO]"],
])
w.sec("수행 상태 요약 (정직 표기)")
w.table([(3, 7), (8, 11), (12, 19)], ["구분", "상태", "비고"], [
    ["[TODO] 항목", "수행 / 재수행 필요 / 미수행", "[TODO] 증빙 종류(캡처/로그/SQL 확인) 또는 미수행 사유 병기"],
])
w.free("[TODO] 미검증 분기(예: 도달 불가 모드)는 '미수행 — 사유' 로 반드시 남긴다", font=F_GRAY)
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
    exp = ["A-0", "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K",
           "L", "M", "N", "O", "P", "Q", "R", "S", "T"]
    print("2.Func Spec_ 장 순서:", secs, "→", "OK" if secs == exp else "NG")
    wrap = sum(1 for name in wb2.sheetnames for r in wb2[name].iter_rows(min_col=2, max_col=2)
               for c in r if c.value and c.alignment.wrap_text)
    print("B열 wrap 셀(0이어야 정상):", wrap)
    print("시트:", wb2.sheetnames)
    all_text = " ".join(str(c.value) for name in wb2.sheetnames for row in wb2[name].iter_rows()
                        for c in row if c.value is not None).lower()
    missing_params = [p for p in PARAMS_CHECK if p.lower() not in all_text]
    missing_forms = [f for f in FORMS_CHECK if f.lower() not in all_text]
    missing_syms = [s for s in SYMS_CHECK if s.lower() not in all_text]
    missing_obj = [k for k in KEYOBJ_CHECK if k.lower() not in all_text]
    todo = all_text.count("[todo]")
    print("파라미터 누락:", missing_params or ("0건" if PARAMS_CHECK else "(목록 미설정 — 생략)"))
    print("FORM 누락:", missing_forms or ("0건" if FORMS_CHECK else "(목록 미설정 — 생략)"))
    print("심볼 누락:", missing_syms or ("0건" if SYMS_CHECK else "(목록 미설정 — 생략)"))
    print("핵심 오브젝트 누락:", missing_obj or ("0건" if KEYOBJ_CHECK else "(목록 미설정 — 생략)"))
    print("[TODO] 잔존:", todo, "건 — 완성 문서는 0이어야 함 (템플릿 샘플은 잔존 정상)")

    # 필수 5장(C·K·N·O·S)이 '해당 없음'으로 비어 있지 않은지 (fm-asbuilt.md §0 계약 3)
    rows = list(ws2.iter_rows(min_col=2, max_col=NCOL_LAST))
    sec_rows = {}
    for i, r in enumerate(rows):
        v = r[0].value
        if isinstance(v, str) and len(v) > 2 and v[0].isupper() and (v[1] == "." or v.startswith("A-0.")):
            sec_rows[v.split(".")[0]] = i
    empty_required = []
    order = [k for k, _ in sorted(sec_rows.items(), key=lambda kv: kv[1])]
    for key in ["C", "K", "N", "O", "S"]:
        if key not in sec_rows:
            empty_required.append("%s(장 없음)" % key); continue
        start = sec_rows[key]
        nxt = order.index(key) + 1
        end = sec_rows[order[nxt]] if nxt < len(order) else len(rows)
        body = " ".join(str(c.value) for r in rows[start + 1:end] for c in r if c.value is not None)
        if len(body.strip()) < 40 or "해당 없음" in body:
            empty_required.append(key)
    print("필수 5장(C·K·N·O·S) 실질 내용:", "OK" if not empty_required else "NG %s" % empty_required)

    # 금지 표현 스캔 (workflow-steps.md Step 4.5 §6)
    # 정상 라벨("주요 기능" 등)은 화이트리스트로 제외한 뒤 검사한다
    scan = all_text
    for ok in ["주요 기능", "주요처리명세", "주요 테이블", "주요 값", "주요 조건", "주요 파라미터", "주요 반환 필드"]:
        scan = scan.replace(ok.lower(), "")
    banned = ["주요 ", "이하 유사", "(생략)", "나머지는 동일", "미제공", "not provided"]
    hits = [b for b in banned if b in scan]
    print("금지 표현:", hits or "0건")

    ok = (secs == exp) and wrap == 0 and not missing_params and not missing_forms \
         and not missing_syms and not missing_obj and not empty_required
    print("verify(구조):", "PASS" if ok else "FAIL")
verify()
