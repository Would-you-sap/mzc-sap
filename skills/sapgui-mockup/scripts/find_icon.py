"""SAP GUI 아이콘 이름 찾기.

sapgui-icons.js 대응표에서 이름에 검색어가 들어간 아이콘을 보여 준다.
아이콘 이름은 4~6자 약어(delive, b_book)라 영어 단어나 한국어로는 잘 안 찾아진다.
그래서 세 가지로도 찾는다.
  - 뜻 별칭(ALIAS): 출하, truck, 전기, excel 같은 말
  - SAP 아이콘 상수(ICON_CONST): ICON_EXPAND_ALL, icon_collapse 처럼 ABAP 소스에 나오는 이름
  - 리소스 설명(icon_texts.json, SAPGUI-Icons 대응표의 독일어 ShortText): expandieren, Storno, Lieferung 등
결과 줄 끝에 리소스 설명을 붙여 이름만 맞고 뜻이 다른 아이콘을 거를 수 있게 한다.
--png 를 주면 찾은 아이콘을 시안이 실제로 그리는 모양 그대로 PNG 로 만든다.
  왼쪽: Signature (SAPGUI-icons 글꼴, 원래 색)
  오른쪽: Quartz (한 조각 아이콘은 SAPGUI-Belize-Icons, 여러 조각 아이콘은 SAPGUI-icons, 회색 부분은 파란 단색)
--scale 3 처럼 주면 그만큼 크게 그린다 (기본 1 은 화면 실제 크기 16px).
미리보기용 HTML 은 PNG 와 같은 폴더에 만들고 끝나면 지운다.
미리보기 PNG 는 결과물이 아니므로 시안 폴더가 아닌 임시 폴더(세션 scratchpad 등)에 둔다.

사용: python find_icon.py <검색어> [<검색어> ...] [--png 미리보기.png] [--scale 3] [--exact]
예:   python find_icon.py save 출하 전기 --png C:/work/_check/icons.png --scale 3
      python find_icon.py b_expa b_coll --exact --png C:/work/_check/pair.png --scale 4
"""
import argparse
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

ASSETS = pathlib.Path(__file__).resolve().parent.parent / 'assets'
BROWSERS = [
    r'C:\Program Files\Google\Chrome\Application\chrome.exe',
    r'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe',
    r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
    r'C:\Program Files\Microsoft\Edge\Application\msedge.exe',
]
FORCE_SGI = re.compile(r'^(f_fstp|f_prvp|f_nxtp|f_lstp|f_help|f4help|SAPLogo)$')

# 뜻으로 찾기: 검색어가 왼쪽 단어 중 하나와 같으면 오른쪽 아이콘을 보여 준다
ALIAS = [
    ('delivery truck ship shipping 출하 배송 납품 운송', ['delive']),
    ('post posting 전기 기표 전표', ['b_exec', 'f_save']),
    ('reverse reversal storno cancel-posting 역분개 취소전표 반제', ['b_reve']),
    ('history log 이력 내역 로그', ['b_rkhi', 'protok']),
    ('download export excel 다운로드 내보내기 엑셀', ['b_down', 'x__xls']),
    ('upload import 업로드 올리기', ['b_uplo']),
    ('save 저장', ['f_save']),
    ('refresh reload 새로고침 갱신', ['b_refr']),
    ('create new add 생성 추가 신규', ['b_crea', 'addrow']),
    ('change edit modify 변경 수정', ['b_chng']),
    ('display view show 조회 보기', ['b_disp']),
    ('delete remove 삭제 제거', ['b_dele', 'remrow']),
    ('approve accept ok 승인 확인', ['b_okay']),
    ('reject cancel 반려 취소', ['b_canc']),
    ('check validate 점검 검증 체크', ['b_chck']),
    ('expand 펼치기', ['b_expa']),
    ('collapse 접기', ['b_cols']),
    ('expandall 전체펼치기', ['b_aexp']),
    ('collapseall 전체접기', ['b_acom']),
    ('light traffic 신호등', ['s_tl_g', 's_tl_y', 's_tl_r']),
    ('led status 상태 램프', ['s_ledg', 's_ledy', 's_ledr', 's_ledi']),
    ('print 인쇄 출력', ['b_prnt']),
    ('mail email 메일', ['t_mail']),
    ('info information 정보 안내', ['b_info']),
    ('copy 복사', ['b_copy']),
    ('tree hierarchy 계층 트리', ['b_tree']),
    ('list 리스트 목록', ['b_list']),
    ('calc calculate 계산', ['b_calc']),
    ('money payment 금액 지급 결제', ['b_mony', 'paymen']),
    ('material 자재', ['b_matl']),
    ('plant 플랜트 공장', ['b_plnt']),
    ('employee person 사원 사람', ['b_empl']),
    ('document 문서', ['anydoc', 'b_docu']),
    ('attach attachment 첨부', ['attach']),
    ('sum total 합계', ['b_summ']),
    ('subtotal 소계', ['b_sump']),
    ('question confirm 질문 확인팝업', ['m_ques']),
    ('filter 필터', ['b_filt']),
    ('sort 정렬', ['b_srtu', 'b_srtd']),
    ('search find 찾기 검색', ['b_srch']),
    ('date calendar 날짜 달력', ['t_date']),
    ('error 오류 에러', ['s_erro', 'm_erro']),
    ('warning 경고', ['m_warn']),
    ('success 성공 완료', ['s_okay']),
]

# ABAP 아이콘 상수 → 글꼴 이름. 리소스 설명(독일어 ShortText)의 뜻으로 맞춘 것이다
ICON_CONST = {
    'ICON_EXPAND_ALL': 'b_aexp', 'ICON_COLLAPSE_ALL': 'b_acom', 'ICON_EXPAND': 'b_expa', 'ICON_COLLAPSE': 'b_cols',
    'ICON_LIST': 'b_list', 'ICON_TREE': 'b_tree', 'ICON_DISPLAY': 'b_disp', 'ICON_CHANGE': 'b_chng', 'ICON_CREATE': 'b_crea',
    'ICON_DELETE': 'b_dele', 'ICON_REFRESH': 'b_refr', 'ICON_EXECUTE_OBJECT': 'b_exec', 'ICON_SYSTEM_SAVE': 'f_save',
    'ICON_GREEN_LIGHT': 's_tl_g', 'ICON_YELLOW_LIGHT': 's_tl_y', 'ICON_RED_LIGHT': 's_tl_r',
    'ICON_LED_GREEN': 's_ledg', 'ICON_LED_YELLOW': 's_ledy', 'ICON_LED_RED': 's_ledr', 'ICON_LED_INACTIVE': 's_ledi',
    'ICON_CHECKED': 's_okay', 'ICON_OKAY': 'b_okay', 'ICON_CANCEL': 'b_canc', 'ICON_CHECK': 'b_chck', 'ICON_INFORMATION': 'b_info',
    'ICON_MESSAGE_INFORMATION': 'm_info', 'ICON_MESSAGE_QUESTION': 'm_ques', 'ICON_MESSAGE_WARNING': 'm_warn', 'ICON_MESSAGE_ERROR': 'm_erro',
    'ICON_FAILURE': 's_erro', 'ICON_SUM': 'b_summ', 'ICON_INTERMEDIATE_SUM': 'b_sump', 'ICON_EXPORT': 'b_down', 'ICON_IMPORT': 'b_uplo',
    'ICON_PRINT': 'b_prnt', 'ICON_SEARCH': 'b_srch', 'ICON_FILTER': 'b_filt', 'ICON_SORT_UP': 'b_srtu', 'ICON_SORT_DOWN': 'b_srtd',
    'ICON_SELECT_DETAIL': 'b_detl', 'ICON_VARIANTS': 'b_vari', 'ICON_DELIVERY': 'delive', 'ICON_COPY_OBJECT': 'b_copy',
    'ICON_STORNO': 'b_reve', 'ICON_HISTORY': 'b_rkhi', 'ICON_PROTOCOL': 'protok', 'ICON_WHERE_USED_LIST': 'b_book',
    'ICON_XLS': 'x__xls', 'ICON_MAIL': 't_mail', 'ICON_TEST': 'b_test', 'ICON_SELECT_ALL': 'allgre', 'ICON_INSERT_ROW': 'b_insr',
    'ICON_ATTACHMENT': 'attach', 'ICON_DOCUMENT': 'b_docu', 'ICON_MATERIAL': 'b_matl', 'ICON_PLANT': 'b_plnt', 'ICON_EMPLOYEE': 'b_empl',
}

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')


def load():
    js = (ASSETS / 'sapgui-icons.js').read_text(encoding='utf-8')
    return json.loads(re.search(r'window\.SGK_ICONS=(\{.*\});', js, re.S).group(1))


def glyphs(parts, quartz):
    out = []
    for cp, col in parts:
        if quartz and col.upper() == '#666666':
            col = '#0854A0'
        out.append(f'<i style="color:{col}">&#x{cp};</i>')
    return ''.join(out)


def texts():
    p = pathlib.Path(__file__).resolve().parent / 'icon_texts.json'
    return json.loads(p.read_text(encoding='utf-8')) if p.exists() else {}


def search(icons, terms, exact, tx):
    hits = []
    for t in terms:
        tl = t.lower()
        found = [n for n in icons if n.lower() == tl] if exact else [n for n in icons if tl in n.lower()]
        if not exact:
            for words, names in ALIAS:
                if tl in words.lower().split():
                    found += [n for n in names if n in icons]
            const = tl.upper() if tl.upper().startswith('ICON_') else 'ICON_' + tl.upper()
            found += [v for k, v in ICON_CONST.items() if (k == const or (len(tl) > 3 and tl.upper() in k)) and v in icons]
            if len(tl) > 3:
                found += [n for n in icons if tl in tx.get(n, '').lower()]
        for n in found:
            if n not in hits:
                hits.append(n)
    return hits


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('terms', nargs='+')
    ap.add_argument('--png')
    ap.add_argument('--scale', type=float, default=1.0)
    ap.add_argument('--exact', action='store_true', help='이름이 정확히 같은 아이콘만 (짝 비교용)')
    a = ap.parse_args()
    icons = load()
    tx = texts()
    rev = {v: k for k, v in ICON_CONST.items()}
    hits = search(icons, a.terms, a.exact, tx)
    for n in hits:
        info = ' | '.join(x for x in (rev.get(n, ''), tx.get(n, '')) if x)
        print(f'{n:<12} ' + ' + '.join(f'U+{cp} {col}' for cp, col in icons[n]) + (f'   [{info}]' if info else ''))
    print(f'{len(hits)}개')
    if not (a.png and hits):
        return
    exe = next((b for b in BROWSERS if os.path.exists(b)), None)
    if not exe:
        sys.exit('Chrome 또는 Edge 를 찾지 못했습니다.')
    s = max(a.scale, 0.5)
    cells = []
    for n in hits:
        p = icons[n]
        qfont = 'SAPGUI-icons' if (len(p) > 1 or FORCE_SGI.match(n)) else 'SAPGUI-Belize-Icons'
        cells.append(f'<div class="c"><span class="ic" style="font-family:\'SAPGUI-icons\'">{glyphs(p, False)}</span>'
                     f'<span class="ic" style="font-family:\'{qfont}\'">{glyphs(p, True)}</span>{n}</div>')
    per_row = max(1, min(5, int(1150 // (230 * s))))
    cw, ch, fs = round(230 * s), round(26 * s), round(16 * s)
    page = ('<!doctype html><meta charset=utf-8><style>body{margin:6px;font:12px Arial}'
            f'.g{{display:grid;grid-template-columns:repeat({per_row},{cw}px);gap:4px}}'
            f'.c{{display:flex;align-items:center;gap:{round(8 * s)}px;height:{ch}px}}'
            f'.ic{{position:relative;width:{round(46 * s)}px;height:{round(18 * s)}px;font-size:{fs}px;line-height:{round(18 * s)}px}}'
            '.ic i{position:absolute;left:0;top:0;font-style:normal}</style>'
            f'<div>왼쪽 Signature, 오른쪽 Quartz (시안이 그리는 모양, {s:g}배)</div><div class=g>{"".join(cells)}</div>')
    png = pathlib.Path(a.png).resolve()
    png.parent.mkdir(parents=True, exist_ok=True)
    tmp = png.with_suffix('.preview.html')
    tmp.write_text(page, encoding='utf-8')
    rows = (len(hits) + per_row - 1) // per_row
    width = max(600, per_row * (cw + 4) + 20)
    prof = tempfile.mkdtemp(prefix='sgk_fi_')   # 임시 프로필: 사용자 Chrome 과 섞이지 않고 동시 실행도 된다
    try:
        subprocess.run([exe, '--headless=new', '--disable-gpu', f'--user-data-dir={prof}', '--hide-scrollbars', f'--window-size={width},{44 + rows * (ch + 4)}',
                        f'--screenshot={png.as_posix()}', tmp.as_uri()], capture_output=True, timeout=60)
    finally:
        tmp.unlink(missing_ok=True)
        shutil.rmtree(prof, ignore_errors=True)
    print('미리보기:', png)


if __name__ == '__main__':
    main()
