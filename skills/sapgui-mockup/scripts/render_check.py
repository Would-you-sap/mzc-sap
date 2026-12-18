"""SAP GUI 시안 렌더 점검.

헤드리스 Chrome(없으면 Edge)으로 시안을 테마별, 화면별로 찍어 PNG 로 저장하고
엔진 오류와 대응표에 없는 아이콘 이름을 알려 준다. 결과는 시안 파일 옆 _check/ 폴더에 생긴다.

사용: python render_check.py <시안.html> [옵션]
  --themes signature,quartz,horizon   찍을 테마 (기본 세 테마). 한 테마만 볼 때는 --themes horizon
  --views sel,alv             찍을 화면 ID (기본: 시안에 정의된 화면 전부)
  --flow                      흐름 보기(화면을 이어 붙인 보기)도 찍는다
  --wide                      표 실제 폭에 맞춰 창을 넓혀 오른쪽 열까지 찍는다 (넓힌 경우에만 파일 이름에 _wide)
  --tiles                     --wide 로 찍은 넓은 PNG 를 기본 폭 조각(_t1, _t2 ...)으로도 잘라 둔다. 숫자를 읽을 때 쓴다 (Pillow 필요)
  --spec                      스펙 ID 와 설계 메모를 켠 상태로 찍는다 (파일 이름에 _spec)
  --fit                       창 높이를 페이지 전체 높이에 맞춘다. --spec 과 흐름 보기는 자동으로 맞춘다
  --all                       한 번에 기본 화면 + 스펙 메모 켠 화면 + 흐름 보기를 모두 찍는다 (--spec, --flow 를 따로 돌릴 필요 없음)
  --state "이름:매개변수"      상호작용 뒤 상태를 재현해서 찍는다. 여러 번 줄 수 있고, "이름:" 이 파일 이름 꼬리가 된다
                              예: --state "sum:radio=P_SUM&run=1" --state "det:radio=P_DET&run=1"
                              ALV: variant, expand=all, select=0,1 (현재 보기의 최상위 행 순번, 0부터),
                                   press=<버튼 글자>, link=<행 순번>,<열 k>
                              선택화면: radio=P_DET, check=P_ZERO, uncheck=P_ZERO, run=1
                              run=1 이면 실행해서 넘어간 화면을 찍고, 파일 이름도 그 화면 ID 로 짓는다
                              (이름이 그 화면 ID 와 같으면 꼬리는 _run)
  --spec 은 모든 장에 걸린다. 메모 없는 화면도 필요하면 --all 을 쓴다.
  --flow 는 기본 화면들에 흐름 보기를 더한다. 흐름만 찍으려면 --views flow.
  팝업 상태: --state "post:select=0&press=전기&answer=yes" (answer 는 떠 있는 팝업에 차례로 답한다. yes / no)
  --tag 이름                  --state 가 하나이고 "이름:" 이 없을 때 파일 이름 꼬리 (기본 _state)
  --size 1433x860             창 크기 (기본 1433x860). --fit 이나 자동 맞춤이 켜지면 높이는 최소값이 된다

Chrome 은 실행마다 새 임시 프로필로 띄우므로 이 스크립트를 동시에 여러 개 돌려도 된다.
"""
import argparse
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.parse

BROWSERS = [
    r'C:\Program Files\Google\Chrome\Application\chrome.exe',
    r'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe',
    r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
    r'C:\Program Files\Microsoft\Edge\Application\msedge.exe',
]
PROFILE = tempfile.mkdtemp(prefix='sgk_rc_')   # 사용자의 Chrome 프로필과 섞이지 않게, 실행끼리도 겹치지 않게

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')


def browser():
    for b in BROWSERS:
        if os.path.exists(b):
            return b
    sys.exit('Chrome 또는 Edge 를 찾지 못했습니다.')


def chrome(exe, *args):
    return [exe, '--headless=new', '--disable-gpu', f'--user-data-dir={PROFILE}', '--virtual-time-budget=3000', *args]


def file_url(p, query):
    return pathlib.Path(p).resolve().as_uri() + ('?' + urllib.parse.urlencode(query) if query else '')


def dump_dom(exe, url, size=(1433, 860)):
    r = subprocess.run(chrome(exe, f'--window-size={size[0]},{size[1]}', '--dump-dom', url),
                       capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=120)
    return r.stdout


def attr(dom, name):
    m = re.search(rf'{name}="([^"]*)"', dom)
    return m.group(1) if m else None


def tiles(png, tw):
    """넓은 PNG 를 기본 창 폭 조각으로 자른다. 조각끼리 100px 겹쳐 열이 잘려도 이어 볼 수 있다."""
    try:
        from PIL import Image
    except ImportError:
        print('     --tiles 는 Pillow 가 필요합니다 (pip install pillow). 넓은 PNG 만 남깁니다.')
        return
    im = Image.open(png)
    xs, x = [], 0
    while x + tw < im.width:
        xs.append(x)
        x += tw - 100
    xs.append(max(0, im.width - tw))
    for i, x in enumerate(xs, 1):
        t = png.with_name(f'{png.stem}_t{i}.png')
        im.crop((x, 0, x + tw, im.height)).save(t)
        print(f'     조각 {i}: {t.name} (x {x}~{x + tw})')


def parse_states(values, tag):
    """--state 값들을 (꼬리, 매개변수 dict) 목록으로. 상태가 없으면 [('', {})]."""
    out = []
    for s in values or []:
        m = re.match(r'^([^=&:]+):(.*)$', s)
        name, query = (m.group(1), m.group(2)) if m else ('', s)
        out.append((name, dict(urllib.parse.parse_qsl(query))))
    if not out:
        return [('', {})]
    if len(out) == 1 and not out[0][0]:
        out[0] = (tag or 'state', out[0][1])
    return [(n or f'state{i}', q) for i, (n, q) in enumerate(out, 1)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('html')
    ap.add_argument('--themes', default='signature,quartz,horizon')
    ap.add_argument('--views')
    ap.add_argument('--flow', action='store_true')
    ap.add_argument('--size', default='1433x860')
    ap.add_argument('--wide', action='store_true')
    ap.add_argument('--spec', action='store_true')
    ap.add_argument('--fit', action='store_true')
    ap.add_argument('--tiles', action='store_true')
    ap.add_argument('--state', action='append')
    ap.add_argument('--tag', default='')
    ap.add_argument('--all', action='store_true')
    a = ap.parse_args()

    exe = browser()
    html = pathlib.Path(a.html).resolve()
    dom = dump_dom(exe, file_url(html, {}))
    err = attr(dom, 'data-sgk-error')
    if err:
        print('엔진 오류:', err[:800])
    screens = attr(dom, 'data-sgk-screens')
    all_views = screens.split(',') if screens else ['sel', 'alv']
    views = a.views.split(',') if a.views else [v for v in all_views if v and v != 'flow']
    if a.flow and 'flow' in all_views and 'flow' not in views:
        views.append('flow')
    bad = sorted(set(re.findall(r'title="unknown icon: ([^"]+)"', dom)))
    if bad:
        print('알 수 없는 아이콘 이름:', bad)

    outdir = html.parent / '_check'
    outdir.mkdir(exist_ok=True)
    w0, h0 = (int(x) for x in a.size.lower().split('x'))
    # --all: 기본 화면, 스펙 메모 켠 화면(+흐름). 아니면 --spec 값 하나로 한 번
    passes = [(False, views), (True, views + (['flow'] if 'flow' in all_views and 'flow' not in views else []))] if a.all else [(a.spec, views)]
    for spec, pviews in passes:
      spec_tail = '_spec' if spec else ''
      for name, state in parse_states(a.state, a.tag):
        for theme in a.themes.split(','):
            for view in pviews:
                q = dict(state, theme=theme, view=view)
                if a.wide:
                    q['wide'] = '1'
                if spec:
                    q['spec'] = '1'
                w, h, shown = w0, h0, view
                fit = a.fit or spec or view == 'flow'   # 메모 상자나 이어 붙인 화면은 기본 높이에 안 들어간다
                if a.wide or fit or state.get('run') == '1':
                    d = dump_dom(exe, file_url(html, q), (w0, h0))
                    if a.wide:
                        w = min(max(w0, int(attr(d, 'data-sgk-gridw') or 0) + 120), 8000)
                    if fit and attr(d, 'data-sgk-pageh'):
                        h = min(max(h0, int(attr(d, 'data-sgk-pageh')) + 8), 12000)
                    shown = attr(d, 'data-sgk-view') or view   # run=1 이면 실행해서 넘어간 화면
                # 상태 이름이 넘어간 화면 ID 와 같으면 (sum:...run=1 → sum) 꼬리가 겹치지 않게 _run 으로 쓴다.
                # _wide 는 표가 넓어 실제로 창을 넓힌 경우에만 붙인다 (선택화면은 그대로)
                nm = 'run' if name and name == shown else name
                png = outdir / f'{html.stem}_{theme}_{shown}{"_" + nm if nm else ""}{"_wide" if w > w0 else ""}{spec_tail}.png'
                subprocess.run(chrome(exe, '--hide-scrollbars', f'--window-size={w},{h}', f'--screenshot={png.as_posix()}', file_url(html, q)),
                               capture_output=True, timeout=120)
                note = (f'  ({w}x{h})' if (w, h) != (w0, h0) else '') + (f'  ({view} 에서 실행)' if shown != view else '')
                print(('ok   ' if png.exists() else 'FAIL ') + str(png) + note)
                if a.tiles and png.exists() and w > w0:
                    tiles(png, w0)
    if not err and not bad:
        print('엔진 오류 없음, 아이콘 이름 모두 확인됨')
    # 누를 수 있는 버튼이나 핫스팟이 있는 시안인데 --state 를 안 썼을 때만 알린다
    src = html.read_text(encoding='utf-8', errors='replace')
    src = src[src.rfind('const MOCK'):] if 'const MOCK' in src else ''   # 엔진 코드가 아닌 MOCK 설정만 본다
    if not a.state and re.search(r'(?<![A-Za-z_])(toolbar|apptb|footer)\s*:\s*\[\s*\{|linkMsg|linkGoto', src):
        print('참고: 버튼·핫스팟 동작은 이 PNG 로 확인되지 않는다. --state 로 누른 상태를 재현하거나 브라우저에서 직접 눌러 본다.')


if __name__ == '__main__':
    try:
        main()
    finally:
        shutil.rmtree(PROFILE, ignore_errors=True)
