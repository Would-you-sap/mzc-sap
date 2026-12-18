"""세로 갈림길 흐름도(점검·판정 흐름) PNG 를 JSON 정의로 그린다.

사용: python flow_diagram.py <정의.json> <결과.png>

정의 예:
{
  "start": ["커밋먼트 베리언트 1건", "본사 서류를 순서대로 확인"],
  "rows": [
    {"title": "표준원가가 있고 릴리즈되었는가", "sub": "원가추정 (CO)", "color": "purple",
     "results": [{"lines": ["조치대상: 표준원가 없음 · 미릴리즈", "담당 CO. 전월 추정만 있으면 재추정"], "color": "red"}]},
    {"title": "커밋먼트 중복·PR 삭제가 없는가", "sub": "확인 사항", "color": "purple",
     "results": [{"lines": ["확인: 커밋먼트 중복", "담당 SD"], "color": "yellow"},
                 {"lines": ["확인: PR 삭제(미마감 오더)", "담당 PP·MM"], "color": "yellow"}]}
  ],
  "end": ["정상", "서류가 모두 있고 수량 일치"],
  "note": "위에서 아래로 처음 걸리는 사유가 결과가 된다. 빨강 조치대상, 노랑 확인, 초록 정상"
}
확인 상자 색: gray / purple / teal. 결과 상자 색: red(조치대상) / yellow(확인) / green(정상).
결과 상자 첫 줄은 굵게, 나머지 줄은 설명. 한 줄은 30자 안쪽으로 쓴다(상자 폭 360px).
확인 상자 제목은 18자 안쪽, 부제는 24자 안쪽.
그림 폭 820px 캔버스라 원고에서 560px 아래로 줄이면 글자가 7pt 아래로 작아진다. 흐름도는 560~640 으로 둔다.
맑은 고딕에 없는 기호(수학 빼기 U+2212 등)는 그릴 때 ASCII 로 바꾼다. ≤ ≥ × ≠ ①~⑩ · 는 그대로 나온다.
"""
import sys, json, math
from PIL import Image, ImageDraw, ImageFont
sys.stdout.reconfigure(encoding="utf-8")

S = 2
FONT_R, FONT_B = "C:/Windows/Fonts/malgun.ttf", "C:/Windows/Fonts/malgunbd.ttf"
F_T = ImageFont.truetype(FONT_B, 14 * S)
F_S = ImageFont.truetype(FONT_R, 11 * S)
F_R = ImageFont.truetype(FONT_B, 12 * S)
F_L = ImageFont.truetype(FONT_R, 10 * S)
COL = {  # 채움, 테두리, 제목 글자, 부제 글자
    "gray":   ("#F1EFE8", "#5F5E5A", "#2C2C2A", "#5F5E5A"),
    "purple": ("#EEEDFE", "#534AB7", "#26215C", "#534AB7"),
    "teal":   ("#E1F5EE", "#0F6E56", "#04342C", "#0F6E56"),
    "red":    ("#FCEBEB", "#A32D2D", "#791F1F", "#A32D2D"),
    "yellow": ("#FAEEDA", "#854F0B", "#633806", "#854F0B"),
    "green":  ("#EAF3DE", "#3B6D11", "#27500A", "#3B6D11"),
}


class Canvas:
    def __init__(self, w, h):
        self.img = Image.new("RGB", (w * S, h * S), "white")
        self.d = ImageDraw.Draw(self.img)

    def sc(self, *v):
        return [x * S for x in v]

    def box(self, x, y, w, h, title, sub, col):
        fill, line, tcol, scol = COL[col]
        self.d.rounded_rectangle(self.sc(x, y, x + w, y + h), radius=7 * S, fill=fill, outline=line, width=1 * S)
        cx = x + w / 2
        if sub:
            self.d.text(self.sc(cx, y + h / 2 - 8), title, font=F_T, fill=tcol, anchor="mm")
            self.d.text(self.sc(cx, y + h / 2 + 9), sub, font=F_S, fill=scol, anchor="mm")
        else:
            self.d.text(self.sc(cx, y + h / 2), title, font=F_T, fill=tcol, anchor="mm")

    def rbox(self, x, y, w, h, lines, col):
        fill, line, tcol, scol = COL[col]
        self.d.rounded_rectangle(self.sc(x, y, x + w, y + h), radius=6 * S, fill=fill, outline=line, width=1 * S)
        n = len(lines)
        for k, ln in enumerate(lines):
            cy = y + h / 2 + (k - (n - 1) / 2) * 14
            self.d.text(self.sc(x + 10, cy), ln, font=F_R if k == 0 else F_L, fill=tcol if k == 0 else scol, anchor="lm")

    def arrow(self, pts, col="#5F5E5A", label=None):
        p = [tuple(self.sc(x, y)) for x, y in pts]
        self.d.line(p, fill=col, width=2 * S, joint="curve")
        (x1, y1), (x2, y2) = p[-2], p[-1]
        ang = math.atan2(y2 - y1, x2 - x1)
        L, A = 8 * S, math.radians(26)
        self.d.polygon([(x2, y2), (x2 - L * math.cos(ang - A), y2 - L * math.sin(ang - A)),
                        (x2 - L * math.cos(ang + A), y2 - L * math.sin(ang + A))], fill=col)
        if label:
            mx, my = (pts[0][0] + pts[-1][0]) / 2, (pts[0][1] + pts[-1][1]) / 2
            self.d.text(self.sc(mx, my - 4), label, font=F_L, fill="#5F5E5A", anchor="mb")

    def text(self, x, y, s, font=F_L, col="#5F5E5A", anchor="lm"):
        self.d.text(self.sc(x, y), s, font=font, fill=col, anchor=anchor)


GLYPH_FIX = {"−": "-", "–": "-", "—": "-"}


def fix_text(o):
    """정의 안의 모든 글자열에서 맑은 고딕에 없는 기호를 바꾼다"""
    if isinstance(o, str):
        for a, b in GLYPH_FIX.items():
            o = o.replace(a, b)
        return o
    if isinstance(o, list):
        return [fix_text(x) for x in o]
    if isinstance(o, dict):
        return {k: fix_text(v) for k, v in o.items()}
    return o


def vertical_flow(spec, out):
    spec = fix_text(spec)
    CX, CW, CH = 130, 250, 46   # 확인 상자 열
    RX, RW = 430, 360           # 결과 상자 열
    GAP = 16
    rows = spec["rows"]
    y = 16
    h_total = y + 40 + GAP
    heights = []
    for r in rows:
        res = r.get("results", [])
        rh = max(CH, sum(15 * len(x["lines"]) + 10 for x in res) + 5 * max(0, len(res) - 1))
        heights.append(rh)
        h_total += rh + GAP
    h_total += 40 + 30
    c = Canvas(820, h_total)
    st = spec["start"]
    c.box(CX - 45, y, CW + 90, 40, st[0], st[1] if len(st) > 1 else "", "gray")
    y_prev_bottom = y + 40
    y = y_prev_bottom + GAP
    for r, rh in zip(rows, heights):
        cy = y + rh / 2
        c.arrow([(CX + CW / 2, y_prev_bottom), (CX + CW / 2, cy - CH / 2 - 1)])
        c.box(CX, cy - CH / 2, CW, CH, r["title"], r.get("sub", ""), r.get("color", "purple"))
        ry = y
        res = r.get("results", [])
        for x in res:
            bh = 15 * len(x["lines"]) + 10
            c.rbox(RX, ry, RW, bh, x["lines"], x.get("color", "red"))
            ry += bh + 5
        if res:
            target_y = cy if len(res) == 1 else y + (ry - 6 - y) / 2
            first = res[0].get("color", "red")
            c.arrow([(CX + CW, cy), (RX - 1, target_y)], col="#A32D2D" if first == "red" else "#854F0B", label=spec.get("no_label", "아니오"))
        y_prev_bottom = cy + CH / 2
        y = y_prev_bottom + GAP
    c.arrow([(CX + CW / 2, y_prev_bottom), (CX + CW / 2, y - 1)])
    en = spec["end"]
    c.box(CX, y, CW, 40, en[0], en[1] if len(en) > 1 else "", "green")
    if spec.get("note"):
        c.text(20, h_total - 14, spec["note"])
    c.text(CX + CW / 2 + 8, 16 + 40 + GAP / 2, spec.get("yes_label", "예: 아래로"))
    c.img.save(out, "PNG", dpi=(96 * S, 96 * S))
    print("saved", out, c.img.size)


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    vertical_flow(json.load(open(sys.argv[1], encoding="utf-8")), sys.argv[2])
