/* 내집 오락실 · 세가 새턴 — 본체·패드·소품을 실물처럼 그리는 SVG (그림 파일 없이 코드로)
   SATURN_RENDER.console(kind) → {svg, slot:{x,y,w}}  (400×170. slot = 둥근 CD 뚜껑 가운데)
   kind: hst3200(1994 일본 첫 모델 · 회색) · samsung(1995 삼성새턴 · 북미판 바탕의 검정) · hst3220(1996 일본 흰 새턴) */
(() => {
  "use strict";
  let uid = 0;
  // 새턴 로고: 고리를 두른 행성 + 「SEGA SATURN」 (x, y 는 가운데)
  const RING = (x, y, s, col) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="6" fill="${col}"/><ellipse rx="11" ry="3.2" fill="none" stroke="${col}" stroke-width="1.4" transform="rotate(-18)"/></g>`;

  /* 3/4 시점 상자 — ps1_render.js 와 같은 방식(앞면 + 윗면 + 오른쪽 옆면) */
  const box = (x0, yb, W, D, H, kx, ky) => ({x0, yb, W, D, H, kx, ky, yf: yb + ky * D,
    top: `matrix(1 0 ${-kx} ${ky} ${x0 + kx * D} ${yb})`,
    side: `matrix(${-kx} ${ky} 0 1 ${x0 + W + kx * D} ${yb})`,
    front: `translate(${x0} ${yb + ky * D})`,
    pt: (u, w) => [x0 + kx * D + u - kx * w, yb + ky * w]});
  const NS = `vector-effect="non-scaling-stroke"`;

  const SKIN = {
    hst3200: {top: ["#a3a5ad", "#8b8d95"], fr: ["#7e8088", "#5f6168"], sd: ["#6c6e75", "#83858c"], lid: ["#b2b4bb", "#8e9098"], btn: ["#c9cbd2", "#8f939d"], ink: "#2c3a78", logo: "#2b4fb8", led: "#3f3", lab: "#e8e9ee", lab2: "#d0d2d8"},
    samsung: {top: ["#3a3b40", "#24252a"], fr: ["#2a2b30", "#151619"], sd: ["#1d1e22", "#2c2d32"], lid: ["#45464c", "#26272c"], btn: ["#55565c", "#2c2d32"], ink: "#c9ccd6", logo: "#6f8fe8", led: "#3f3", lab: "#d9dbe2", lab2: "#9a9ca6"},
    hst3220: {top: ["#f2f1ec", "#dcdbd4"], fr: ["#d6d5ce", "#b4b3ac"], sd: ["#bebdb6", "#d2d1ca"], lid: ["#faf9f5", "#d9d8d1"], btn: ["#fdfcf8", "#cfcec7"], ink: "#5a6aa8", logo: "#3a63d0", led: "#3f3", lab: "#7a7c86", lab2: "#9a9ca4"},
  };

  /* 새턴: 넓적한 상자, 왼쪽부터 가운데까지 큰 둥근 CD 뚜껑(위에 로고), 오른쪽에 POWER·RESET·OPEN, 뒤쪽 가운데 팩 꽂는 틈,
     앞면 왼쪽에 패드 단자 둘. 흰 새턴은 단추가 동그랗고 색이 연하다 */
  function saturn(id, kind){
    const k = SKIN[kind] || SKIN.hst3200;
    const b = box(14, 34, 312, 136, 40, .42, .5);
    const lc = [126, 74], lr = 58;
    const [cx, cy] = b.pt(...lc);
    const btn = (u, w, rw, rh, label, col) => `<rect x="${u - rw / 2}" y="${w - rh / 2 + 1.6}" width="${rw}" height="${rh}" rx="${kind === "hst3220" ? rh / 2 : 2.4}" fill="#000" opacity=".35"/>
      <rect x="${u - rw / 2}" y="${w - rh / 2}" width="${rw}" height="${rh}" rx="${kind === "hst3220" ? rh / 2 : 2.4}" fill="url(#bt${id})" stroke="${k.btn[1]}" stroke-width=".6" ${NS}/>
      <text x="${u}" y="${w + rh / 2 + 6}" text-anchor="middle" font-family="Arial,Helvetica" font-weight="700" font-size="4.4" fill="${col || k.lab}" letter-spacing=".4">${label}</text>`;
    const port = u => `<path d="M${u} 8h34l-3 16h-28z" fill="#000" opacity=".55"/><path d="M${u + 4} 11h26l-2 10h-22z" fill="#111"/>
      ${Array.from({length: 4}, (_, i) => `<rect x="${u + 7 + i * 5.4}" y="14" width="3.4" height="3" rx=".4" fill="#8e8f95"/>`).join("")}`;
    return {slot: {x: cx - 48, y: cy + 4, w: 96}, svg: `
      <defs>
        <linearGradient id="tp${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${k.top[0]}"/><stop offset="1" stop-color="${k.top[1]}"/></linearGradient>
        <linearGradient id="fr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${k.fr[0]}"/><stop offset="1" stop-color="${k.fr[1]}"/></linearGradient>
        <linearGradient id="sd${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${k.sd[0]}"/><stop offset="1" stop-color="${k.sd[1]}"/></linearGradient>
        <radialGradient id="ld${id}" cx=".42" cy=".36" r=".8"><stop offset="0" stop-color="${k.lid[0]}"/><stop offset="1" stop-color="${k.lid[1]}"/></radialGradient>
        <linearGradient id="bt${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${k.btn[0]}"/><stop offset="1" stop-color="${k.btn[1]}"/></linearGradient>
        <filter id="bl${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
      </defs>
      <ellipse cx="${b.x0 + b.W / 2 + 30}" cy="${b.yf + b.H + 4}" rx="${b.W / 2 + 30}" ry="10" fill="#000" opacity=".5" filter="url(#bl${id})"/>
      <!-- 오른쪽 옆면: 바람구멍 -->
      <g transform="${b.side}">
        <path d="M0 0h${b.D}v${b.H - 3}q0 3 -3 3h${-b.D + 3}z" fill="url(#sd${id})"/>
        ${Array.from({length: 14}, (_, i) => `<rect x="${30 + i * 6}" y="9" width="3" height="${b.H - 18}" rx="1.2" fill="#000" opacity=".45"/>`).join("")}
      </g>
      <!-- 윗면 -->
      <g transform="${b.top}">
        <rect x="0" y="0" width="${b.W}" height="${b.D}" rx="7" fill="url(#tp${id})"/>
        <path d="M8 2h${b.W - 16}" stroke="#fff" stroke-opacity=".35" stroke-width="1.2" ${NS}/>
        <!-- 뒤쪽 팩 꽂는 틈(확장 램·백업 메모리) -->
        <rect x="196" y="10" width="92" height="16" rx="2" fill="#000" opacity=".25"/><rect x="202" y="14" width="80" height="8" rx="1.5" fill="#111"/>
        <path d="M202 14h80" stroke="#fff" stroke-opacity=".15" ${NS}/>
        <!-- 큰 둥근 CD 뚜껑 -->
        <circle cx="${lc[0]}" cy="${lc[1] + 2.4}" r="${lr + 3}" fill="#000" opacity=".35"/>
        <circle cx="${lc[0]}" cy="${lc[1]}" r="${lr}" fill="url(#ld${id})"/>
        <circle cx="${lc[0]}" cy="${lc[1]}" r="${lr - 8}" fill="none" stroke="#000" stroke-opacity=".12" stroke-width="1" ${NS}/>
        <path d="M${lc[0] - lr * .8} ${lc[1] - lr * .55}a${lr} ${lr} 0 0 1 ${lr * 1.6} 0" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.2" ${NS}/>
        ${RING(lc[0], lc[1] - 20, 1.1, k.logo)}
        <text x="${lc[0]}" y="${lc[1] + 4}" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="10" fill="${k.ink}" letter-spacing="1.6">SEGA</text>
        <text x="${lc[0]}" y="${lc[1] + 16}" text-anchor="middle" font-family="Arial,Helvetica" font-weight="700" font-size="9" fill="${k.ink}" letter-spacing="3">SATURN</text>
        ${kind === "samsung" ? `<text x="${lc[0]}" y="${lc[1] + 30}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5.4" fill="${k.lab2}" letter-spacing="2">SAMSUNG</text>` : ""}
        <!-- 오른쪽 단추 -->
        ${btn(236, 52, 26, 10, "POWER")}${btn(272, 52, 22, 10, "RESET")}${btn(254, 96, 34, 12, "OPEN", k.logo)}
        <rect class="led" x="228" y="70" width="12" height="2" rx="1" fill="${k.led}"/>
      </g>
      <!-- 앞면: 왼쪽 패드 단자 둘 + 오른쪽 이름 -->
      <g transform="${b.front}">
        <path d="M0 0h${b.W}v${b.H - 4}q0 4 -4 4h${-b.W + 8}q-4 0 -4 -4z" fill="url(#fr${id})"/>
        <path d="M2 .5h${b.W - 4}" stroke="#fff" stroke-opacity=".3" stroke-width="1"/>
        ${port(26)}${port(70)}
        <text x="${b.W - 18}" y="24" text-anchor="end" font-family="Arial" font-weight="700" font-size="7" fill="${k.lab2}" letter-spacing="2">${kind === "samsung" ? "SAMSUNG SATURN" : "SEGA SATURN"}</text>
        <rect x="0" y="${b.H - 2}" width="${b.W}" height="2" fill="#000" opacity=".4"/>
      </g>`};
  }

  function console_(kind){
    const id = ++uid, r = saturn(id, kind);
    return {svg: `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${r.svg}</svg>`, slot: r.slot};
  }
  function showcase(){ return console_("hst3200").svg; }

  /* 패드: 넓적한 새턴 패드 — 왼쪽 방향키, 오른쪽 A B C / X Y Z 여섯 단추, 위 L·R, 가운데 START (240×110).
     회색 일본 첫 패드는 회색 단추에 파란 글자, 흰 새턴 패드는 알록달록한 단추, 삼성새턴(북미판 바탕)은 검은 패드 */
  function pad(kind){
    const id = ++uid;
    const body = kind === "hst3220" ? ["#fbfaf6", "#cfcec7"] : kind === "samsung" ? ["#3a3b40", "#16171a"] : ["#a6a8b0", "#73757d"];
    const col = kind === "hst3220" ? {A: "#7a5fd0", B: "#f2c22a", C: "#2fb06a", X: "#e85a8a", Y: "#3a9ee8", Z: "#f08a2a"}
      : kind === "samsung" ? {A: "#2a2b30", B: "#2a2b30", C: "#2a2b30", X: "#3c3d42", Y: "#3c3d42", Z: "#3c3d42"}
      : {A: "#8a8d96", B: "#8a8d96", C: "#8a8d96", X: "#9a9da6", Y: "#9a9da6", Z: "#9a9da6"};
    const ink = kind === "samsung" ? "#c9ccd6" : kind === "hst3220" ? "#fff" : "#2c3a78";
    const fb = (x, y, L, r) => `<circle cx="${x}" cy="${y + 1.2}" r="${r}" fill="#000" opacity=".35"/><circle cx="${x}" cy="${y}" r="${r}" fill="${col[L]}"/>
      <circle cx="${x - r * .3}" cy="${y - r * .35}" r="${r * .45}" fill="#fff" opacity=".22"/><text x="${x}" y="${y + 2.4}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="6.4" fill="${ink}">${L}</text>`;
    const shape = "M40 22C70 16 170 16 200 22C226 27 236 52 232 74C228 96 210 104 192 96C176 89 166 80 150 78C130 76 110 76 90 78C74 80 64 89 48 96C30 104 12 96 8 74C4 52 14 27 40 22Z";
    return `<svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="p${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${body[0]}"/><stop offset="1" stop-color="${body[1]}"/></linearGradient></defs>
      <path d="M120 18q0 -10 14 -18" fill="none" stroke="#1c1d20" stroke-width="3.4" stroke-linecap="round"/>
      <rect x="28" y="13" width="50" height="11" rx="5" fill="${body[1]}"/><rect x="162" y="13" width="50" height="11" rx="5" fill="${body[1]}"/>
      <text x="40" y="21" font-family="Arial" font-weight="700" font-size="5" fill="${ink}" opacity=".7">L</text><text x="196" y="21" font-family="Arial" font-weight="700" font-size="5" fill="${ink}" opacity=".7">R</text>
      <path d="${shape}" fill="#000" opacity=".35" transform="translate(1 3)"/>
      <path d="${shape}" fill="url(#p${id})" stroke="#000" stroke-opacity=".3" stroke-width=".8"/>
      <path d="M36 28C70 21 170 21 204 28" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.4"/>
      <!-- 방향키(둥근 판 위 십자) -->
      <circle cx="54" cy="56" r="22" fill="#000" opacity=".14"/><circle cx="54" cy="56" r="20" fill="${body[1]}" opacity=".5"/>
      <path d="M48 40h12v10h10v12h-10v10h-12v-10h-10v-12h10z" fill="${kind === "hst3220" ? "#8a8c96" : "#2a2b30"}"/>
      <path d="M49 41h10" stroke="#fff" stroke-opacity=".25"/>
      <!-- 가운데 -->
      ${RING(120, 40, .7, kind === "hst3220" ? "#3a63d0" : ink)}
      <text x="120" y="54" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5.6" fill="${ink === "#fff" ? "#5a6aa8" : ink}" letter-spacing="1.4">SEGA SATURN</text>
      <ellipse cx="120" cy="68" rx="7" ry="3.6" fill="${kind === "hst3220" ? "#8a8c96" : "#2a2b30"}"/><text x="120" y="78" text-anchor="middle" font-family="Arial" font-size="4" fill="${ink === "#fff" ? "#5a6aa8" : ink}">START</text>
      <!-- A B C / X Y Z -->
      ${fb(170, 66, "A", 7.4)}${fb(188, 60, "B", 7.4)}${fb(206, 52, "C", 7.4)}
      ${fb(164, 46, "X", 5.4)}${fb(180, 40, "Y", 5.4)}${fb(196, 34, "Z", 5.4)}
    </svg>`;
  }

  const img = (art, x, y, w, h, extra) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" ${extra || ""}/>` : "";
  function prop(k, art){
    const id = ++uid;
    switch (k){
      case "sscase":   // 새턴 CD 케이스(일본판 — 왼쪽 세로 띠) + 디스크
        return `<svg viewBox="0 0 120 100"><circle cx="92" cy="66" r="24" fill="#d9d9de"/><circle cx="92" cy="66" r="24" fill="url(#r${id})" opacity=".35"/><circle cx="92" cy="66" r="6" fill="#fff" stroke="#aaa"/>
          <defs><linearGradient id="r${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#36f"/><stop offset=".5" stop-color="#f3c"/><stop offset="1" stop-color="#3fc"/></linearGradient></defs>
          <rect x="6" y="10" width="80" height="80" rx="2" fill="#000"/>${img(art, 18, 12, 66, 76)}<rect x="6" y="10" width="12" height="80" fill="#e9e9ee"/>${RING(12, 22, .35, "#2b4fb8")}
          <text x="14" y="86" font-family="Arial" font-weight="700" font-size="5.4" fill="#2b4fb8" transform="rotate(-90 14 86)">SEGA SATURN</text>
          <rect x="6" y="10" width="80" height="80" rx="2" fill="#fff" opacity=".1" stroke="#ccc"/></svg>`;
      case "ram":      // 확장 램 카트리지 4MB
        return `<svg viewBox="0 0 90 70"><g transform="rotate(-8 45 35)"><rect x="12" y="12" width="66" height="46" rx="3" fill="#000" opacity=".35" transform="translate(1.5 2)"/>
          <rect x="12" y="12" width="66" height="46" rx="3" fill="#2a2b30" stroke="#55565c"/><rect x="18" y="18" width="54" height="26" rx="2" fill="#e9e6dc"/>
          <text x="45" y="29" text-anchor="middle" font-family="Arial Black,Arial" font-size="8" fill="#c41a1a">4MB</text><text x="45" y="39" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.6" fill="#333">EXTENDED RAM</text>
          ${Array.from({length: 9}, (_, i) => `<rect x="${20 + i * 6}" y="50" width="3.4" height="6" fill="#c9a24a"/>`).join("")}</g></svg>`;
      case "backup":   // 파워 메모리(백업 카트리지)
        return `<svg viewBox="0 0 80 70"><g transform="rotate(10 40 35)"><rect x="12" y="10" width="56" height="48" rx="3" fill="#8f9199" stroke="#5f6168"/><rect x="18" y="16" width="44" height="24" rx="2" fill="#2b4fb8"/>
          ${RING(40, 25, .5, "#fff")}<text x="40" y="37" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.6" fill="#fff">POWER MEMORY</text>
          <text x="40" y="50" text-anchor="middle" font-family="Arial" font-size="4" fill="#222">BACKUP RAM 4M</text></g></svg>`;
      case "multitap":
        return `<svg viewBox="0 0 120 60"><path d="M10 18h100l6 26h-112z" fill="#8f9199" stroke="#555"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${14 + i * 16}" y="27" width="12" height="9" rx="2" fill="#1a1a1a"/><text x="${20 + i * 16}" y="51" text-anchor="middle" font-family="Arial" font-size="6" fill="#333">${i + 1}</text>`).join("")}<path d="M60 18q0 -12 30 -14" stroke="#333" stroke-width="2" fill="none"/></svg>`;
      case "mag":
        return `<svg viewBox="0 0 110 140"><rect x="6" y="6" width="96" height="128" fill="#fffbe6" stroke="#999"/>${img(art, 12, 34, 84, 76)}<rect x="6" y="6" width="96" height="28" fill="#1b3f9c"/>
          <text x="54" y="27" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="16" fill="#fff">게임 잡지</text><text x="54" y="124" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#c22">새턴 특집 · 신작 화면</text></svg>`;
      case "pad3d":    // 3D 컨트롤 패드(나이츠와 함께) — 동그란 몸통 가운데 아날로그 스틱
        return `<svg viewBox="0 0 100 80"><ellipse cx="50" cy="44" rx="44" ry="30" fill="#000" opacity=".3" transform="translate(1 3)"/><ellipse cx="50" cy="44" rx="44" ry="30" fill="#e9e8e2" stroke="#9a9992"/>
          <circle cx="30" cy="42" r="11" fill="#c9c8c1"/><circle cx="30" cy="42" r="7" fill="#3a3b40"/><circle cx="28" cy="40" r="2.4" fill="#fff" opacity=".25"/>
          ${[["#7a5fd0", 64, 50], ["#f2c22a", 72, 44], ["#2fb06a", 80, 38], ["#e85a8a", 62, 38], ["#3a9ee8", 70, 32], ["#f08a2a", 78, 26]].map(([c, x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${c}"/>`).join("")}
          <text x="50" y="68" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5" fill="#5a6aa8">3D CONTROL PAD</text></svg>`;
      case "demo":     // 체험판 CD
        return `<svg viewBox="0 0 90 90"><circle cx="45" cy="45" r="38" fill="#e9e9ee" stroke="#aaa"/><circle cx="45" cy="45" r="38" fill="url(#r${id})" opacity=".5"/><circle cx="45" cy="45" r="9" fill="#fff" stroke="#bbb"/>
          <defs><linearGradient id="r${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6cf"/><stop offset=".5" stop-color="#f6c"/><stop offset="1" stop-color="#fe6"/></linearGradient></defs>
          ${RING(45, 22, .6, "#2b4fb8")}<text x="45" y="70" text-anchor="middle" font-family="Arial" font-weight="700" font-size="6" fill="#333">체험판 CD</text></svg>`;
      case "trans":
        return `<svg viewBox="0 0 110 76"><rect x="10" y="16" width="80" height="54" rx="5" fill="#e9e3d2" stroke="#7a7262"/><rect x="18" y="26" width="64" height="20" rx="2" fill="#c8bfa8"/><text x="50" y="40" text-anchor="middle" font-family="Arial Black" font-size="9" fill="#444">220V→100V</text><rect x="62" y="52" width="16" height="10" rx="2" fill="#c22"/></svg>`;
    }
    return "";
  }

  window.SATURN_RENDER = {console: console_, pad, prop, showcase};
})();
