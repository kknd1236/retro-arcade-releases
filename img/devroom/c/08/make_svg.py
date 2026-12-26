#!/usr/bin/env python3
"""08 장(구조체·공용체·열거형) 그림을 SVG 로 만든다 — python docs/c-game/img/08/make_svg.py

바이트 배치는 code/lab08_structs/padding.c·events.c 를 x64 MSVC(cl 19.44)로 빌드해 찍은 offsetof·sizeof 값 그대로다.
"""
from __future__ import annotations

import html
from pathlib import Path

HERE = Path(__file__).resolve().parent
SANS = "'Malgun Gothic','Apple SD Gothic Neo','Noto Sans KR',sans-serif"
MONO = "Consolas,'D2Coding','JetBrains Mono',monospace"
C_BG, C_FG, C_MUTED, C_LINE = "#ffffff", "#1f2328", "#6a737d", "#8c959f"
C_ARROW = "#b3261e"
COLORS = ["#dbeafe", "#fde68a", "#bbf7d0", "#e9d5ff", "#fed7aa", "#cffafe"]


class Svg:
    def __init__(self, w, h, title):
        self.parts = [
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}" role="img" aria-label="{html.escape(title)}">',
            f"<title>{html.escape(title)}</title>",
            "<defs><marker id=\"ah\" viewBox=\"0 0 10 10\" refX=\"9\" refY=\"5\" markerWidth=\"7\" markerHeight=\"7\" orient=\"auto-start-reverse\">"
            f"<path d=\"M0,0 L10,5 L0,10 z\" fill=\"{C_ARROW}\"/></marker>"
            "<pattern id=\"hatch\" width=\"6\" height=\"6\" patternUnits=\"userSpaceOnUse\" patternTransform=\"rotate(45)\">"
            "<rect width=\"6\" height=\"6\" fill=\"#fee2e2\"/><line x1=\"0\" y1=\"0\" x2=\"0\" y2=\"6\" stroke=\"#f87171\" stroke-width=\"2\"/></pattern></defs>",
            f'<rect x="0" y="0" width="{w}" height="{h}" fill="{C_BG}" rx="8"/>',
        ]

    def rect(self, x, y, w, h, fill, stroke=C_LINE, rx=2, dash=False):
        d = ' stroke-dasharray="5 3"' if dash else ""
        self.parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}" stroke="{stroke}" stroke-width="1.1" rx="{rx}"{d}/>')

    def text(self, x, y, s, size=14, anchor="start", mono=False, bold=False, fill=C_FG):
        fam = MONO if mono else SANS
        b = ' font-weight="700"' if bold else ""
        self.parts.append(f'<text x="{x}" y="{y}" font-family="{fam}" font-size="{size}" text-anchor="{anchor}" fill="{fill}"{b}>{html.escape(s)}</text>')

    def arrow(self, pts, color=C_ARROW):
        p = " ".join(f"{x},{y}" for x, y in pts)
        self.parts.append(f'<polyline points="{p}" fill="none" stroke="{color}" stroke-width="2" marker-end="url(#ah)"/>')

    def save(self, name):
        self.parts.append("</svg>")
        (HERE / name).write_text("\n".join(self.parts) + "\n", encoding="utf-8")
        print(name)


def layout(s, x0, y0, cw, total, members, title):
    """members: (이름, offset, 크기). 빈 바이트는 패딩으로 칠한다."""
    s.text(x0, y0 - 12, title, 14, bold=True)
    owner = [None] * total
    for k, (name, off, size) in enumerate(members):
        for b in range(off, off + size):
            owner[b] = k
    for b in range(total):
        x = x0 + b * cw
        k = owner[b]
        s.rect(x, y0, cw, 40, "url(#hatch)" if k is None else COLORS[k % len(COLORS)])
        if b % 4 == 0:
            s.text(x + 1, y0 + 56, str(b), 10, mono=True, fill=C_MUTED)
    for k, (name, off, size) in enumerate(members):
        s.text(x0 + (off + size / 2) * cw, y0 + 25, name, 9 if size == 1 else 13, "middle", mono=True, bold=size > 1)


def fig_padding():
    s = Svg(900, 330, "EnemyBad 와 EnemyGood 의 바이트 배치")
    s.text(20, 30, "같은 다섯 멤버, 순서만 다르다 — 빗금은 정렬을 맞추려고 컴파일러가 끼워 넣은 패딩", 16, bold=True)
    cw = 26
    layout(s, 30, 80, cw, 32,
           [("kind", 0, 1), ("hp", 4, 4), ("flags", 8, 1), ("speed", 16, 8), ("team", 24, 1)],
           "EnemyBad { char kind; int hp; char flags; double speed; char team; }  sizeof = 32")
    layout(s, 30, 200, cw, 16,
           [("speed", 0, 8), ("hp", 8, 4), ("kind", 12, 1), ("flags", 13, 1), ("team", 14, 1)],
           "EnemyGood { double speed; int hp; char kind; char flags; char team; }  sizeof = 16")
    s.text(30, 290, "규칙: 각 멤버는 자기 정렬 값(char 1, int 4, double 8)의 배수 offset 에 놓이고, 구조체 크기는 가장 큰 정렬(8)의 배수", 13)
    s.text(30, 312, "EnemyBad: 패딩 3+7+7 = 17바이트 (실제 자료 15바이트)   EnemyGood: 끝 패딩 1바이트뿐", 13, fill=C_MUTED)
    s.save("padding.svg")


def fig_union():
    s = Svg(900, 330, "Event 구조체와 공용체의 바이트 배치")
    s.text(20, 30, "태그 붙은 공용체 Event — type(4바이트) 뒤에 공용체 u(12바이트), 멤버들은 같은 자리를 겹쳐 쓴다", 16, bold=True)
    cw = 46
    x0 = 40
    rows = [
        ("u.shot", [("x", 4, 4), ("y", 8, 4)]),
        ("u.explode", [("x", 4, 4), ("y", 8, 4), ("size", 12, 4)]),
        ("u.score", [("add", 4, 4), ("total", 8, 4)]),
        ("u.state", [("name[12]", 4, 12)]),
    ]
    y = 70
    for b in range(16):
        s.text(x0 + 130 + b * cw + 2, y, str(b), 10, mono=True, fill=C_MUTED)
    for i, (label, mem) in enumerate(rows):
        yy = y + 10 + i * 52
        s.text(x0, yy + 26, label, 13, mono=True, bold=True)
        s.rect(x0 + 130, yy, 4 * cw, 40, "#e5e7eb")
        s.text(x0 + 130 + 2 * cw, yy + 25, "type", 13, "middle", mono=True)
        used = set()
        for name, off, size in mem:
            s.rect(x0 + 130 + off * cw, yy, size * cw, 40, COLORS[i])
            s.text(x0 + 130 + (off + size / 2) * cw, yy + 25, name, 13, "middle", mono=True, bold=True)
            used.update(range(off, off + size))
        for b in range(4, 16):
            if b not in used:
                s.rect(x0 + 130 + b * cw, yy, cw, 40, "url(#hatch)")
    s.text(x0, 300, "sizeof(Event) = 16: 공용체는 가장 큰 멤버(explode 12, state 12)만큼. 빗금 = 그 멤버가 쓰지 않는 바이트", 13)
    s.text(x0, 322, "type 이 EV_SHOT 일 때 u.explode.size 를 읽으면 지난 이벤트의 찌꺼기 — 태그를 보고 맞는 멤버만 읽는다", 13, fill=C_ARROW)
    s.save("union-layout.svg")


def fig_pool():
    s = Svg(900, 270, "객체 풀: alive 깃발로 빈칸을 찾는 적 배열")
    s.text(20, 30, "Enemy enemies[MAX_ENEMIES] — 칸은 미리 잡아 두고, alive 깃발만 올리고 내린다", 16, bold=True)
    cells = [("zako", True), ("wave", False), ("diver", True), ("", False), ("zako", True), ("", False)]
    for i, (name, alive) in enumerate(cells):
        x = 40 + i * 140
        s.rect(x, 80, 130, 70, COLORS[0] if alive else "#f3f4f6", dash=not alive)
        s.text(x + 65, 105, f"[{i}]", 12, "middle", mono=True, fill=C_MUTED)
        s.text(x + 65, 128, f"{name or '-'}", 15, "middle", mono=True, bold=alive, fill=C_FG if alive else C_MUTED)
        s.text(x + 65, 145, f"alive = {'true' if alive else 'false'}", 11, "middle", mono=True, fill=C_FG if alive else C_MUTED)
    s.text(320, 72, "격파 → alive = false (지우기 끝)", 12, fill=C_ARROW)
    s.arrow([(250, 180), (180, 180), (180, 156)])
    s.text(260, 186, "enemy_spawn(): 앞에서부터 처음 만나는 alive == false 칸을 쓴다 → [1]", 13)
    s.text(40, 222, "장점: malloc/free 가 없다(조각나지 않고, 실패하지 않고, 시간이 일정). 모든 적이 한 덩어리 메모리라 훑기가 빠르다", 13)
    s.text(40, 246, "단점: 최대 개수가 정해진다 — 꽉 차면 NULL 을 돌려주고, 부르는 쪽이 '못 만들었다'를 처리해야 한다", 13, fill=C_MUTED)
    s.save("pool.svg")


def fig_ring():
    s = Svg(900, 250, "고리 버퍼 이벤트 큐")
    s.text(20, 30, "EventQueue: 칸 8개, head 에서 꺼내고 tail 에 넣는다. 번호는 계속 커지고 실제 칸은 번호 & 7", 16, bold=True)
    # 넘침 시험 뒤: head = 4, tail = 12  →  칸 4,5,6,7,0,1,2,3 순서로 탄 x = 0..7
    for i in range(8):
        x = 40 + i * 100
        idx = (i - 4) % 8
        s.rect(x, 80, 92, 60, COLORS[2])
        s.text(x + 46, 104, f"칸 {i}", 12, "middle", fill=C_MUTED)
        s.text(x + 46, 126, f"shot x={idx}", 13, "middle", mono=True, bold=True)
    s.arrow([(40 + 4 * 100 + 46, 176), (40 + 4 * 100 + 46, 146)])
    s.text(40 + 4 * 100 + 46, 192, "head = 4 (4 & 7 = 4)", 12, "middle", mono=True, fill=C_ARROW)
    s.text(40, 222, "tail = 12 → 다음에 넣을 칸 12 & 7 = 4 — 하지만 tail - head == 8 이라 꽉 참. 9·10번째 이벤트는 버려졌다(events.c 실제 출력)", 13)
    s.save("ring-buffer.svg")


if __name__ == "__main__":
    fig_padding()
    fig_union()
    fig_pool()
    fig_ring()
