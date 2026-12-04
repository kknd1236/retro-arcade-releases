/* 내집 오락실 · 닌텐도 게임큐브 — 본체·패드·소품을 실물처럼 그리는 SVG (그림 파일 없이 코드로)
   GC_RENDER.console(kind) → {svg, slot:{x,y,w}}  (400×170. slot = 8cm 디스크를 얹는 자리 — 윗면 둥근 뚜껑 가운데)
   kind: indigo(2001 보라) · black(2002 검정 — 한국 정식 발매) · gbp(2003 보라 + 밑에 붙인 게임보이 플레이어) · platinum(2004 은색 · 디지털 AV 단자 뺀 판) · spice(2005 오렌지) */
(() => {
  "use strict";
  let uid = 0;
  // 3/4 시점 상자 — ps3_render.js 와 같은 방식(윗면은 평면도 u×w 를 matrix 로 눕히고, 옆면 (w, h), 앞면 (u, h))
  const box = (x0, yb, W, D, H, kx, ky) => ({x0, yb, W, D, H, kx, ky, yf: yb + ky * D,
    top: `matrix(1 0 ${-kx} ${ky} ${x0 + kx * D} ${yb})`,
    side: `matrix(${-kx} ${ky} 0 1 ${x0 + W + kx * D} ${yb})`,
    front: `translate(${x0} ${yb + ky * D})`,
    pt: (u, w) => [x0 + kx * D + u - kx * w, yb + ky * w]});
  // 색: 윗면·앞면·옆면·뚜껑·글자
  const COL = {
    indigo:   {tp: ["#6a5cb4", "#4b3f92"], fr: ["#53479e", "#352b72"], sd: ["#2c2460", "#433889"], lid: "#3b3080", txt: "#d9d3f6", pad: ["#6d5fb8", "#41368a"]},
    black:    {tp: ["#3a3b40", "#1c1d21"], fr: ["#2a2b30", "#121316"], sd: ["#0f1012", "#26272b"], lid: "#18191c", txt: "#c9ccd3", pad: ["#3a3b40", "#141518"]},
    platinum: {tp: ["#e6e8ec", "#b9bdc5"], fr: ["#cdd0d6", "#9ea2aa"], sd: ["#8c9098", "#b3b7bf"], lid: "#a8acb4", txt: "#4a4d55", pad: ["#dfe2e7", "#a4a8b0"]},
    spice:    {tp: ["#ffa53a", "#e8760f"], fr: ["#f08a1c", "#c25d06"], sd: ["#a84f05", "#dd7410"], lid: "#d2680a", txt: "#fff1dc", pad: ["#ffa53a", "#d86a0c"]},
  };
  COL.gbp = COL.indigo;
  // 작은 큐브 무늬(게임큐브 글자 옆의 「G」 큐브)
  const LOGO = (x, y, s, col) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${col}" stroke-width="1.6" stroke-linejoin="round">
      <path d="M0 -8l7 4v8l-7 4l-7 -4v-8z"/><path d="M0 -8v0M-7 -4l7 4l7 -4M0 0v8"/><path d="M-3 -2.2l3 1.7v3.5" stroke-width="1.2"/></g>`;

  function cube(id, kind){
    const c = COL[kind] || COL.indigo, gbp = kind === "gbp";
    const b = box(108, gbp ? 8 : 14, 130, 130, gbp ? 74 : 84, .42, .5);
    const lc = [65, 70], [cx, cy] = b.pt(...lc);
    const g = (n, a) => `<linearGradient id="${n}${id}" x1="0" y1="0" x2="${n === "sd" ? 1 : 0}" y2="${n === "sd" ? 0 : 1}"><stop offset="0" stop-color="${a[0]}"/><stop offset="1" stop-color="${a[1]}"/></linearGradient>`;
    // 손잡이: 뒤쪽 윗변에서 솟은 둥근 막대
    const [h1x, h1y] = b.pt(16, 6), [h2x, h2y] = b.pt(b.W - 16, 6);
    // 게임보이 플레이어(밑에 붙는 납작한 판) — 앞면에 게임보이 팩 넣는 틈
    const s = gbp ? box(b.x0, b.yb + b.H, b.W, b.D, 16, .42, .5) : null;
    const slab = s ? `
      <g transform="${s.side}"><rect x="0" y="0" width="${s.D}" height="${s.H}" fill="url(#sd${id})"/><path d="M0 .5h${s.D}" stroke="#000" stroke-opacity=".4"/></g>
      <g transform="${s.front}"><rect x="0" y="0" width="${s.W}" height="${s.H}" rx="2" fill="url(#fr${id})"/><path d="M0 .5h${s.W}" stroke="#000" stroke-opacity=".45"/>
        <rect x="${s.W / 2 - 26}" y="5" width="52" height="5" rx="1.5" fill="#0c0b14"/><text x="${s.W / 2}" y="${s.H - 1.5}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="3.4" fill="${c.txt}" letter-spacing=".6">GAME BOY PLAYER</text>
        <rect x="8" y="5" width="12" height="5" rx="1" fill="#0c0b14" opacity=".6"/></g>` : "";
    const floorY = (s ? s.yf + s.H : b.yf + b.H) + 3;
    return {slot: {x: cx - 29, y: cy - 6, w: 58, mode: "top"}, svg: `
      <defs>${g("tp", c.tp)}${g("fr", c.fr)}${g("sd", c.sd)}
        <radialGradient id="ld${id}" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity=".15"/></radialGradient>
        <filter id="bl${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
      </defs>
      <ellipse cx="${b.x0 + b.W / 2 + 30}" cy="${floorY}" rx="${b.W / 2 + 40}" ry="9" fill="#000" opacity=".55" filter="url(#bl${id})"/>
      ${slab}
      <!-- 오른쪽 옆면 -->
      <g transform="${b.side}"><rect x="0" y="0" width="${b.D}" height="${b.H}" rx="3" fill="url(#sd${id})"/>
        ${Array.from({length: 6}, (_, i) => `<rect x="${b.D - 30 + i * 4}" y="${b.H - 26}" width="2" height="16" rx="1" fill="#000" opacity=".35"/>`).join("")}</g>
      <!-- 윗면: 둥근 뚜껑과 단추 셋 -->
      <g transform="${b.top}">
        <rect x="0" y="0" width="${b.W}" height="${b.D}" rx="6" fill="url(#tp${id})"/>
        <circle cx="${lc[0]}" cy="${lc[1]}" r="47" fill="#000" opacity=".25"/>
        <circle cx="${lc[0]}" cy="${lc[1]}" r="45" fill="${c.lid}"/><circle cx="${lc[0]}" cy="${lc[1]}" r="45" fill="url(#ld${id})"/>
        <circle cx="${lc[0]}" cy="${lc[1]}" r="18" fill="none" stroke="${c.txt}" stroke-opacity=".35" stroke-width="1"/>
        ${LOGO(lc[0], lc[1], 1.2, c.txt)}
        <circle cx="20" cy="${b.D - 14}" r="5.5" fill="#000" opacity=".3"/><circle cx="20" cy="${b.D - 15}" r="5" fill="${c.lid}"/>
        <circle cx="${b.W / 2}" cy="${b.D - 12}" r="6.5" fill="#000" opacity=".3"/><circle cx="${b.W / 2}" cy="${b.D - 13}" r="6" fill="${c.lid}"/>
        <circle cx="${b.W - 20}" cy="${b.D - 14}" r="5.5" fill="#000" opacity=".3"/><circle cx="${b.W - 20}" cy="${b.D - 15}" r="5" fill="${c.lid}"/>
      </g>
      <!-- 손잡이 -->
      <path d="M${h1x} ${h1y}V${h1y - 16}Q${h1x} ${h1y - 22} ${h1x + 7} ${h1y - 22}H${h2x - 7}Q${h2x} ${h2y - 22} ${h2x} ${h2y - 16}V${h2y}" fill="none" stroke="#000" stroke-opacity=".45" stroke-width="9" stroke-linecap="round"/>
      <path d="M${h1x} ${h1y}V${h1y - 16}Q${h1x} ${h1y - 22} ${h1x + 7} ${h1y - 22}H${h2x - 7}Q${h2x} ${h2y - 22} ${h2x} ${h2y - 16}V${h2y}" fill="none" stroke="${c.lid}" stroke-width="7" stroke-linecap="round"/>
      <path d="M${h1x + 7} ${h1y - 23.5}H${h2x - 7}" stroke="#fff" stroke-opacity=".3" stroke-width="1.2"/>
      <!-- 앞면: 메모리 카드 칸 둘(뚜껑) · 패드 꽂는 자리 넷 -->
      <g transform="${b.front}">
        <rect x="0" y="0" width="${b.W}" height="${b.H}" rx="4" fill="url(#fr${id})"/>
        <path d="M4 .6h${b.W - 8}" stroke="#fff" stroke-opacity=".3" stroke-width="1"/>
        <rect x="14" y="10" width="${b.W - 28}" height="${b.H * .34}" rx="3" fill="#000" opacity=".18"/>
        <path d="M${b.W / 2} 12v${b.H * .3}" stroke="#000" stroke-opacity=".3"/>
        <text x="${b.W / 2}" y="${b.H * .34 + 18}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5.4" fill="${c.txt}" letter-spacing="1">NINTENDO GAMECUBE</text>
        ${[0, 1, 2, 3].map(i => `<g transform="translate(${18 + i * 26} ${b.H - 20})"><rect x="0" y="0" width="16" height="11" rx="5" fill="#0a0912"/><rect x="3" y="3" width="10" height="5" rx="2.5" fill="#1d1a2c"/>
          <text x="8" y="-2" text-anchor="middle" font-family="Arial" font-size="3.4" fill="${c.txt}" opacity=".7">${i + 1}</text></g>`).join("")}
        <rect class="led" x="${b.W - 10}" y="6" width="2.4" height="2.4" rx="1.2" fill="#3f3"/>
      </g>`};
  }

  function console_(kind){
    const id = ++uid, r = cube(id, kind);
    return {svg: `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${r.svg}</svg>`, slot: r.slot};
  }
  function showcase(){ return console_("indigo").svg; }

  /* 패드: 게임큐브 컨트롤러(240×110) — 왼쪽 위 회색 막대, 왼쪽 아래 작은 십자, 오른쪽 큰 초록 A·빨간 B·콩팥 모양 X·Y, 노란 C 막대, 보라 Z */
  function pad(kind){
    const id = ++uid, c = COL[kind] || COL.indigo;
    const shape = "M78 22C96 14 144 14 162 22C180 12 214 18 226 44C236 66 230 96 212 104C196 110 186 96 176 82C164 72 76 72 64 82C54 96 44 110 28 104C10 96 4 66 14 44C26 18 60 12 78 22Z";
    return `<svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="p${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.pad[0]}"/><stop offset="1" stop-color="${c.pad[1]}"/></linearGradient></defs>
      <rect x="30" y="12" width="40" height="10" rx="5" fill="${c.pad[1]}"/><rect x="170" y="12" width="40" height="10" rx="5" fill="${c.pad[1]}"/>
      <rect x="168" y="8" width="30" height="7" rx="3" fill="#6a4fc0"/><text x="183" y="13.4" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.6" fill="#fff">Z</text>
      <path d="${shape}" fill="#000" opacity=".4" transform="translate(1 3)"/>
      <path d="${shape}" fill="url(#p${id})" stroke="#000" stroke-opacity=".5" stroke-width=".8"/>
      <path d="M24 34C40 20 66 20 78 26M162 26C176 20 200 20 216 34" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="1.4"/>
      <!-- 왼쪽 막대(팔각 홈) -->
      <path d="M50 30l13 0l9 9l0 13l-9 9l-13 0l-9 -9l0 -13z" fill="#000" opacity=".35"/>
      <circle cx="56.5" cy="45.5" r="11" fill="#9a9ca4"/><circle cx="56.5" cy="45.5" r="8.5" fill="#b9bbc2"/><circle cx="54" cy="43" r="3" fill="#fff" opacity=".35"/>
      <!-- 십자 -->
      <g transform="translate(80 74)" fill="#8a8c94"><rect x="-3" y="-9" width="6" height="18" rx="1.2"/><rect x="-9" y="-3" width="18" height="6" rx="1.2"/></g>
      <!-- START -->
      <circle cx="120" cy="50" r="4" fill="#9a9ca4"/>
      <!-- A·B·X·Y -->
      <circle cx="184" cy="47" r="12" fill="#000" opacity=".35"/><circle cx="184" cy="46" r="11" fill="#2fb36a"/><text x="184" y="49.6" text-anchor="middle" font-family="Arial" font-weight="700" font-size="9" fill="#fff" opacity=".7">A</text>
      <circle cx="166" cy="60" r="6.5" fill="#000" opacity=".35"/><circle cx="166" cy="59" r="6" fill="#e0342c"/><text x="166" y="61.4" text-anchor="middle" font-family="Arial" font-weight="700" font-size="6" fill="#fff" opacity=".7">B</text>
      <path d="M200 34q8 2 8 14q0 8 -4 8q-4 0 -4 -8q0 -6 -3 -9q-2 -3 3 -5z" fill="#c7c9d0" stroke="#000" stroke-opacity=".35"/>
      <path d="M172 32q2 -8 14 -8q8 0 8 4q0 4 -8 4q-6 0 -9 3q-3 2 -5 -3z" fill="#c7c9d0" stroke="#000" stroke-opacity=".35"/>
      <!-- C 막대 -->
      <path d="M152 72l9 0l6 6l0 9l-6 6l-9 0l-6 -6l0 -9z" fill="#000" opacity=".3"/>
      <circle cx="156.5" cy="82.5" r="7" fill="#f4c21b"/><circle cx="156.5" cy="82.5" r="4.5" fill="#ffd94a"/>
      <text x="120" y="34" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.6" fill="#fff" opacity=".55" letter-spacing=".8">${kind === "black" ? "" : ""}Nintendo</text>
    </svg>`;
  }

  const img = (art, x, y, w, h, extra) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" ${extra || ""}/>` : "";
  function prop(k, art){
    switch (k){
      case "gccase":   // 게임큐브 디스크 케이스 — 작은 디스크라 케이스도 얇다(위에 회색 「GAMECUBE」 띠)
        return `<svg viewBox="0 0 120 100"><g transform="rotate(-4 60 50)"><rect x="20" y="6" width="70" height="90" rx="4" fill="#000" transform="translate(2 3)" opacity=".5"/>
          <rect x="20" y="6" width="70" height="90" rx="4" fill="#111"/>${img(art, 24, 20, 62, 72)}
          <rect x="24" y="10" width="62" height="10" fill="#c9ccd3"/><text x="55" y="17.4" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5.4" fill="#3b3080" letter-spacing=".6">NINTENDO GAMECUBE</text>
          <rect x="20" y="6" width="70" height="90" rx="4" fill="#fff" opacity=".07"/></g></svg>`;
      case "memcard":  // 메모리 카드 59 — 동물의 숲 집이 통째로 여기에
        return `<svg viewBox="0 0 110 70"><g transform="rotate(-8 55 35)"><rect x="30" y="10" width="44" height="50" rx="3" fill="#2a2b30"/><rect x="30" y="10" width="44" height="12" rx="3" fill="#9a9ca4"/>
          <text x="52" y="44" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="15" fill="#e8e9ee">59</text><text x="52" y="54" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5" fill="#9a9ca4">MEMORY CARD</text></g></svg>`;
      case "wavebird": // 웨이브버드(2002) — 줄 없는 패드와 수신기
        return `<svg viewBox="0 0 90 80"><path d="M22 26C30 20 60 20 68 26C80 22 88 40 84 54C80 64 72 64 66 56C60 50 30 50 24 56C18 64 10 64 6 54C2 40 10 22 22 26Z" fill="#b9bcc4" stroke="#6a6c72"/>
          <circle cx="28" cy="36" r="6" fill="#8a8c94"/><circle cx="62" cy="36" r="6" fill="#2fb36a"/><circle cx="54" cy="44" r="3.5" fill="#e0342c"/><circle cx="60" cy="52" r="3.5" fill="#f4c21b"/>
          <text x="45" y="76" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#ddd">WaveBird</text></svg>`;
      case "gbalink":  // 게임보이 어드밴스 + 게임큐브 연결 줄
        return `<svg viewBox="0 0 90 80"><path d="M18 50C10 30 40 20 50 10" fill="none" stroke="#5a4fa0" stroke-width="3" stroke-linecap="round"/>
          <rect x="34" y="34" width="52" height="32" rx="12" fill="#6a5cb4" stroke="#352b72"/><rect x="48" y="39" width="24" height="18" rx="2" fill="#2a3a2a"/>
          <circle cx="42" cy="50" r="3" fill="#352b72"/><circle cx="78" cy="47" r="2.4" fill="#352b72"/><circle cx="74" cy="53" r="2.4" fill="#352b72"/>
          <rect x="8" y="48" width="16" height="10" rx="4" fill="#352b72"/><text x="45" y="77" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#ddd">GBA 연결 줄</text></svg>`;
      case "konga":    // 동키 콩가(2003) 북 「타루콩가」
        return `<svg viewBox="0 0 90 90"><rect x="10" y="64" width="70" height="8" rx="3" fill="#5a3a1a"/>
          ${[22, 62].map(x => `<path d="M${x - 14} 30h28l-4 36h-20z" fill="#a8621f" stroke="#5a3a1a"/><ellipse cx="${x}" cy="30" rx="14" ry="5" fill="#f2e2c0" stroke="#5a3a1a"/><path d="M${x - 13} 42h26M${x - 12} 54h24" stroke="#5a3a1a" stroke-width="2"/>`).join("")}
          <text x="45" y="86" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#ddd">타루콩가</text></svg>`;
      case "mag":      // 게임 잡지 — 게임큐브 특집
        return `<svg viewBox="0 0 110 140"><rect x="6" y="6" width="96" height="128" fill="#fffbe6" stroke="#999"/>${img(art, 12, 34, 84, 76)}<rect x="6" y="6" width="96" height="28" fill="#3b3080"/>
          <text x="54" y="27" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="16" fill="#fff">게임 잡지</text><text x="54" y="124" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#c22">게임큐브 특집 · 공략 부록</text></svg>`;
      case "pricetag": // 용산 유리장의 가격표
        return `<svg viewBox="0 0 130 80"><rect x="4" y="8" width="122" height="56" rx="4" fill="#fff8d6" stroke="#c9a24a" stroke-width="3"/>
          <text x="65" y="30" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="15" fill="#3b3080">게임큐브 입하</text>
          <text x="65" y="50" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="9" fill="#c22">용산 유리장 · 일본판 · 대원판</text><path d="M30 64v12M100 64v12" stroke="#777" stroke-width="3"/></svg>`;
    }
    return "";
  }

  window.GC_RENDER = {console: console_, pad, prop, showcase};
})();
