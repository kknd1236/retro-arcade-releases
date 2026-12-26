#!/usr/bin/env python3
"""07 장(포인터) 그림을 SVG 로 만든다 — python docs/c-game/img/07/make_svg.py

그림 속 주소는 code/lab07_pointers/address.c 와 addrmap.c 를 한 번 실행해 찍힌 값을 그대로 옮겼다
(addrmap-run.txt, address-run.txt). 주소는 실행할 때마다 달라진다.
표준 라이브러리만 쓴다.
"""
from __future__ import annotations

import html
from pathlib import Path

HERE = Path(__file__).resolve().parent
SANS = "'Malgun Gothic','Apple SD Gothic Neo','Noto Sans KR',sans-serif"
MONO = "Consolas,'D2Coding','JetBrains Mono',monospace"

C_BG = "#ffffff"
C_FG = "#1f2328"
C_MUTED = "#6a737d"
C_LINE = "#8c959f"
C_VAR = "#dbeafe"     # 변수 칸(파랑)
C_PTR = "#fde68a"     # 포인터 칸(노랑)
C_RO = "#e5e7eb"      # 읽기 전용(회색)
C_PAD = "#fecaca"     # 패딩·위험(빨강)
C_OK = "#bbf7d0"      # 바뀐 값(초록)
C_ARROW = "#b3261e"


class Svg:
    def __init__(self, w: int, h: int, title: str):
        self.w, self.h = w, h
        self.parts = [
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-label="{html.escape(title)}">',
            f"<title>{html.escape(title)}</title>",
            "<defs><marker id=\"ah\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\">"
            f"<path d=\"M0,0 L10,5 L0,10 z\" fill=\"{C_ARROW}\"/></marker>"
            "<pattern id=\"hatch\" width=\"6\" height=\"6\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(45)\">"
            f"<rect width=\"6\" height=\"6\" fill=\"{C_PAD}\"/><line x1=\"0\" y1=\"0\" x2=\"0\" y2=\"6\" stroke=\"#f87171\" stroke-width=\"2\"/></pattern></defs>",
            f'<rect x="0" y="0" width="{w}" height="{h}" fill="{C_BG}" rx="8"/>',
        ]

    def rect(self, x, y, w, h, fill=C_VAR, stroke=C_LINE, rx=3, dash=False):
        d = ' stroke-dasharray="5 3"' if dash else ""
        self.parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}" stroke="{stroke}" stroke-width="1.2" rx="{rx}"{d}/>')

    def text(self, x, y, s, size=14, anchor="start", mono=False, bold=False, fill=C_FG):
        fam = MONO if mono else SANS
        b = ' font-weight="700"' if bold else ""
        self.parts.append(f'<text x="{x}" y="{y}" font-family="{fam}" font-size="{size}" text-anchor="{anchor}" fill="{fill}"{b}>{html.escape(s)}</text>')

    def line(self, x1, y1, x2, y2, color=C_LINE, width=1.2, dash=False):
        d = ' stroke-dasharray="4 3"' if dash else ""
        self.parts.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}" stroke-width="{width}"{d}/>')

    def arrow(self, pts, color=C_ARROW, width=2, dash=False):
        d = ' stroke-dasharray="6 4"' if dash else ""
        p = " ".join(f"{x},{y}" for x, y in pts)
        self.parts.append(f'<polyline points="{p}" fill="none" stroke="{color}" stroke-width="{width}" marker-end="url(#ah)"{d}/>')

    def curve(self, x1, y1, cx, cy, x2, y2, color=C_ARROW, width=2):
        self.parts.append(f'<path d="M{x1},{y1} Q{cx},{cy} {x2},{y2}" fill="none" stroke="{color}" stroke-width="{width}" marker-end="url(#ah)"/>')

    def save(self, name: str):
        self.parts.append("</svg>")
        (HERE / name).write_text("\n".join(self.parts) + "\n", encoding="utf-8")
        print(name)


def le_bytes(value: int, n: int) -> list[str]:
    return [f"{(value >> (8 * i)) & 0xFF:02X}" for i in range(n)]


# ------------------------------------------------------------------ 1. 메모리 창: 바이트 칸과 주소
def fig_memory_bytes():
    # address-run.txt: lives 000000F9E9CFFC64 (값 3→5), p 의 칸 000000F9E9CFFCE8 에 0x000000F9E9CFFC64
    s = Svg(820, 330, "메모리 창: lives 와 포인터 p 의 바이트")
    s.text(20, 30, "메모리는 번호(주소)가 붙은 1바이트 칸의 줄 — 실행 한 번의 실제 주소", 16, bold=True)
    s.text(20, 52, "x64 윈도우, 리틀 엔디언: 여러 바이트 값은 낮은 자리 바이트가 낮은 주소에 온다", 13, fill=C_MUTED)
    x0, y0, cw = 210, 80, 66
    s.text(20, y0 + 25, "주소", 13, fill=C_MUTED)
    rows = [
        (0xF9E9CFFC64, le_bytes(3, 4) + ["CC", "CC", "CC", "CC"], 4, C_VAR, "lives = 3 (int, 4바이트)"),
        (0xF9E9CFFCE8, le_bytes(0xF9E9CFFC64, 8), 8, C_PTR, "p = &lives (int*, 8바이트)"),
    ]
    y = y0
    for addr, bs, used, color, label in rows:
        s.text(20, y + 25, f"{addr:016X}", 14, mono=True)
        for i, b in enumerate(bs):
            fill = color if i < used else C_RO
            s.rect(x0 + i * cw, y, cw - 4, 38, fill=fill)
            s.text(x0 + i * cw + (cw - 4) / 2, y + 25, b, 16, "middle", mono=True, bold=i < used)
            s.text(x0 + i * cw + (cw - 4) / 2, y + 56, f"+{i}", 11, "middle", mono=True, fill=C_MUTED)
        s.text(x0, y + 78, label, 13, bold=True)
        y += 110
    s.text(x0 + 4 * cw + 2, y0 + 78, "CC = /RTC1 이 지역 변수 사이에 채운 '울타리' 바이트", 12, fill=C_MUTED)
    # 화살표: p 의 바이트 → lives 의 첫 바이트
    s.curve(x0 + 2 * cw, y0 + 110, x0 - 80, y0 + 70, x0 - 6, y0 + 19)
    s.text(20, 312, "p 의 8바이트 64 FC CF E9 F9 00 00 00 을 거꾸로 읽으면 000000F9E9CFFC64 = lives 의 주소", 13)
    s.save("memory-bytes.svg")


# ------------------------------------------------------------------ 2. 변수 상자와 화살표
def fig_pointer_basic():
    s = Svg(820, 300, "포인터 p 가 lives 를 가리킨다")
    s.text(20, 30, "int *p = &lives;  —  p 는 '주소를 담는 변수', *p 는 '그 주소의 칸'", 16, bold=True)

    def box(x, y, name, typ, addr, val, fill):
        s.text(x, y - 10, f"{name}  ({typ})", 14, bold=True)
        s.rect(x, y, 240, 54, fill=fill)
        s.text(x + 120, y + 34, val, 18, "middle", mono=True, bold=True)
        s.text(x, y + 76, "주소 " + addr, 13, mono=True, fill=C_MUTED)

    box(40, 80, "p", "int*", "000000F9E9CFFCE8", "000000F9E9CFFC64", C_PTR)
    box(520, 80, "lives", "int", "000000F9E9CFFC64", "3", C_VAR)
    s.arrow([(280, 107), (515, 107)])
    s.text(398, 98, "가리킨다", 13, "middle", fill=C_ARROW, bold=True)
    s.text(40, 200, "&lives  → 000000F9E9CFFC64   (lives 가 사는 곳의 번호)", 14, mono=True)
    s.text(40, 226, "p       → 000000F9E9CFFC64   (p 에 담긴 값)", 14, mono=True)
    s.text(40, 252, "*p      → 3                  (그 번호의 칸에 든 값 — 역참조)", 14, mono=True)
    s.text(40, 278, "*p = 5; → lives 가 5 가 된다  (p 를 거쳐 lives 의 칸에 쓴다)", 14, mono=True)
    s.save("pointer-basic.svg")


# ------------------------------------------------------------------ 3. 포인터 산술
def fig_pointer_arith():
    base = 0xE4CC6FF718
    s = Svg(860, 330, "포인터 산술: int 배열 위를 4바이트씩")
    s.text(20, 30, "int hp[5]; int *p = hp;  —  p + i 는 i 바이트가 아니라 'i 원소' 뒤 (int 는 4바이트)", 16, bold=True)
    x0, y0, cw = 60, 110, 148
    vals = [10, 20, 30, 40, 50]
    for i, v in enumerate(vals):
        x = x0 + i * cw
        s.rect(x, y0, cw - 6, 50, fill=C_VAR)
        for k in range(1, 4):
            s.line(x + k * (cw - 6) / 4, y0 + 34, x + k * (cw - 6) / 4, y0 + 50, C_LINE, 0.8, dash=True)
        s.text(x + (cw - 6) / 2, y0 + 26, f"hp[{i}] = {v}", 15, "middle", mono=True, bold=True)
        bs = le_bytes(v, 4)
        for k, b in enumerate(bs):
            s.text(x + k * (cw - 6) / 4 + (cw - 6) / 8, y0 + 46, b, 10, "middle", mono=True, fill=C_MUTED)
        s.text(x, y0 + 72, f"…{(base + 4 * i) & 0xFFFF:04X}", 12, mono=True, fill=C_MUTED)
        s.text(x + (cw - 6) / 2, y0 - 44, f"p + {i}", 14, "middle", mono=True, bold=True, fill=C_ARROW)
        s.arrow([(x + 4, y0 - 38), (x + 4, y0 - 4)])
    s.rect(x0 + 5 * cw, y0, 80, 50, fill=C_BG, dash=True)
    s.text(x0 + 5 * cw + 40, y0 + 30, "hp + 5", 13, "middle", mono=True, fill=C_MUTED)
    s.text(x0 + 5 * cw + 40, y0 + 72, "끝 다음", 12, "middle", fill=C_MUTED)
    s.text(x0, y0 + 100, f"실제 주소: &hp[0] = {base:016X}, &hp[1] = {base + 4:016X} … 4씩 커진다", 13, mono=True)
    s.text(x0, y0 + 126, "p[i] 와 *(p + i) 는 완전히 같은 식 — 컴파일러는 p[i] 를 *(p + i) 로 바꿔 읽는다", 14)
    s.text(x0, y0 + 152, "hp + 5(끝 바로 다음)는 가리켜도 되지만 *(hp + 5) 로 읽으면 정의되지 않은 동작", 14, fill=C_ARROW)
    s.text(x0, y0 + 178, "char* 는 1, int16_t* 는 2, double* 는 8 바이트씩 걷는다 (arith.c 출력)", 13, fill=C_MUTED)
    s.save("pointer-arith.svg")


# ------------------------------------------------------------------ 4. 배열 이름이 포인터로 바뀌는 자리
def fig_array_decay():
    s = Svg(860, 330, "배열 이름은 대부분의 식에서 첫 원소의 주소로 바뀐다")
    s.text(20, 30, "배열 이름 hp 는 '배열 전체'다. 하지만 식 안에 쓰면 거의 언제나 &hp[0] 으로 바뀐다(decay)", 16, bold=True)
    s.rect(40, 70, 380, 46, fill=C_VAR)
    for i in range(1, 5):
        s.line(40 + i * 76, 70, 40 + i * 76, 116)
    for i in range(5):
        s.text(40 + i * 76 + 38, 99, str((i + 1) * 10), 15, "middle", mono=True)
    s.text(40, 62, "int hp[5]  — sizeof hp = 20 (배열 전체)", 14, bold=True)
    s.rect(560, 70, 240, 46, fill=C_PTR)
    s.text(680, 99, "&hp[0]", 15, "middle", mono=True, bold=True)
    s.text(560, 62, "int *p = hp;  — sizeof p = 8", 14, bold=True)
    s.arrow([(560, 93), (430, 93)])
    rows = [
        ("바뀌는 자리 (포인터가 됨)", C_FG, True),
        ("int *p = hp;          p 에 &hp[0] 이 들어간다", C_FG, False),
        ("hp + 2, *hp, hp[3]    산술·역참조·첨자 — 모두 포인터로 계산", C_FG, False),
        ("f(hp)                 함수 인자 — 함수는 int* 를 받는다(배열은 복사되지 않음)", C_FG, False),
        ("안 바뀌는 자리 (배열 그대로)", C_ARROW, True),
        ("sizeof hp             20 — 배열 전체 크기 (함수 안의 sizeof v 는 8!)", C_ARROW, False),
        ("&hp                   'int[5] 전체를 가리키는 포인터' — 값은 같지만 형이 다르다", C_ARROW, False),
        ("char s[] = \"abc\";    문자열 리터럴로 배열을 초기화할 때", C_ARROW, False),
    ]
    y = 150
    for t, color, head in rows:
        s.text(40 if head else 60, y, t, 14 if head else 13, mono=not head, bold=head, fill=color)
        y += 22
    s.save("array-decay.svg")


# ------------------------------------------------------------------ 5. 2차원 배열과 행 포인터
def fig_grid_rows():
    base = 0xE4CC6FF748
    s = Svg(860, 320, "2차원 배열 char map[3][4] 는 4바이트짜리 행 셋이 이어진 12바이트")
    s.text(20, 30, "char map[3][4] = { \"###\", \"#.#\", \"###\" };  — 메모리에서는 한 줄로 이어져 있다", 16, bold=True)
    rows = ["###\\0", "#.#\\0", "###\\0"]
    x0, y0, cw = 40, 110, 64
    for r in range(3):
        for c in range(4):
            x = x0 + (r * 4 + c) * cw
            ch = rows[r].replace("\\0", "0")[c] if c < 3 else "\\0"
            fill = C_OK if (r, c) == (1, 2) else (C_VAR if r % 2 == 0 else "#e0e7ff")
            s.rect(x, y0, cw - 4, 44, fill=fill)
            s.text(x + (cw - 4) / 2, y0 + 28, ch, 16, "middle", mono=True, bold=True)
            s.text(x + (cw - 4) / 2, y0 + 62, f"{(base + r * 4 + c) & 0xFFF:03X}", 11, "middle", mono=True, fill=C_MUTED)
        s.text(x0 + r * 4 * cw + 2 * cw - 2, y0 - 46, f"map + {r}  (map[{r}])", 13, "middle", mono=True, bold=True, fill=C_ARROW)
        s.arrow([(x0 + r * 4 * cw + 4, y0 - 40), (x0 + r * 4 * cw + 4, y0 - 4)])
    s.text(x0, y0 + 90, f"실제 주소: map = {base:016X}, map + 1 = …{(base + 4) & 0xFFFF:04X}, map + 2 = …{(base + 8) & 0xFFFF:04X}  → 행 포인터는 4바이트씩", 13, mono=True)
    s.text(x0, y0 + 114, f"&map[1][2] = …{(base + 6) & 0xFFFF:04X} = 시작 + 1×4 + 2   (초록 칸)", 13, mono=True)
    s.text(x0, y0 + 142, "map 의 형은 식 안에서 char (*)[4] — '4개짜리 char 배열을 가리키는 포인터'. 그래서 map + 1 은 한 행 뒤", 14)
    s.text(x0, y0 + 166, "함수 매개변수로 받을 때도 열 수는 형에 있어야 한다: int count_walls(const char (*map)[MAP_W], int rows)", 13, mono=True, fill=C_MUTED)
    s.save("grid-rows.svg")


# ------------------------------------------------------------------ 6. 문자열 리터럴과 char 배열
def fig_string_vs_array():
    s = Svg(860, 330, "char 배열과 문자열 리터럴을 가리키는 포인터")
    s.text(20, 30, "char arr[] = \"pixel\";  와  const char *lit = \"strike\";  는 메모리에서 전혀 다르다", 16, bold=True)
    s.text(40, 72, "스택(main 의 지역 변수)", 14, bold=True)
    s.text(40, 98, "arr  (char[6], 고칠 수 있음)", 13)
    for i, ch in enumerate("pixel") :
        s.rect(40 + i * 46, 106, 42, 40, fill=C_VAR)
        s.text(61 + i * 46, 132, ch, 16, "middle", mono=True, bold=True)
    s.rect(40 + 5 * 46, 106, 42, 40, fill=C_VAR)
    s.text(61 + 5 * 46, 132, "\\0", 14, "middle", mono=True)
    s.text(40, 164, "주소 000000E4CC6FF774 — 리터럴의 글자를 '복사해 담은' 6칸", 12, mono=True, fill=C_MUTED)
    s.text(40, 204, "lit  (const char*, 8바이트)", 13)
    s.rect(40, 212, 276, 40, fill=C_PTR)
    s.text(178, 238, "00007FF7A71380B0", 15, "middle", mono=True, bold=True)
    s.text(40, 270, "주소 000000E4CC6FF798", 12, mono=True, fill=C_MUTED)
    s.text(470, 72, "실행 파일의 상수 구역(읽기 전용으로 두는 것이 원칙)", 14, bold=True)
    for i, ch in enumerate("strike"):
        s.rect(470 + i * 46, 212, 42, 40, fill=C_RO)
        s.text(491 + i * 46, 238, ch, 16, "middle", mono=True, bold=True)
    s.rect(470 + 6 * 46, 212, 42, 40, fill=C_RO)
    s.text(491 + 6 * 46, 238, "\\0", 14, "middle", mono=True)
    s.text(470, 270, "주소 00007FF7A71380B0 — 프로그램 이미지 안(스택과 멀리 떨어짐)", 12, mono=True, fill=C_MUTED)
    s.arrow([(316, 232), (465, 232)])
    s.text(40, 304, "arr[0] = 'P';  는 된다.   lit[0] = 'S';  는 const 라서 컴파일 오류, const 를 억지로 떼면 정의되지 않은 동작(13-5절)", 13, fill=C_ARROW)
    s.save("string-vs-array.svg")


# ------------------------------------------------------------------ 7. swap 전후
def fig_swap():
    s = Svg(880, 400, "swap(&hi, &lo) 전후의 스택")
    s.text(20, 30, "swap(&hi, &lo): 주소를 넘기면 함수가 호출한 쪽의 칸을 직접 바꾼다", 16, bold=True)

    def frame(x, y, title, hi, lo, changed=False):
        s.rect(x, y, 380, 290, fill="#f8fafc", stroke=C_LINE, rx=8)
        s.text(x + 14, y + 26, title, 14, bold=True)
        s.text(x + 14, y + 56, "main 의 칸", 13, fill=C_MUTED)
        s.rect(x + 14, y + 64, 150, 40, fill=C_OK if changed else C_VAR)
        s.text(x + 89, y + 90, f"hi = {hi}", 15, "middle", mono=True, bold=True)
        s.text(x + 174, y + 90, "…F7B4", 12, mono=True, fill=C_MUTED)
        s.rect(x + 14, y + 112, 150, 40, fill=C_OK if changed else C_VAR)
        s.text(x + 89, y + 138, f"lo = {lo}", 15, "middle", mono=True, bold=True)
        s.text(x + 174, y + 138, "…F7D4", 12, mono=True, fill=C_MUTED)
        s.text(x + 14, y + 186, "swap 의 칸(매개변수)", 13, fill=C_MUTED)
        s.rect(x + 14, y + 194, 150, 36, fill=C_PTR)
        s.text(x + 89, y + 218, "a = …F7B4", 14, "middle", mono=True)
        s.text(x + 174, y + 218, "…F6E0", 12, mono=True, fill=C_MUTED)
        s.rect(x + 14, y + 238, 150, 36, fill=C_PTR)
        s.text(x + 89, y + 262, "b = …F7D4", 14, "middle", mono=True)
        s.text(x + 174, y + 262, "…F6E8", 12, mono=True, fill=C_MUTED)
        s.arrow([(x + 14, y + 212), (x + 2, y + 212), (x + 2, y + 84), (x + 10, y + 84)])
        s.arrow([(x + 164, y + 256), (x + 250, y + 256), (x + 250, y + 132), (x + 168, y + 132)])

    frame(30, 56, "① swap 이 시작될 때", 100, 900)
    frame(470, 56, "② swap 이 끝나기 직전 (*a 와 *b 를 바꿈)", 900, 100, True)
    s.text(30, 376, "a·b 는 주소의 '복사본'이지만, 같은 주소를 따라가면 같은 칸 hi·lo 에 닿는다. 주소는 addrmap.c 의 한 번 실행 값(뒤 4자리)", 13, fill=C_MUTED)
    s.save("swap.svg")


# ------------------------------------------------------------------ 8. 포인터의 포인터
def fig_ptrptr():
    s = Svg(860, 240, "포인터의 포인터 int **pp")
    s.text(20, 30, "int lives = 3;  int *p = &lives;  int **pp = &p;  —  **pp 는 두 번 따라간다", 16, bold=True)

    def box(x, name, typ, val, addr, fill):
        s.text(x, 74, f"{name}  ({typ})", 14, bold=True)
        s.rect(x, 84, 220, 50, fill=fill)
        s.text(x + 110, 115, val, 15, "middle", mono=True, bold=True)
        s.text(x, 156, "주소 " + addr, 12, mono=True, fill=C_MUTED)

    box(30, "pp", "int**", "000000E4CC6FF818", "000000E4CC6FF838", "#fed7aa")
    box(320, "p", "int*", "000000E4CC6FF7F4", "000000E4CC6FF818", C_PTR)
    box(610, "lives", "int", "3", "000000E4CC6FF7F4", C_VAR)
    s.arrow([(250, 109), (316, 109)])
    s.arrow([(540, 109), (606, 109)])
    s.text(30, 196, "*pp → p 의 칸 (값 000000E4CC6FF7F4)      **pp → lives 의 칸 (값 3)", 14, mono=True)
    s.text(30, 222, "쓰는 자리: 함수가 호출한 쪽의 '포인터 변수 자체'를 바꿔야 할 때 (find_name(…, &found), next_word(&cur, …))", 13, fill=C_MUTED)
    s.save("ptrptr.svg")


# ------------------------------------------------------------------ 9. 매달린 포인터
def fig_dangling():
    s = Svg(860, 300, "free 한 뒤에도 옛 주소를 들고 있는 매달린 포인터")
    s.text(20, 30, "free(boss_hp); boss_hp = NULL; 을 해도 같은 곳을 가리키던 alias 는 그대로다", 16, bold=True)
    s.text(40, 72, "스택", 14, bold=True)
    s.rect(40, 84, 200, 40, fill=C_RO)
    s.text(140, 110, "boss_hp = NULL", 14, "middle", mono=True, bold=True)
    s.rect(40, 150, 200, 40, fill=C_PTR)
    s.text(140, 176, "alias = (옛 주소)", 14, "middle", mono=True, bold=True)
    s.text(500, 72, "힙 (free 로 돌려준 4바이트)", 14, bold=True)
    for i in range(4):
        s.rect(500 + i * 60, 150, 56, 40, fill="url(#hatch)")
        s.text(528 + i * 60, 176, "DD", 15, "middle", mono=True, bold=True)
    s.arrow([(240, 170), (495, 170)], dash=True)
    s.text(370, 160, "가리키기만", 12, "middle", fill=C_ARROW)
    s.text(40, 230, "디버그 CRT(/MDd)는 free 한 칸을 DD 로 채운다 → *alias 를 읽으면 0xDDDDDDDD = -572662307 (bad/dangling.c 실제 출력)", 13)
    s.text(40, 256, "릴리스 빌드에서는 옛 값이 그대로 남아 '잘 되는 것처럼' 보이거나, 다른 할당이 그 칸을 다시 쓰면 엉뚱한 값이 된다", 13, fill=C_ARROW)
    s.text(40, 282, "대책: 소유자를 하나로 정하고, 해제한 뒤에는 그 포인터를 모두 NULL 로. ASan 은 이 실수를 실행 중에 잡는다(14 장)", 13, fill=C_MUTED)
    s.save("dangling.svg")


# ------------------------------------------------------------------ 10. 탄 지우기: 맨 뒤로 메우기
def fig_bullets_remove():
    s = Svg(860, 300, "탄 배열에서 화면 밖 탄을 맨 뒤 탄으로 메워 지우기")
    s.text(20, 30, "shots_update: 지울 칸에 맨 뒤 탄을 복사하고 end 를 한 칸 당긴다 — p 는 그대로 두고 다시 본다", 16, bold=True)

    def row(y, items, p_idx, end_idx, title, hl=None):
        s.text(40, y - 12, title, 13, bold=True)
        for i in range(6):
            x = 40 + i * 120
            if i < len(items):
                fill = C_PAD if items[i].startswith("!") else (C_OK if hl == i else C_VAR)
                s.rect(x, y, 112, 40, fill=fill)
                s.text(x + 56, y + 26, items[i].lstrip("!"), 14, "middle", mono=True, bold=True)
            else:
                s.rect(x, y, 112, 40, fill=C_BG, dash=True)
        s.arrow([(40 + p_idx * 120 + 56, y + 70), (40 + p_idx * 120 + 56, y + 44)])
        s.text(40 + p_idx * 120 + 56, y + 84, "p", 13, "middle", mono=True, bold=True, fill=C_ARROW)
        ex = 40 + end_idx * 120
        s.line(ex - 4, y - 4, ex - 4, y + 48, C_ARROW, 2.5)
        s.text(ex + 2, y + 62, "end", 12, mono=True, fill=C_ARROW)

    row(76, ["(30,26)", "(34,26)", "!(12,60)", "(30,44)", "(34,44)"], 2, 5, "① p 가 가리킨 탄이 화면 밖(y = 60)")
    row(196, ["(30,26)", "(34,26)", "(34,44)", "(30,44)"], 2, 4, "② *p = *(end - 1); --end;  → 맨 뒤 (34,44) 가 그 자리로, 개수 4", hl=2)
    s.save("bullets-remove.svg")


if __name__ == "__main__":
    fig_memory_bytes()
    fig_pointer_basic()
    fig_pointer_arith()
    fig_array_decay()
    fig_grid_rows()
    fig_string_vs_array()
    fig_swap()
    fig_ptrptr()
    fig_dangling()
    fig_bullets_remove()
