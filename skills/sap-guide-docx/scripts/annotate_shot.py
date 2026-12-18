"""스크린샷에 빨간 테두리와 번호 원을 그린다. 원본 파일은 바꾸지 않는다.

사용:
  python annotate_shot.py draw 원본.png 결과.png 영역.json [--preview 미리보기.png --crop 0.06-0.30 --hcrop 0.00-0.60]
  python annotate_shot.py scan 원본.png --rows 292-300 [--x 0-2000]     세로 구분선의 x 좌표를 찾는다(열 경계)
  python annotate_shot.py scan 원본.png --cols 60-70 [--y 200-900]      가로 구분선의 y 좌표를 찾는다(행 경계)

영역.json (좌표는 원본 픽셀):
  {"areas": [[번호, x1, y1, x2, y2, 원x, 원y], ...]}
  x2 <= x1 이거나 y2 <= y1 이면 테두리 없이 번호 원만 그린다.

draw 의 --preview 는 원고의 crop·hcrop 과 같은 범위를 잘라 확인용 그림을 따로 만든다.
scan 은 지정한 띠 안에서 양옆보다 어두운 가는 선을 찾는다. 글자가 지나지 않는 띠(머리글 줄의 위아래 가장자리)를 준다.
"""
import argparse
import json
import sys

from PIL import Image, ImageDraw, ImageFont

sys.stdout.reconfigure(encoding="utf-8")

RED = (220, 30, 30)
BASE_WIDTH = 2867.0  # 선 굵기와 원 크기를 맞춘 기준 캡처 폭(px)
FONTS = ("C:/Windows/Fonts/arialbd.ttf", "/Library/Fonts/Arial Bold.ttf", "DejaVuSans-Bold.ttf")


def span(text):
    a, b = text.split("-")
    return float(a), float(b)


def load_font(size):
    for f in FONTS:
        try:
            return ImageFont.truetype(f, size)
        except OSError:
            continue
    return ImageFont.load_default()


def draw(args):
    areas = json.load(open(args.spec, encoding="utf-8"))["areas"]
    im = Image.open(args.src).convert("RGB")
    k = args.scale or im.size[0] / BASE_WIDTH
    d = ImageDraw.Draw(im)
    font = load_font(max(int(44 * k), 14))
    radius = max(int(32 * k), 12)
    width = max(int(6 * k), 3)
    for n, x1, y1, x2, y2, cx, cy in areas:
        if x2 > x1 and y2 > y1:
            d.rounded_rectangle([x1, y1, x2, y2], radius=int(8 * k), outline=RED, width=width)
    for n, x1, y1, x2, y2, cx, cy in areas:
        d.ellipse([cx - radius, cy - radius, cx + radius, cy + radius], fill=RED, outline=(255, 255, 255), width=max(int(4 * k), 2))
        t = str(n)
        b = d.textbbox((0, 0), t, font=font)
        d.text((cx - (b[2] - b[0]) / 2 - b[0], cy - (b[3] - b[1]) / 2 - b[1]), t, fill="white", font=font)
    im.save(args.out)
    print("저장", args.out, im.size)
    if args.preview:
        w, h = im.size
        top, bottom = span(args.crop) if args.crop else (0.0, 1.0)
        left, right = span(args.hcrop) if args.hcrop else (0.0, 1.0)
        c = im.crop((int(w * left), int(h * top), int(w * right), int(h * bottom)))
        s = min(1.0, 2000.0 / c.size[0])
        c.resize((int(c.size[0] * s), int(c.size[1] * s)), Image.LANCZOS).save(args.preview)
        print("미리보기", args.preview, c.size)


def scan(args):
    im = Image.open(args.src).convert("L")
    w, h = im.size
    px = im.load()
    if bool(args.rows) == bool(args.cols):
        sys.exit("--rows 나 --cols 가운데 하나를 준다")
    if args.rows:
        a, b = (int(v) for v in span(args.rows))
        lo, hi = (int(v) for v in span(args.x)) if args.x else (0, w - 1)
        get = lambda pos, band: px[pos, band]
    else:
        a, b = (int(v) for v in span(args.cols))
        lo, hi = (int(v) for v in span(args.y)) if args.y else (0, h - 1)
        get = lambda pos, band: px[band, pos]
    band = range(a, b + 1)
    need = max(1, int(len(band) * 0.9))
    hits = []
    for pos in range(lo + 3, hi - 2):
        dark = sum(1 for r in band if get(pos, r) + args.diff <= min(get(pos - 3, r), get(pos + 3, r)))
        if dark >= need:
            hits.append(pos)
    groups = []
    for p in hits:
        if groups and p - groups[-1][-1] <= 1:
            groups[-1].append(p)
        else:
            groups.append([p])
    lines = [(g[0] + g[-1]) // 2 for g in groups if len(g) <= 4]
    print("구분선", "x" if args.rows else "y", ":", " ".join(str(v) for v in lines))
    print("간격:", " ".join(str(q - p) for p, q in zip(lines, lines[1:])))


ap = argparse.ArgumentParser(description="스크린샷 번호 표시 도구")
sub = ap.add_subparsers(dest="cmd", required=True)
p = sub.add_parser("draw", help="테두리와 번호 원을 그린다")
p.add_argument("src")
p.add_argument("out")
p.add_argument("spec")
p.add_argument("--preview")
p.add_argument("--crop")
p.add_argument("--hcrop")
p.add_argument("--scale", type=float, help="선 굵기·원 크기 배율. 기본은 그림 폭 / 2867")
p.set_defaults(fn=draw)
p = sub.add_parser("scan", help="열·행 경계의 좌표를 찾는다")
p.add_argument("src")
p.add_argument("--rows", help="세로 구분선을 찾을 가로 띠의 y 범위 (예: 292-300)")
p.add_argument("--cols", help="가로 구분선을 찾을 세로 띠의 x 범위 (예: 60-70)")
p.add_argument("--x", help="찾을 x 범위")
p.add_argument("--y", help="찾을 y 범위")
p.add_argument("--diff", type=int, default=12, help="양옆과의 밝기 차 (기본 12)")
p.set_defaults(fn=scan)
args = ap.parse_args()
args.fn(args)
