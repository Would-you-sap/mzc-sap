"""SAP 프로세스 다이어그램 생성기: JSON/YAML 정의 → SVG (+ PNG).

사용:
    python sap_diagram.py <정의.json|.yaml> [--out 결과.svg] [--png] [--doc-width 600]
                          [--chrome "C:/Program Files/Google/Chrome/Application/chrome.exe"] [--debug]

- SVG 는 정의 파일 옆에 같은 이름으로 만든다(--out 으로 바꿀 수 있다).
- --png 를 주면 headless Chrome 으로 2배 해상도 PNG 를 같은 이름으로 만든다.
- --doc-width 는 Word 원고에 넣을 폭(px)이다. 그 폭에서 글자가 몇 px 로 보이는지 알려 준다.
- --debug 는 상자별 좌표(가운데·네 변)를 찍는다. 선의 via 좌표를 정할 때 본다.

정의 형식은 SKILL.md 와 references/input-format.md 를 본다.
색·굵기·크기는 references/sap-style.md 의 값이다. 바꾸려면 아래 상수와 그 문서를 같이 고친다.
"""
import argparse
import json
import math
import os
import pathlib
import subprocess
import sys

sys.stdout.reconfigure(encoding="utf-8")

# ---------------------------------------------------------------- 스타일 상수
FONT_FAMILY = "'72', 'Malgun Gothic', 'Apple SD Gothic Neo', 'Open Sans', Arial, sans-serif"
TEXT = "#000000"
LINE = "#788FA6"          # 순서 흐름, 화살촉, 사용자 아이콘
LANE_STROKE = "#FFE66B"   # 풀·레인 테두리
POOL_FILL = "#FFF3B8"
WATERMARK = "silver"
TONE = {                  # 채움, 테두리
    "blue": ("#E3F0FF", "#788FA6"),
    "yellow": ("#FFF3B8", "#FFE66B"),
    "gray": ("#EAECEE", "#767B7F"),
    "green": ("#F5FAE5", "#CEE67E"),
    "red": ("#FFEAF4", "#E90B0B"),
}
ICON_FILL = "#F4F6F7"
DASH_MSG = "3, 4"
GATE = 40                 # 분기 마름모 한 변
R_START, R_END = 15, 14   # 시작·끝 이벤트 반지름
M = 12                    # 바깥 여백
CAP = 30                  # 풀·레인 캡션 폭
PHASE_H = 26              # 단계 머리글 한 줄 높이
DEFAULT_TASK = {"w": 120, "h": 64}   # SAP 원본은 131×87. 문서 폭에 맞춰 조금 줄였다
DEFAULT_GAP = {"x": 36, "y": 22}     # SAP 원본은 가로 48


def esc(s):
    return str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def text_width(s, f):
    """글자 폭 추정(px). 72/맑은 고딕 기준 대략값이다."""
    w = 0.0
    for ch in s:
        o = ord(ch)
        if ch == " ":
            w += 0.28 * f
        elif o >= 0x2E80 or 0x1100 <= o <= 0x11FF or 0x2460 <= o <= 0x24FF or 0xFF00 <= o <= 0xFFEF or 0x2000 <= o <= 0x206F:
            w += 0.92 * f
        elif ch in "mwMW@":
            w += 0.85 * f
        elif ch.isupper() or ch.isdigit():
            w += 0.62 * f
        elif ch in "il.,:;'|!()[]jt-":
            w += 0.32 * f
        else:
            w += 0.54 * f
    return w


def split_long(word, f, maxw):
    out, piece = [], ""
    for ch in word:
        if piece and text_width(piece + ch, f) > maxw:
            out.append(piece)
            piece = ch
        else:
            piece += ch
    if piece:
        out.append(piece)
    return out


def wrap(s, f, maxw):
    """공백 단위로 줄을 나눈다. 한 단어가 길면 글자 단위로 자른다. '\\n' 은 강제 줄바꿈."""
    lines = []
    for para in str(s).split("\n"):
        # 괄호 묶음 "(MM, 공임)" 은 한 단어로 묶어 괄호 안에서 줄이 갈리지 않게 한다
        words, buf = [], []
        for tok in para.split(" "):
            if not tok:
                continue
            if buf:
                buf.append(tok)
                if ")" in tok or len(buf) >= 4:
                    words.append(" ".join(buf))
                    buf = []
            elif tok.startswith("(") and ")" not in tok:
                buf = [tok]
            else:
                words.append(tok)
        if buf:
            words.append(" ".join(buf))
        cur = ""
        for word in words:
            cand = (cur + " " + word) if cur else word
            if text_width(cand, f) <= maxw:
                cur = cand
                continue
            if cur:
                lines.append(cur)
            parts = split_long(word, f, maxw)
            lines.extend(parts[:-1])
            cur = parts[-1]
        lines.append(cur)
    return [ln for ln in lines if ln != ""] or [""]


def circled(n):
    if 1 <= n <= 20:
        return chr(0x2460 + n - 1)
    return f"({n})"


# ---------------------------------------------------------------- 정의 읽기
def load_spec(path):
    p = pathlib.Path(path)
    txt = p.read_text(encoding="utf-8")
    if p.suffix.lower() in (".yaml", ".yml"):
        import yaml  # PyYAML
        return yaml.safe_load(txt)
    return json.loads(txt)


class Node:
    def __init__(self, d, idx):
        self.d = d
        self.id = d.get("id") or f"n{idx}"
        self.lane = d["lane"]
        self.col = int(d.get("col", 0))
        self.row = int(d.get("row", 0))
        self.type = d.get("type", "task")
        self.tone = d.get("tone")
        label = d.get("label", "")
        if d.get("no") is not None:
            label = f"{circled(int(d['no']))} {label}"
        self.label = label
        self.sub = d.get("sub", "")
        self.icon = d.get("icon", "")
        self.w = self.h = 0
        self.x = self.y = self.cx = self.cy = 0.0
        self.lines = []
        self.sublines = []

    @property
    def is_box(self):
        return self.type in ("task", "subprocess", "external", "annotation")

    def anchor(self, side):
        if self.is_box:
            return {"l": (self.x, self.cy), "r": (self.x + self.w, self.cy),
                    "t": (self.cx, self.y), "b": (self.cx, self.y + self.h)}[side]
        r = {"start": R_START, "timer": R_START, "end": R_END}.get(self.type, GATE / 2)
        return {"l": (self.cx - r, self.cy), "r": (self.cx + r, self.cy),
                "t": (self.cx, self.cy - r), "b": (self.cx, self.cy + r)}[side]


# ---------------------------------------------------------------- 배치
def layout(spec):
    font = float(spec.get("font", 12))
    sub_font = font - 1
    lh = font            # 줄 간격 = 글자 크기 (SAP 내보내기와 같음)
    task = dict(DEFAULT_TASK, **spec.get("task", {}))
    gap = dict(DEFAULT_GAP, **spec.get("gap", {}))
    lanes = spec["lanes"]
    lane_ids = [ln["id"] for ln in lanes]
    nodes = [Node(d, i) for i, d in enumerate(spec.get("nodes", []))]
    by_id = {}
    for n in nodes:
        if n.lane not in lane_ids:
            sys.exit(f"오류: 상자 {n.id} 의 lane '{n.lane}' 이 lanes 에 없다")
        if n.id in by_id:
            sys.exit(f"오류: 상자 id '{n.id}' 중복")
        by_id[n.id] = n
    phases = spec.get("phases") or []
    ncols = max([n.col + 1 for n in nodes] + [len(phases)] + [1])
    pitch = task["w"] + gap["x"]

    # 글자 줄 나누기와 상자 높이
    pad = 10
    for n in nodes:
        if n.is_box:
            n.w = int(n.d.get("w", task["w"]))
            inner = n.w - 2 * pad - (18 if n.type == "annotation" else 0)
            n.lines = wrap(n.label, font, inner) if n.label else []
            n.sublines = wrap(n.sub, sub_font, inner) if n.sub else []
            need = 2 * pad + len(n.lines) * lh + len(n.sublines) * (sub_font + 1)
            if n.type == "subprocess":
                need += 12
            if n.icon:
                need += 14
            n.h = int(max(int(n.d.get("h", task["h"])), need))
        else:
            n.lines = wrap(n.label, sub_font, pitch - 8) if n.label else []
            n.w, n.h = GATE, GATE

    # 레인·행 높이
    has_lane_sub = any(ln.get("sub") for ln in lanes)
    lane_cap = CAP + 14 if has_lane_sub else CAP
    pool_cap = CAP if spec.get("pool") else 0
    title_h = 26 if spec.get("title") else 0
    pool_x = M
    pool_y = M + title_h
    pool_w = pool_cap + lane_cap + ncols * pitch
    x0 = pool_x + pool_cap + lane_cap + gap["x"] / 2
    phase_lines = [wrap(ph, font, task["w"] + gap["x"] - 12) for ph in phases]
    phase_h = (PHASE_H + (max(len(p) for p in phase_lines) - 1) * lh) if phases else 0
    y = pool_y + phase_h
    lane_geo = {}
    for ln in lanes:
        rows = max([n.row + 1 for n in nodes if n.lane == ln["id"]] + [1])
        row_h = []
        for r in range(rows):
            hs = [n.h for n in nodes if n.lane == ln["id"] and n.row == r]
            # 이벤트·분기만 있는 행도 최소 높이는 상자 높이로 둔다
            row_h.append(max(hs + [task["h"] if not hs or all(not by_id[i].is_box for i in [n.id for n in nodes if n.lane == ln["id"] and n.row == r]) else 0]))
        lane_h = int(gap["y"] + sum(h + gap["y"] for h in row_h))
        # 세로 캡션이 레인보다 길면 레인을 키운다
        lane_h = max(lane_h, int(ln.get("min_h", 0)), int(text_width(ln["name"], font) + 20),
                     int(text_width(ln.get("sub", ""), sub_font) + 20))
        lane_geo[ln["id"]] = {"y": y, "h": lane_h, "rows": row_h}
        y += lane_h
    pool_h = y - pool_y
    pool_bottom = y

    # 상자 좌표
    for n in nodes:
        g = lane_geo[n.lane]
        ry = g["y"] + gap["y"] + sum(h + gap["y"] for h in g["rows"][: n.row])
        rh = g["rows"][n.row]
        col_x = x0 + n.col * pitch
        n.cx = col_x + task["w"] / 2
        n.cy = ry + rh / 2
        if n.is_box:
            n.x = col_x + (task["w"] - n.w) / 2
            n.y = ry + (rh - n.h) / 2
        else:
            n.x, n.y = n.cx - n.w / 2, n.cy - n.h / 2

    return {
        "font": font, "sub_font": sub_font, "lh": lh, "task": task, "gap": gap, "pitch": pitch,
        "lanes": lanes, "lane_geo": lane_geo, "lane_cap": lane_cap, "pool_cap": pool_cap,
        "nodes": nodes, "by_id": by_id, "phases": phases, "phase_lines": phase_lines, "phase_h": phase_h,
        "ncols": ncols, "x0": x0,
        "pool": (pool_x, pool_y, pool_w, pool_h), "pool_bottom": pool_bottom, "title_h": title_h,
    }


# ---------------------------------------------------------------- 그리기
class SVG:
    def __init__(self):
        self.parts = []

    def add(self, s):
        self.parts.append(s)

    def text(self, x, y, lines, size, anchor="middle", fill=TEXT, italic=False, rotate=None, lh=None):
        if not lines:
            return
        lh = lh or size
        style = ' font-style="italic"' if italic else ""
        tr = f' transform="rotate({rotate}, {x}, {y})"' if rotate is not None else ""
        self.add(f'<text x="{x}" y="{y}" font-size="{size}" fill="{fill}" text-anchor="{anchor}"{style}{tr}>')
        for i, ln in enumerate(lines):
            dy = 0 if i == 0 else lh
            self.add(f'<tspan x="{x}" dy="{dy}">{esc(ln)}</tspan>')
        self.add("</text>")


def draw_box(svg, n, L):
    fill, stroke = TONE[n.tone or ("yellow" if n.type == "external" else "blue")]
    font, sub_font, lh = L["font"], L["sub_font"], L["lh"]
    if n.type == "annotation":
        svg.add(f'<path d="M{n.x + 16} {n.y} L{n.x} {n.y} L{n.x} {n.y + n.h} L{n.x + 16} {n.y + n.h}" fill="none" stroke="{TEXT}" stroke-width="1"/>')
        total = len(n.lines) * lh + len(n.sublines) * (sub_font + 1)
        ty = n.cy - total / 2 + font * 0.85
        svg.text(n.x + 12, ty, n.lines, font, anchor="start")
        if n.sublines:
            svg.text(n.x + 12, ty + len(n.lines) * lh + 1, n.sublines, sub_font, anchor="start", lh=sub_font + 1)
        return
    rx = 0 if n.type == "external" else 10
    gid = f"g-{n.tone or ('yellow' if n.type == 'external' else 'blue')}"
    svg.add(f'<rect x="{n.x}" y="{n.y}" width="{n.w}" height="{n.h}" rx="{rx}" ry="{rx}" fill="url(#{gid})" stroke="{stroke}" stroke-width="1"/>')
    # 글자 세로 가운데 (아이콘·서브프로세스 표식만큼 비켜 둔다)
    top_off = 16 if n.icon else 0
    bot_off = 10 if n.type == "subprocess" else 0
    total = len(n.lines) * lh + (len(n.sublines) * (sub_font + 1) + 2 if n.sublines else 0)
    ty = n.y + top_off + (n.h - top_off - bot_off - total) / 2 + font * 0.85
    svg.text(n.cx, ty, n.lines, font)
    if n.sublines:
        svg.text(n.cx, ty + (len(n.lines) - 1) * lh + sub_font + 3, n.sublines, sub_font, lh=sub_font + 1)
    if n.icon == "user":
        svg.add(f'<g transform="translate({n.x + 8}, {n.y + 7}) scale(0.62)">'
                f'<path d="M0.585 24.167 h24.083 v-7.833 c0 0 -2.333 -3.917 -7.083 -5.167 h-9.25 c-4.417 1.333 -7.833 5.75 -7.833 5.75 L0.585 24.167 z" fill="{ICON_FILL}" stroke="{LINE}" stroke-width="1.2"/>'
                f'<circle cx="13" cy="5" r="5.417" fill="{LINE}" stroke="{LINE}"/></g>')
    if n.type == "subprocess":
        px, py = n.cx - 7, n.y + n.h - 14
        svg.add(f'<rect x="{px}" y="{py}" width="14" height="14" fill="none" stroke="{LINE}" stroke-width="1"/>'
                f'<path d="M{px + 7} {py + 2} v10 M{px + 2} {py + 7} h10" fill="none" stroke="{LINE}" stroke-width="1"/>')


def draw_event(svg, n, L):
    sub_font = L["sub_font"]
    if n.type == "end":
        fill, stroke = TONE[n.tone or "red"]
        svg.add(f'<circle cx="{n.cx}" cy="{n.cy}" r="{R_END}" fill="url(#g-{n.tone or "red"})" stroke="{stroke}" stroke-width="3"/>')
        svg.text(n.cx, n.cy + R_END + sub_font + 3, n.lines, sub_font)
        return
    fill, stroke = TONE[n.tone or "green"]
    dash = f' stroke-dasharray="5.5, 3"' if n.type == "timer" else ""
    svg.add(f'<circle cx="{n.cx}" cy="{n.cy}" r="{R_START}" fill="url(#g-{n.tone or "green"})" stroke="{stroke}" stroke-width="1"{dash}/>')
    if n.type == "timer":
        svg.add(f'<circle cx="{n.cx}" cy="{n.cy}" r="10" fill="none" stroke="{stroke}" stroke-width="1"/>')
        ticks = []
        for k in range(12):
            a = math.radians(k * 30)
            ticks.append(f"M{n.cx + 10 * math.sin(a):.2f} {n.cy - 10 * math.cos(a):.2f} L{n.cx + 7 * math.sin(a):.2f} {n.cy - 7 * math.cos(a):.2f}")
        ticks.append(f"M{n.cx} {n.cy} L{n.cx} {n.cy - 6} M{n.cx} {n.cy} L{n.cx + 4} {n.cy + 2}")
        svg.add(f'<path d="{" ".join(ticks)}" fill="none" stroke="{stroke}" stroke-width="1"/>')
    # 시작 이벤트 이름은 위에, 여러 줄이면 위로 쌓는다
    n_lines = len(n.lines)
    svg.text(n.cx, n.cy - R_START - 6 - (n_lines - 1) * sub_font, n.lines, sub_font)


def draw_gateway(svg, n, L):
    fill, stroke = TONE[n.tone or "gray"]
    h = GATE / 2
    svg.add(f'<path d="M{n.cx - h} {n.cy} L{n.cx} {n.cy - h} L{n.cx + h} {n.cy} L{n.cx} {n.cy + h} z" fill="url(#g-{n.tone or "gray"})" stroke="{stroke}" stroke-width="1"/>')
    if n.type == "xor":
        o = (n.cx - h, n.cy - h)
        svg.add(f'<g transform="translate({o[0]}, {o[1]})" fill="{stroke}" stroke="{stroke}" stroke-width="1">'
                f'<path d="M13.25 12.05 L17.25 12.05 L27.65 28.95 L23.75 28.95 z"/>'
                f'<path d="M13.25 28.95 L23.75 12.05 L27.65 12.05 L17.25 28.95 z"/></g>')
    else:
        svg.add(f'<path d="M{n.cx - 9.25} {n.cy} L{n.cx + 9.75} {n.cy} M{n.cx} {n.cy - 9.25} L{n.cx} {n.cy + 9.75}" fill="none" stroke="{stroke}" stroke-width="3"/>')
    if n.lines:
        svg.text(n.cx + h + 4, n.cy + h + L["font"] * 0.4, n.lines, L["font"], anchor="start")


def route(e, s, t):
    """선의 꼭짓점 목록을 돌려준다."""
    via = e.get("via")
    exit_, enter = e.get("exit"), e.get("enter")
    dx, dy = t.cx - s.cx, t.cy - s.cy
    rt = e.get("route", "auto")
    eo, no = float(e.get("exit_off", 0)), float(e.get("enter_off", 0))

    def anc(n, side, off):
        x, y = n.anchor(side)
        return (x + off, y) if side in ("t", "b") else (x, y + off)

    sa = lambda side: anc(s, side, eo)  # noqa: E731
    ta = lambda side: anc(t, side, no)  # noqa: E731
    if via:
        a = sa(exit_ or ("r" if dx >= 0 else "l"))
        b = ta(enter or ("l" if dx >= 0 else "r"))
        return [a] + [tuple(p) for p in via] + [b]
    if exit_ or enter:
        exit_ = exit_ or ("r" if dx >= 0 else "l")
        enter = enter or ("l" if dx >= 0 else "r")
        a, b = sa(exit_), ta(enter)
        lift = float(e.get("lift", 16))
        jog = float(e.get("jog", 0.5))
        if exit_ == enter and exit_ in ("t", "b"):
            yy = (a[1] - lift) if exit_ == "t" else (a[1] + lift)
            return [a, (a[0], yy), (b[0], yy), b]
        if exit_ == enter and exit_ in ("l", "r"):
            xx = (a[0] - lift) if exit_ == "l" else (a[0] + lift)
            return [a, (xx, a[1]), (xx, b[1]), b]
        if exit_ in ("t", "b") and enter in ("l", "r"):
            return [a, (a[0], b[1]), b]
        if exit_ in ("l", "r") and enter in ("t", "b"):
            return [a, (b[0], a[1]), b]
        if exit_ in ("l", "r"):
            mx = a[0] + (b[0] - a[0]) * jog
            return [a, (mx, a[1]), (mx, b[1]), b]
        my = a[1] + (b[1] - a[1]) * jog
        return [a, (a[0], my), (b[0], my), b]
    if rt == "auto":
        if abs(dx) < 1:
            rt = "v"
        elif abs(dy) < 1:
            rt = "h"
        elif s.type in ("gateway", "xor"):
            rt = "vh"
        else:
            rt = "jog"
    if rt == "v":
        return [sa("b" if dy > 0 else "t"), ta("t" if dy > 0 else "b")]
    if rt == "h":
        return [sa("r" if dx > 0 else "l"), ta("l" if dx > 0 else "r")]
    if rt == "vh":
        a, b = sa("b" if dy > 0 else "t"), ta("l" if dx > 0 else "r")
        return [a, (a[0], b[1]), b]
    if rt == "hv":
        a, b = sa("r" if dx > 0 else "l"), ta("t" if dy > 0 else "b")
        return [a, (b[0], a[1]), b]
    a, b = sa("r" if dx > 0 else "l"), ta("l" if dx > 0 else "r")
    mx = a[0] + (b[0] - a[0]) * float(e.get("jog", 0.5))
    return [a, (mx, a[1]), (mx, b[1]), b]


def draw_edge(svg, e, L):
    by_id = L["by_id"]
    for k in ("from", "to"):
        if e[k] not in by_id:
            sys.exit(f"오류: 선의 {k} '{e[k]}' 상자가 없다")
    s, t = by_id[e["from"]], by_id[e["to"]]
    pts = route(e, s, t)
    d = "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in pts)
    kind = e.get("type", "seq")
    dash = f' stroke-dasharray="{DASH_MSG}"' if kind in ("msg", "assoc") else ""
    marker = "" if kind == "assoc" else ' marker-end="url(#arrow)"'
    svg.add(f'<path d="{d}" fill="none" stroke="white" stroke-opacity="0.7" stroke-width="5" stroke-linecap="butt" stroke-linejoin="round"/>')
    svg.add(f'<path d="{d}" fill="none" stroke="{LINE}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"{dash}{marker}/>')
    label = e.get("label")
    if not label:
        return
    segs = [(pts[i], pts[i + 1]) for i in range(len(pts) - 1)]
    idx = e.get("label_seg")
    if idx is None:
        idx = max(range(len(segs)), key=lambda i: abs(segs[i][1][0] - segs[i][0][0]) + abs(segs[i][1][1] - segs[i][0][1]))
    (x1, y1), (x2, y2) = segs[int(idx)]
    mx, my = (x1 + x2) / 2, (y1 + y2) / 2
    ddx, ddy = float(e.get("label_dx", 0)), float(e.get("label_dy", 0))
    f = L["sub_font"]
    if abs(x2 - x1) >= abs(y2 - y1):
        svg.text(mx + ddx, my - 5 + ddy, [label], f)
    else:
        svg.text(mx + 5 + ddx, my + f * 0.35 + ddy, [label], f, anchor="start")


def draw_legend_item(svg, item, x, y, L):
    f = L["sub_font"]
    kind = item.get("kind", "box")
    if kind == "box":
        fill, stroke = TONE[item.get("tone", "blue")]
        svg.add(f'<rect x="{x}" y="{y - 11}" width="22" height="14" rx="3" fill="{fill}" stroke="{stroke}" stroke-width="1"/>')
        tx = x + 28
    elif kind == "start":
        fill, stroke = TONE["green"]
        svg.add(f'<circle cx="{x + 8}" cy="{y - 4}" r="7" fill="{fill}" stroke="{stroke}" stroke-width="1"/>')
        tx = x + 22
    elif kind == "end":
        fill, stroke = TONE["red"]
        svg.add(f'<circle cx="{x + 8}" cy="{y - 4}" r="6.5" fill="{fill}" stroke="{stroke}" stroke-width="2"/>')
        tx = x + 22
    elif kind == "gateway":
        fill, stroke = TONE["gray"]
        svg.add(f'<path d="M{x} {y - 4} L{x + 8} {y - 12} L{x + 16} {y - 4} L{x + 8} {y + 4} z" fill="{fill}" stroke="{stroke}" stroke-width="1"/>')
        tx = x + 22
    else:
        dash = f' stroke-dasharray="{DASH_MSG}"' if item.get("type", "seq") in ("msg", "assoc") else ""
        marker = "" if item.get("type") == "assoc" else ' marker-end="url(#arrow)"'
        svg.add(f'<path d="M{x} {y - 4} L{x + 30} {y - 4}" fill="none" stroke="{LINE}" stroke-width="2"{dash}{marker}/>')
        tx = x + 36
    svg.text(tx, y, [item.get("text", "")], f, anchor="start")
    return tx + text_width(item.get("text", ""), f)


def render(spec, L):
    font, sub_font, lh = L["font"], L["sub_font"], L["lh"]
    pool_x, pool_y, pool_w, pool_h = L["pool"]
    pitch, x0, gap = L["pitch"], L["x0"], L["gap"]
    svg = SVG()
    body = SVG()

    # 제목
    if spec.get("title"):
        body.text(M, M + font + 2, [spec["title"]], font + 2, anchor="start")

    # 풀 바탕과 캡션 띠
    if spec.get("pool"):
        body.add(f'<rect x="{pool_x}" y="{pool_y}" width="{pool_w}" height="{pool_h}" fill="{POOL_FILL}" fill-opacity="0.3" stroke="{LANE_STROKE}" stroke-width="1"/>')
        body.add(f'<rect x="{pool_x}" y="{pool_y}" width="{CAP}" height="{pool_h}" fill="{POOL_FILL}" stroke="{LANE_STROKE}" stroke-width="1"/>')
        body.text(pool_x + CAP / 2 + font * 0.35, pool_y + pool_h / 2, [spec["pool"]], font, rotate=270)
    else:
        body.add(f'<rect x="{pool_x}" y="{pool_y}" width="{pool_w}" height="{pool_h}" fill="{POOL_FILL}" fill-opacity="0.3" stroke="{LANE_STROKE}" stroke-width="1"/>')

    # 단계 머리글
    lane_x = pool_x + L["pool_cap"]
    lane_w = pool_w - L["pool_cap"]
    phase_h = L["phase_h"]
    if L["phases"]:
        hy = pool_y
        body.add(f'<line x1="{lane_x}" y1="{hy + phase_h}" x2="{pool_x + pool_w}" y2="{hy + phase_h}" stroke="{LANE_STROKE}" stroke-width="1"/>')
        for i, lines in enumerate(L["phase_lines"]):
            cx = x0 + i * pitch + L["task"]["w"] / 2
            ty = hy + (phase_h - len(lines) * lh) / 2 + font * 0.85
            body.text(cx, ty, lines, font)

    # 레인
    for ln in L["lanes"]:
        g = L["lane_geo"][ln["id"]]
        body.add(f'<rect x="{lane_x}" y="{g["y"]}" width="{lane_w}" height="{g["h"]}" fill="#FFFFFF" stroke="{LANE_STROKE}" stroke-width="1"/>')
        cx = lane_x + L["lane_cap"] / 2
        cy = g["y"] + g["h"] / 2
        if ln.get("sub"):
            body.text(cx - sub_font * 0.2, cy, [ln["name"]], font, rotate=270)
            body.text(cx + font * 0.95, cy, [ln["sub"]], sub_font, rotate=270)
        else:
            body.text(cx + font * 0.35, cy, [ln["name"]], font, rotate=270)
        if spec.get("watermark"):
            body.text(lane_x + L["lane_cap"] + (lane_w - L["lane_cap"]) / 2, g["y"] + font + 2, [ln["name"]], font, fill=WATERMARK, italic=True)

    # 단계 경계선 (레인 위에 점선)
    if L["phases"] and spec.get("phase_lines", True):
        for i in range(1, L["ncols"]):
            x = x0 + i * pitch - gap["x"] / 2
            body.add(f'<line x1="{x}" y1="{pool_y + phase_h}" x2="{x}" y2="{pool_y + pool_h}" stroke="{LANE_STROKE}" stroke-width="1" stroke-dasharray="{DASH_MSG}"/>')

    # 선을 먼저, 상자를 나중에 그려 상자가 선을 덮게 한다
    for e in spec.get("edges", []):
        draw_edge(body, e, L)
    for n in L["nodes"]:
        if n.is_box:
            draw_box(body, n, L)
        elif n.type in ("start", "timer", "end"):
            draw_event(body, n, L)
        elif n.type in ("gateway", "xor"):
            draw_gateway(body, n, L)
        else:
            sys.exit(f"오류: 모르는 type '{n.type}' (상자 {n.id})")

    # 띠
    y = L["pool_bottom"] + 14
    bands = spec.get("bands", [])
    if bands:
        band_h = int(spec.get("band_h", 2 * 10 + font + sub_font + 4))
        rows = max(int(b.get("row", 0)) for b in bands) + 1
        for b in bands:
            fill, stroke = TONE[b.get("tone", "yellow")]
            bx = x0 + int(b.get("col", 0)) * pitch
            bw = int(b.get("span", 1)) * pitch - gap["x"]
            by = y + int(b.get("row", 0)) * (band_h + 8)
            body.add(f'<rect x="{bx}" y="{by}" width="{bw}" height="{band_h}" fill="{fill}" stroke="{stroke}" stroke-width="1"/>')
            t_lines = wrap(b.get("title", ""), font, bw - 16)
            s_lines = wrap(b.get("sub", ""), sub_font, bw - 16) if b.get("sub") else []
            total = len(t_lines) * lh + len(s_lines) * (sub_font + 1) + (2 if s_lines else 0)
            ty = by + (band_h - total) / 2 + font * 0.85
            body.text(bx + bw / 2, ty, t_lines, font)
            if s_lines:
                body.text(bx + bw / 2, ty + (len(t_lines) - 1) * lh + sub_font + 3, s_lines, sub_font, lh=sub_font + 1)
        y += rows * (band_h + 8) + 6

    # 범례
    legend = spec.get("legend", [])
    if legend:
        y += 10
        x = pool_x + L["pool_cap"] + 4
        right = pool_x + pool_w
        for item in legend:
            est = 40 + text_width(item.get("text", ""), sub_font)
            if x + est > right and x > pool_x + L["pool_cap"] + 4:
                x = pool_x + L["pool_cap"] + 4
                y += sub_font + 10
            x = draw_legend_item(body, item, x, y + 4, L) + 24
        y += sub_font + 10

    W = int(pool_x + pool_w + M)
    H = int(y + M)
    svg.add(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="{FONT_FAMILY}" font-weight="normal">')
    svg.add("<defs>")
    for tone, (fill, _) in TONE.items():
        svg.add(f'<radialGradient id="g-{tone}" cx="10%" cy="10%" fx="10%" fy="10%" r="100%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="{fill}"/></radialGradient>')
    svg.add(f'<marker id="arrow" markerWidth="15" markerHeight="16" markerUnits="userSpaceOnUse" refX="15" refY="8" orient="auto"><path d="M 0 3 L 15 8 L 0 13 z" fill="{LINE}" stroke="{LINE}" stroke-width="2" stroke-linejoin="round"/></marker>')
    svg.add("</defs>")
    svg.add(f'<rect width="{W}" height="{H}" fill="#FFFFFF"/>')
    svg.parts.extend(body.parts)
    svg.add("</svg>")
    return "\n".join(svg.parts) + "\n", W, H


# ---------------------------------------------------------------- PNG
def find_chrome(arg):
    cands = [arg, os.environ.get("CHROME_PATH"),
             r"C:\Program Files\Google\Chrome\Application\chrome.exe",
             r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
             "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "google-chrome", "chromium"]
    for c in cands:
        if c and (os.path.exists(c) or os.sep not in c):
            return c
    return None


def to_png(svg_path, png_path, W, H, chrome):
    uri = pathlib.Path(svg_path).resolve().as_uri()
    cmd = [chrome, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=2",
           f"--window-size={W},{H}", f"--screenshot={png_path}", uri]
    r = subprocess.run(cmd, capture_output=True, encoding="utf-8", errors="replace", timeout=120)
    if not os.path.exists(png_path):
        sys.exit(f"PNG 변환 실패. Chrome 출력:\n{(r.stderr or '')[-800:]}")


def main():
    ap = argparse.ArgumentParser(description="SAP 프로세스 다이어그램 생성기")
    ap.add_argument("spec")
    ap.add_argument("--out")
    ap.add_argument("--png", action="store_true")
    ap.add_argument("--doc-width", type=float, default=600)
    ap.add_argument("--chrome")
    ap.add_argument("--debug", action="store_true")
    a = ap.parse_args()
    spec = load_spec(a.spec)
    L = layout(spec)
    svg_text, W, H = render(spec, L)
    out = pathlib.Path(a.out) if a.out else pathlib.Path(a.spec).with_suffix(".svg")
    out.write_text(svg_text, encoding="utf-8")
    eff = L["font"] * a.doc_width / W
    print(f"SVG {out} ({W}x{H}px, 글자 {L['font']:g}px, 상자 {len(L['nodes'])}, 선 {len(spec.get('edges', []))})")
    print(f"원고 폭 {a.doc_width:g}px 에 넣으면 글자 {eff:.1f}px ({eff * 0.75:.1f}pt)" + ("  <- 7pt 아래다. 열을 줄이거나 폭을 키운다" if eff * 0.75 < 7 else ""))
    if a.debug:
        for n in L["nodes"]:
            print(f"  {n.id:>10} lane={n.lane} col={n.col} row={n.row} center=({n.cx:.0f},{n.cy:.0f}) l/r/t/b=({n.anchor('l')[0]:.0f},{n.anchor('r')[0]:.0f},{n.anchor('t')[1]:.0f},{n.anchor('b')[1]:.0f})")
    if a.png:
        chrome = find_chrome(a.chrome)
        if not chrome:
            sys.exit("Chrome 을 못 찾았다. --chrome 또는 CHROME_PATH 로 경로를 준다")
        png = out.with_suffix(".png").resolve()
        to_png(str(out), str(png), W, H, chrome)
        print(f"PNG {png} ({2 * W}x{2 * H}px)")


if __name__ == "__main__":
    main()
