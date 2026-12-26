/* 내집 오락실 · 애플 II(IIe) — 본체·디스크 II 드라이브·조이스틱·소품을 실물처럼 그리는 SVG (그림 파일 없이 코드로)
   APPLE2_RENDER.console(kind) → {svg, slot:{x,y,w}}  (400×170 그림 = 방의 .machine. 모니터는 CSS 로 드라이브 위에 얹는다. slot = 디스크를 넣는 틈)
   APPLE2_RENDER.pad(kind)     → 400×110 조이스틱 + 패들 한 쌍
   APPLE2_RENDER.showcase(kind)→ 400×170 진열장 그림(본체 + 드라이브 두 대 + 초록 모니터)
   kind: ii(애플 II 1977) · plus(애플 II+ 1979) · clone(세운상가 호환기 1981~) · e(애플 IIe 1983) · ee(확장 IIe 1985)
         c(애플 IIc 1984, 드라이브 내장) · cplus(애플 IIc Plus 1988, 3.5인치 내장) · gs(애플 IIgs 1986, IIe 의 16비트 연장선)
   실물 모양: 베이지 쐐기꼴 몸 — 뒤쪽 납작한 뚜껑에 「apple //e」 와 무지개 사과, 앞쪽에 자판이 몸에 붙어 있다.
   오른쪽에 디스크 II 드라이브 두 대를 쌓고(가로 틈 + 내려 닫는 문), 그 위에 초록 화면 모니터 II.
   IIc 는 흰 몸에 드라이브가 오른쪽 옆구리에 들어 있어 따로 쌓지 않는다.
   IIgs 는 납작한 플래티넘 상자 본체(앞 왼쪽 무지개 사과·「Apple IIGS」) 위에 AppleDisk 3.5 드라이브, 그 위에 AppleColor RGB 모니터.
   자판은 본체와 떨어진 ADB 자판(숫자판 붙음), 조이스틱 대신 ADB 마우스. */
(() => {
  "use strict";
  let uid = 0;
  const BEIGE = {a: "#ece0c4", b: "#dccdab", c: "#c4b28c", d: "#8f7f5e"};     // 애플 II 의 베이지
  const PLAT = {a: "#e6e4dc", b: "#d3d0c6", c: "#b9b5a9", d: "#8a877d"};      // 확장 IIe(플래티넘 무렵) — 회색빛
  const SNOW = {a: "#f6f5f0", b: "#e7e5dd", c: "#cfccc2", d: "#99968c"};      // IIc 「스노 화이트」
  const KR = {a: "#e9e4d6", b: "#d6cfbd", c: "#bcb39c", d: "#857c66"};        // 호환기 — 조금 다른 베이지
  const COL = k => k === "c" || k === "cplus" ? SNOW : k === "ee" || k === "gs" ? PLAT : k === "clone" ? KR : BEIGE;
  const NAME = {ii: "apple ][", plus: "apple ][ plus", clone: "SE-8001", e: "apple //e", ee: "apple //e", c: "apple //c", cplus: "apple //c Plus", gs: "Apple IIGS"};
  const CPU = {ii: "6502 1MHz · 4K", plus: "6502 1MHz · 48K", clone: "6502 · 64K · 한글", e: "6502 1MHz · 64K", ee: "65C02 · 128K", c: "65C02 · 128K", cplus: "65C02 4MHz · 128K", gs: "65C816 2.8MHz · 256K~1M · Ensoniq 32"};

  // 무지개 사과(여섯 줄) — x,y 는 사과 몸 왼쪽 위, s 는 크기
  const apple = (x, y, s) => {
    const id = ++uid, h = 12 * s, w = 11 * s;
    const bands = ["#61bb46", "#fdb827", "#f5821f", "#e03a3e", "#963d97", "#009ddc"];
    return `<defs><clipPath id="ap${id}"><path d="M${x + w * .5} ${y + h * .18}c${-w * .18} ${-h * .1} ${-w * .5} ${-h * .1} ${-w * .5} ${h * .38}c0 ${h * .3} ${w * .2} ${h * .6} ${w * .32} ${h * .6}c${w * .08} 0 ${w * .12} ${-h * .05} ${w * .18} ${-h * .05}s${w * .1} ${h * .05} ${w * .18} ${h * .05}c${w * .12} 0 ${w * .32} ${-h * .3} ${w * .32} ${-h * .55}c0 ${-h * .48} ${-w * .32} ${-h * .5} ${-w * .5} ${-h * .43}z"/></clipPath></defs>
      <g clip-path="url(#ap${id})">${bands.map((c, i) => `<rect x="${x}" y="${y + i * h / 6}" width="${w}" height="${h / 6 + .3}" fill="${c}"/>`).join("")}</g>
      <path d="M${x + w * .52} ${y + h * .14}q${w * .05} ${-h * .14} ${w * .22} ${-h * .17}q${-w * .02} ${h * .15} ${-w * .22} ${h * .17}z" fill="#61bb46"/>`;
  };

  // 붙박이 자판(쐐기 앞쪽) — x,y 왼쪽 위, w 너비, 줄 다섯
  function keys(x, y, w, kind, C){
    const dark = kind === "c" || kind === "cplus" ? "#d9d6cc" : kind === "gs" ? "#cdcac1" : kind === "ee" ? "#4a4740" : "#3d3326";
    const ink = kind === "c" || kind === "cplus" || kind === "gs" ? "#555" : "#e9e1cc";
    const U = w / 15, H = 9.2;
    let s = "";
    const key = (kx, ky, kw, t) => {
      s += `<rect x="${(x + kx * U + .6).toFixed(1)}" y="${(y + ky * H + .6).toFixed(1)}" width="${(kw * U - 1.2).toFixed(1)}" height="${H - 1.4}" rx="1.2" fill="${dark}" stroke="#0005" stroke-width=".4"/>`;
      if (t) s += `<text x="${(x + kx * U + 2).toFixed(1)}" y="${(y + ky * H + 5.6).toFixed(1)}" font-family="Arial" font-weight="700" font-size="${t.length > 2 ? 2.6 : 3.4}" fill="${ink}">${t}</text>`;
    };
    const row = (ky, kx, list) => { for (const [kw, t] of list){ key(kx, ky, kw, t); kx += kw; } };
    const L = str => [...str].map(c => [1, c]);
    const old = kind === "ii" || kind === "plus" || kind === "clone";
    if (old){   // 애플 II·II+: 위 줄 RESET, 왼쪽 ESC·CTRL, 오른쪽 ← → (위아래 방향키 없음)
      row(0, 0, [[1, "ESC"], ...L("1234567890:-"), [1, "RE"], [1, "SET"]]);
      row(1, .4, [[1.1, "CTL"], ...L("QWERTYUIOP"), [1, "@"], [1.3, "RPT"], [1.2, "RTN"]]);
      row(2, .6, [[1.3, ""], ...L("ASDFGHJKL;"), [1, "←"], [1, "→"], [1.1, ""]]);
      row(3, .2, [[1.8, "SHIFT"], ...L("ZXCVBNM,./"), [2, "SHIFT"]]);
      row(4, 3.2, [[8.6, ""]]);
      if (kind === "clone") s += `<text x="${x + w - 2}" y="${y + 4 * H + 6}" text-anchor="end" font-family="Noto Sans KR,Arial" font-weight="700" font-size="4" fill="${ink}">한/영</text>`;
    } else {    // IIe·IIc: 열린 사과·닫힌 사과 키, 방향키 넷, TAB·DELETE
      row(0, 0, [[1, "esc"], ...L("1234567890-="), [1.4, "del"]]);
      row(1, 0, [[1.4, "tab"], ...L("QWERTYUIOP[]"), [1, "\\"]]);
      row(2, 0, [[1.7, "ctrl"], ...L("ASDFGHJKL;'"), [1.9, "return"]]);
      row(3, 0, [[2.2, "shift"], ...L("ZXCVBNM,./"), [2.4, "shift"]]);
      row(4, 0, [[1.2, "caps"], [1, ""], [1, ""], [7.2, ""], [1, "←"], [1, "→"], [1, "↓"], [1, "↑"]]);
      // 열린 사과(속 빈) · 닫힌 사과(속 찬) 키 표시
      s += `<circle cx="${x + 1.7 * U}" cy="${y + 4 * H + 4}" r="1.6" fill="none" stroke="${ink}" stroke-width=".6"/><circle cx="${x + 11.6 * U}" cy="${y + 4 * H + 4}" r="1.6" fill="${ink}"/>`;
    }
    return `<rect x="${x - 3}" y="${y - 3}" width="${w + 6}" height="${5 * H + 5}" rx="2" fill="${C.d}" opacity=".55"/>` + s;
  }

  // 디스크 II 드라이브 — 베이지 상자, 앞면 아래쪽에 가로 틈과 내려 닫는 문, 「Disk II」·「IN USE」 불
  const disk2 = (x, y, w, h, n, C) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${C.b}" stroke="${C.d}"/>
    <rect x="${x}" y="${y}" width="${w}" height="3" fill="#fff" opacity=".45"/>
    <rect x="${x + 6}" y="${y + h * .38}" width="${w - 12}" height="${h * .5}" rx="1.5" fill="#2d2a25" stroke="#111"/>
    <rect x="${x + 12}" y="${y + h * .56}" width="${w - 44}" height="3.6" rx="1" fill="#000"/>
    <path d="M${x + w - 30} ${y + h * .44}h18v${h * .38}h-18z" fill="#3e3a33" stroke="#111" stroke-width=".6"/>
    <rect class="acc" x="${x + w - 26}" y="${y + h * .5}" width="6" height="2.8" fill="#511"/>
    <text x="${x + w - 19}" y="${y + h * .86}" text-anchor="middle" font-family="Arial" font-size="3" fill="#bbb">IN USE</text>
    ${apple(x + 8, y + 5, .55)}<text x="${x + 16}" y="${y + 11}" font-family="Arial,Helvetica" font-weight="700" font-size="5.2" fill="#5b4d34">Disk II</text>
    <text x="${x + w - 6}" y="${y + 11}" text-anchor="end" font-family="Arial" font-size="4" fill="#7b6d52">${n}</text>`;

  function body(kind, id){
    const C = COL(kind);
    if (kind === "c" || kind === "cplus") return compact(kind, id, C);
    if (kind === "gs") return iigs(id, C);
    const X = 8, W = 244, TOP = 46, KB = 86, BOT = 150;     // 쐐기: 뒤 뚜껑(TOP~KB) · 자판(KB~BOT-12) · 앞 턱
    const DX = 262, DW = 132;
    const slot = {x: DX + 14, y: 100 + 21, w: 82};          // 아래(1번) 드라이브의 틈 — 위(2번)는 2번 디스크
    const label = NAME[kind], ii = kind === "ii" || kind === "plus";
    return {slot, svg: `
    <defs>
      <linearGradient id="lid${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.a}"/><stop offset="1" stop-color="${C.b}"/></linearGradient>
      <linearGradient id="kb${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.b}"/><stop offset="1" stop-color="${C.c}"/></linearGradient>
      <filter id="bl${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>
    </defs>
    <ellipse cx="200" cy="156" rx="196" ry="9" fill="#000" opacity=".45" filter="url(#bl${id})"/>
    <!-- 본체 쐐기: 뒤 뚜껑 -->
    <path d="M${X + 10} ${TOP}h${W - 20}l10 ${KB - TOP}h${-W}z" fill="url(#lid${id})" stroke="${C.d}"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => `<rect x="${X + 120 + i * 9}" y="${TOP + 4}" width="5" height="11" rx="1" fill="${C.d}" opacity=".45"/>`).join("")}
    ${kind === "clone" ? `<rect x="${X + 17}" y="${TOP + 21}" width="12" height="13" rx="2" fill="#1d4f9c"/><text x="${X + 23}" y="${TOP + 31}" text-anchor="middle" font-family="Arial Black,Arial" font-size="8" fill="#fff">S</text>` : apple(X + 18, TOP + 22, 1)}
    <text x="${X + 34}" y="${TOP + 33}" font-family="${kind === "clone" ? "Noto Sans KR,Arial" : "Helvetica,Arial"}" font-weight="700" font-size="${kind === "clone" ? 9 : 10}" fill="#4b3f2a">${label}</text>
    ${kind === "clone" ? `<text x="${X + 34}" y="${TOP + 22}" font-family="Noto Sans KR,Arial" font-weight="700" font-size="5" fill="#7b6d52">삼보컴퓨터 · 애플 II 호환</text>` : ""}
    ${kind === "ee" ? `<text x="${X + 92}" y="${TOP + 33}" font-family="Arial" font-weight="700" font-size="4.5" fill="#7b6d52">ENHANCED</text>` : ""}
    <!-- 자판 칸 -->
    <path d="M${X} ${KB}h${W}l6 ${BOT - 12 - KB}h${-W - 12}z" fill="url(#kb${id})" stroke="${C.d}"/>
    ${keys(X + 14, KB + 3, W - 28, kind, C)}
    ${kind === "ii" || kind === "plus" ? `<circle cx="${X + W - 6}" cy="${KB + 8}" r="2" fill="#e33"/><text x="${X + W - 22}" y="${KB + 10}" font-family="Arial" font-size="3.4" fill="#5b4d34">POWER</text>` : `<circle cx="${X + 8}" cy="${BOT - 16}" r="1.6" fill="#3f3"/>`}
    <!-- 앞 턱 -->
    <path d="M${X - 6} ${BOT - 12}h${W + 12}v10q0 2 -2 2h${-W - 8}q-2 0 -2 -2z" fill="${C.c}" stroke="${C.d}"/>
    <text x="${X + 6}" y="${BOT - 4}" font-family="Arial" font-size="3.6" fill="#5b4d34">${CPU[kind]}</text>
    ${ii ? "" : `<text x="${X + W}" y="${BOT - 4}" text-anchor="end" font-family="Arial" font-size="3.6" fill="#5b4d34">${kind === "clone" ? "한글 롬 · 80열 카드" : "AUX SLOT · 80 COLUMN"}</text>`}
    <!-- 디스크 II 두 대(위 2 · 아래 1) — 모니터가 그 위에 얹힌다 -->
    ${disk2(DX, 100 - 46, DW, 46, "DRIVE 2", C)}
    ${disk2(DX, 100, DW, 46, "DRIVE 1", C)}
    <path d="M${DX + 6} 146q-30 4 -${DX - X - W + 4} 0" stroke="#5b5346" stroke-width="2" fill="none" opacity=".6"/>`};
  }

  // 애플 IIc — 납작한 흰 몸, 오른쪽 옆구리 내장 드라이브(위에서 비스듬히 보이게 앞면 오른쪽에 틈)
  function compact(kind, id, C){
    const X = 40, W = 320, TOP = 70, KB = 92, BOT = 152;
    const plus = kind === "cplus";
    const slot = {x: X + W - 92, y: KB + 36, w: 70};
    return {slot, svg: `
    <defs><filter id="bl${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>
      <linearGradient id="lid${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="${C.b}"/></linearGradient></defs>
    <ellipse cx="200" cy="158" rx="186" ry="8" fill="#000" opacity=".45" filter="url(#bl${id})"/>
    <path d="M${X + 8} ${TOP}h${W - 16}l8 ${KB - TOP}h${-W}z" fill="url(#lid${id})" stroke="${C.d}"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19].map(i => `<path d="M${X + 22 + i * 14} ${TOP + 4}v14" stroke="${C.c}" stroke-width="3" stroke-linecap="round"/>`).join("")}
    <path d="M${X} ${KB}h${W}v${BOT - KB - 6}h${-W}z" fill="${C.a}" stroke="${C.d}"/>
    ${keys(X + 12, KB + 6, 196, kind, C)}
    ${apple(X + 216, KB + 10, .9)}<text x="${X + 230}" y="${KB + 20}" font-family="Helvetica,Arial" font-weight="700" font-size="8.5" fill="#666">${NAME[kind]}</text>
    <!-- 내장 드라이브: 앞면 오른쪽, 가로 틈 + 꺼내기 손잡이 -->
    <rect x="${X + W - 98}" y="${KB + 28}" width="88" height="20" rx="2" fill="${C.b}" stroke="${C.d}"/>
    <rect x="${X + W - 92}" y="${KB + 36}" width="${plus ? 54 : 70}" height="${plus ? 4.5 : 3.6}" rx="1" fill="#222"/>
    ${plus ? `<rect x="${X + W - 30}" y="${KB + 34}" width="12" height="8" rx="1.5" fill="${C.c}" stroke="${C.d}" stroke-width=".5"/>` : `<rect x="${X + W - 18}" y="${KB + 31}" width="5" height="14" rx="1.5" fill="${C.c}" stroke="${C.d}" stroke-width=".5"/>`}
    <rect class="acc" x="${X + W - 92}" y="${KB + 42}" width="6" height="2.4" fill="#511"/>
    <path d="M${X} ${BOT - 6}h${W}v4q0 2 -2 2h${-W + 4}q-2 0 -2 -2z" fill="${C.c}" stroke="${C.d}"/>
    <text x="${X + 6}" y="${BOT - 1}" font-family="Arial" font-size="3.6" fill="#666">${CPU[kind]}${plus ? " · 3.5\" 800K" : " · 5.25\" 140K 내장"}</text>`};
  }

  // AppleDisk 3.5 — 플래티넘 상자, 가운데 가로 틈(금속 덮개 디스크가 들어가는), 오른쪽 아래 꺼내기 단추 대신 사용 불
  const disk35 = (x, y, w, h, C) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${C.b}" stroke="${C.d}"/>
    <rect x="${x}" y="${y}" width="${w}" height="2.6" fill="#fff" opacity=".5"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${x + 6}" y="${y + 6 + i * 2.6}" width="22" height="1" fill="${C.d}" opacity=".5"/>`).join("")}
    <rect x="${x + 36}" y="${y + h * .42}" width="${w - 62}" height="4.6" rx="1.2" fill="#1d1d1f" stroke="#000" stroke-width=".5"/>
    <rect class="acc" x="${x + w - 18}" y="${y + h * .44}" width="5" height="2.4" fill="#511"/>
    ${apple(x + 6, y + h - 12, .5)}<text x="${x + 13}" y="${y + h - 5}" font-family="Helvetica,Arial" font-weight="700" font-size="4.2" fill="#555">AppleDisk 3.5</text>`;

  // 애플 IIgs — 납작한 플래티넘 본체 + 위에 AppleDisk 3.5 + 앞에 따로 놓인 ADB 자판(숫자판)
  function iigs(id, C){
    const X = 226, W = 168, TOP = 104, BOT = 146;          // 본체
    const KX = 8, KY = 102, KW = 204;                      // 자판
    const slot = {x: 262 + 36, y: 72 + 12, w: 64};         // 드라이브 틈
    return {slot, svg: `
    <defs><filter id="bl${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>
      <linearGradient id="gs${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.a}"/><stop offset="1" stop-color="${C.c}"/></linearGradient></defs>
    <ellipse cx="200" cy="156" rx="196" ry="9" fill="#000" opacity=".45" filter="url(#bl${id})"/>
    <!-- 본체: 납작한 상자, 윗면 살짝 보이게 -->
    <path d="M${X + 6} ${TOP - 8}h${W - 12}l6 8h${-W}z" fill="${C.a}" stroke="${C.d}"/>
    <rect x="${X}" y="${TOP}" width="${W}" height="${BOT - TOP}" rx="2" fill="url(#gs${id})" stroke="${C.d}"/>
    ${Array.from({length: 22}, (_, i) => `<rect x="${X + 64 + i * 4.4}" y="${TOP + 8}" width="2" height="${BOT - TOP - 20}" rx="1" fill="${C.d}" opacity=".35"/>`).join("")}
    ${apple(X + 10, TOP + 9, .95)}<text x="${X + 24}" y="${TOP + 19}" font-family="Helvetica,Arial" font-weight="700" font-size="8" fill="#4a4842">Apple IIGS</text>
    <circle cx="${X + 14}" cy="${BOT - 10}" r="1.6" fill="#3f3"/>
    <text x="${X + 6}" y="${BOT - 3}" font-family="Arial" font-size="3.4" fill="#5b5952">${CPU.gs}</text>
    <!-- AppleDisk 3.5 (위에 모니터가 얹힌다) -->
    ${disk35(262, 72, 132, 28, C)}
    <!-- ADB 자판: 본체와 떨어져 앞에, 오른쪽에 숫자판 -->
    <path d="M${KX} ${KY + 4}q0 -4 4 -4h${KW - 8}q4 0 4 4l3 ${42}q0 4 -4 4h${-KW + 2}q-4 0 -4 -4z" fill="url(#gs${id})" stroke="${C.d}"/>
    ${keys(KX + 8, KY + 5, KW - 52, "gs", C)}
    ${[0, 1, 2, 3, 4].map(r => [0, 1, 2, 3].map(c => `<rect x="${KX + KW - 40 + c * 8.4}" y="${KY + 5.6 + r * 9.2}" width="7.2" height="7.8" rx="1.2" fill="#cdcac1" stroke="#0005" stroke-width=".4"/>`).join("")).join("")}
    ${apple(KX + KW - 14, KY + 49, .35)}
    <path d="M${KX + 100} ${KY}q30 -20 ${X - KX - 80} -6" stroke="#77746c" stroke-width="1.6" fill="none" opacity=".7"/>`};
  }

  function console_(kind){
    const id = ++uid, b = body(kind || "e", id);
    return {svg: `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${b.svg}</svg>`, slot: b.slot};
  }

  // 초록 화면 모니터 II — 진열장 그림용(방에서는 CSS .tv 가 모니터)
  function monitor(x, y, s, kind){
    const C = COL(kind), c = kind === "c" || kind === "cplus";
    if (kind === "gs") return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="34" y="92" width="76" height="10" fill="${C.c}" stroke="${C.d}"/>
      <rect x="0" y="0" width="144" height="96" rx="5" fill="${C.b}" stroke="${C.d}"/><rect x="10" y="8" width="124" height="74" rx="4" fill="#2c2b28"/>
      <rect x="15" y="12" width="114" height="66" rx="8" fill="#f2f2f2"/><rect x="15" y="12" width="114" height="8" fill="#fff" stroke="#999" stroke-width=".4"/>
      ${apple(19, 13, .45)}<text x="28" y="18.5" font-family="Helvetica,Arial" font-size="4.6" fill="#222">File  Edit  Special</text>
      <rect x="26" y="28" width="58" height="36" fill="#fff" stroke="#333" stroke-width=".8"/><rect x="26" y="28" width="58" height="6" fill="#ddd" stroke="#333" stroke-width=".6"/>
      ${["#e03a3e", "#fdb827", "#61bb46", "#009ddc", "#963d97"].map((c2, i) => `<rect x="${32 + i * 10}" y="${40 + (i % 2) * 6}" width="7" height="7" fill="${c2}"/>`).join("")}
      <rect x="96" y="30" width="14" height="10" fill="#bfd3ff" stroke="#333" stroke-width=".5"/><rect x="96" y="48" width="14" height="10" fill="#bfd3ff" stroke="#333" stroke-width=".5"/>
      ${apple(10, 84, .45)}<text x="18" y="90" font-family="Helvetica,Arial" font-weight="700" font-size="4.6" fill="#555">AppleColor RGB</text>
      <circle cx="132" cy="88" r="1.4" fill="#4f6"/></g>`;
    return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="34" y="92" width="76" height="10" fill="${C.c}" stroke="${C.d}"/>
      <rect x="0" y="0" width="144" height="96" rx="${c ? 10 : 5}" fill="${C.b}" stroke="${C.d}"/><rect x="10" y="8" width="124" height="74" rx="4" fill="#232019"/>
      <rect x="15" y="12" width="114" height="66" rx="9" fill="#031406"/>
      <text x="22" y="26" font-family="'Courier New',monospace" font-weight="700" font-size="8" fill="#5dff7a">]RUN</text>
      <text x="22" y="38" font-family="'Courier New',monospace" font-size="7" fill="#3fdc5c">APPLE ][</text>
      ${[0, 1, 2, 3].map(i => `<rect x="${24 + i * 22}" y="${46 + (i % 2) * 6}" width="14" height="8" fill="#3fdc5c" opacity="${.5 + i * .12}"/>`).join("")}
      <rect x="22" y="66" width="5" height="8" fill="#5dff7a"/>
      ${apple(10, 84, .45)}<text x="18" y="90" font-family="Helvetica,Arial" font-weight="700" font-size="4.6" fill="#5b4d34">${c ? "apple //c monitor" : "Monitor ]["}</text>
      <circle cx="132" cy="88" r="1.4" fill="#4f6"/></g>`;
  }

  function showcase(kind){
    const id = ++uid, k = kind || "e", b = body(k, id);
    if (k === "gs")
      return `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g transform="translate(8 14) scale(.92)">${b.svg}</g>${monitor(250, -2, .72, k)}</svg>`;
    if (k === "c" || k === "cplus")
      return `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g transform="translate(40 40) scale(.8)">${b.svg}</g>${monitor(140, 0, .82, k)}</svg>`;
    return `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g transform="translate(8 14) scale(.92)">${b.svg}</g>${monitor(260, -4, .68, k)}</svg>`;
  }

  // 조이스틱(가운데 막대, 버튼 둘) + 패들 한 쌍(돌리는 손잡이, 빨간 버튼) — 400×110
  function pad(kind){
    if (kind === "gs") return padGs();
    const id = ++uid, c = kind === "c" || kind === "cplus";
    const body = c ? SNOW : BEIGE;
    const paddle = (x, n) => `<g transform="translate(${x} 34)"><rect x="0" y="0" width="74" height="50" rx="8" fill="url(#pb${id})" stroke="${body.d}"/>
      <circle cx="30" cy="25" r="17" fill="#2b2620" stroke="#000"/><circle cx="30" cy="25" r="12" fill="url(#kn${id})"/><path d="M30 9v8" stroke="#ddd" stroke-width="2"/>
      <circle cx="60" cy="14" r="6" fill="#c8202a" stroke="#6a0f14"/><text x="58" y="44" text-anchor="middle" font-family="Arial" font-weight="700" font-size="6" fill="#5b4d34">${n}</text></g>`;
    return `<svg viewBox="0 0 400 110" xmlns="http://www.w3.org/2000/svg"><defs>
      <linearGradient id="pb${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${body.a}"/><stop offset="1" stop-color="${body.c}"/></linearGradient>
      <radialGradient id="kn${id}" cx=".4" cy=".35"><stop offset="0" stop-color="#7a7166"/><stop offset="1" stop-color="#1a1714"/></radialGradient></defs>
      ${paddle(14, "PADDLE 0")}${paddle(98, "PADDLE 1")}
      <path d="M50 30q20 -24 110 -26M134 30q10 -20 50 -24" stroke="#3a342c" stroke-width="2" fill="none"/>
      <!-- 조이스틱 -->
      <g transform="translate(210 10)"><rect x="0" y="30" width="150" height="62" rx="10" fill="url(#pb${id})" stroke="${body.d}"/>
        <ellipse cx="62" cy="58" rx="22" ry="12" fill="#2b2620"/><path d="M62 58l-6 -44" stroke="#1a1714" stroke-width="7" stroke-linecap="round"/><circle cx="56" cy="12" r="9" fill="#1a1714"/>
        <circle cx="112" cy="52" r="8" fill="#c8202a" stroke="#6a0f14"/><circle cx="132" cy="70" r="8" fill="#c8202a" stroke="#6a0f14"/>
        ${apple(10, 74, .5)}<text x="18" y="80" font-family="Helvetica,Arial" font-weight="700" font-size="6" fill="#5b4d34">Joystick ][</text></g>
      <path d="M272 40q-10 -36 -60 -36" stroke="#3a342c" stroke-width="2" fill="none"/></svg>`;
  }

  // IIgs: ADB 마우스(단추 하나, 플래티넘) + 애플 조이스틱 — 400×110
  function padGs(){
    const id = ++uid, C = PLAT;
    return `<svg viewBox="0 0 400 110" xmlns="http://www.w3.org/2000/svg"><defs>
      <linearGradient id="pb${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.a}"/><stop offset="1" stop-color="${C.c}"/></linearGradient></defs>
      <rect x="20" y="62" width="150" height="40" rx="4" fill="#3b4a6b" opacity=".85"/><text x="95" y="98" text-anchor="middle" font-family="Arial" font-size="6" fill="#c9d4e2">MOUSE PAD</text>
      <path d="M96 40q-6 -30 -60 -34" stroke="#77746c" stroke-width="2" fill="none"/>
      <g transform="translate(70 34) rotate(-8)"><rect x="0" y="0" width="50" height="62" rx="9" fill="url(#pb${id})" stroke="${C.d}"/>
        <rect x="4" y="4" width="42" height="16" rx="4" fill="${C.b}" stroke="${C.d}" stroke-width=".6"/>${apple(19, 40, .9)}</g>
      <g transform="translate(220 10)"><rect x="0" y="30" width="150" height="62" rx="10" fill="url(#pb${id})" stroke="${C.d}"/>
        <ellipse cx="62" cy="58" rx="22" ry="12" fill="#3a3936"/><path d="M62 58l-6 -44" stroke="#2a2927" stroke-width="7" stroke-linecap="round"/><circle cx="56" cy="12" r="9" fill="#2a2927"/>
        <circle cx="112" cy="52" r="8" fill="#c8202a" stroke="#6a0f14"/><circle cx="132" cy="70" r="8" fill="#c8202a" stroke="#6a0f14"/>
        ${apple(10, 74, .5)}<text x="18" y="80" font-family="Helvetica,Arial" font-weight="700" font-size="6" fill="#555">Joystick</text></g>
      <path d="M282 40q-10 -36 -60 -36" stroke="#77746c" stroke-width="2" fill="none"/></svg>`;
  }

  /* ---- 소품 (각 .item 칸 크기에 맞춘 viewBox) ---- */
  const img = (art, x, y, w, h, extra) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" ${extra || ""}/>` : "";
  const floppy = (x, y, s, art, id, lab) => `<g transform="translate(${x} ${y}) scale(${s})"><defs><clipPath id="fl${id}"><rect x="8" y="4" width="40" height="18"/></clipPath></defs>
    <rect x="0" y="0" width="56" height="56" rx="1.5" fill="#141416" stroke="#444"/><circle cx="28" cy="30" r="7" fill="#2a2a2d"/><circle cx="28" cy="30" r="3" fill="#000"/><rect x="25" y="40" width="6" height="13" rx="2" fill="#000"/>
    <rect x="-1" y="12" width="3" height="5" fill="#000"/><rect x="8" y="4" width="40" height="18" fill="#fff"/>${art ? img(art, 8, 4, 40, 18, `clip-path="url(#fl${id})"`) : `<text x="28" y="16" text-anchor="middle" font-family="Nanum Pen Script,cursive" font-size="9" fill="#1a3fb0">${lab || ""}</text>`}</g>`;
  function prop(k, art){
    const id = ++uid;
    switch (k){
      case "disks":   // 5.25인치 디스크 통 + 앞에 한 장(라벨 = 그해 상자 그림)
        return `<svg viewBox="0 0 130 100"><path d="M8 30h86l10 -10v58l-10 10h-86z" fill="#cfd6dc" stroke="#7e8a93" opacity=".85"/>
          ${[0, 1, 2, 3, 4].map(i => `<rect x="${14 + i * 6}" y="${14 + i}" width="70" height="56" rx="1" fill="#141416" stroke="#333" transform="rotate(${-6 + i * 2} 50 60)"/>`).join("")}
          <rect x="8" y="48" width="86" height="40" fill="#2d4f7a" stroke="#122"/><text x="51" y="66" text-anchor="middle" font-family="Arial Black" font-size="7" fill="#e9eef5">5¼" SS/DD</text><text x="51" y="78" text-anchor="middle" font-family="Arial" font-size="6" fill="#c9d4e2">10 DISKETTES</text>
          ${floppy(64, 38, 1, art, id)}</svg>`;
      case "copy":    // 세운상가 복사 디스크 — 손글씨 라벨, 고무줄로 묶은 한 다발
        return `<svg viewBox="0 0 130 100">${[0, 1, 2].map(i => floppy(10 + i * 26, 22 + (i % 2) * 8, .95, "", id + "c" + i, ["로드런너", "카라테카", "울티마"][i])).join("")}
          <path d="M6 54h118" stroke="#c22" stroke-width="2.4" opacity=".8"/><rect x="34" y="84" width="62" height="12" rx="2" fill="#fffbe6" stroke="#b9a66a"/>
          <text x="65" y="93" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="7" fill="#222">세운상가 · 3장</text></svg>`;
      case "notch":   // 디스크 펀치 — 뒷면도 쓰려고 오른쪽에 쓰기 홈을 하나 더 뚫던 「노처」
        return `<svg viewBox="0 0 110 76"><g transform="rotate(-10 55 40)"><rect x="16" y="22" width="70" height="26" rx="10" fill="#3a3d44" stroke="#111"/><rect x="20" y="10" width="52" height="16" rx="4" fill="#6b6f78" stroke="#222"/>
          <rect x="72" y="28" width="22" height="14" rx="2" fill="#c9ccd2" stroke="#555"/><rect x="84" y="32" width="5" height="6" fill="#222"/></g>
          ${floppy(-4, 30, .7, "", id, "")}<text x="66" y="72" text-anchor="middle" font-family="Noto Sans KR,Arial" font-size="6.5" fill="#ddd">디스크 펀치</text></svg>`;
      case "mag":     // 컴퓨터 잡지 — 표지 그림 자리에 그해 상자 그림, 뒤쪽엔 입력할 프로그램 리스트
        return `<svg viewBox="0 0 110 140"><rect x="6" y="6" width="96" height="128" fill="#f4f1ea" stroke="#999"/>${img(art, 12, 36, 84, 70)}
          <rect x="6" y="6" width="96" height="30" fill="#0e5aa7"/><text x="54" y="19" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="7" fill="#ffd34d">월간</text>
          <text x="54" y="31" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="900" font-size="11" fill="#fff">마이크로소프트웨어</text>
          <text x="54" y="118" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="7" fill="#222">애플 II 게임 리스트 특집</text>
          <text x="54" y="128" text-anchor="middle" font-family="Courier New,monospace" font-size="6" fill="#555">10 HOME : GR</text></svg>`;
      case "fan":     // 본체 옆에 끼우던 냉각 팬(「시스템 세이버」 같은) — 애플 II 는 팬이 없어 여름엔 뜨거웠다
        return `<svg viewBox="0 0 110 76"><rect x="12" y="10" width="40" height="58" rx="4" fill="#dccdab" stroke="#8f7f5e"/>
          ${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="18" y="${16 + i * 7}" width="28" height="3" rx="1" fill="#8f7f5e" opacity=".7"/>`).join("")}
          <rect x="52" y="20" width="44" height="34" rx="3" fill="#c4b28c" stroke="#8f7f5e"/><circle cx="74" cy="37" r="11" fill="#3a342c"/>
          ${[0, 1, 2, 3, 4].map(i => `<path d="M74 37l${(10 * Math.cos(i * 1.256)).toFixed(1)} ${(10 * Math.sin(i * 1.256)).toFixed(1)}" stroke="#bfb3a0" stroke-width="3"/>`).join("")}
          <circle cx="62" cy="60" r="2" fill="#e33"/><text x="72" y="70" font-family="Arial" font-size="5" fill="#ddd">FAN</text></svg>`;
      case "manual":  // 애플소프트 베이직 설명서 + DOS 3.3 시스템 마스터 디스크
        return `<svg viewBox="0 0 110 80"><g transform="rotate(-6 40 40)"><rect x="6" y="10" width="70" height="62" fill="#f6f2e8" stroke="#888"/><rect x="6" y="10" width="70" height="10" fill="#e03a3e"/><rect x="6" y="20" width="70" height="4" fill="#f5821f"/><rect x="6" y="24" width="70" height="4" fill="#fdb827"/>
          <text x="41" y="46" text-anchor="middle" font-family="Helvetica,Arial" font-weight="700" font-size="7.5" fill="#222">Applesoft</text><text x="41" y="56" text-anchor="middle" font-family="Helvetica,Arial" font-size="6" fill="#555">BASIC Reference</text></g>
          <g transform="rotate(10 80 50)"><rect x="56" y="24" width="50" height="50" rx="1" fill="#141416" stroke="#444"/><rect x="62" y="28" width="38" height="14" fill="#e8e8e8"/><text x="81" y="37" text-anchor="middle" font-family="Arial" font-size="4.4" fill="#222">DOS 3.3 MASTER</text></g></svg>`;
      case "card":    // 확장 카드 — 80열 카드(IIe 보조 슬롯) · 호환기의 한글 카드
        return `<svg viewBox="0 0 150 70"><rect x="10" y="8" width="118" height="46" rx="2" fill="#1d6a3a" stroke="#0c3a1d"/><rect x="10" y="54" width="70" height="8" fill="#d8b24a"/>
          ${Array.from({length: 14}, (_, i) => `<rect x="${12 + i * 5}" y="54" width="3" height="8" fill="#f0d27a"/>`).join("")}
          <rect x="24" y="18" width="30" height="14" rx="1" fill="#111"/><text x="39" y="27" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.5" fill="#ddd">6116</text>
          <rect x="62" y="18" width="30" height="14" rx="1" fill="#111"/><text x="77" y="27" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.5" fill="#ddd">27C64</text>
          <text x="69" y="46" text-anchor="middle" font-family="Noto Sans KR,Arial" font-size="6.5" fill="#cfe">80 COLUMN · 한글 카드</text></svg>`;
      case "mouse":   // 애플 마우스 IIc — 네모난 몸, 단추 하나
        return `<svg viewBox="0 0 120 80"><path d="M60 8q-4 -6 -20 -6" stroke="#bbb" stroke-width="2.4" fill="none"/><g transform="rotate(-14 60 44)">
          <rect x="40" y="10" width="42" height="62" rx="6" fill="#f2f0e8" stroke="#9a968b"/><rect x="44" y="14" width="34" height="18" rx="3" fill="#d9d6cc" stroke="#9a968b"/>${apple(54, 50, .9)}</g></svg>`;
      case "d35":     // 3.5인치 800K 디스크 — IIc Plus·유니디스크
        return `<svg viewBox="0 0 130 100"><defs><clipPath id="c${id}"><rect x="66" y="62" width="40" height="30"/></clipPath></defs>
          <rect x="6" y="16" width="70" height="80" fill="#e8e4d8" stroke="#8f7f5e"/><rect x="6" y="16" width="70" height="20" fill="#0e5aa7"/><text x="41" y="31" text-anchor="middle" font-family="Arial Black" font-size="10" fill="#fff">3.5"</text>
          <text x="41" y="56" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#444">800K DS/DD</text><text x="41" y="70" text-anchor="middle" font-family="Arial" font-size="6" fill="#666">UniDisk 3.5</text>
          <g transform="rotate(8 86 70)"><rect x="60" y="44" width="52" height="54" rx="2" fill="#2a2b2f" stroke="#000"/><rect x="72" y="44" width="28" height="16" fill="#b9bcc2"/><rect x="88" y="47" width="6" height="10" fill="#2a2b2f"/>
          <rect x="66" y="62" width="40" height="30" fill="#fff"/>${img(art, 66, 62, 40, 30, `clip-path="url(#c${id})"`)}</g></svg>`;
      case "pricetag":   // 세운상가 가게 진열 쪽지
        return `<svg viewBox="0 0 120 80"><path d="M60 2v10" stroke="#888"/><g transform="rotate(-4 60 40)"><rect x="8" y="12" width="104" height="62" rx="3" fill="#fffbe6" stroke="#b9a66a"/>
          <rect x="8" y="12" width="104" height="14" fill="#c4161c"/><text x="60" y="23" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8.5" fill="#fff">애플 II 호환 · 세운상가</text>
          <text x="60" y="42" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#0e5aa7">64K · 드라이브 2대</text>
          <text x="60" y="56" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#222">게임 디스크 복사 해 드림</text>
          <text x="60" y="68" text-anchor="middle" font-family="Noto Sans KR,Arial" font-size="6" fill="#666">한글 카드 · 모니터 별도</text></g></svg>`;
    }
    return "";
  }

  window.APPLE2_RENDER = {console: console_, pad, prop, showcase};
})();
