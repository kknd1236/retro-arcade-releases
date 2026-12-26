"""05·06 장 그림(SVG) 만들기 — python img/05/make_figures_05_06.py (표준 라이브러리만)."""
import os
from html import escape

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # docs/c-game/img
SANS = "'Noto Sans KR','Malgun Gothic',sans-serif"
MONO = "Consolas,'JetBrains Mono',monospace"


class Svg:
    def __init__(self, w, h):
        self.w, self.h, self.items = w, h, []
        self.items.append('<rect x="0" y="0" width="100%" height="100%" fill="#ffffff"/>')

    def rect(self, x, y, w, h, fill="#ffffff", stroke="#333", sw=1.5, rx=4, dash=None):
        d = f' stroke-dasharray="{dash}"' if dash else ""
        self.items.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"{d}/>')

    def text(self, x, y, s, size=14, anchor="start", fill="#1f2328", mono=False, bold=False):
        fam = MONO if mono else SANS
        b = ' font-weight="700"' if bold else ""
        self.items.append(f'<text x="{x}" y="{y}" font-family="{fam}" font-size="{size}" text-anchor="{anchor}" fill="{fill}"{b}>{escape(s)}</text>')

    def line(self, x1, y1, x2, y2, stroke="#333", sw=1.5, arrow=False, dash=None):
        a = ' marker-end="url(#arr)"' if arrow else ""
        d = f' stroke-dasharray="{dash}"' if dash else ""
        self.items.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{stroke}" stroke-width="{sw}"{a}{d}/>')

    def save(self, rel):
        path = os.path.join(ROOT, rel)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        defs = ('<defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
                '<path d="M0,0 L10,5 L0,10 z" fill="#333"/></marker></defs>')
        body = "\n".join(self.items)
        with open(path, "w", encoding="utf-8", newline="\n") as f:
            f.write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{self.w}" height="{self.h}" viewBox="0 0 {self.w} {self.h}">\n{defs}\n{body}\n</svg>\n')
        print(path)


C_MAIN, C_FN, C_RET, C_ARG, C_FREE = "#e8f1fb", "#fff4d6", "#fde2e1", "#e6f4ea", "#f3f3f3"

# ---------------------------------------------------------------- 05: 호출 스택
s = Svg(760, 560)
s.text(380, 30, "함수를 부를 때마다 스택에 '틀(프레임)'이 하나씩 쌓인다", 18, "middle", bold=True)
s.text(380, 52, "stack_frames.c: main → dive(1) → dive(2) → dive(3) 를 부르는 중인 순간", 13, "middle", fill="#5d6470")
x0, w = 140, 330
y = 75
frames = [("main", C_MAIN, [("top = 0", "지역 변수")]),
          ("dive(1)", C_FN, [("depth = 1", "매개변수(복사본)"), ("local = 1", "지역 변수")]),
          ("dive(2)", C_FN, [("depth = 2", "매개변수(복사본)"), ("local = 2", "지역 변수")]),
          ("dive(3)", C_FN, [("depth = 3", "매개변수(복사본)"), ("local = 3", "지역 변수")])]
for i, (name, col, cells) in enumerate(frames):
    top = y
    if i > 0:
        s.rect(x0, y, w, 26, C_RET)
        s.text(x0 + 10, y + 18, "반환 주소 (여기로 돌아가 이어서 실행)", 13)
        y += 26
    for v, what in cells:
        s.rect(x0, y, w, 26, col)
        s.text(x0 + 10, y + 18, v, 14, mono=True)
        s.text(x0 + w - 10, y + 18, what, 12, "end", fill="#5d6470")
        y += 26
    s.rect(x0, y, w, 18, C_FREE, stroke="#999", sw=1, dash="4 3")
    s.text(x0 + w / 2, y + 13, "정렬·보관용 빈자리 (MSVC 가 채움)", 11, "middle", fill="#777")
    y += 18
    s.rect(x0 - 2, top - 2, w + 4, y - top + 4, "none", stroke="#1f5fa8", sw=2, rx=6)
    s.text(x0 - 12, (top + y) / 2 + 5, name, 15, "end", bold=True, mono=True)
    y += 10
s.text(x0 + w / 2, y + 16, "… 아직 비어 있는 스택 …", 13, "middle", fill="#777")
# 화살표: 높은 주소 → 낮은 주소
ax = x0 + w + 60
s.line(ax, 80, ax, y + 10, arrow=True, sw=2)
s.text(ax + 12, 92, "높은 주소", 13)
s.text(ax + 12, y + 6, "낮은 주소", 13)
s.text(ax + 12, (80 + y) / 2 - 10, "스택이 자라는", 13)
s.text(ax + 12, (80 + y) / 2 + 8, "방향(아래로)", 13)
s.text(ax + 12, (80 + y) / 2 + 40, "실제 실행: 틀 하나", 12, fill="#b3261e")
s.text(ax + 12, (80 + y) / 2 + 56, "= 80 바이트씩 아래", 12, fill="#b3261e")
s.h = y + 62
s.text(380, y + 48, "dive(3) 가 return 하면 맨 아래 틀이 통째로 사라지고, 반환 주소를 따라 dive(2) 의 다음 줄로 돌아간다.", 12, "middle", fill="#5d6470")
s.save("05/call-stack.svg")

# ---------------------------------------------------------------- 05: factorial 시간 흐름
s = Svg(820, 330)
s.text(410, 28, "factorial(4) — 시간에 따라 스택이 쌓였다가 풀린다", 18, "middle", bold=True)
steps = [["main"], ["main", "f(4)"], ["main", "f(4)", "f(3)"], ["main", "f(4)", "f(3)", "f(2)"],
         ["main", "f(4)", "f(3)", "f(2)", "f(1)"], ["main", "f(4)", "f(3)", "f(2)"], ["main", "f(4)", "f(3)"],
         ["main", "f(4)"], ["main"]]
notes = ["", "부름", "부름", "부름", "기저 사례", "1 반환", "2 반환", "6 반환", "24 반환"]
cw, ch = 74, 34
for i, st in enumerate(steps):
    cx = 30 + i * (cw + 14)
    for j, n in enumerate(st):
        cy = 60 + j * ch
        col = C_MAIN if n == "main" else (C_RET if n == "f(1)" else C_FN)
        s.rect(cx, cy, cw, ch - 4, col)
        s.text(cx + cw / 2, cy + 20, n, 14, "middle", mono=True)
    s.text(cx + cw / 2, 60 + 5 * ch + 22, notes[i], 12, "middle", fill="#b3261e" if "반환" in notes[i] else "#1f5fa8")
    s.text(cx + cw / 2, 60 + 5 * ch + 42, f"{i}", 11, "middle", fill="#777")
s.line(30, 300, 790, 300, arrow=True)
s.text(410, 320, "시간 →  (아래로 내려갈수록 나중에 부른 함수 — 가장 나중에 부른 것이 가장 먼저 끝난다: 후입선출 LIFO)", 12, "middle", fill="#5d6470")
s.save("05/factorial-stack.svg")

# ---------------------------------------------------------------- 06: 1차원 배열 메모리
s = Svg(760, 230)
s.text(380, 28, "int hp[5] = { 30, 30, 50, 50, 120 };  — 메모리에 4바이트씩 붙어 있다", 17, "middle", bold=True)
vals = [30, 30, 50, 50, 120]
bx, by, bw, bh = 70, 70, 120, 50
for i, v in enumerate(vals):
    x = bx + i * bw
    s.rect(x, by, bw, bh, C_MAIN, rx=0)
    s.text(x + bw / 2, by + 32, str(v), 18, "middle", mono=True, bold=True)
    s.text(x + bw / 2, by - 10, f"hp[{i}]", 14, "middle", mono=True, fill="#1f5fa8")
    s.text(x + bw / 2, by + bh + 20, f"시작 + {i * 4}", 13, "middle", fill="#5d6470")
s.rect(bx + 5 * bw, by, 90, bh, C_FREE, stroke="#b3261e", rx=0, dash="5 4")
s.text(bx + 5 * bw + 45, by + 22, "hp[5]?", 14, "middle", mono=True, fill="#b3261e")
s.text(bx + 5 * bw + 45, by + 40, "남의 자리", 12, "middle", fill="#b3261e")
s.text(bx, by + bh + 50, "• 원소 수 = sizeof(hp) / sizeof(hp[0]) = 20 / 4 = 5", 14)
s.text(bx, by + bh + 74, "• 쓸 수 있는 인덱스는 0 ~ 4. hp[5] 는 배열 밖 — C 는 검사하지 않는다(정의되지 않은 동작)", 14)
s.text(bx, by + bh + 98, "• hp[i] 의 주소 = 시작 주소 + i × 4  →  인덱스가 0 부터인 까닭", 14)
s.save("06/array-memory.svg")

# ---------------------------------------------------------------- 06: 행 우선
s = Svg(820, 330)
s.text(410, 28, "unsigned char map[3][4] — 2차원 배열도 메모리에서는 한 줄로 늘어선다(행 우선)", 16, "middle", bold=True)
cols = ["#e8f1fb", "#fff4d6", "#e6f4ea"]
gx, gy, gs = 60, 70, 46
s.text(gx + 2 * gs, gy - 14, "보이는 모양: map[y][x]", 13, "middle", fill="#5d6470")
for y in range(3):
    s.text(gx - 12, gy + y * gs + 28, f"y={y}", 12, "end", mono=True)
    for x in range(4):
        s.rect(gx + x * gs, gy + y * gs, gs, gs, cols[y], rx=0)
        s.text(gx + x * gs + gs / 2, gy + y * gs + 28, f"[{y}][{x}]", 11, "middle", mono=True)
for x in range(4):
    s.text(gx + x * gs + gs / 2, gy + 3 * gs + 18, f"x={x}", 12, "middle", mono=True)
lx, ly, lw = 300, 110, 40
s.text(lx + 6 * lw, ly - 30, "메모리 속 모양: 시작에서 y×4 + x 번째 바이트", 13, "middle", fill="#5d6470")
for i in range(12):
    y, x = divmod(i, 4)
    s.rect(lx + i * lw, ly, lw, 46, cols[y], rx=0)
    s.text(lx + i * lw + lw / 2, ly + 20, f"{y}{x}", 12, "middle", mono=True)
    s.text(lx + i * lw + lw / 2, ly + 38, f"+{i}", 11, "middle", fill="#5d6470")
for y in range(3):
    s.text(lx + (y * 4 + 2) * lw, ly + 70, f"{y}번 줄 (map[{y}])", 12, "middle")
s.line(gx + 4 * gs + 8, gy + 20, lx - 8, ly + 20, arrow=True, dash="4 3")
s.text(60, 270, "• 한 줄(map[y])이 통째로 붙어 있고, 그다음 줄이 이어진다. 그래서 x 를 안쪽 반복문에 두면 메모리를 차례로 읽는다(빠르다).", 13)
s.text(60, 294, "• 함수 매개변수로 받을 때 unsigned char map[][4] 처럼 둘째 크기를 적어야 하는 까닭: 다음 줄이 4 바이트 뒤에 있다는 걸 알아야 하므로.", 13)
s.save("06/row-major.svg")

# ---------------------------------------------------------------- 06: 문자열과 NUL
s = Svg(760, 300)
s.text(380, 28, "문자열 = char 배열 + 끝을 알리는 '\\0'(값 0)", 18, "middle", bold=True)


def strip_row(y, label, chars, total, note):
    s.text(40, y + 30, label, 14, mono=True, bold=True)
    x = 230
    for i in range(total):
        c = chars[i] if i < len(chars) else "\\0"
        nul = c == "\\0"
        s.rect(x + i * 44, y, 44, 44, C_RET if nul else C_MAIN, rx=0)
        s.text(x + i * 44 + 22, y + 27, c if not nul else "\\0", 15, "middle", mono=True, bold=not nul)
        s.text(x + i * 44 + 22, y + 60, str(i), 11, "middle", fill="#777")
    s.text(230, y + 82, note, 12, fill="#5d6470")


strip_row(55, 'char a[] = "STRIKE";', list("STRIKE"), 7, "sizeof(a) = 7, strlen(a) = 6 — strlen 은 '\\0' 앞까지 센다")
strip_row(165, 'char b[10] = "AB";', list("AB"), 10, "sizeof(b) = 10, strlen(b) = 2 — 남은 칸은 모두 0 으로 채워진다")
s.save("06/string-nul.svg")
