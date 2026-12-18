import sys
from PIL import Image, ImageDraw, ImageFont
sys.stdout.reconfigure(encoding="utf-8")

OUT = sys.argv[1]
S = 2
W, H = 820, 570
img = Image.new("RGB", (W * S, H * S), "white")
d = ImageDraw.Draw(img)
F_T = ImageFont.truetype("C:/Windows/Fonts/malgunbd.ttf", 15 * S)
F_S = ImageFont.truetype("C:/Windows/Fonts/malgun.ttf", 12 * S)
F_L = ImageFont.truetype("C:/Windows/Fonts/malgunbd.ttf", 14 * S)

COL = {
    "gray":   ("#F1EFE8", "#5F5E5A", "#2C2C2A", "#5F5E5A"),
    "purple": ("#EEEDFE", "#534AB7", "#26215C", "#534AB7"),
    "teal":   ("#E1F5EE", "#0F6E56", "#04342C", "#0F6E56"),
    "coral":  ("#FAECE7", "#993C1D", "#4A1B0C", "#993C1D"),
}

def sc(*v):
    return [x * S for x in v]

def box(x, y, w, h, title, sub, col):
    fill, line, tcol, scol = COL[col]
    d.rounded_rectangle(sc(x, y, x + w, y + h), radius=8 * S, fill=fill, outline=line, width=1 * S)
    cx = x + w / 2
    if sub:
        d.text(sc(cx, y + h / 2 - 9), title, font=F_T, fill=tcol, anchor="mm")
        d.text(sc(cx, y + h / 2 + 10), sub, font=F_S, fill=scol, anchor="mm")
    else:
        d.text(sc(cx, y + h / 2), title, font=F_T, fill=tcol, anchor="mm")

def lane(y, h, label):
    d.rounded_rectangle(sc(130, y, 800, y + h), radius=8 * S, outline="#B4B2A9", width=1 * S)
    d.text(sc(20, y + h / 2), label, font=F_L, fill="#2C2C2A", anchor="lm")

def arrow(pts, col="#5F5E5A"):
    p = [tuple(sc(x, y)) for x, y in pts]
    d.line(p, fill=col, width=2 * S, joint="curve")
    (x1, y1), (x2, y2) = p[-2], p[-1]
    import math
    ang = math.atan2(y2 - y1, x2 - x1)
    L, A = 9 * S, math.radians(26)
    tri = [(x2, y2),
           (x2 - L * math.cos(ang - A), y2 - L * math.sin(ang - A)),
           (x2 - L * math.cos(ang + A), y2 - L * math.sin(ang + A))]
    d.polygon(tri, fill=col)

def label(x, y, text, col="#5F5E5A"):
    d.text(sc(x, y), text, font=F_S, fill=col, anchor="lm")

lane(20, 85, "PLM")
lane(115, 100, "본사 SAP")
lane(230, 100, "바이어")
lane(345, 100, "법인 SAP")

box(140, 32, 130, 60, "PLM 사전원가", "원가 항목 산정", "gray")
d.rounded_rectangle(sc(290, 32, 790, 92), radius=8 * S, fill="#FFFFFF", outline="#B4B2A9", width=1 * S)
def fit_label(x, y, text, max_w, col):
    for size in range(12, 8, -1):
        f = ImageFont.truetype("C:/Windows/Fonts/malgun.ttf", size * S)
        if f.getlength(text) <= max_w * S:
            break
    d.text(sc(x, y), text, font=f, fill=col, anchor="lm")
fit_label(300, 46, "비교 대상 공임 10종: CM, FMC1, 수출입, 패킹, 나염, 원단워싱, 자수, 제품워싱, FMC2, VMC", 480, "#2C2C2A")
fit_label(300, 63, "판매오더 조건 ZP05·ZP12·ZP11·ZP10·ZP07·ZP06·ZP08·ZP09·ZP38·ZP33 = 본사 PO 품목 G/L 계정 10개", 480, "#5F5E5A")
fit_label(300, 80, "원단·원사·부자재·물류·관세·판매 항목과 P&H(ZP46)는 비교하지 않는다", 480, "#5F5E5A")

box(140, 135, 120, 60, "커밋먼트 SO", "① 커밋먼트 원가", "purple")
box(300, 135, 120, 60, "생산오더", "② PR 생성", "purple")
box(460, 135, 120, 60, "본사 PO", "③ 본사 PO 단가", "purple")
box(620, 135, 120, 60, "입고·송장", "본사 비용·채무", "purple")
arrow([(260, 165), (298, 165)])
arrow([(420, 165), (458, 165)])
arrow([(580, 165), (618, 165)])

box(380, 250, 160, 60, "바이어 PO (CPO)", "④ 바이어 주문", "gray")

box(140, 365, 150, 60, "플랜트 판매오더", "⑤ 판매오더 단가", "teal")
box(340, 365, 120, 60, "생산·납품", "바이어 출고", "teal")
box(510, 365, 120, 60, "청구", "법인 매출·채권", "teal")
arrow([(290, 395), (338, 395)])
arrow([(460, 395), (508, 395)])

arrow([(200, 92), (200, 133)])
arrow([(180, 195), (180, 363)])
label(188, 280, "참조")
arrow([(460, 310), (460, 332), (250, 332), (250, 363)])

box(300, 488, 220, 60, "CM 원가 대조 리포트", "③ = ⑤ 인가? 기준은 ①", "coral")
arrow([(520, 195), (520, 222), (790, 222), (790, 518), (522, 518)], "#993C1D")
arrow([(215, 425), (215, 518), (298, 518)], "#993C1D")

img.save(OUT, "PNG", dpi=(96 * S, 96 * S))
print("saved", OUT, img.size)
