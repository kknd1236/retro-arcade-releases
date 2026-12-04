/* 내집 오락실 · X68000 — 본체·키보드·소품을 실물처럼 그리는 SVG (그림 파일 없이 코드로)
   X68K_RENDER.console(kind) → {svg, slot:{x,y,w,h}}  (좌표는 170×290 그림 기준 = 방의 .machine 크기. slot 은 0번 드라이브의 세로 틈)
   X68K_RENDER.showcase(kind) → 400×170 진열장 그림(본체 + 키보드)
   kind: x68k(첫 모델 CZ-600C 1987, 티탄 블랙) · ace(1988 회색) · expert(1989) · xvi(1991 검정) · compact(1992 3.5인치) · x68030(1993) · z(2023 복각)
   실물 모양: 「맨해튼 셰이프」 — 좁은 왼쪽 탑 앞면에 5.25인치 드라이브 0·1 이 세로 틈으로, 넓은 오른쪽 탑에 표시등, 아래 받침에 단자. */
(() => {
  "use strict";
  let uid = 0;
  const COL = {
    x68k:    {a: "#4a4c52", b: "#2a2b2f", c: "#1c1d20", t: "#d9dbe0", logo: "#c9a24a", name: ""},
    ace:     {a: "#c9cbcf", b: "#a6a8ad", c: "#8c8e93", t: "#4a4c52", logo: "#e23b3b", name: "ACE"},
    expert:  {a: "#3e4046", b: "#25262a", c: "#18191c", t: "#cfd2d8", logo: "#c9a24a", name: "EXPERT"},
    xvi:     {a: "#3a3b40", b: "#232428", c: "#151619", t: "#cfd2d8", logo: "#d6b25a", name: "XVI"},
    compact: {a: "#cfd1d5", b: "#aeb0b5", c: "#94969b", t: "#4a4c52", logo: "#e23b3b", name: "Compact"},
    x68030:  {a: "#36373c", b: "#202125", c: "#131417", t: "#cfd2d8", logo: "#d6b25a", name: "68030"},
    z:       {a: "#2e2f33", b: "#1c1d20", c: "#101113", t: "#cfd2d8", logo: "#d6b25a", name: "Z"},
  };

  function tower(kind, id){
    const c = COL[kind] || COL.x68k, compact = kind === "compact" || kind === "z", light = kind === "ace" || kind === "compact";
    const vstrip = kind === "xvi" || kind === "x68030" || kind === "z";   // XVI 뒤로는 표시등이 오른쪽 탑 앞면 끝의 세로 홈에
    // 실물 사진(XVI·ACE HD) 비율의 3/4 시점: 앞면 + 오른쪽 옆면(깊이 DX·DY) + 윗면
    const BY = 256, BB = 282, DX = 52, DY = 16;                         // 받침 윗선·아랫선, 깊이
    const TOP = compact ? 78 : 26, H = BY - TOP;
    const LX0 = 10, LX1 = 50, RX0 = 52, RX1 = 104;                       // 좁은 왼쪽 탑 · 넓은 오른쪽 탑 앞면
    const slotTop = TOP + H * 0.53, slotH = H * 0.37, s1 = 21, s2 = 37;   // 드라이브 0·1 세로 틈
    const lip = slotTop + slotH * 0.42;                                  // 아래 앞면이 한 단 나오는 턱(꺼내기 손잡이 자리)
    const step = TOP + H * 0.47;                                         // 오른쪽 탑: 위쪽 홈이 끝나고 앞면이 나오는 높이
    const leds = kind === "x68030" ? ["25MHz", "10MHz", "TIMER", "HD BUSY"] : vstrip ? ["16MHz", "10MHz", "TIMER", "HD BUSY"] : ["HD BUSY", "TIMER", "POWER"];
    const ledOn = t => (/MHz|POWER/.test(t) && t !== "10MHz") ? "#4dff4d" : "#300";
    const lever = light ? "#e8743b" : "#d8dde6";
    const T = (x, y, s, txt, o) => `<text x="${x}" y="${y}" font-family="Arial,Helvetica" font-size="${s}" fill="${c.t}" ${o || ""}>${txt}</text>`;
    const pins = [[-1.6, -1], [1.6, -1], [-2, 1], [2, 1], [0, 1.8]];
    const ledsSvg = vstrip
      ? leds.map((t, i) => { const y = TOP + 22 + i * (step - TOP - 30) / 3.3; return T(RX1 - 10, y + 1.4, 3.6, t, `text-anchor="end"`) + `<rect ${t === "HD BUSY" ? `class="hdd" ` : ""}x="${RX1 - 5.5}" y="${y}" width="3.4" height="1.1" fill="${ledOn(t)}"/>`; }).join("")
      : leds.map((t, i) => { const x = RX0 + 10 + i * 16; return T(x, TOP + 15, 2.8, t, `text-anchor="middle"`) + `<circle ${t === "HD BUSY" ? `class="hdd" ` : ""}cx="${x}" cy="${TOP + 23.5}" r="1.1" fill="${ledOn(t)}"/>`; }).join("");
    const panel = vstrip ? `
      <path d="M${RX1 - 7} ${TOP - 2}h7v${step - TOP + 2}h-7z" fill="${c.c}"/>
      <path d="M${RX1 - 7} ${TOP - 2}v${step - TOP + 2}" stroke="#000" stroke-opacity=".5" stroke-width=".8"/>
      <path d="M${RX1 - 7} ${step}h7l${DX * .14} ${-DY * .14}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width=".8"/>${ledsSvg}` : `
      <rect x="${RX0 + 2}" y="${TOP + 18}" width="${RX1 - RX0 - 2}" height="11" rx="5.5" fill="${c.a}" stroke="#000" stroke-opacity=".25"/>
      <path d="M${RX0 + 6} ${TOP + 19}h${RX1 - RX0 - 10}" stroke="#fff" stroke-opacity=".35"/>${ledsSvg}`;
    const nameFont = light ? "Arial Black,Arial" : "Times New Roman,serif";
    const lever2 = (x) => `<path d="M${x - 3.6} ${lip - 5}h7.2l1.4 7.5l-1.6 3.5h-6.8l-1.6 -3.5z" fill="url(#fe${id})" stroke="#6a6152" stroke-width=".5"/>`;
    return {svg: `
    <defs>
      <linearGradient id="fa${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c.a}"/><stop offset=".55" stop-color="${c.a}"/><stop offset="1" stop-color="${c.b}"/></linearGradient>
      <linearGradient id="fv${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".10"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient>
      <linearGradient id="fs${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c.b}"/><stop offset="1" stop-color="${c.c}"/></linearGradient>
      <linearGradient id="ft${id}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="${c.a}"/><stop offset="1" stop-color="${c.b}"/></linearGradient>
      <linearGradient id="fb${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light ? "#9fa1a6" : "#26272b"}"/><stop offset="1" stop-color="${light ? "#7d7f84" : "#0d0d0f"}"/></linearGradient>
      <linearGradient id="fl${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".3" stop-color="${c.a}" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>
      <linearGradient id="fe${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4dbc6"/><stop offset="1" stop-color="#b3a88f"/></linearGradient>
      <filter id="bl${id}" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="5"/></filter>
    </defs>
    <ellipse cx="90" cy="282" rx="84" ry="8" fill="#000" opacity=".55" filter="url(#bl${id})"/>
    <!-- 받침: 옆면 · 앞면(단자 줄) -->
    <path d="M${RX1} ${BY}l${DX} ${-DY}v26l${-DX} ${DY}z" fill="url(#fs${id})" opacity=".9"/>
    <rect x="6" y="${BY}" width="${RX1 - 6}" height="${BB - BY}" rx="2" fill="url(#fb${id})"/>
    <path d="M6 ${BY + .5}h${RX1 - 6}" stroke="#fff" stroke-opacity=".15"/>
    <circle cx="15" cy="${BY + 10}" r="2.2" fill="#000" stroke="#777" stroke-width=".5"/>${T(9, BY + 20, 2.6, "PHONES")}
    <path d="M24 ${BY + 7}h16l-1.5 6h-13z" fill="#111" stroke="#888" stroke-width=".5"/>${T(23, BY + 20, 2.6, "JOY STICK 1")}
    <rect x="43" y="${BY + 5}" width="6" height="11" rx="1" fill="${lever}" stroke="#000" stroke-opacity=".4"/>${T(41, BY + 4, 2.4, "POWER")}
    <circle cx="${RX0 + 10}" cy="${BY + 11}" r="4.6" fill="#141416" stroke="#555" stroke-width=".6"/><path d="M${RX0 + 10} ${BY + 7}v3" stroke="#888" stroke-width=".8"/>
    <circle cx="${RX0 + 25}" cy="${BY + 11}" r="4.6" fill="#0b0b0c" stroke="#555" stroke-width=".6"/>${pins.map(([x, y]) => `<circle cx="${RX0 + 25 + x}" cy="${BY + 11 + y}" r=".5" fill="#999"/>`).join("")}
    <circle cx="${RX0 + 40}" cy="${BY + 11}" r="4.6" fill="#0b0b0c" stroke="#555" stroke-width=".6"/>
    ${T(RX0 + 4, BY + 21, 2.6, "VOLUME")}${T(RX0 + 19, BY + 21, 2.6, "KEYBOARD")}${T(RX0 + 36, BY + 21, 2.6, "MOUSE")}
    <!-- 오른쪽(넓은) 탑: 옆면 · 윗면 · 앞면 -->
    <path d="M${RX1} ${TOP - 2}l${DX} ${-DY}v${H + 2}l${-DX} ${DY}z" fill="url(#fs${id})"/>
    ${[0, 1, 2].map(i => `<path d="M${RX1 + 22} ${TOP + 88 + i * 4}l26 -8" stroke="${c.t}" stroke-opacity=".18" stroke-width=".7"/>`).join("")}
    <path d="M${RX0} ${TOP - 2}h${RX1 - RX0}l${DX} ${-DY}h${-(RX1 - RX0)}z" fill="url(#ft${id})"/>
    <rect x="${RX0}" y="${TOP - 2}" width="${RX1 - RX0}" height="${H + 2}" fill="url(#fa${id})"/>
    <rect x="${RX0}" y="${TOP - 2}" width="${RX1 - RX0}" height="${H + 2}" fill="url(#fv${id})"/>
    ${panel}
    <text x="${RX0 + 26}" y="${BY - 9}" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="5" fill="${c.t}" letter-spacing=".4">SHARP</text>
    <!-- 왼쪽(좁은) 탑: 두 탑 사이 틈 · 윗면 · 앞면 -->
    <rect x="${LX1}" y="${TOP + 2}" width="${RX0 - LX1}" height="${H - 2}" fill="#000" opacity=".7"/>
    <path d="M${LX0} ${TOP + 3}h${LX1 - LX0}l4 -3h${-(LX1 - LX0)}z" fill="url(#ft${id})"/>
    <path d="M${LX0} ${TOP + 7}q0 -4 4 -4h${LX1 - LX0 - 4}v${H - 3}h${-(LX1 - LX0)}z" fill="url(#fa${id})"/>
    <rect x="${LX0}" y="${TOP + 3}" width="${LX1 - LX0}" height="${H - 3}" fill="url(#fv${id})"/>
    <rect x="${LX0}" y="${TOP + 6}" width="1.2" height="${H - 8}" fill="#fff" opacity=".14"/>
    <g transform="translate(${LX0 + 20} ${TOP + 34})">
      <text x="-13" y="0" font-family="Times New Roman,serif" font-weight="700" font-size="11" fill="${c.logo}" transform="skewX(-12)">X</text>
      <text x="-5" y="-.3" font-family="Arial,Helvetica" font-style="italic" font-weight="700" font-size="7" fill="${c.logo}">68000</text>
      <path d="M-13 1.4h27" stroke="${c.logo}" stroke-width=".5"/>
      <text x="0" y="5.2" text-anchor="middle" font-family="Arial" font-size="2.3" fill="${c.t}" letter-spacing=".2">PERSONAL WORKSTATION</text>
      ${c.name ? `<text x="0" y="12" text-anchor="middle" font-family="${nameFont}" font-weight="700" font-size="${kind === "compact" ? 5 : 6.5}" fill="${light ? "#d8322e" : c.t}">${c.name}</text>` : ""}
    </g>
    ${T(s1 + .2, slotTop - 10, 3.4, "0")}${T(s2 + .2, slotTop - 10, 3.4, "1")}
    <rect class="acc" x="${s1 + .3}" y="${slotTop - 17}" width="1.6" height="1.6" rx=".8" fill="#300"/><rect x="${s2 + .3}" y="${slotTop - 17}" width="1.6" height="1.6" rx=".8" fill="#300"/>
    <rect x="${s1}" y="${slotTop}" width="2.6" height="${slotH}" rx="1" fill="#050506"/><rect x="${s2}" y="${slotTop}" width="2.6" height="${slotH}" rx="1" fill="#050506"/>
    <!-- 턱: 아래 앞면이 한 단 나오고, 그 위에 크림색 꺼내기 손잡이 -->
    <path d="M${LX0} ${lip}h${LX1 - LX0}v${BY - lip}h${-(LX1 - LX0)}z" fill="url(#fa${id})"/>
    <path d="M${LX0} ${lip}h${LX1 - LX0}v${BY - lip}h${-(LX1 - LX0)}z" fill="url(#fl${id})"/>
    <path d="M${LX0} ${lip}h${LX1 - LX0}" stroke="#000" stroke-opacity=".55" stroke-width="1.2"/>
    <path d="M${LX0} ${lip + 1}h${LX1 - LX0}" stroke="#fff" stroke-opacity=".3" stroke-width=".6"/>
    <rect x="${s1}" y="${lip}" width="2.6" height="${slotTop + slotH - lip}" fill="#050506"/><rect x="${s2}" y="${lip}" width="2.6" height="${slotTop + slotH - lip}" fill="#050506"/>
    ${lever2(s1 + 1.3)}${lever2(s2 + 1.3)}
    <rect x="${s1}" y="${BY - 11}" width="2.4" height="4" rx=".6" fill="#111" stroke="#666" stroke-width=".3"/><rect x="${s2}" y="${BY - 11}" width="2.4" height="4" rx=".6" fill="#111" stroke="#666" stroke-width=".3"/>
    ${T(LX0 + 20, BY - 3.5, 2.6, "EJECT", `text-anchor="middle"`)}`,
      slot: {x: s1 - 2, y: slotTop, w: 7, h: slotH}};
  }

  // X68000 키보드(앞쪽에 마우스 단자·LED 줄, 오른쪽 숫자판) — 400×90
  function keyboard(kind){
    const id = ++uid, c = COL[kind] || COL.x68k, light = kind === "ace" || kind === "compact";
    const k1 = light ? "#e6e7ea" : "#3a3b40", k2 = light ? "#b9bbc0" : "#1b1c1f", body = light ? "#c9cbcf" : "#2a2b2f";
    let keys = "";
    for (let r = 0; r < 5; r++){ const n = 14 - (r === 4 ? 6 : 0), x0 = 22 + r * 4; for (let i = 0; i < n; i++) keys += `<rect x="${x0 + i * 17}" y="${20 + r * 12}" width="15" height="10" rx="1.5" fill="url(#kk${id})"/>`; }
    keys += `<rect x="95" y="68" width="110" height="10" rx="1.5" fill="url(#kk${id})"/>`;
    for (let r = 0; r < 5; r++) for (let i = 0; i < 4; i++) keys += `<rect x="${300 + i * 16}" y="${20 + r * 12}" width="14" height="10" rx="1.5" fill="url(#kk${id})"/>`;
    for (let i = 0; i < 10; i++) keys += `<rect x="${24 + i * 25}" y="8" width="22" height="7" rx="1.2" fill="${light ? "#9ea0a6" : "#55575d"}"/>`;
    return `<svg viewBox="0 0 400 90" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="kk${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${k1}"/><stop offset="1" stop-color="${k2}"/></linearGradient></defs>
      <path d="M6 4h388l4 80h-396z" fill="${body}" stroke="#000" stroke-opacity=".6"/>${keys}
      <rect x="268" y="22" width="22" height="22" rx="2" fill="${k2}"/><text x="370" y="86" font-family="Arial Black" font-size="6" fill="${c.t}" opacity=".7">X68000</text></svg>`;
  }

  function console_(kind){
    const id = ++uid, t = tower(kind, id);
    return {svg: `<svg viewBox="0 0 170 290" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${t.svg}</svg>`, slot: t.slot};
  }
  // 진열장(400×170): 본체를 오른쪽에 세우고 앞에 키보드 · 모니터 대신 마우스
  function showcase(kind){
    const id = ++uid, t = tower(kind || "x68k", id);
    return `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g transform="translate(232 0) scale(.586)">${t.svg}</g>
      <g transform="translate(10 112) scale(.56 .56)">${keyboard(kind || "x68k").replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g>
      <ellipse cx="200" cy="164" rx="16" ry="5" fill="#000" opacity=".4"/><path d="M190 150q10 -10 20 0v8q-10 6 -20 0z" fill="#2a2b2f" stroke="#000"/></svg>`;
  }

  /* ---- 소품 (각 .item 칸 크기에 맞춘 viewBox) ---- */
  const img = (art, x, y, w, h, extra) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" ${extra || ""}/>` : "";
  function prop(k, art){
    const id = ++uid;
    switch (k){
      case "disks":   // 5.25인치 2HD 디스크 통(뚜껑 열림) + 앞에 놓인 디스크 한 장(라벨 = 상자 그림)
        return `<svg viewBox="0 0 130 100"><defs><clipPath id="d${id}"><rect x="58" y="44" width="38" height="20"/></clipPath></defs>
          <path d="M8 30h86l10 -10v58l-10 10h-86z" fill="#3b6fd0" opacity=".35" stroke="#1d3d7a"/>
          ${[0, 1, 2, 3, 4].map(i => `<rect x="${14 + i * 6}" y="${14 + i}" width="70" height="56" rx="1" fill="#141416" stroke="#333" transform="rotate(${-6 + i * 2} 50 60)"/>`).join("")}
          <rect x="8" y="48" width="86" height="40" fill="#5b8be6" opacity=".55" stroke="#1d3d7a"/>
          <g transform="translate(18 0) rotate(8 80 70)"><rect x="50" y="40" width="58" height="58" rx="1.5" fill="#111" stroke="#444"/><circle cx="79" cy="74" r="7" fill="#2a2a2d"/><circle cx="79" cy="74" r="3" fill="#000"/><rect x="76" y="83" width="6" height="13" rx="2" fill="#000"/>
          <rect x="58" y="44" width="38" height="20" fill="#fff"/>${img(art, 58, 44, 38, 20, `clip-path="url(#d${id})"`)}<text x="104" y="96" font-family="Arial" font-size="5" fill="#bbb" text-anchor="end">2HD</text></g></svg>`;
      case "ohx":     // 『Oh!X』 잡지 — 표지 그림 자리에 그해 상자 그림
        return `<svg viewBox="0 0 110 140"><rect x="6" y="6" width="96" height="128" fill="#f4f1ea" stroke="#999"/>${img(art, 12, 32, 84, 78)}
          <rect x="6" y="6" width="96" height="26" fill="#d2232a"/><text x="54" y="26" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="20" fill="#fff">Oh!X</text>
          <text x="54" y="124" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#222">X68000 · X1 · 特集</text></svg>`;
      case "mouse":   // X68000 마우스 + 트랙볼
        return `<svg viewBox="0 0 120 80"><path d="M20 70q-14 -4 -12 -24q2 -26 24 -28q22 2 24 28q2 20 -12 24z" fill="#2a2b2f" stroke="#000"/><path d="M32 18v22M14 40h36" stroke="#000" stroke-width="1.5"/>
          <path d="M44 20q30 -18 60 6" fill="none" stroke="#111" stroke-width="2"/><rect x="70" y="40" width="44" height="34" rx="8" fill="#3a3b40" stroke="#000"/><circle cx="92" cy="56" r="11" fill="#b8202a"/><circle cx="89" cy="52" r="3" fill="#fff" opacity=".5"/></svg>`;
      case "cyber":   // 사이버 스틱 — 아날로그 조이스틱(애프터 버너 II)
        return `<svg viewBox="0 0 130 120"><path d="M10 96h90l20 -14v14l-20 16h-90z" fill="#1c1d20"/><rect x="10" y="80" width="90" height="30" rx="3" fill="#2f3035" stroke="#000"/>
          <rect x="46" y="22" width="16" height="60" rx="7" fill="#26272b" stroke="#000"/><path d="M42 10q12 -8 24 0v24h-24z" fill="#3a3b40" stroke="#000"/><circle cx="54" cy="16" r="3" fill="#d22"/>
          <rect x="74" y="66" width="20" height="10" rx="2" fill="#555"/><text x="56" y="104" text-anchor="middle" font-family="Arial Black" font-size="8" fill="#ddd">CYBER STICK</text></svg>`;
      case "midi":    // MIDI 음원 모듈(사운드 캔버스 SC-55 같은 하프랙)
        return `<svg viewBox="0 0 150 60"><rect x="4" y="10" width="142" height="40" rx="3" fill="#2a2b2f" stroke="#000"/><rect x="12" y="18" width="56" height="20" fill="#2e4a2a"/><text x="16" y="31" font-family="monospace" font-size="8" fill="#9f6">GS  Vol 100</text>
          <circle cx="86" cy="28" r="7" fill="#444" stroke="#000"/>${[0, 1, 2, 3].map(i => `<rect x="${100 + i * 10}" y="22" width="7" height="10" rx="1" fill="#888"/>`).join("")}<text x="74" y="46" font-family="Arial" font-size="5" fill="#aaa">SOUND Canvas</text></svg>`;
      case "trans":   // 강압기(220V → 100V)
        return `<svg viewBox="0 0 110 76"><rect x="10" y="16" width="80" height="54" rx="5" fill="#e9e3d2" stroke="#7a7262"/><rect x="18" y="26" width="64" height="20" rx="2" fill="#c8bfa8"/><text x="50" y="40" text-anchor="middle" font-family="Arial Black" font-size="9" fill="#444">220V→100V</text>
          <circle cx="30" cy="58" r="4" fill="#333"/><circle cx="46" cy="58" r="4" fill="#333"/><rect x="62" y="52" width="16" height="10" rx="2" fill="#c22"/><path d="M90 40q16 0 16 20" stroke="#222" stroke-width="3" fill="none"/></svg>`;
      case "stick":   // 6버튼 파이터 스틱
        return `<svg viewBox="0 0 160 90"><path d="M8 40h140l8 30h-156z" fill="#1d1e22"/><rect x="8" y="22" width="140" height="22" rx="4" fill="#2b2c31" stroke="#000"/>
          <rect x="30" y="2" width="6" height="28" fill="#222"/><circle cx="33" cy="6" r="8" fill="#d22"/>${[0, 1, 2].map(i => `<circle cx="${72 + i * 20}" cy="${28 - i * 3}" r="6" fill="${["#e33", "#ec3", "#36e"][i]}"/><circle cx="${74 + i * 20}" cy="${40 - i * 3}" r="6" fill="${["#e33", "#ec3", "#36e"][i]}"/>`).join("")}
          <text x="80" y="64" text-anchor="middle" font-family="Arial Black" font-size="7" fill="#ffd34d">CAPCOM POWER STICK FIGHTER</text></svg>`;
      case "manual":  // Human68k 시스템 디스크와 설명서
        return `<svg viewBox="0 0 110 80"><rect x="6" y="10" width="70" height="62" fill="#f6f2e8" stroke="#888" transform="rotate(-6 40 40)"/><text x="40" y="40" text-anchor="middle" font-family="Arial Black" font-size="9" fill="#222" transform="rotate(-6 40 40)">Human68k</text>
          <text x="40" y="52" text-anchor="middle" font-family="Arial" font-size="6" fill="#555" transform="rotate(-6 40 40)">ユーザーズマニュアル</text>
          <rect x="56" y="24" width="50" height="50" rx="1" fill="#141416" stroke="#444" transform="rotate(10 80 50)"/><rect x="62" y="28" width="36" height="14" fill="#e8e8e8" transform="rotate(10 80 50)"/><text x="80" y="38" text-anchor="middle" font-family="Arial" font-size="5" fill="#222" transform="rotate(10 80 50)">SYSTEM</text></svg>`;
    }
    return "";
  }

  window.X68K_RENDER = {console: console_, pad: keyboard, prop, showcase};
})();
