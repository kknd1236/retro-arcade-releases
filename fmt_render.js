/* 내집 오락실 · FM TOWNS — 본체·키보드·패드·소품을 실물처럼 그리는 SVG (그림 파일 없이 코드로)
   FMT_RENDER.console(kind) → {svg, slot:{x,y,w,h}}  (좌표는 170×290 그림 기준 = 방의 .machine 크기. slot 은 CD-ROM 트레이 틈)
   FMT_RENDER.showcase(kind) → 400×170 진열장 그림(본체 + 키보드 + 마우스)
   kind: m1(1989 첫 모델 Model 1·2, 밝은 회색) · towns2(1991 FM TOWNS II) · hr(1992 고급형) · fresh(1994 가정용 FRESH, 검정) · marty(1993 게임기 FM TOWNS 마티)
   실물 모양: 세워 두는 본체 앞면 맨 위에 CD-ROM 트레이(꺼내기 단추·접근 표시등), 그 아래 「FM TOWNS」 이름판,
   아래쪽에 3.5인치 플로피 드라이브 두 대, 맨 아래 전원 단추·헤드폰·음량. 마티는 눕힌 상자 앞에 CD 트레이와 플로피 하나. */
(() => {
  "use strict";
  let uid = 0;
  const COL = {
    m1:     {a: "#e3e1da", b: "#c9c6bd", c: "#a9a69d", t: "#4a4a4e", d: "#2a2b2f", name: "",        accent: "#d8322e"},
    towns2: {a: "#d9d9d6", b: "#bdbdb9", c: "#9c9c98", t: "#45464a", d: "#26272b", name: "II",      accent: "#2a6fd8"},
    hr:     {a: "#9fa2a8", b: "#80838a", c: "#64676d", t: "#f0f0f2", d: "#1c1d20", name: "II HR",   accent: "#e8b030"},
    fresh:  {a: "#3a3c42", b: "#26282d", c: "#17181b", t: "#e6e8ec", d: "#0c0c0e", name: "II FRESH", accent: "#2ac4b8"},
    marty:  {a: "#e6e4de", b: "#cbc8c0", c: "#aaa79f", t: "#4a4a4e", d: "#2a2b2f", name: "Marty",   accent: "#d8322e"},
  };
  // 「TOWNS」 다섯 글자에 저마다 색 — 이름판 그림(실물 로고를 본뜬 것이 아니라 이 방의 그림)
  const RAINBOW = ["#d8322e", "#f0a020", "#3aa84a", "#2a6fd8", "#8a4ad0"];
  const logo = (x, y, s, c, anchor) => {
    const w = s * 3.3;
    const x0 = anchor === "middle" ? x - w / 2 : x;
    return `<text x="${x0}" y="${y}" font-family="Arial Black,Arial" font-weight="900" font-size="${s * .62}" fill="${c.t}" letter-spacing=".3">FM</text>` +
      [..."TOWNS"].map((ch, i) => `<text x="${x0 + s * 1.05 + i * s * .46}" y="${y}" font-family="Arial Black,Arial" font-weight="900" font-size="${s * .62}" fill="${RAINBOW[i]}">${ch}</text>`).join("");
  };

  function tower(kind, id){
    const c = COL[kind] || COL.m1, dark = kind === "fresh" || kind === "hr";
    const X0 = 22, X1 = 108, TOP = 22, BOT = 272, DX = 46, DY = 15;   // 앞면 · 깊이
    const W = X1 - X0;
    const T = (x, y, s, txt, o) => `<text x="${x}" y="${y}" font-family="Arial,Helvetica" font-size="${s}" fill="${c.t}" ${o || ""}>${txt}</text>`;
    const trayY = TOP + 22, trayH = 15;
    const fdd = y => `
      <rect x="${X0 + 8}" y="${y}" width="${W - 16}" height="16" rx="1.5" fill="url(#fp${id})" stroke="#000" stroke-opacity=".35" stroke-width=".6"/>
      <rect x="${X0 + 14}" y="${y + 6}" width="${W - 40}" height="3.2" rx="1" fill="#050506"/>
      <rect x="${X1 - 22}" y="${y + 4.5}" width="10" height="6" rx="1" fill="${c.b}" stroke="#000" stroke-opacity=".4" stroke-width=".5"/>
      <rect class="acc" x="${X0 + 14}" y="${y + 11.5}" width="4" height="1.6" fill="#300"/>${T(X0 + 21, y + 13.3, 2.6, "3.5\" FDD")}`;
    return {svg: `
    <defs>
      <linearGradient id="fa${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c.a}"/><stop offset=".6" stop-color="${c.a}"/><stop offset="1" stop-color="${c.b}"/></linearGradient>
      <linearGradient id="fv${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient>
      <linearGradient id="fs${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c.b}"/><stop offset="1" stop-color="${c.c}"/></linearGradient>
      <linearGradient id="ft${id}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="${c.a}"/><stop offset="1" stop-color="${c.b}"/></linearGradient>
      <linearGradient id="fp${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dark ? "#2c2e33" : "#d2cfc7"}"/><stop offset="1" stop-color="${dark ? "#15161a" : "#b4b1a8"}"/></linearGradient>
      <linearGradient id="fr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dark ? "#202226" : "#bdb9b0"}"/><stop offset="1" stop-color="${dark ? "#0d0e10" : "#8f8b82"}"/></linearGradient>
      <filter id="bl${id}" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="5"/></filter>
    </defs>
    <ellipse cx="90" cy="280" rx="82" ry="8" fill="#000" opacity=".55" filter="url(#bl${id})"/>
    <!-- 옆면 · 윗면 -->
    <path d="M${X1} ${TOP}l${DX} ${-DY}v${BOT - TOP}l${-DX} ${DY}z" fill="url(#fs${id})"/>
    ${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${X1 + 14} ${TOP + 150 + i * 5}l22 -7" stroke="${c.t}" stroke-opacity=".16" stroke-width=".8"/>`).join("")}
    <path d="M${X0} ${TOP}h${W}l${DX} ${-DY}h${-W}z" fill="url(#ft${id})"/>
    <!-- 앞면 -->
    <rect x="${X0}" y="${TOP}" width="${W}" height="${BOT - TOP}" rx="2" fill="url(#fa${id})"/>
    <rect x="${X0}" y="${TOP}" width="${W}" height="${BOT - TOP}" rx="2" fill="url(#fv${id})"/>
    <path d="M${X0 + .6} ${TOP + 2}v${BOT - TOP - 4}" stroke="#fff" stroke-opacity=".25"/>
    <!-- CD-ROM 드라이브: 베젤 · 트레이(.tray 가 꺼냈다 넣었다) · 꺼내기 단추 · 접근 표시등 -->
    <rect x="${X0 + 5}" y="${trayY - 6}" width="${W - 10}" height="${trayH + 12}" rx="2" fill="url(#fr${id})" stroke="#000" stroke-opacity=".4" stroke-width=".6"/>
    <g class="tray"><rect x="${X0 + 9}" y="${trayY}" width="${W - 18}" height="${trayH}" rx="1" fill="${dark ? "#2a2c31" : "#cfccc4"}" stroke="#000" stroke-opacity=".5" stroke-width=".6"/>
      <path d="M${X0 + 9} ${trayY + 4}h${W - 18}" stroke="#000" stroke-opacity=".25" stroke-width=".6"/>${T(X0 + 13, trayY + 11, 3.4, "CD-ROM", `font-weight="700"`)}</g>
    <circle cx="${X1 - 15}" cy="${trayY + trayH / 2}" r="3" fill="${c.b}" stroke="#000" stroke-opacity=".5" stroke-width=".6"/>
    <rect class="acc" x="${X1 - 26}" y="${trayY + trayH / 2 - .8}" width="4" height="1.6" fill="#300"/>
    <!-- 이름판 -->
    <g>${logo(X0 + W / 2, TOP + 74, 22, c, "middle")}</g>
    ${c.name ? `<text x="${X0 + W / 2}" y="${TOP + 86}" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="7" fill="${c.accent}" letter-spacing=".6">${c.name}</text>` : ""}
    <path d="M${X0 + 14} ${TOP + 94}h${W - 28}" stroke="${c.accent}" stroke-width="1.4" opacity=".85"/>
    ${T(X0 + W / 2, TOP + 104, 2.8, "32BIT · CD-ROM · 32768 COLORS", `text-anchor="middle" letter-spacing=".2"`)}
    <!-- 3.5인치 플로피 두 대 -->
    ${fdd(TOP + 136)}${fdd(TOP + 160)}
    <!-- 아래: 전원 · 리셋 · 헤드폰 · 음량 · FUJITSU -->
    <path d="M${X0 + 4} ${BOT - 50}h${W - 8}" stroke="#000" stroke-opacity=".25"/>
    <rect x="${X0 + 10}" y="${BOT - 40}" width="15" height="10" rx="2" fill="${c.accent}" stroke="#000" stroke-opacity=".4"/>${T(X0 + 10, BOT - 43, 2.6, "POWER")}
    <circle class="led" cx="${X0 + 32}" cy="${BOT - 35}" r="1.4" fill="#4dff4d"/>
    <rect x="${X0 + 40}" y="${BOT - 38}" width="7" height="6" rx="1" fill="${c.b}" stroke="#000" stroke-opacity=".4" stroke-width=".5"/>${T(X0 + 38, BOT - 41, 2.4, "RESET")}
    <circle cx="${X1 - 26}" cy="${BOT - 35}" r="3" fill="#0b0b0c" stroke="#777" stroke-width=".5"/>${T(X1 - 32, BOT - 41, 2.4, "PHONES")}
    <circle cx="${X1 - 13}" cy="${BOT - 35}" r="4" fill="${c.b}" stroke="#000" stroke-opacity=".5" stroke-width=".6"/><path d="M${X1 - 13} ${BOT - 39}v3" stroke="#000" stroke-width=".8"/>
    ${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="${X0 + 12 + i * 10}" y="${BOT - 22}" width="6" height="10" rx="1" fill="#000" opacity=".22"/>`).join("")}
    <text x="${X0 + W / 2}" y="${BOT - 4}" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="5.5" fill="${c.t}" letter-spacing="1">FUJITSU</text>`,
      slot: {x: X0 + 9, y: trayY, w: W - 18, h: trayH}};
  }

  // FM TOWNS 마티(1993) — 눕힌 상자: 앞면 왼쪽에 CD 트레이, 오른쪽에 플로피 하나, 아래 패드 단자 둘
  function marty(id){
    const c = COL.marty;
    const X0 = 8, X1 = 150, TOP = 168, BOT = 262, DX = 14, DY = 22, W = X1 - X0;
    const T = (x, y, s, txt, o) => `<text x="${x}" y="${y}" font-family="Arial,Helvetica" font-size="${s}" fill="${c.t}" ${o || ""}>${txt}</text>`;
    const trayY = TOP + 26, trayH = 13;
    return {svg: `
    <defs>
      <linearGradient id="fa${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.a}"/><stop offset="1" stop-color="${c.b}"/></linearGradient>
      <linearGradient id="ft${id}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${c.a}"/><stop offset="1" stop-color="#f4f2ec"/></linearGradient>
      <linearGradient id="fs${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c.b}"/><stop offset="1" stop-color="${c.c}"/></linearGradient>
      <filter id="bl${id}" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="5"/></filter>
    </defs>
    <ellipse cx="88" cy="270" rx="82" ry="8" fill="#000" opacity=".55" filter="url(#bl${id})"/>
    <path d="M${X0} ${TOP}l${DX} ${-DY}h${W}l${-DX} ${DY}z" fill="url(#ft${id})"/>
    <path d="M${X0 + 30} ${TOP - 6}l${DX * .6} ${-DY * .6}h${W - 70}l${-DX * .6} ${DY * .6}z" fill="#000" opacity=".08"/>
    <path d="M${X1} ${TOP}l${DX} ${-DY}v${BOT - TOP}l${-DX} ${DY}z" fill="url(#fs${id})"/>
    <rect x="${X0}" y="${TOP}" width="${W}" height="${BOT - TOP}" rx="3" fill="url(#fa${id})"/>
    <path d="M${X0 + 2} ${TOP + .6}h${W - 4}" stroke="#fff" stroke-opacity=".6"/>
    <g>${logo(X0 + 8, TOP + 15, 14, c)}</g>
    <text x="${X0 + 64}" y="${TOP + 15}" font-family="Times New Roman,serif" font-style="italic" font-weight="700" font-size="11" fill="${c.accent}">Marty</text>
    <rect x="${X0 + 6}" y="${trayY - 5}" width="86" height="${trayH + 10}" rx="2" fill="#bdb9b0" stroke="#000" stroke-opacity=".35" stroke-width=".6"/>
    <g class="tray"><rect x="${X0 + 10}" y="${trayY}" width="70" height="${trayH}" rx="1" fill="#d6d3cb" stroke="#000" stroke-opacity=".45" stroke-width=".6"/>${T(X0 + 14, trayY + 9, 3.2, "CD-ROM", `font-weight="700"`)}</g>
    <circle cx="${X0 + 85}" cy="${trayY + trayH / 2}" r="2.6" fill="${c.b}" stroke="#000" stroke-opacity=".5" stroke-width=".5"/>
    <rect class="acc" x="${X0 + 72}" y="${trayY - 3.5}" width="4" height="1.4" fill="#300"/>
    <rect x="${X0 + 98}" y="${trayY - 2}" width="40" height="12" rx="1.5" fill="#c4c0b7" stroke="#000" stroke-opacity=".35" stroke-width=".5"/>
    <rect x="${X0 + 102}" y="${trayY + 2.5}" width="26" height="2.6" rx="1" fill="#050506"/>${T(X0 + 102, trayY + 17, 2.6, "3.5\" FDD")}
    <rect x="${X0 + 10}" y="${BOT - 26}" width="16" height="9" rx="2" fill="${c.accent}" stroke="#000" stroke-opacity=".4"/>${T(X0 + 10, BOT - 29, 2.6, "POWER")}
    <circle class="led" cx="${X0 + 32}" cy="${BOT - 21.5}" r="1.3" fill="#4dff4d"/>
    ${[0, 1].map(i => `<rect x="${X0 + 52 + i * 22}" y="${BOT - 26}" width="16" height="8" rx="2" fill="#2a2b2f" stroke="#777" stroke-width=".5"/>${T(X0 + 54 + i * 22, BOT - 13, 2.6, "PAD " + (i + 1))}`).join("")}
    <text x="${X1 - 8}" y="${BOT - 8}" text-anchor="end" font-family="Arial Black,Arial" font-weight="900" font-size="5" fill="${c.t}" letter-spacing="1">FUJITSU</text>`,
      slot: {x: X0 + 10, y: trayY, w: 70, h: trayH}};
  }

  // 키보드(1989~ 일본어 배열, 오른쪽 숫자판) — 400×90. 마티는 키보드 대신 2버튼 패드
  function keyboard(kind){
    const id = ++uid, c = COL[kind] || COL.m1, dark = kind === "fresh" || kind === "hr";
    if (kind === "marty") return pad_(id);
    const k1 = dark ? "#3a3c42" : "#efede6", k2 = dark ? "#1b1c1f" : "#c6c3ba", body = dark ? "#2a2c31" : "#d6d3cb";
    let keys = "";
    for (let r = 0; r < 5; r++){ const n = 14 - (r === 4 ? 6 : 0), x0 = 22 + r * 4; for (let i = 0; i < n; i++) keys += `<rect x="${x0 + i * 17}" y="${20 + r * 12}" width="15" height="10" rx="1.5" fill="url(#kk${id})"/>`; }
    keys += `<rect x="95" y="68" width="110" height="10" rx="1.5" fill="url(#kk${id})"/>`;
    for (let r = 0; r < 5; r++) for (let i = 0; i < 4; i++) keys += `<rect x="${300 + i * 16}" y="${20 + r * 12}" width="14" height="10" rx="1.5" fill="url(#kk${id})"/>`;
    for (let i = 0; i < 12; i++) keys += `<rect x="${24 + i * 21}" y="8" width="18" height="7" rx="1.2" fill="${dark ? "#55575d" : "#a9a69d"}"/>`;
    return `<svg viewBox="0 0 400 90" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="kk${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${k1}"/><stop offset="1" stop-color="${k2}"/></linearGradient></defs>
      <path d="M6 4h388l4 80h-396z" fill="${body}" stroke="#000" stroke-opacity=".6"/>${keys}
      <rect x="270" y="22" width="20" height="22" rx="2" fill="${k2}"/><g opacity=".85">${logo(330, 86, 10, c)}</g></svg>`;
  }
  function pad_(id){
    return `<svg viewBox="0 0 400 90" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="pp${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eeece6"/><stop offset="1" stop-color="#bcb8ae"/></linearGradient></defs>
      <path d="M150 74q-150 30 -40 -40" stroke="#222" stroke-width="2" fill="none"/>
      <rect x="120" y="14" width="200" height="66" rx="30" fill="url(#pp${id})" stroke="#555"/>
      <path d="M152 38h12v-12h12v12h12v12h-12v12h-12v-12h-12z" fill="#2a2b2f"/>
      <circle cx="270" cy="52" r="10" fill="#d8322e" stroke="#7a1010"/><circle cx="294" cy="40" r="10" fill="#2a6fd8" stroke="#0a3a7a"/>
      <rect x="204" y="56" width="16" height="6" rx="3" fill="#555"/><rect x="226" y="56" width="16" height="6" rx="3" fill="#555"/>
      <text x="212" y="70" text-anchor="middle" font-family="Arial" font-size="5" fill="#444">SELECT</text><text x="234" y="70" text-anchor="middle" font-family="Arial" font-size="5" fill="#444">RUN</text>
      <text x="220" y="30" text-anchor="middle" font-family="Times New Roman,serif" font-style="italic" font-weight="700" font-size="11" fill="#d8322e">Marty</text></svg>`;
  }

  function console_(kind){
    const id = ++uid, t = kind === "marty" ? marty(id) : tower(kind, id);
    return {svg: `<svg viewBox="0 0 170 290" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${t.svg}</svg>`, slot: t.slot};
  }
  // 진열장(400×170): 본체를 오른쪽에 세우고 앞에 키보드 · 마우스
  function showcase(kind){
    kind = kind || "m1";
    const id = ++uid, t = tower(kind === "marty" ? "m1" : kind, id);
    return `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g transform="translate(236 2) scale(.576)">${t.svg}</g>
      <g transform="translate(10 112) scale(.56 .56)">${keyboard(kind === "marty" ? "m1" : kind).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g>
      <ellipse cx="206" cy="164" rx="16" ry="5" fill="#000" opacity=".4"/><path d="M196 150q10 -10 20 0v8q-10 6 -20 0z" fill="#d6d3cb" stroke="#555"/><path d="M206 142v10" stroke="#555"/></svg>`;
  }

  /* ---- 소품 (각 .item 칸 크기에 맞춘 viewBox) ---- */
  const img = (art, x, y, w, h, extra) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" ${extra || ""}/>` : "";
  function prop(k, art){
    const id = ++uid;
    switch (k){
      case "cds":     // CD 케이스 더미 — 맨 위 케이스 표지 = 그해 상자 그림, 옆에 꺼낸 CD 한 장
        return `<svg viewBox="0 0 130 100"><defs><clipPath id="c${id}"><rect x="40" y="30" width="56" height="50"/></clipPath>
            <linearGradient id="cg${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8e8ee"/><stop offset=".3" stop-color="#a8d8ff"/><stop offset=".55" stop-color="#f6c4ee"/><stop offset=".8" stop-color="#fff0a8"/><stop offset="1" stop-color="#d8d8de"/></linearGradient></defs>
          ${[0, 1, 2].map(i => `<rect x="${30 + i * 2}" y="${50 - i * 8}" width="66" height="44" rx="1.5" fill="#1a1b1f" stroke="#555" transform="rotate(${-4 + i * 3} 64 70)"/>`).join("")}
          <rect x="36" y="26" width="64" height="58" rx="1.5" fill="#cfd3da" stroke="#777"/><rect x="40" y="30" width="56" height="50" fill="#fff"/>${img(art, 40, 30, 56, 50, `clip-path="url(#c${id})"`)}
          <rect x="36" y="26" width="7" height="58" fill="#000" opacity=".25"/><path d="M44 27h54" stroke="#fff" stroke-opacity=".6"/>
          <circle cx="26" cy="74" r="20" fill="url(#cg${id})" stroke="#999" stroke-width=".6"/><circle cx="26" cy="74" r="5" fill="#ddd" stroke="#aaa"/><circle cx="26" cy="74" r="2" fill="#222"/></svg>`;
      case "mag":     // 잡지 『Oh!FM TOWNS』 — 표지 그림 자리에 그해 상자 그림
        return `<svg viewBox="0 0 110 140"><rect x="6" y="6" width="96" height="128" fill="#f4f1ea" stroke="#999"/>${img(art, 12, 36, 84, 74)}
          <rect x="6" y="6" width="96" height="30" fill="#1a4ab0"/><text x="54" y="22" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="13" fill="#fff">Oh!FM</text>
          <text x="54" y="32" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="8" fill="#ffd34d" letter-spacing="1">TOWNS</text>
          <text x="54" y="124" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#222">CD-ROM 特集 · 新作</text></svg>`;
      case "mouse":   // 2버튼 마우스
        return `<svg viewBox="0 0 120 80"><path d="M40 72q-16 -4 -14 -26q2 -26 26 -28q24 2 26 28q2 22 -14 26z" fill="#d6d3cb" stroke="#555"/><path d="M52 18v24M28 42h48" stroke="#777" stroke-width="1.4"/>
          <path d="M52 18q8 -14 30 -12q20 2 30 10" fill="none" stroke="#333" stroke-width="2"/></svg>`;
      case "pad":     // TOWNS 패드(2버튼 + RUN·SELECT)
        return `<svg viewBox="0 0 130 120"><path d="M60 22q-4 -18 30 -20" stroke="#222" stroke-width="2" fill="none"/>
          <rect x="10" y="30" width="110" height="52" rx="24" fill="#d6d3cb" stroke="#555"/><path d="M26 50h9v-9h9v9h9v9h-9v9h-9v-9h-9z" fill="#2a2b2f"/>
          <circle cx="92" cy="62" r="8" fill="#d8322e"/><circle cx="108" cy="50" r="8" fill="#2a6fd8"/><rect x="58" y="62" width="10" height="4" rx="2" fill="#555"/><rect x="72" y="62" width="10" height="4" rx="2" fill="#555"/>
          <text x="65" y="100" text-anchor="middle" font-family="Arial Black" font-size="8" fill="#ddd">TOWNS PAD</text></svg>`;
      case "modem":   // 모뎀 — 후지쯔 해비타트·NIFTY-Serve PC 통신
        return `<svg viewBox="0 0 150 60"><rect x="6" y="16" width="138" height="34" rx="4" fill="#e3e1da" stroke="#777"/>${["HS", "AA", "CD", "OH", "RD", "SD", "TR", "MR"].map((t, i) => `<circle cx="${22 + i * 12}" cy="30" r="2.4" fill="${i === 2 || i === 6 || i === 7 ? "#ff3b22" : "#511"}"/><text x="${22 + i * 12}" y="42" text-anchor="middle" font-family="Arial" font-size="4.2" fill="#444">${t}</text>`).join("")}
          <text x="130" y="28" text-anchor="end" font-family="Arial Black" font-size="5" fill="#444">2400bps</text><path d="M144 34q10 0 6 18" stroke="#222" stroke-width="2" fill="none"/></svg>`;
      case "trans":   // 강압기(220V → 100V)
        return `<svg viewBox="0 0 110 76"><rect x="10" y="16" width="80" height="54" rx="5" fill="#e9e3d2" stroke="#7a7262"/><rect x="18" y="26" width="64" height="20" rx="2" fill="#c8bfa8"/><text x="50" y="40" text-anchor="middle" font-family="Arial Black" font-size="9" fill="#444">220V→100V</text>
          <circle cx="30" cy="58" r="4" fill="#333"/><circle cx="46" cy="58" r="4" fill="#333"/><rect x="62" y="52" width="16" height="10" rx="2" fill="#c22"/><path d="M90 40q16 0 16 20" stroke="#222" stroke-width="3" fill="none"/></svg>`;
      case "manual":  // TOWNS OS 시스템 CD 와 설명서
        return `<svg viewBox="0 0 110 80"><rect x="6" y="10" width="70" height="62" fill="#f6f2e8" stroke="#888" transform="rotate(-6 40 40)"/><text x="40" y="38" text-anchor="middle" font-family="Arial Black" font-size="8" fill="#222" transform="rotate(-6 40 40)">TOWNS OS</text>
          <text x="40" y="50" text-anchor="middle" font-family="Arial" font-size="6" fill="#555" transform="rotate(-6 40 40)">ユーザーズガイド</text>
          <circle cx="82" cy="50" r="24" fill="#d8d8de" stroke="#999"/><circle cx="82" cy="50" r="22" fill="none" stroke="#a8d8ff" stroke-opacity=".7" stroke-width="5"/><circle cx="82" cy="50" r="6" fill="#eee" stroke="#aaa"/><circle cx="82" cy="50" r="2.4" fill="#222"/>
          <text x="82" y="36" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.5" fill="#333">SYSTEM CD</text></svg>`;
    }
    return "";
  }

  window.FMT_RENDER = {console: console_, pad: keyboard, prop, showcase};
})();
