/* 내집 오락실 · 엑스박스(초대 Xbox, 2001) — 본체·패드·소품을 실물처럼 그리는 SVG (그림 파일 없이 코드로)
   XBOX_RENDER.console(kind) → {svg, slot:{x,y,w}}  (400×170. slot = 디스크가 들어가는 자리 — 앞면 왼쪽의 DVD 쟁반)
   kind: duke(2001 북미 첫 판 · 커다란 「듀크」 패드) · s(2002~ 일본·아시아·한국판 기본 「컨트롤러 S」) — 본체는 같고 패드만 다르다.
   (엑스박스 360 방은 x360_render.js — 이 파일은 초대 엑스박스만) */
(() => {
  "use strict";
  let uid = 0;
  const NS = `vector-effect="non-scaling-stroke"`;
  // 3/4 시점 상자 — ps1_render.js·ps3_render.js 와 같은 방식(윗면은 평면도 u×w 를 matrix 로 눕히고, 옆면 (w, h), 앞면 (u, h))
  const box = (x0, yb, W, D, H, kx, ky) => ({x0, yb, W, D, H, kx, ky, yf: yb + ky * D,
    top: `matrix(1 0 ${-kx} ${ky} ${x0 + kx * D} ${yb})`,
    side: `matrix(${-kx} ${ky} 0 1 ${x0 + W + kx * D} ${yb})`,
    front: `translate(${x0} ${yb + ky * D})`,
    pt: (u, w) => [x0 + kx * D + u - kx * w, yb + ky * w]});
  // 초록 보석(윗면 가운데·패드 가운데) — 검은 X 가 박힌 초록 구슬
  const jewel = (cx, cy, r, id) => `<circle cx="${cx}" cy="${cy}" r="${r + 1.6}" fill="#0a0a0a"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#jw${id})"/>
    <path d="M${cx - r * .62} ${cy - r * .62}Q${cx} ${cy - r * .1} ${cx + r * .62} ${cy - r * .62}M${cx - r * .62} ${cy + r * .62}Q${cx} ${cy + r * .1} ${cx + r * .62} ${cy + r * .62}" fill="none" stroke="#06200a" stroke-width="${r * .22}" stroke-linecap="round"/>
    <path d="M${cx - r * .6} ${cy - r * .6}L${cx + r * .6} ${cy + r * .6}M${cx + r * .6} ${cy - r * .6}L${cx - r * .6} ${cy + r * .6}" stroke="#0b2a0e" stroke-width="${r * .34}" stroke-linecap="round"/>
    <ellipse cx="${cx - r * .3}" cy="${cy - r * .42}" rx="${r * .42}" ry="${r * .2}" fill="#fff" opacity=".45"/>`;
  const jwDef = id => `<radialGradient id="jw${id}" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#d8ff8a"/><stop offset=".45" stop-color="#5fd02a"/><stop offset="1" stop-color="#1d6a0e"/></radialGradient>`;
  const port = (x, y) => `<rect x="${x}" y="${y}" width="16" height="7" rx="1.4" fill="#050505" stroke="#2c2c2c" stroke-width=".6"/><rect x="${x + 3}" y="${y + 2.2}" width="10" height="2.6" rx=".6" fill="#3a3a3a"/>`;

  /* 본체: 검은 큰 상자 · 윗면에 볼록한 커다란 X 와 가운데 초록 보석 · 앞면 왼쪽 DVD 쟁반, 오른쪽 전원(초록 고리)·꺼내기, 아래 패드 꽂는 곳 넷 */
  function body(id){
    const b = box(22, 26, 272, 120, 58, .42, .5);
    const trayY = 12, trayX = 34, trayW = 150;
    const [jx, jy] = b.pt(b.W / 2, b.D / 2);
    return {slot: {x: b.x0 + trayX + trayW / 2 - 44, y: b.yf + trayY - 30, w: 88, mode: "front"}, svg: `
      <defs>
        <linearGradient id="tp${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a2a2a"/><stop offset=".6" stop-color="#121212"/><stop offset="1" stop-color="#1c1c1c"/></linearGradient>
        <linearGradient id="xb${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3c3c3c"/><stop offset=".5" stop-color="#181818"/><stop offset="1" stop-color="#2a2a2a"/></linearGradient>
        <linearGradient id="fr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e2e2e"/><stop offset=".2" stop-color="#151515"/><stop offset="1" stop-color="#070707"/></linearGradient>
        <linearGradient id="sd${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0c0c0c"/><stop offset="1" stop-color="#242424"/></linearGradient>
        <linearGradient id="tr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3a3a"/><stop offset="1" stop-color="#111"/></linearGradient>
        ${jwDef(id)}
        <filter id="bl${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
      </defs>
      <ellipse cx="${b.x0 + b.W / 2 + 30}" cy="${b.yf + b.H + 4}" rx="${b.W / 2 + 36}" ry="10" fill="#000" opacity=".55" filter="url(#bl${id})"/>
      <!-- 오른쪽 옆면: 바람 구멍 -->
      <g transform="${b.side}">
        <path d="M0 0h${b.D}v${b.H - 6}q0 6 -6 6h${-b.D + 12}q-6 0 -6 -6z" fill="url(#sd${id})"/>
        ${Array.from({length: 9}, (_, i) => `<rect x="${24 + i * 8}" y="14" width="3.4" height="${b.H - 28}" rx="1.4" fill="#040404"/>`).join("")}
      </g>
      <!-- 윗면: 커다란 X 가 볼록하게 -->
      <g transform="${b.top}">
        <rect x="0" y="0" width="${b.W}" height="${b.D}" rx="12" fill="url(#tp${id})"/>
        <path d="M18 10L${b.W / 2} ${b.D / 2}L${b.W - 18} 10M18 ${b.D - 10}L${b.W / 2} ${b.D / 2}L${b.W - 18} ${b.D - 10}" fill="none" stroke="#000" stroke-width="30" stroke-linecap="round" opacity=".55" transform="translate(0 3)"/>
        <path d="M18 10L${b.W / 2} ${b.D / 2}L${b.W - 18} 10M18 ${b.D - 10}L${b.W / 2} ${b.D / 2}L${b.W - 18} ${b.D - 10}" fill="none" stroke="url(#xb${id})" stroke-width="26" stroke-linecap="round"/>
        <path d="M22 6L${b.W / 2} ${b.D / 2 - 6}L${b.W - 22} 6" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="2" ${NS}/>
        <circle cx="${b.W / 2}" cy="${b.D / 2}" r="22" fill="#0a0a0a"/>
      </g>
      <!-- 초록 보석(윗면 가운데 · 기울어진 원) -->
      <g transform="translate(${jx} ${jy}) scale(1 .55) translate(${-jx} ${-jy})">${jewel(jx, jy, 16, id)}</g>
      <text x="${jx}" y="${jy + 16}" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="7" fill="#7ec23f" letter-spacing="1.5">XBOX</text>
      <!-- 앞면 -->
      <g transform="${b.front}">
        <path d="M0 0h${b.W}v${b.H - 8}q0 8 -8 8h${-b.W + 16}q-8 0 -8 -8z" fill="url(#fr${id})"/>
        <path d="M8 .6h${b.W - 16}" stroke="#fff" stroke-opacity=".25" stroke-width="1"/>
        <!-- DVD 쟁반 -->
        <rect x="${trayX}" y="${trayY - 5}" width="${trayW}" height="13" rx="3" fill="url(#tr${id})" stroke="#000" stroke-width=".8"/>
        <path d="M${trayX + 6} ${trayY + 1.5}h${trayW - 12}" stroke="#000" stroke-width="1.6"/>
        <text x="${trayX + trayW / 2}" y="${trayY - 8}" text-anchor="middle" font-family="Arial" font-size="3.6" fill="#555" letter-spacing="1">DVD · CD</text>
        <!-- 전원(초록 고리)·꺼내기 -->
        <circle cx="${b.W - 54}" cy="${trayY + 1}" r="7" fill="#111" stroke="#2f2f2f"/><circle class="led" cx="${b.W - 54}" cy="${trayY + 1}" r="7" fill="none" stroke="#6fe33a" stroke-width="1.4"/>
        <text x="${b.W - 54}" y="${trayY + 2.6}" text-anchor="middle" font-family="Arial" font-size="4.6" fill="#9a9a9a">⏻</text>
        <circle cx="${b.W - 34}" cy="${trayY + 1}" r="5.4" fill="#111" stroke="#2f2f2f"/><text x="${b.W - 34}" y="${trayY + 2.6}" text-anchor="middle" font-family="Arial" font-size="4.2" fill="#9a9a9a">⏏</text>
        <text x="${b.W - 44}" y="${trayY + 14}" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="5" fill="#6ab33a" letter-spacing="1">XBOX</text>
        <!-- 패드 꽂는 곳 넷 -->
        ${[0, 1, 2, 3].map(i => port(30 + i * 30 + (i > 1 ? 70 : 0), b.H - 18)).join("")}
        <rect x="0" y="${b.H - 2}" width="${b.W}" height="2" fill="#000"/>
      </g>`};
  }

  function console_(kind){
    const id = ++uid, r = body(id);
    return {svg: `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${r.svg}</svg>`, slot: r.slot};
  }
  function showcase(){ return console_("duke").svg; }

  /* 패드 — 240×110.
     duke: 2001 북미 첫 패드 「듀크」 — 두 손으로도 버거운 큰 몸, 가운데 커다란 초록 보석, A·B·X·Y 와 검정·하양 단추 여섯이 한 무리
     s: 2002 일본판부터 기본이 된 「컨트롤러 S」 — 작아진 몸, 검정·하양 단추가 A·B·X·Y 위로 */
  function pad(kind){
    const id = ++uid, duke = kind === "duke";
    const shape = duke
      ? "M120 18C150 18 186 10 212 22C232 32 238 62 232 84C226 104 210 110 196 102C184 94 178 82 166 76C150 70 90 70 74 76C62 82 56 94 44 102C30 110 14 104 8 84C2 62 8 32 28 22C54 10 90 18 120 18Z"
      : "M120 26C142 26 176 16 200 26C218 34 224 60 219 80C214 98 202 104 191 98C181 92 176 82 166 77C152 72 88 72 74 77C64 82 59 92 49 98C38 104 26 98 21 80C16 60 22 34 40 26C64 16 98 26 120 26Z";
    const fb = (x, y, col, t, r) => `<circle cx="${x}" cy="${y + 1}" r="${r + .4}" fill="#000" opacity=".5"/><circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/><circle cx="${x - r * .3}" cy="${y - r * .35}" r="${r * .4}" fill="#fff" opacity=".35"/>
      <text x="${x}" y="${y + r * .38}" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="${r * 1.05}" fill="#fff" opacity=".85">${t}</text>`;
    const stick = (x, y) => `<circle cx="${x}" cy="${y}" r="15" fill="#0b0b0b"/><circle cx="${x}" cy="${y}" r="12" fill="#151515"/>
      <circle cx="${x}" cy="${y - 1}" r="10" fill="#2a2a2a"/><circle cx="${x}" cy="${y - 1}" r="7" fill="none" stroke="#3c3c3c" stroke-width="1.6" stroke-dasharray="1.2 1.4"/><circle cx="${x - 3}" cy="${y - 4}" r="3" fill="#fff" opacity=".1"/>`;
    const dpad = (x, y) => `<circle cx="${x}" cy="${y}" r="13" fill="#0e0e0e"/><path d="M${x - 4} ${y - 11}h8v7h7v8h-7v7h-8v-7h-7v-8h7z" fill="#2a2a2a" stroke="#000" stroke-width=".6"/><circle cx="${x}" cy="${y}" r="2.2" fill="#1a1a1a"/>`;
    // 단추 자리: 듀크는 A·B·X·Y 마름모 아래에 검정·하양, S 는 마름모 오른쪽 위에 검정·하양
    const [fx, fy] = duke ? [182, 40] : [180, 46];
    const face = duke
      ? `${fb(fx - 11, fy + 6, "#2fa82a", "A", 6.4)}${fb(fx + 4, fy - 2, "#d1262a", "B", 6.4)}${fb(fx - 22, fy - 4, "#2a6ad1", "X", 6.4)}${fb(fx - 7, fy - 12, "#e8c21a", "Y", 6.4)}
         <circle cx="${fx + 8}" cy="${fy + 14}" r="4.4" fill="#f2f2f2" stroke="#999" stroke-width=".5"/><circle cx="${fx - 4}" cy="${fy + 20}" r="4.4" fill="#111" stroke="#444" stroke-width=".5"/>`
      : `${fb(fx, fy + 10, "#2fa82a", "A", 5.6)}${fb(fx + 11, fy, "#d1262a", "B", 5.6)}${fb(fx - 11, fy, "#2a6ad1", "X", 5.6)}${fb(fx, fy - 10, "#e8c21a", "Y", 5.6)}
         <circle cx="${fx + 22}" cy="${fy - 14}" r="3.6" fill="#f2f2f2" stroke="#999" stroke-width=".5"/><circle cx="${fx + 26}" cy="${fy - 4}" r="3.6" fill="#111" stroke="#444" stroke-width=".5"/>`;
    return `<svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="p${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3a3a"/><stop offset=".5" stop-color="#1a1a1a"/><stop offset="1" stop-color="#080808"/></linearGradient>
        ${jwDef(id)}
      </defs>
      <path d="${shape}" fill="#000" opacity=".45" transform="translate(1 3)"/>
      <path d="${shape}" fill="url(#p${id})" stroke="#030303" stroke-width=".8"/>
      <path d="${duke ? "M26 26C50 14 84 20 108 22" : "M40 30C60 20 90 26 106 28"}" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="1.4"/>
      <!-- 위쪽 메모리 유닛 꽂는 칸 둘 -->
      <rect x="${duke ? 100 : 104}" y="${duke ? 14 : 22}" width="${duke ? 16 : 13}" height="4" rx="1" fill="#050505"/><rect x="${duke ? 124 : 123}" y="${duke ? 14 : 22}" width="${duke ? 16 : 13}" height="4" rx="1" fill="#050505"/>
      ${duke ? `<circle cx="120" cy="44" r="21" fill="#0a0a0a"/>${jewel(120, 44, 17, id)}<text x="120" y="72" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="6" fill="#6ab33a" letter-spacing="1.5">XBOX</text>`
             : `${jewel(120, 44, 8, id)}<text x="120" y="60" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="4.6" fill="#6ab33a" letter-spacing="1.2">XBOX</text>`}
      ${duke ? stick(50, 42) : stick(56, 44)}
      ${duke ? dpad(82, 80) : dpad(84, 78)}
      ${face}
      ${duke ? stick(158, 80) : stick(152, 78)}
      ${duke ? `<rect x="88" y="54" width="8" height="5" rx="1.5" fill="#2a2a2a"/><rect x="144" y="54" width="8" height="5" rx="1.5" fill="#2a2a2a"/>`
             : `<rect x="100" y="64" width="7" height="4" rx="1.4" fill="#2a2a2a"/><rect x="133" y="64" width="7" height="4" rx="1.4" fill="#2a2a2a"/>`}
      <text x="${duke ? 92 : 103.5}" y="${duke ? 64 : 72.5}" text-anchor="middle" font-family="Arial" font-size="3" fill="#777">BACK</text><text x="${duke ? 148 : 136.5}" y="${duke ? 64 : 72.5}" text-anchor="middle" font-family="Arial" font-size="3" fill="#777">START</text>
    </svg>`;
  }

  const img = (art, x, y, w, h, extra) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" ${extra || ""}/>` : "";
  function prop(k, art){
    switch (k){
      case "dvdcase":   // 엑스박스 게임 케이스 — 검은 DVD 케이스 위에 초록 「XBOX」 띠
        return `<svg viewBox="0 0 120 100"><g transform="rotate(-4 60 50)"><rect x="22" y="4" width="66" height="94" rx="4" fill="#000" transform="translate(2 3)" opacity=".5"/>
          <rect x="22" y="4" width="66" height="94" rx="4" fill="#111"/><rect x="25" y="7" width="60" height="88" rx="2" fill="#000"/>${img(art, 25, 20, 60, 75)}
          <rect x="25" y="7" width="60" height="13" fill="#2f8a1e"/><rect x="25" y="18" width="60" height="2" fill="#9be05a"/>
          <text x="55" y="16.6" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="8" fill="#fff" letter-spacing="1.5">XBOX</text>
          <rect x="22" y="4" width="66" height="94" rx="4" fill="#fff" opacity=".07"/></g></svg>`;
      case "headset":   // 엑스박스 라이브 헤드셋(커뮤니케이터) — 한쪽 귀 머리띠 + 마이크 + 패드에 꽂는 작은 상자
        return `<svg viewBox="0 0 110 90"><path d="M20 58C14 20 70 6 82 40" fill="none" stroke="#222" stroke-width="6" stroke-linecap="round"/>
          <ellipse cx="22" cy="60" rx="11" ry="14" fill="#1b1b1b" stroke="#444"/><ellipse cx="22" cy="60" rx="6" ry="8" fill="#2fa82a" opacity=".6"/>
          <path d="M28 66C44 74 54 72 62 66" fill="none" stroke="#333" stroke-width="3" stroke-linecap="round"/><circle cx="63" cy="65" r="3.4" fill="#111" stroke="#555"/>
          <path d="M22 74C26 84 60 86 76 76" fill="none" stroke="#111" stroke-width="1.6"/><rect x="74" y="66" width="22" height="16" rx="3" fill="#2a2a2a" stroke="#555"/>
          <circle cx="85" cy="74" r="3" fill="#6fe33a"/><text x="55" y="12" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7.4" fill="#cfe9b8">Xbox Live</text></svg>`;
      case "memunit":   // 메모리 유닛 8MB — 패드 위에 꽂는 저장 카드
        return `<svg viewBox="0 0 80 70"><g transform="rotate(8 40 35)"><rect x="18" y="8" width="44" height="54" rx="4" fill="#000" opacity=".4" transform="translate(2 2)"/>
          <rect x="18" y="8" width="44" height="54" rx="4" fill="#cfcfd2" stroke="#888"/><rect x="18" y="8" width="44" height="10" rx="3" fill="#2a2a2a"/>
          <rect x="24" y="26" width="32" height="22" rx="2" fill="#2f8a1e"/><text x="40" y="36" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="7" fill="#fff">XBOX</text>
          <text x="40" y="45" text-anchor="middle" font-family="Arial" font-weight="700" font-size="6" fill="#dff5c8">8MB</text><text x="40" y="58" text-anchor="middle" font-family="Arial" font-size="4.4" fill="#555">MEMORY UNIT</text></g></svg>`;
      case "dvdkit":    // DVD 재생 키트 리모컨 — 엑스박스로 영화 DVD 를 보려면 따로 사야 했다
        return `<svg viewBox="0 0 60 120"><g transform="rotate(-14 30 60)"><rect x="16" y="6" width="28" height="108" rx="10" fill="#000" opacity=".4" transform="translate(2 2)"/>
          <rect x="16" y="6" width="28" height="108" rx="10" fill="#1d1d1d" stroke="#444"/><circle cx="30" cy="18" r="3" fill="#6fe33a" opacity=".8"/>
          ${[0, 1, 2].map(r => [0, 1, 2].map(c => `<rect x="${20 + c * 7.4}" y="${30 + r * 8}" width="5.6" height="4.6" rx="1.4" fill="#3a3a3a"/>`).join("")).join("")}
          <circle cx="30" cy="70" r="9" fill="#2a2a2a" stroke="#555"/><circle cx="30" cy="70" r="3.4" fill="#2fa82a"/>
          <text x="30" y="96" text-anchor="middle" font-family="Arial Black,Arial" font-size="6.4" fill="#bbb">DVD</text></g></svg>`;
      case "mag":       // 게임 잡지 + 부록 데모 디스크
        return `<svg viewBox="0 0 110 140"><rect x="6" y="6" width="96" height="128" fill="#fffbe6" stroke="#999"/>${img(art, 12, 34, 84, 76)}<rect x="6" y="6" width="96" height="28" fill="#1e6a12"/>
          <text x="54" y="27" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="16" fill="#fff">게임 잡지</text><text x="54" y="124" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#1e6a12">X박스 특집 · 부록 데모</text>
          <circle cx="90" cy="112" r="14" fill="#d9dde0" stroke="#888"/><circle cx="90" cy="112" r="3" fill="#888"/></svg>`;
      case "kiosk":     // 용산 전자상가 시연대 팻말
        return `<svg viewBox="0 0 130 80"><rect x="4" y="8" width="122" height="56" rx="6" fill="#0d2a0a" stroke="#6fe33a" stroke-width="3"/>
          <text x="65" y="34" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="18" fill="#fff">X박스 시연대</text>
          <text x="65" y="53" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="9" fill="#ffd34d">헤일로 한 판 — 구경만 하세요</text><path d="M30 64v12M100 64v12" stroke="#777" stroke-width="3"/></svg>`;
      case "steel":     // 「철기」 전용 조종석 — 단추 수십 개·조종간 둘·발판 셋
        return `<svg viewBox="0 0 160 80"><path d="M6 30h148l-8 40h-132z" fill="#000" opacity=".4" transform="translate(2 3)"/><path d="M6 30h148l-8 40h-132z" fill="#3a4038" stroke="#1a1d19"/>
          <rect x="20" y="8" width="8" height="30" rx="3" fill="#222"/><circle cx="24" cy="8" r="7" fill="#2a2a2a" stroke="#555"/>
          <rect x="132" y="6" width="8" height="32" rx="3" fill="#222"/><circle cx="136" cy="6" r="7" fill="#2a2a2a" stroke="#555"/><circle cx="136" cy="6" r="2.4" fill="#d1262a"/>
          ${Array.from({length: 18}, (_, i) => `<rect x="${44 + (i % 9) * 9}" y="${38 + Math.floor(i / 9) * 9}" width="6" height="5" rx="1" fill="${i % 7 === 3 ? "#e8c21a" : i % 5 === 1 ? "#d1262a" : "#9aa29a"}"/>`).join("")}
          <rect x="66" y="58" width="28" height="7" rx="2" fill="#d1262a"/><text x="80" y="63.6" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.4" fill="#fff">EJECT</text>
          <text x="80" y="76" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="7" fill="#ddd">철기 조종석</text></svg>`;
      case "flyer":     // 정식 발매 전단
        return `<svg viewBox="0 0 100 130"><g transform="rotate(5 50 65)"><rect x="8" y="6" width="84" height="118" fill="#000" opacity=".35" transform="translate(2 2)"/>
          <rect x="8" y="6" width="84" height="118" fill="#0c0c0c" stroke="#3a3a3a"/>${img(art, 12, 40, 76, 50, `opacity=".7"`)}
          <circle cx="50" cy="24" r="11" fill="#2fa82a"/><path d="M43 17l14 14M57 17l-14 14" stroke="#06200a" stroke-width="4" stroke-linecap="round"/>
          <text x="50" y="100" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="13" fill="#9be05a">X박스 정식 발매</text>
          <text x="50" y="113" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="7.4" fill="#fff">2002.12.23 · 279,400원</text></g></svg>`;
    }
    return "";
  }

  window.XBOX_RENDER = {console: console_, pad, prop, showcase};
})();
