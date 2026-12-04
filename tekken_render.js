/* 내집 오락실 · 철권(TEKKEN) 시리즈 방 — 오락실 기판·스틱·소품을 실물처럼 그리는 SVG (그림 파일 없이 코드로)
   TEKKEN_RENDER.console(kind) → {svg, slot:{x,y,w}}  (400×170. TV 장 위에 놓인 「기판」 — slot 은 게임 카드·디스크가 들어가는 자리)
   TEKKEN_RENDER.pad(kind)     → 240×110 오락실 스틱(레버 + 철권의 네 버튼 1·2·3·4 = 왼손·오른손·왼발·오른발)
   TEKKEN_RENDER.prop(k, art)  → 소품 · TEKKEN_RENDER.showcase() → 입구 진열장(400×170) · TEKKEN_RENDER.board(kind) → 작은 기판 그림
   kind: s11(System 11 · PS1 기반) · s12(System 12) · s246(System 246/256 · PS2 기반) · s357(System 357 · PS3 기반) · s369(System 369) · es3(System ES3 · PC 기반) · ps5(가정용 현세대) */
(() => {
  "use strict";
  let uid = 0;
  const strip = s => s.replace(/^<svg[^>]*>|<\/svg>$/g, "");
  const T = (x, y, s, txt, o) => `<text x="${x}" y="${y}" font-family="Arial,Helvetica" font-size="${s}" ${o || ""}>${txt}</text>`;
  // 기판마다 이름·색·칩 이름(그림 속 작은 글자)
  const KINDS = {
    s11: {type: "pcb", pcb: ["#1c7a45", "#0f4a29"], name: "SYSTEM 11", chip: ["CPU R3000A", "GPU PS1", "SPU C352"], sub: "System 11 · 1994 · PS1 기반 · 철권 1·2"},
    s12: {type: "pcb", pcb: ["#17684a", "#0a3d2b"], name: "SYSTEM 12", chip: ["CPU R3000A 50MHz", "GPU PS1", "SPU C352"], sub: "System 12 · 1996 · System 11 의 CPU 1.5배 · 철권 3·태그"},
    s246: {type: "case", c: ["#3a3b42", "#16171b"], name: "SYSTEM 246", led: "#2b6fd6", chip: "PS2 EE · GS", sub: "System 246/256 · 2001~ · PS2 기반 · 철권 4·5·5 DR"},
    s357: {type: "case", c: ["#2a2b30", "#0c0c0f"], name: "SYSTEM 357", led: "#2b6fd6", chip: "PS3 Cell · RSX", sub: "System 357 · 2007 · PS3 기반 · 철권 6·6 BR"},
    s369: {type: "case", c: ["#2f3036", "#101114"], name: "SYSTEM 369", led: "#ff8a3c", chip: "PS3 슬림급", sub: "System 369 · 2011 · PS3 슬림급 · 태그 토너먼트 2"},
    es3: {type: "pc", name: "SYSTEM ES3", sub: "System ES3 · 2015 · PC 기반 · 철권 7·7 FR"},
    ps5: {type: "ps5", name: "PS5", sub: "가정용 PS5·PC · 2024 · 철권 8"},
  };

  // 기판(초록 판 + 칩): 3/4 시점의 평평한 판. 윗면은 y 60~130, 두께 6
  function pcb(K) {
    const [a, b] = K.pcb, chips = K.chip;
    return `<defs><linearGradient id="pb${++uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
      <ellipse cx="200" cy="152" rx="170" ry="8" fill="#000" opacity=".4"/>
      <path d="M52 150h296l12 -14h-296z" fill="#0b2a1a"/><path d="M360 136v8l-12 6v-14z" fill="#07180f"/>
      <path d="M64 136h296l-24 -76h-296z" fill="url(#pb${uid})" stroke="#052a17" stroke-width="1.2"/>
      <g opacity=".5" stroke="#d8c06a" stroke-width=".8" fill="none"><path d="M96 70h60M110 74h80M120 78h50M300 70h20M310 74h30"/><circle cx="82" cy="70" r="3"/><circle cx="318" cy="130" r="3"/><circle cx="118" cy="130" r="3"/></g>
      <path d="M152 100l-8 -28h56l8 28z" fill="#111" stroke="#444"/>${T(176, 92, 6, chips[0], 'fill="#9a9a9a" text-anchor="middle" transform="skewX(-12)"')}
      <path d="M222 96l-6 -22h44l6 22z" fill="#191a1d" stroke="#444"/>${T(246, 90, 5.4, chips[1], 'fill="#9a9a9a" text-anchor="middle" transform="skewX(-12)"')}
      <path d="M276 108l-5 -17h28l5 17z" fill="#202125" stroke="#444"/>${T(293, 104, 4.6, chips[2], 'fill="#9a9a9a" text-anchor="middle" transform="skewX(-12)"')}
      <path d="M92 126l-4 -14h30l4 14z" fill="#d9d9d4" stroke="#888"/>${T(106, 122, 4.6, "NAMCO", 'fill="#c1272d" font-weight="700" text-anchor="middle" transform="skewX(-12)"')}
      <path d="M100 134h250" stroke="#d9c778" stroke-width="3"/>${T(220, 128, 8, K.name, 'fill="#e9f3e9" font-weight="700" letter-spacing="2" text-anchor="middle" transform="skewX(-18)"')}`;
  }
  // 금속 상자(System 246·357·369): 앞면 + 윗면 + 옆면, 파란(주황) 표시등
  function caseBox(K) {
    const id = ++uid, [a, b] = K.c;
    return `<defs><linearGradient id="cb${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
      <ellipse cx="200" cy="152" rx="176" ry="9" fill="#000" opacity=".45"/>
      <path d="M44 150V92h284v58z" fill="url(#cb${id})" stroke="#000"/>
      <path d="M44 92l40 -32h284l-40 32z" fill="#4a4c54" stroke="#000"/><path d="M328 92l40 -32v58l-40 32z" fill="#17181c" stroke="#000"/>
      <g stroke="#000" stroke-width="1.4" opacity=".7">${Array.from({length: 7}, (_, i) => `<path d="M${60 + i * 12} 128h8"/>`).join("")}</g>
      <rect x="270" y="104" width="44" height="14" rx="2" fill="#0d0d10" stroke="#555"/><circle cx="284" cy="111" r="3" fill="${K.led}"/><circle cx="296" cy="111" r="3" fill="#333"/>
      ${T(60, 112, 14, K.name, 'fill="#e6e8ef" font-weight="900" letter-spacing="2"')}${T(60, 124, 7, K.chip + " · NAMCO", 'fill="#9a9fb0" letter-spacing="1"')}
      <rect x="150" y="62" width="100" height="9" rx="2" fill="#050506" stroke="#666" transform="skewX(-38) translate(56 0)"/>`;
  }
  // PC 기반 기판(ES3): 얇은 검은 PC 상자, 앞에 파란 줄
  function pcBox(K) {
    return `<ellipse cx="200" cy="152" rx="176" ry="9" fill="#000" opacity=".45"/>
      <path d="M50 150V86h270v64z" fill="#1d1e22" stroke="#000"/><path d="M50 86l36 -28h270l-36 28z" fill="#3a3c44" stroke="#000"/><path d="M320 86l36 -28v62l-36 30z" fill="#0f1013" stroke="#000"/>
      <rect x="66" y="98" width="188" height="6" fill="#2b6fd6"/><rect x="66" y="108" width="188" height="3" fill="#2b2d33"/>
      ${T(66, 132, 15, K.name, 'fill="#e6e8ef" font-weight="900" letter-spacing="2"')}${T(66, 143, 7, "Core i5 · Windows Embedded 7 · NAMCO", 'fill="#9a9fb0" letter-spacing="1"')}
      <circle cx="288" cy="108" r="5" fill="#101114" stroke="#667"/><circle cx="288" cy="108" r="2" fill="#4cb3ff"/>
      <rect x="150" y="62" width="100" height="9" rx="2" fill="#050506" stroke="#666" transform="skewX(-38) translate(56 0)"/>`;
  }
  function ps5Box() {
    return `<ellipse cx="200" cy="152" rx="150" ry="8" fill="#000" opacity=".4"/>
      <path d="M96 150V50q0 -8 8 -8h30q8 0 8 8v100z" fill="#f4f5f8" stroke="#aaa"/><path d="M262 150V50q0 -8 8 -8h30q8 0 8 8v100z" fill="#f4f5f8" stroke="#aaa"/>
      <path d="M150 150V56q0 -6 6 -6h92q6 0 6 6v94z" fill="#15161a" stroke="#000"/>
      <rect x="178" y="70" width="44" height="3" fill="#2b6fd6"/>${T(200, 136, 13, "PS5", 'fill="#fff" font-weight="900" text-anchor="middle" letter-spacing="2"')}`;
  }

  function console_(kind) {
    const K = KINDS[kind] || KINDS.s11;
    const body = K.type === "pcb" ? pcb(K) : K.type === "case" ? caseBox(K) : K.type === "pc" ? pcBox(K) : ps5Box();
    return {svg: `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`, slot: {x: 154, y: K.type === "ps5" ? 20 : 34, w: 92}};
  }
  const board = kind => { const r = console_(kind); return r.svg; };

  // 오락실 스틱 — 240×110: 검은 판, 가운데 왼쪽 공 레버, 오른쪽에 철권의 네 버튼(1 왼손 · 2 오른손 · 3 왼발 · 4 오른발)
  function pad() {
    const bt = (x, y, n, c) => `<circle cx="${x}" cy="${y}" r="12" fill="${c}" stroke="#000" stroke-width="2"/><circle cx="${x - 3}" cy="${y - 3}" r="4" fill="#fff" opacity=".35"/><text x="${x}" y="${y + 5}" font-family="Arial Black,Arial" font-weight="900" font-size="13" fill="#fff" text-anchor="middle" stroke="#000" stroke-width=".6">${n}</text>`;
    return `<svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg">
      <path d="M8 28l26 -16h192l-20 82h-186z" fill="#17181c" stroke="#000" stroke-width="2"/><path d="M8 28v14l30 56h188l-12 -4h-176z" fill="#0b0b0e"/>
      <circle cx="62" cy="52" r="20" fill="#26272c" stroke="#000" stroke-width="2"/><rect x="58" y="24" width="8" height="30" rx="3" fill="#aaa" stroke="#555"/><circle cx="62" cy="22" r="14" fill="#d6262f" stroke="#000" stroke-width="2"/><circle cx="57" cy="17" r="4" fill="#fff" opacity=".4"/>
      ${bt(128, 36, "1", "#e24b4b")}${bt(158, 30, "2", "#f2c14e")}${bt(122, 66, "3", "#3fa0e8")}${bt(152, 60, "4", "#4fc27a")}
      <path d="M180 44h40M176 70h40" stroke="#444" stroke-width="2"/>${T(184, 38, 7, "L P · R P", 'fill="#8a8a92"')}${T(180, 83, 7, "L K · R K", 'fill="#8a8a92"')}</svg>`;
  }

  const img = (art, x, y, w, h, extra) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" ${extra || ""}/>` : "";
  function prop(k, art) {
    switch (k) {
      case "coin":     // 100원 동전 탑 — 철권 한 판 값
        return `<svg viewBox="0 0 90 70">${[0, 1, 2, 3, 4, 5, 6].map(i => `<ellipse cx="30" cy="${58 - i * 5}" rx="20" ry="7" fill="${i % 2 ? "#c9cbcf" : "#b7b9bd"}" stroke="#7a7c80"/>`).join("")}<ellipse cx="30" cy="23" rx="20" ry="7" fill="#dcdde0" stroke="#7a7c80"/><text x="30" y="26" text-anchor="middle" font-family="Arial Black" font-size="10" fill="#777">100</text>
          ${[0, 1, 2].map(i => `<ellipse cx="68" cy="${60 - i * 5}" rx="16" ry="6" fill="#c9cbcf" stroke="#7a7c80"/>`).join("")}</svg>`;
      case "bana":     // 바나패스포트 — 오락실 기계의 IC 카드 읽는 곳과 카드
        return `<svg viewBox="0 0 110 76"><rect x="10" y="30" width="60" height="38" rx="4" fill="#1b1c20" stroke="#000"/><rect x="16" y="36" width="48" height="12" rx="2" fill="#e9eef8"/><text x="40" y="45" text-anchor="middle" font-family="Arial Black" font-size="7" fill="#c1272d">BANA PASSPORT</text><rect x="18" y="52" width="32" height="10" rx="1" fill="#2b6fd6"/>
          <g transform="rotate(-10 84 36)"><rect x="66" y="6" width="38" height="52" rx="4" fill="#fff" stroke="#999"/><rect x="66" y="6" width="38" height="14" rx="4" fill="#c1272d"/><text x="85" y="17" text-anchor="middle" font-family="Arial Black" font-size="6" fill="#fff">BANAPASSPORT</text><circle cx="85" cy="38" r="9" fill="#e5e8ef"/><rect x="74" y="50" width="22" height="3" fill="#bbb"/></g></svg>`;
      case "mag":      // 게임 잡지 — 철권 기술표
        return `<svg viewBox="0 0 110 140"><rect x="6" y="6" width="96" height="128" fill="#fffbe6" stroke="#999"/>${img(art, 12, 34, 84, 76)}<rect x="6" y="6" width="96" height="28" fill="#1b1c20"/>
          <text x="54" y="27" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="16" fill="#ff7a3c">게임 잡지</text><text x="54" y="124" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#c1272d">철권 기술표 부록</text></svg>`;
      case "cdcase":   // PS1 CD 케이스 (그해 상자 그림)
        return `<svg viewBox="0 0 110 100"><rect x="6" y="10" width="86" height="80" rx="2" fill="#1b1c20"/>${img(art, 12, 14, 76, 72)}<rect x="6" y="10" width="86" height="80" rx="2" fill="#fff" opacity=".1"/><rect x="6" y="10" width="86" height="9" rx="2" fill="#2b6fd6"/>
          <text x="49" y="17" text-anchor="middle" font-family="Arial Black" font-size="6" fill="#fff" font-style="italic">PlayStation</text></svg>`;
      case "memcard":  // PS1 메모리 카드 — 세이브용
        return `<svg viewBox="0 0 80 60"><g transform="rotate(-8 40 30)"><rect x="12" y="8" width="56" height="44" rx="4" fill="#b8bcc4" stroke="#666"/><rect x="18" y="14" width="44" height="20" rx="2" fill="#2b6fd6"/><text x="40" y="28" text-anchor="middle" font-family="Arial Black" font-size="7" fill="#fff">MEMORY CARD</text><rect x="26" y="40" width="28" height="8" fill="#d9b13a"/></g></svg>`;
      case "ds":       // 듀얼쇼크 — 집에서의 철권 조작
        return `<svg viewBox="0 0 110 70"><path d="M12 24q4 -12 20 -12h46q16 0 20 12l12 34q2 8 -6 10q-8 2 -14 -8l-8 -12h-54l-8 12q-6 10 -14 8q-8 -2 -6 -10z" fill="#4a4c54" stroke="#222"/><path d="M26 28h14M33 21v14" stroke="#111" stroke-width="5"/><circle cx="48" cy="46" r="7" fill="#25262b" stroke="#111"/><circle cx="62" cy="46" r="7" fill="#25262b" stroke="#111"/>
          <g font-family="Arial" font-size="7" font-weight="700" text-anchor="middle"><circle cx="82" cy="20" r="5" fill="#2b2c33"/><text x="82" y="23" fill="#3fc6a0">△</text><circle cx="90" cy="28" r="5" fill="#2b2c33"/><text x="90" y="31" fill="#f0556a">○</text><circle cx="82" cy="36" r="5" fill="#2b2c33"/><text x="82" y="39" fill="#7aa7ff">✕</text><circle cx="74" cy="28" r="5" fill="#2b2c33"/><text x="74" y="31" fill="#e88ad0">□</text></g></svg>`;
      case "flyer":    // 오락실 전단지 — 그해 철권 상자 그림
        return `<svg viewBox="0 0 110 140"><g transform="rotate(-4 55 70)"><rect x="8" y="6" width="94" height="128" fill="#111" stroke="#666"/>${img(art, 12, 10, 86, 100)}<rect x="8" y="112" width="94" height="22" fill="#c1272d"/><text x="55" y="127" text-anchor="middle" font-family="Arial Black" font-size="11" fill="#fff" letter-spacing="2">TEKKEN</text></g></svg>`;
    }
    return "";
  }

  // 입구 진열장(400×170): System 11 판 · System 246 상자 · System ES3 상자
  function showcase() {
    return `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="200" cy="160" rx="180" ry="8" fill="#000" opacity=".4"/>
      <g transform="translate(-24 52) scale(.62)">${strip(console_("s11").svg)}</g>
      <g transform="translate(88 30) scale(.7)">${strip(console_("s357").svg)}</g>
      <g transform="translate(206 16) scale(.8)">${strip(console_("es3").svg)}</g></svg>`;
  }
  const hand = kind => console_(kind).svg;

  window.TEKKEN_RENDER = {console: console_, pad, prop, showcase, hand, board, KINDS};
})();
