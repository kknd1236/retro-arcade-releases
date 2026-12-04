/* 내집 오락실 · 우리 집 PC(MS-DOS) — 본체·키보드·소품을 실물처럼 그리는 SVG (그림 파일 없이 코드로)
   DOS_RENDER.console(kind) → {svg, slot:{x,y,w}}  (400×170 그림 = 방의 .machine. 모니터는 CSS 로 본체 위에 얹는다. slot = 디스켓을 넣는 틈)
   DOS_RENDER.showcase(kind) → 400×170 진열장 그림(모니터를 얹은 본체)
   kind: xt(8088 XT 호환기 · 5.25인치 두 대) · at(286 AT · 1.2MB) · 386(데스크톱 · 터보 단추·MHz 숫자판) · 486(3.5인치 + 5.25인치) · pentium(CD-ROM) */
(() => {
  "use strict";
  let uid = 0;
  const BEIGE = {a: "#ecebe4", b: "#d9d7ce", c: "#c0bdb2", d: "#9c998f"};   // 삼성 상아색(살짝 회색빛)
  const MHZ = {xt: "4.77", at: "12", 386: "33", 486: "66", pentium: "P133"};

  // 5.25인치 드라이브(가로 틈 + 레버) · 3.5인치 드라이브(틈 + 꺼내기 단추) · CD-ROM(트레이)
  const d525 = (x, y, w, lever) => `<rect x="${x}" y="${y}" width="${w}" height="26" rx="1.5" fill="${BEIGE.b}" stroke="${BEIGE.d}"/>
    <rect x="${x + 10}" y="${y + 11}" width="${w - 44}" height="4" rx="1" fill="#1a1712"/>
    <rect x="${x + w - 30}" y="${y + 6}" width="${lever ? 8 : 22}" height="${lever ? 15 : 6}" rx="1.5" fill="#8f8770" transform="${lever ? `rotate(0)` : ""}"/>
    <rect x="${x + 4}" y="${y + 20}" width="5" height="2.5" fill="#3a2" opacity=".6"/>`;
  const d35 = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="20" rx="1.5" fill="${BEIGE.b}" stroke="${BEIGE.d}"/>
    <rect x="${x + (w - 64) / 2}" y="${y + 7}" width="64" height="4" rx="1" fill="#1a1712"/><rect x="${x + w - 22}" y="${y + 12}" width="12" height="4" rx="1" fill="#8f8770"/>
    <rect class="acc" x="${x + 8}" y="${y + 13}" width="6" height="2.5" fill="#3a2"/>`;
  const dcd = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="26" rx="1.5" fill="#2a2b2f" stroke="#111"/><rect x="${x + 6}" y="${y + 5}" width="${w - 12}" height="12" rx="1" fill="#3a3b40"/>
    <text x="${x + w / 2}" y="${y + 13.5}" text-anchor="middle" font-family="Arial" font-size="5" fill="#bbb">CD-ROM  4X</text><rect x="${x + w - 18}" y="${y + 19}" width="12" height="4" rx="1" fill="#777"/>`;

  // 삼성 데스크톱 케이스(1990년대 삼성 PC · M5000 같은 상아색 몸체): 왼쪽 위 SAMSUNG 상표·불빛,
  // 아래 왼쪽 숨구멍, 오른쪽에 아래가 둥근 드라이브 판(디스켓·CD-ROM), 맨 오른쪽 네모 전원 단추, 아래는 받침
  const MODEL = {xt: "PC/XT", at: "AT 286", 386: "386 DX", 486: "486 DX2", pentium: "MAGICSTATION · PENTIUM"};
  function body(kind, id){
    const X = 12, Y = 52, W = 376, H = 96, T = 22;   // 앞면 · 윗면 깊이
    const PX = X + 200, PW = 152;                      // 오른쪽 드라이브 판
    const BX = PX + 10;                                // 드라이브 칸 왼쪽
    let bays = "", slot;
    if (kind === "xt"){ bays = d525(BX, Y + 12, 132, true) + d525(BX, Y + 44, 132, true); slot = {x: BX + 10, y: Y + 23, w: 88}; }
    else if (kind === "at"){ bays = d525(BX, Y + 12, 132, true) + d525(BX, Y + 44, 132, false); slot = {x: BX + 10, y: Y + 23, w: 88}; }
    else if (kind === "pentium"){ bays = dcd(BX, Y + 10, 132) + d35(BX + 16, Y + 44, 100); slot = {x: BX + 34, y: Y + 51, w: 64}; }
    else { bays = d525(BX, Y + 10, 132, kind === "386") + d35(BX + 16, Y + 46, 100); slot = {x: BX + 34, y: Y + 53, w: 64}; }
    const turbo = kind !== "xt" && kind !== "pentium";
    return {slot, svg: `
    <defs>
      <linearGradient id="tp${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f3ee"/><stop offset="1" stop-color="${BEIGE.b}"/></linearGradient>
      <linearGradient id="fr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${BEIGE.a}"/><stop offset=".85" stop-color="${BEIGE.b}"/><stop offset="1" stop-color="${BEIGE.c}"/></linearGradient>
      <linearGradient id="pn${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f0ea"/><stop offset="1" stop-color="${BEIGE.b}"/></linearGradient>
      <pattern id="gr${id}" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1.05" fill="#8d8a80"/></pattern>
      <filter id="bl${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>
    </defs>
    <ellipse cx="200" cy="${Y + H + 6}" rx="196" ry="9" fill="#000" opacity=".45" filter="url(#bl${id})"/>
    <path d="M${X + 14} ${Y - T}h${W - 28}l14 ${T}h${-W}z" fill="url(#tp${id})" stroke="${BEIGE.d}"/>
    ${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${X + 40 + i * 14}" y="${Y - T + 6}" width="9" height="${T - 10}" rx="1" fill="${BEIGE.c}" opacity=".55"/>`).join("")}
    <!-- 앞면 + 아래 받침(양 끝 발, 가운데가 살짝 들린 치마) -->
    <rect x="${X}" y="${Y}" width="${W}" height="${H - 8}" rx="3" fill="url(#fr${id})" stroke="${BEIGE.d}"/>
    <path d="M${X + 2} ${Y + H - 8}h${W - 4}v4q0 4 -6 4h-40q-6 0 -10 -3h${-(W - 116)}q-4 3 -10 3h-40q-6 0 -6 -4z" fill="${BEIGE.c}" stroke="${BEIGE.d}"/>
    <rect x="${X}" y="${Y}" width="${W}" height="2" fill="#fff" opacity=".7"/>
    <!-- 왼쪽: 상표 · 모델 · 불빛 -->
    <text x="${X + 18}" y="${Y + 20}" font-family="Arial Black,Arial" font-weight="900" font-size="9.5" fill="#2d3550" letter-spacing="2.4">SAMSUNG</text>
    <text x="${X + 18}" y="${Y + 30}" font-family="Arial" font-weight="700" font-size="4.6" fill="#6d6a60" letter-spacing=".6">${MODEL[kind] || ""}</text>
    <circle cx="${X + 22}" cy="${Y + 42}" r="1.8" fill="#3f3"/><text x="${X + 27}" y="${Y + 43.6}" font-family="Arial" font-size="4.2" fill="#6d6a60">POWER</text>
    <circle class="hdd" cx="${X + 54}" cy="${Y + 42}" r="1.8" fill="#fb3"/><text x="${X + 59}" y="${Y + 43.6}" font-family="Arial" font-size="4.2" fill="#6d6a60">HDD</text>
    ${turbo ? `<rect x="${X + 120}" y="${Y + 12}" width="44" height="22" rx="2" fill="#191a16"/><text class="mhz" x="${X + 142}" y="${Y + 29}" text-anchor="middle" font-family="'Courier New',monospace" font-weight="700" font-size="15" fill="#ff3b22">${MHZ[kind]}</text>
      <rect x="${X + 120}" y="${Y + 38}" width="18" height="7" rx="1.5" fill="${BEIGE.c}" stroke="${BEIGE.d}"/><text x="${X + 129}" y="${Y + 51}" text-anchor="middle" font-family="Arial" font-size="4.2" fill="#6d6a60">TURBO</text>
      <rect x="${X + 148}" y="${Y + 38}" width="12" height="7" rx="1.5" fill="${BEIGE.c}" stroke="${BEIGE.d}"/><text x="${X + 154}" y="${Y + 51}" text-anchor="middle" font-family="Arial" font-size="4.2" fill="#6d6a60">RESET</text>`
      : `<rect x="${X + 150}" y="${Y + 38}" width="12" height="7" rx="1.5" fill="${BEIGE.c}" stroke="${BEIGE.d}"/><text x="${X + 156}" y="${Y + 51}" text-anchor="middle" font-family="Arial" font-size="4.2" fill="#6d6a60">RESET</text>`}
    <!-- 숨구멍 -->
    <rect x="${X + 16}" y="${Y + 56}" width="168" height="22" rx="3" fill="url(#gr${id})"/>
    <!-- 오른쪽 드라이브 판: 아래가 둥글게 내려온 판 -->
    <path d="M${PX} ${Y + 4}h${PW}q4 0 4 4v${H - 26}q0 6 -8 7q${-(PW / 2 - 4)} 8 ${-(PW - 8)} 0q-8 -1 -8 -7v${-(H - 26)}q0 -4 4 -4z" fill="url(#pn${id})" stroke="${BEIGE.d}"/>
    ${bays}
    <!-- 네모 전원 단추 · 인텔 딱지 -->
    <rect x="${X + W - 18}" y="${Y + 8}" width="13" height="13" rx="2" fill="${BEIGE.a}" stroke="${BEIGE.d}"/><rect x="${X + W - 15}" y="${Y + 11}" width="7" height="7" rx="1" fill="${BEIGE.b}"/>
    <rect x="${X + W - 16}" y="${Y + 30}" width="9" height="12" rx="1" fill="#3a4a8a" opacity=".85"/><text x="${X + W - 11.5}" y="${Y + 38}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4" fill="#fff">${kind === "pentium" ? "in" : "PC"}</text>`};
  }

  function console_(kind){
    const id = ++uid, b = body(kind, id);
    return {svg: `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${b.svg}</svg>`, slot: b.slot};
  }

  // 진열장: 삼성 본체 위에 삼성 싱크마스터 모니터(둥근 받침)
  function showcase(kind){
    const id = ++uid, b = body(kind || "386", id);
    return `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g transform="translate(70 62) scale(.65)">${b.svg}</g>
      <g transform="translate(128 0)"><ellipse cx="72" cy="104" rx="40" ry="5" fill="${BEIGE.c}" stroke="${BEIGE.d}"/><rect x="50" y="94" width="44" height="9" fill="${BEIGE.c}"/>
        <rect x="0" y="0" width="144" height="96" rx="8" fill="${BEIGE.a}" stroke="${BEIGE.d}"/><rect x="9" y="7" width="126" height="72" rx="5" fill="#2a2b2f" stroke="${BEIGE.c}" stroke-width="1.5"/>
        <rect x="14" y="11" width="116" height="64" rx="9" fill="#000"/><text x="20" y="26" font-family="'Courier New',monospace" font-size="9" fill="#c8c8c8">C:\\&gt;GAMES</text>
        <text x="20" y="38" font-family="'Courier New',monospace" font-size="9" fill="#c8c8c8">C:\\GAMES&gt;_</text>
        <text x="12" y="89" font-family="Arial Black,Arial" font-weight="900" font-size="5.5" fill="#2d3550" letter-spacing="1.2">SAMSUNG</text>
        <text x="132" y="88" text-anchor="end" font-family="Arial" font-style="italic" font-weight="900" font-size="5.5" fill="#3d4152">SyncMaster</text>
        <rect x="58" y="84" width="28" height="6" rx="3" fill="${BEIGE.b}" stroke="${BEIGE.d}" stroke-width=".6"/><circle cx="122" cy="91" r="1.2" fill="#4f6"/></g></svg>`;
  }

  // 101키 베이지 키보드 — 400×90
  // 텐키리스 한글 키보드(참고 사진의 흰 키보드): 흰 글자 키 + 회색 조합 키·F1~F4·F9~F12·방향키 묶음,
  // 상아색 몸통, 위에서 비스듬히 본 모양(세로 0.7배) — 400×110
  function keyboard(){
    const id = ++uid, U = 20, V = 14, X0 = 16, Y0 = 9;     // 한 칸 가로 20 · 세로 14
    const W = "w", G = "g";
    let k = "";
    const key = (x, y, w, c, t, h2) => {
      const px = X0 + x * U, py = Y0 + y * V, pw = w * U - 2, ph = V - 2;
      k += `<rect x="${px + 1}" y="${py + 1}" width="${pw}" height="${ph}" rx="2" fill="url(#k${c}${id})" stroke="#9c998f" stroke-width=".5"/>`
        + `<rect x="${px + 3}" y="${py + 2}" width="${pw - 4}" height="${ph - 5}" rx="1.5" fill="#fff" opacity="${c === W ? .55 : .25}"/>`;
      if (t) k += `<text x="${px + 3.5}" y="${py + 7.5}" font-family="Arial" font-weight="700" font-size="${t.length > 3 ? 4 : 5}" fill="#55575c">${t}</text>`;
      if (h2) k += `<text x="${px + pw - 2}" y="${py + 10.5}" text-anchor="end" font-family="Noto Sans KR,Arial" font-weight="700" font-size="4.6" fill="#7a5c3c">${h2}</text>`;
    };
    const row = (y, x, list) => { for (const [w, c, t, h2] of list){ key(x, y, w, c, t, h2); x += w; } };
    // 맨 윗줄: Esc · F1~F4(회색) · F5~F8(흰색) · F9~F12(회색) · PrtSc ScrLk Pause
    key(0, 0, 1, G, "Esc");
    [1, 2, 3, 4].forEach(i => key(1 + i, 0, 1, G, "F" + i));
    [5, 6, 7, 8].forEach(i => key(1.5 + i, 0, 1, W, "F" + i));
    [9, 10, 11, 12].forEach(i => key(2 + i, 0, 1, G, "F" + i));
    ["Prt", "Scr", "Pau"].forEach((t, i) => key(15.25 + i, 0, 1, G, t));
    const L = (s, h) => [...s].map((c, i) => [1, W, c, h ? h[i] : ""]);
    row(1.3, 0, [...L("`1234567890-="), [2, G, "Back"]]);
    row(2.3, 0, [[1.5, G, "Tab"], ...L("QWERTYUIOP", "ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ"), ...L("[]\\")]);
    row(3.3, 0, [[1.75, G, "Caps"], ...L("ASDFGHJKL", "ㅁㄴㅇㄹㅎㅗㅓㅏㅣ"), ...L(";'"), [2.25, G, "Enter"]]);
    row(4.3, 0, [[2.25, G, "Shift"], ...L("ZXCVBNM", "ㅋㅌㅊㅍㅠㅜㅡ"), ...L(",./"), [2.75, G, "Shift"]]);
    row(5.3, 0, [[1.25, G, "Ctrl"], [1.25, G, ""], [1.25, G, "Alt"], [1, G, "한자"], [5.25, W, ""], [1.25, G, "한/영"], [1.25, G, ""], [1.25, G, ""], [1.25, G, "Ctrl"]]);
    ["Ins", "Hom", "PgU"].forEach((t, i) => key(15.25 + i, 1.3, 1, G, t));
    ["Del", "End", "PgD"].forEach((t, i) => key(15.25 + i, 2.3, 1, G, t));
    key(16.25, 4.3, 1, G, "↑");
    ["←", "↓", "→"].forEach((t, i) => key(15.25 + i, 5.3, 1, G, t));
    const R = X0 + 18.25 * U + 4;
    return `<svg viewBox="0 0 400 110" xmlns="http://www.w3.org/2000/svg"><defs>
      <linearGradient id="k${W}${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfaf7"/><stop offset="1" stop-color="#d9d7d0"/></linearGradient>
      <linearGradient id="k${G}${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d3d3d0"/><stop offset="1" stop-color="#a7a7a3"/></linearGradient>
      <linearGradient id="kc${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f0ea"/><stop offset="1" stop-color="#cfccc2"/></linearGradient></defs>
      <path d="M14 2h${R - 14 + 6}q6 0 7 6l2 ${V * 6.3 + 4}q0 6 -6 6h${-(R - 14 + 16)}q-6 0 -6 -6l2 ${-(V * 6.3 + 4)}q1 -6 7 -6z" fill="url(#kc${id})" stroke="#9c998f"/>
      <rect x="14" y="${Y0 + V * 6.3 + 8}" width="${R - 4}" height="3" rx="1.5" fill="#000" opacity=".12"/>${k}
      ${[0, 1, 2].map(i => `<circle cx="${X0 + (15.75 + i) * U}" cy="${Y0 + V * 3.8}" r="1.5" fill="${i < 2 ? "#3f3" : "#555"}"/>`).join("")}</svg>`;
  }

  const img = (art, x, y, w, h, extra) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" ${extra || ""}/>` : "";
  function prop(k, art){
    const id = ++uid;
    switch (k){
      case "d525":    // 5.25인치 디스켓 통
        return `<svg viewBox="0 0 130 100"><path d="M8 28h90l14 -12v62l-14 12h-90z" fill="#d8d2c2"/>${[0, 1, 2, 3].map(i => `<rect x="${14 + i * 8}" y="${8 + i}" width="70" height="66" rx="1" fill="#111" stroke="#333" transform="rotate(${-5 + i * 3} 50 60)"/><rect x="${22 + i * 8}" y="${12 + i}" width="40" height="10" fill="#f3f0e6" transform="rotate(${-5 + i * 3} 50 60)"/>`).join("")}
          <rect x="8" y="44" width="90" height="46" fill="#4a463c" stroke="#222"/><text x="53" y="72" text-anchor="middle" font-family="Arial Black" font-size="9" fill="#e9e2cf">DISK BOX</text></svg>`;
      case "d35":     // 3.5인치 디스켓 상자(국산 SKC) + 한 장(라벨 = 상자 그림)
        return `<svg viewBox="0 0 130 100"><defs><clipPath id="c${id}"><rect x="66" y="56" width="40" height="24"/></clipPath></defs>
          <rect x="6" y="16" width="70" height="80" fill="#1f5fbf" stroke="#0b2c66"/><text x="41" y="40" text-anchor="middle" font-family="Arial Black" font-size="13" fill="#fff">SKC</text><text x="41" y="56" text-anchor="middle" font-family="Arial" font-weight="700" font-size="8" fill="#ffe14d">2HD 1.44MB</text><text x="41" y="70" text-anchor="middle" font-family="Arial" font-size="7" fill="#cde">10 DISKS</text>
          <g transform="rotate(8 86 70)"><rect x="60" y="44" width="52" height="54" rx="2" fill="#2a2b2f" stroke="#000"/><rect x="72" y="44" width="28" height="16" fill="#b9bcc2"/><rect x="88" y="47" width="6" height="10" fill="#2a2b2f"/>
          <rect x="66" y="62" width="40" height="30" fill="#fff"/>${img(art, 66, 62, 40, 30, `clip-path="url(#c${id})"`)}</g></svg>`;
      case "sb":      // 사운드블라스터 상자
        return `<svg viewBox="0 0 120 110"><path d="M10 20l14 -12h90l-14 12z" fill="#c9c9c9"/><path d="M100 20l14 -12v88l-14 12z" fill="#9a9a9a"/><rect x="10" y="20" width="90" height="88" fill="#111"/>
          <rect x="10" y="20" width="90" height="10" fill="#e8c400"/><text x="55" y="50" text-anchor="middle" font-family="Arial Black" font-size="10" fill="#fff">Sound</text><text x="55" y="64" text-anchor="middle" font-family="Arial Black" font-size="10" fill="#fff">Blaster</text>
          <text x="55" y="80" text-anchor="middle" font-family="Arial" font-weight="700" font-size="8" fill="#e8c400">16</text><path d="M20 94h70" stroke="#3a7" stroke-width="5"/><text x="55" y="105" text-anchor="middle" font-family="Arial" font-size="5" fill="#aaa">CREATIVE</text></svg>`;
      case "spk":     // 액티브 스피커 한 쌍
        return `<svg viewBox="0 0 140 90">${[0, 1].map(i => `<g transform="translate(${i * 74} 0)"><rect x="6" y="8" width="56" height="78" rx="4" fill="#ddd6c2" stroke="#8f8770"/><circle cx="34" cy="34" r="16" fill="#2a2b2f"/><circle cx="34" cy="34" r="6" fill="#555"/><circle cx="34" cy="66" r="7" fill="#2a2b2f"/>${i ? `<circle cx="52" cy="78" r="3" fill="#bbb"/>` : `<circle cx="14" cy="78" r="2" fill="#3f3"/>`}</g>`).join("")}</svg>`;
      case "joy2":    // PC 게임패드(그래비스 같은) — 15핀 게임 포트
        return `<svg viewBox="0 0 130 80"><path d="M20 20h90q16 0 16 24q0 26 -18 26q-12 0 -18 -12h-50q-6 12 -18 12q-18 0 -18 -26q0 -24 16 -24z" fill="#3a3b40" stroke="#000"/>
          <circle cx="34" cy="42" r="14" fill="#26272b"/><path d="M34 30v24M22 42h24" stroke="#888" stroke-width="5" stroke-linecap="round"/>${[["#e33", 92, 34], ["#36e", 104, 44], ["#3b3", 80, 44], ["#ec3", 92, 54]].map(([c, x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${c}"/>`).join("")}
          <path d="M64 20q0 -14 30 -18" stroke="#111" stroke-width="2" fill="none"/></svg>`;
      case "mouse":   // 흰 마우스(참고 사진): 길쭉한 달걀꼴 흰 몸통, 좌우 단추 + 회색 휠, 손바닥 쪽 회색 타원 딱지, 앞쪽으로 나가는 흰 줄
        return `<svg viewBox="0 0 120 80"><defs><radialGradient id="ms" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#eeede9"/><stop offset="1" stop-color="#c9c8c3"/></radialGradient>
          <linearGradient id="mw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6b6e74"/><stop offset=".5" stop-color="#b4b7bd"/><stop offset="1" stop-color="#6b6e74"/></linearGradient>
          <filter id="mf" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.5"/></filter></defs>
          <g transform="rotate(-18 60 44)"><path d="M60 8q-2 -6 -16 -9" stroke="#e6e5e0" stroke-width="2.4" fill="none" stroke-linecap="round"/>
          <ellipse cx="63" cy="47" rx="22" ry="34" fill="#000" opacity=".35" filter="url(#mf)"/>
          <path d="M60 8C76 8 80 24 80 44C80 66 72 76 60 76C48 76 40 66 40 44C40 24 44 8 60 8z" fill="url(#ms)" stroke="#a9a8a2" stroke-width=".8"/>
          <path d="M60 9v24M41 33q19 7 38 0" stroke="#b7b6b0" stroke-width=".8" fill="none"/>
          <rect x="57" y="14" width="6" height="13" rx="3" fill="url(#mw)" stroke="#55585e" stroke-width=".5"/>
          <ellipse cx="60" cy="58" rx="9" ry="5.5" fill="#b9bcc2" stroke="#9a9da3" stroke-width=".5"/><ellipse cx="60" cy="57" rx="6" ry="3" fill="#fff" opacity=".35"/></g></svg>`;
      case "modem":   // 외장 모뎀 + 전화기 — 하이텔·천리안
        return `<svg viewBox="0 0 150 80"><rect x="6" y="40" width="96" height="30" rx="4" fill="#ddd6c2" stroke="#8f8770"/>${["HS", "AA", "CD", "OH", "RD", "SD", "TR"].map((t, i) => `<circle class="m${i}" cx="${16 + i * 11}" cy="52" r="2" fill="${i === 2 || i === 6 ? "#f33" : "#600"}"/><text x="${16 + i * 11}" y="62" text-anchor="middle" font-family="Arial" font-size="3.6" fill="#555">${t}</text>`).join("")}
          <text x="54" y="48" text-anchor="middle" font-family="Arial Black" font-size="5" fill="#555">2400 bps</text>
          <path d="M108 52h36v22h-36z" fill="#3a3b40"/><path d="M104 46q22 -24 44 0l-6 6q-16 -14 -32 0z" fill="#2a2b2f"/><text x="126" y="68" text-anchor="middle" font-family="Arial" font-size="5" fill="#ccc">01410</text></svg>`;
      case "mag":     // 게임 잡지 — 그해 상자 그림 표지
        return `<svg viewBox="0 0 110 140"><rect x="6" y="6" width="96" height="128" fill="#fffbe6" stroke="#999"/>${img(art, 12, 34, 84, 76)}<rect x="6" y="6" width="96" height="28" fill="#0d3a8a"/>
          <text x="54" y="27" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="17" fill="#ffe14d">PC 게임</text><text x="54" y="124" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#c22">부록 CD · 공략·치트</text></svg>`;
      case "cdrom":   // CD-ROM 쥬얼 케이스
        return `<svg viewBox="0 0 110 100"><rect x="6" y="10" width="86" height="80" rx="2" fill="#111" opacity=".85"/>${img(art, 12, 14, 76, 72)}<rect x="6" y="10" width="86" height="80" rx="2" fill="#fff" opacity=".12" stroke="#ccc"/><rect x="6" y="10" width="8" height="80" fill="#ddd" opacity=".5"/>
          <circle cx="92" cy="74" r="20" fill="#e8e8ea" stroke="#bbb"/><circle cx="92" cy="74" r="20" fill="url(#rb${id})" opacity=".6"/><circle cx="92" cy="74" r="5" fill="#fff" stroke="#aaa"/>
          <defs><linearGradient id="rb${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6c"/><stop offset=".5" stop-color="#6cf"/><stop offset="1" stop-color="#fe6"/></linearGradient></defs></svg>`;
      case "book":    // MS-DOS 책
        return `<svg viewBox="0 0 110 80"><path d="M8 18l60 -10 36 8 -60 10z" fill="#f2efe6"/><path d="M8 18v52l36 8v-52z" fill="#ddd"/><path d="M44 26l60 -10v52l-60 10z" fill="#1c4f9c"/>
          <text x="74" y="44" text-anchor="middle" font-family="Arial Black" font-size="9" fill="#fff" transform="rotate(-9 74 44)">MS-DOS</text><text x="74" y="56" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="7" fill="#ffe14d" transform="rotate(-9 74 56)">길라잡이</text></svg>`;
    }
    return "";
  }

  window.DOS_RENDER = {console: console_, pad: keyboard, prop, showcase};
})();
