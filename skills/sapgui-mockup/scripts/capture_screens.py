"""문서에 넣을 화면 그림 뽑기.

시안(build_single.py 로 묶은 단일 HTML)을 헤드리스 Chrome(없으면 Edge)으로 열어 SAP 창이나 팝업만 잘라
PNG 로 저장한다. 조작 막대와 메모 상자는 숨기고 스펙 메모의 번호 표시는 빨간 원으로 그린다.
개발 요청서(plan-to-spec 의 shot())나 매뉴얼에 화면을 그림으로 넣을 때 쓴다. 점검용 PNG 는 render_check.py 다.

사용: python capture_screens.py <시안.html> <출력 폴더> --shot 이름 "매개변수" [요소] [옵션]
  --shot sel "view=sel&spec=1"            그림 이름, 주소 매개변수. 여러 번 줄 수 있다. 결과는 <출력 폴더>/sel.png
  --shot msg "view=res&press=Messages" .sgk-popup
                                          셋째 값은 잘라 낼 요소(CSS 선택자). 기본 .sgk (SAP 창). 팝업만 자르면 .sgk-popup
                                          매개변수는 render_check.py 의 --state 와 같다
                                          (view, spec=1, variant, expand, select, press, link, radio, check, run, answer)
  --height sel=400                        화면 ID 별 창 높이(px). 빈 영역을 줄일 때. 여러 번 줄 수 있다
  --theme quartz                          테마 (기본 quartz)
  --width 1100                            SAP 창 폭(px, 기본 1100)
  --scale 2                               배율 (기본 2). 문서에는 1배 크기로 넣어 확대해도 글자가 깨지지 않게 한다
  --alv-min 150                           ALV 영역 최소 높이(px, 기본 150). 행이 적은 결과 화면의 빈 영역을 줄인다
  --mark-color BB0000                     번호 표시 색 (기본 BB0000)
  --pre-js extra.js                       SGKMock.start(MOCK) 앞에 끼울 JS 파일. 시안에 없는 상태를 그림용으로만 만들 때
                                          (예: 확인 팝업을 띄울 버튼을 MOCK.screens[].apptb 에 하나 더한다)

spec=1 을 준 그림은 메모 목록을 번호 순서로 함께 출력한다. 문서의 번호 주석 표를 이 순서로 적는다.
Pillow 가 필요하다. Chrome 은 실행마다 새 임시 프로필로 띄운다.
"""
import argparse
import json
import os
import pathlib
import re
import subprocess
import sys
import tempfile

BROWSERS = [
    r'C:\Program Files\Google\Chrome\Application\chrome.exe',
    r'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe',
    r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe',
    r'C:\Program Files\Microsoft\Edge\Application\msedge.exe',
]
TALL = 1500     # 찍는 창 높이. 그림은 잘라 쓰므로 넉넉하게 둔다
START = 'SGKMock.start(MOCK);'

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

# 시안 조작 막대와 메모 상자를 숨기고 SAP 창만 남긴다.
# 창 폭은 고정한다. 브라우저 창 폭에 맡기면 위치를 재는 실행과 찍는 실행의 폭이 달라 가장자리가 잘린다
CSS = """<style>
.mk-bar{display:none!important}
.mk-stage{padding:0!important}
.mk-stage .sgk{box-shadow:none!important;max-width:none!important;margin:0!important;width:__W__px!important}
.mk-screen-note{display:none!important}
.sgk-alv{min-height:__ALV__px!important}
.sgk-show-spec .mk-note-mark{display:inline-block!important;min-width:15px;height:15px;line-height:15px;margin-left:5px;
  padding:0 2px;box-sizing:border-box;border-radius:8px;background:#__MARK__;color:#FFFFFF;text-align:center;vertical-align:middle;
  font:bold 10px "Malgun Gothic",sans-serif}
.sgk-popup-msg > div{white-space:pre-line}
</style>"""

# 잘라 낼 요소의 위치를 body 속성에 적는다
POST_JS = r"""
(function () {
  var sel = new URLSearchParams(location.search).get('crop') || '.sgk';
  function mark() {
    var el = document.querySelector(sel); if (!el) return;
    var r = el.getBoundingClientRect();
    document.body.setAttribute('data-crop', [r.left + scrollX, r.top + scrollY, r.width, r.height].join(','));
  }
  mark(); setTimeout(mark, 300); setTimeout(mark, 1500);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(mark);
})();
"""


def browser():
    for b in BROWSERS:
        if os.path.exists(b):
            return b
    sys.exit('Chrome 또는 Edge 를 찾지 못했습니다.')


def main():
    ap = argparse.ArgumentParser(description='시안에서 문서용 화면 그림을 뽑는다', add_help=True)
    ap.add_argument('html')
    ap.add_argument('out')
    ap.add_argument('--shot', nargs='+', action='append', default=[], metavar='값')
    ap.add_argument('--height', action='append', default=[], metavar='화면ID=px')
    ap.add_argument('--theme', default='quartz')
    ap.add_argument('--width', type=int, default=1100)
    ap.add_argument('--scale', type=int, default=2)
    ap.add_argument('--alv-min', type=int, default=150)
    ap.add_argument('--mark-color', default='BB0000')
    ap.add_argument('--pre-js')
    a = ap.parse_args()
    if not a.shot:
        sys.exit('--shot 이름 "매개변수" [요소] 를 하나 이상 주어야 합니다.')
    shots = []
    for s in a.shot:
        if len(s) not in (2, 3):
            sys.exit('--shot 은 이름, 매개변수, (선택) 요소 순서입니다: %s' % ' '.join(s))
        shots.append((s[0], s[1], s[2] if len(s) == 3 else '.sgk'))
    heights = {}
    for h in a.height:
        k, _, v = h.partition('=')
        if not v.isdigit():
            sys.exit('--height 는 화면ID=px 형식입니다: %s' % h)
        heights[k] = int(v)

    exe = browser()
    try:
        from PIL import Image
    except ImportError:
        sys.exit('Pillow 가 필요합니다: pip install pillow')
    src = pathlib.Path(a.html).read_text(encoding='utf-8')
    if src.count(START) != 1:
        sys.exit('시안 끝의 %s 을 찾지 못했습니다. build_single.py 로 묶은 단일 HTML 을 주어야 합니다.' % START)
    pre = ''
    if heights:
        pre += ('MOCK.screens.forEach(function (s) { var h = %s[s.id]; if (h) s.height = h; });\n'
                % json.dumps(heights))
    if a.pre_js:
        pre += pathlib.Path(a.pre_js).read_text(encoding='utf-8') + '\n'
    css = (CSS.replace('__W__', str(a.width)).replace('__ALV__', str(a.alv_min))
           .replace('__MARK__', a.mark_color.lstrip('#')))
    src = src.replace('</head>', css + '</head>', 1)
    src = src.replace(START, pre + START + POST_JS)

    os.makedirs(a.out, exist_ok=True)
    work = tempfile.mkdtemp(prefix='sgk_shot_')
    tmp_html = pathlib.Path(work) / 'shot.html'
    tmp_html.write_text(src, encoding='utf-8')
    profile = tempfile.mkdtemp(prefix='sgk_shot_prof_')   # 사용자의 Chrome 프로필과 섞이지 않게
    base = [exe, '--headless=new', '--disable-gpu', '--user-data-dir=' + profile, '--virtual-time-budget=4000',
            '--hide-scrollbars', '--window-size=%d,%d' % (a.width + 80, TALL),
            '--force-device-scale-factor=%d' % a.scale]
    for name, query, crop in shots:
        url = '%s?theme=%s&%s&crop=%s' % (tmp_html.as_uri(), a.theme, query, crop.replace('#', '%23'))
        dom = subprocess.run(base + ['--dump-dom', url], capture_output=True, text=True, encoding='utf-8',
                             errors='replace', timeout=120).stdout
        err = re.search(r'data-sgk-error="([^"]*)"', dom)
        if err:
            sys.exit('엔진 오류 (%s): %s' % (name, err.group(1)[:400]))
        m = re.search(r'data-crop="([^"]+)"', dom)
        if not m:
            sys.exit('잘라 낼 요소를 찾지 못했습니다: %s %s (매개변수 %s)' % (name, crop, query))
        x, y, w, h = (float(v) for v in m.group(1).split(','))
        if y + h > TALL:
            sys.exit('그림이 찍는 창보다 깁니다 (%s, %d px). --height 로 창 높이를 줄이십시오.' % (name, round(h)))
        raw = pathlib.Path(work) / (name + '_raw.png')
        subprocess.run(base + ['--screenshot=' + raw.as_posix(), url], capture_output=True, timeout=120)
        if not raw.exists():
            sys.exit('화면을 찍지 못했습니다: %s' % name)
        im = Image.open(raw)
        box = (int(round(x * a.scale)), int(round(y * a.scale)),
               int(round((x + w) * a.scale)), int(round((y + h) * a.scale)))
        out = os.path.join(a.out, name + '.png')
        im.crop(box).save(out, optimize=True)
        print('ok  %-10s %4d x %-4d px (그림 %d x %d)  %s' % (name, round(w), round(h), box[2] - box[0], box[3] - box[1], out))
        if 'spec=1' in query:
            notes = [n for n in re.findall(r'<li><b>(.*?)</b>\s*(.*?)</li>', dom, flags=re.S) if '${' not in n[0]]
            for i, (t, body) in enumerate(notes, 1):
                print('      메모 %d: %s  %s' % (i, re.sub(r'<[^>]+>', '', t), re.sub(r'<[^>]+>', '', body)[:80]))


if __name__ == '__main__':
    main()
