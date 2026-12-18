"""SAP GUI 시안 단일 파일 빌드.

시안 원본(.src.html)의 <!-- SGK:KIT --> 자리에 키트 CSS, JS, 로고를 모두 넣어
다른 PC 로 보내도 그대로 열리는 HTML 한 개를 만든다.

사용: python build_single.py <원본.src.html> [결과.html] [--kit <assets 폴더>]
결과 경로를 생략하면 원본 이름에서 .src 를 뺀 이름으로 저장한다.
"""
import argparse
import base64
import pathlib
import sys

PLACEHOLDER = '<!-- SGK:KIT -->'
CSS = ['sapgui-base.css', 'quartz.css', 'horizon.css', 'signature.css', 'sapgui-mock.css']
JS = ['sapgui-icons.js', 'sapgui-kit.js', 'sapgui-mock.js']


if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('src')
    ap.add_argument('out', nargs='?')
    ap.add_argument('--kit', default=str(pathlib.Path(__file__).resolve().parent.parent / 'assets'))
    a = ap.parse_args()

    src = pathlib.Path(a.src)
    kit = pathlib.Path(a.kit)
    out = pathlib.Path(a.out) if a.out else src.with_name(src.name.replace('.src.html', '.html') if '.src.html' in src.name else src.stem + '.built.html')
    html = src.read_text(encoding='utf-8')
    if PLACEHOLDER not in html:
        sys.exit(f'{src}: {PLACEHOLDER} 자리가 없습니다. assets/template.src.html 의 <head> 를 참고하세요.')

    logo = 'data:image/png;base64,' + base64.b64encode((kit / 'sap-logo.png').read_bytes()).decode()
    css = '\n'.join((kit / f).read_text(encoding='utf-8') for f in CSS).replace('url("sap-logo.png")', f'url("{logo}")')
    js = '\n'.join((kit / f).read_text(encoding='utf-8') for f in JS)
    block = f'<style>\n{css}\n</style>\n<script>\n{js}\n</script>'
    out.write_text(html.replace(PLACEHOLDER, block, 1), encoding='utf-8')
    print(f'built {out} ({out.stat().st_size // 1024} KB)')


if __name__ == '__main__':
    main()
