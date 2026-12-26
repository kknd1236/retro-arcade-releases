/* 내집 오락실 · 플레이스테이션 — 본체·패드·소품을 실물처럼 그리는 SVG (그림 파일 없이 코드로)
   PS1_RENDER.console(kind) → {svg, slot:{x,y,w}}  (400×170. slot = 동그란 CD 뚜껑 가운데)
   kind: scph1000(1994 첫 모델) · scph5500(1996) · scph7000(1997 듀얼 쇼크) · psone(2000 작고 둥근 PS one) */
(() => {
  "use strict";
  let uid = 0;
  // 플레이스테이션 로고(빨강 P · 노랑 S · 초록 · 파랑) — 크기 약 22×18, (x, y) 는 왼쪽 위
  const PSLOGO = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M2 0l6 -2v15l-6 2z" fill="#e4002b"/><path d="M8 -2q11 1 9 8q-2 5 -9 3" fill="none" stroke="#f7b500" stroke-width="2.2"/><path d="M0 14l13 -4 7 2 -13 4z" fill="#00a651"/><path d="M13 10l9 2 -2 3 -7 -2z" fill="#0072ce"/></g>`;

  /* 3/4 시점 상자 — 실물 사진처럼 앞면 + 윗면 + 오른쪽 옆면.
     윗면은 평면도(u 가로 0~W, w 깊이 0=뒤 ~ D=앞)로 그려 matrix 로 눕히고, 옆면은 (w, h), 앞면은 (u, h) 로 그린다 */
  const box = (x0, yb, W, D, H, kx, ky) => ({x0, yb, W, D, H, kx, ky, yf: yb + ky * D,
    top: `matrix(1 0 ${-kx} ${ky} ${x0 + kx * D} ${yb})`,
    side: `matrix(${-kx} ${ky} 0 1 ${x0 + W + kx * D} ${yb})`,
    front: `translate(${x0} ${yb + ky * D})`,
    pt: (u, w) => [x0 + kx * D + u - kx * w, yb + ky * w]});
  const NS = `vector-effect="non-scaling-stroke"`;

  /* SCPH-1000·5500·7000: 회색 납작한 상자, 가운데 큰 둥근 뚜껑, 왼쪽 RESET·POWER, 오른쪽 OPEN, 앞면 가운데 홈에 패드·메모리 카드 단자 둘,
     오른쪽 옆면은 세로 바람구멍 */
  function ps(id, kind){
    const b = box(14, 36, 300, 132, 38, .42, .5), c = kind === "scph1000" ? "#bdbec2" : "#b9babf";
    const lc = [150, 64], lr = 60;   // 뚜껑 가운데·반지름(평면도)
    const [cx, cy] = b.pt(...lc);
    const btn = (u, w, r, label, col) => `<circle cx="${u}" cy="${w + 1.6}" r="${r}" fill="#7d7e84"/><circle cx="${u}" cy="${w}" r="${r}" fill="url(#bt${id})" stroke="#8a8b90" stroke-width=".6" ${NS}/>
      <path d="M${u - r * .7} ${w - r * .55}a${r} ${r} 0 0 1 ${r * 1.4} 0" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1"/>
      <text x="${u}" y="${w + r * .22}" text-anchor="middle" font-family="Arial,Helvetica" font-size="${Math.max(3.4, r * .3)}" fill="${col || "#6d7480"}" letter-spacing=".2">${label}</text>`;
    const port = u => `
      <rect x="${u}" y="5" width="40" height="6" rx="1.5" fill="#55565c"/><rect x="${u + 3}" y="6.5" width="34" height="3" rx="1" fill="#1d1e21"/>
      <text x="${u + 20}" y="15.2" text-anchor="middle" font-family="Arial" font-size="2.8" fill="#4b4c52" letter-spacing=".3">MEMORY CARD</text>
      <path d="M${u + 3} 18h34l-2 12h-30z" fill="#5d5e64"/><path d="M${u + 6} 20h28l-1.6 8h-24.8z" fill="#1a1b1e"/>
      ${[0, 1, 2].map(i => `<rect x="${u + 8 + i * 8.6}" y="22" width="6.4" height="4" rx=".6" fill="#8e8f95"/>`).join("")}`;
    return {slot: {x: cx - 48, y: cy + 4, w: 96}, svg: `
      <defs>
        <linearGradient id="tp${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d0d1d5"/><stop offset="1" stop-color="${c}"/></linearGradient>
        <linearGradient id="fr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a6a7ac"/><stop offset=".85" stop-color="#8f9095"/><stop offset="1" stop-color="#6c6d72"/></linearGradient>
        <linearGradient id="sd${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7f8085"/><stop offset="1" stop-color="#9a9ba0"/></linearGradient>
        <radialGradient id="ld${id}" cx=".42" cy=".38" r=".75"><stop offset="0" stop-color="#d9dade"/><stop offset=".7" stop-color="#c3c4c8"/><stop offset="1" stop-color="#aeafb4"/></radialGradient>
        <radialGradient id="bt${id}" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#d6d7db"/><stop offset="1" stop-color="#a9aaaf"/></radialGradient>
        <filter id="bl${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
      </defs>
      <ellipse cx="${b.x0 + b.W / 2 + 30}" cy="${b.yf + b.H + 4}" rx="${b.W / 2 + 30}" ry="10" fill="#000" opacity=".5" filter="url(#bl${id})"/>
      <!-- 오른쪽 옆면: 바람구멍 -->
      <g transform="${b.side}">
        <path d="M0 0h${b.D}v${b.H - 2}q0 2 -2 2h${-b.D + 2}z" fill="url(#sd${id})"/>
        ${Array.from({length: 22}, (_, i) => `<rect x="${12 + i * 5}" y="7" width="2.6" height="${b.H - 13}" rx="1" fill="#55565b"/><rect x="${14.6 + i * 5}" y="7" width="1" height="${b.H - 13}" fill="#b3b4b9" opacity=".6"/>`).join("")}
      </g>
      <!-- 윗면 -->
      <g transform="${b.top}">
        <rect x="0" y="0" width="${b.W}" height="${b.D}" rx="5" fill="url(#tp${id})"/>
        <!-- 뒤쪽 양옆의 한 단 높은 어깨, 세 판으로 나뉜 금 -->
        <path d="M0 0h86v22q0 3 -3 3h-83z" fill="#c9cace"/><path d="M0 25h83q3 0 3 -3" fill="none" stroke="#8d8e93" stroke-width="1" ${NS}/>
        <path d="M214 0h86v25h-83q-3 0 -3 -3z" fill="#c9cace"/><path d="M300 25h-83q-3 0 -3 -3" fill="none" stroke="#8d8e93" stroke-width="1" ${NS}/>
        <path d="M78 25v${b.D - 25}M222 25v${b.D - 25}" stroke="#9c9da2" stroke-width=".8" ${NS}/>
        <path d="M79 25v${b.D - 25}M223 25v${b.D - 25}" stroke="#fff" stroke-opacity=".5" stroke-width=".6" ${NS}/>
        <!-- 큰 둥근 뚜껑 -->
        <circle cx="${lc[0]}" cy="${lc[1] + 2}" r="${lr + 2}" fill="#8a8b90"/>
        <circle cx="${lc[0]}" cy="${lc[1]}" r="${lr}" fill="url(#ld${id})"/>
        <path d="M${lc[0] - lr * .8} ${lc[1] - lr * .55}a${lr} ${lr} 0 0 1 ${lr * 1.6} 0" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.2" ${NS}/>
        <text x="${lc[0]}" y="${lc[1] - 30}" text-anchor="middle" font-family="Times New Roman,serif" font-weight="700" font-size="11" fill="#3a3b42" letter-spacing="1.4">SONY</text>
        ${PSLOGO(lc[0] - 9, lc[1] + 20, .8)}
        <text x="${lc[0] + 1}" y="${lc[1] + 41}" text-anchor="middle" font-family="Arial,Helvetica" font-style="italic" font-weight="700" font-size="6.4" fill="#3a3b42">PlayStation</text>
        <!-- 단추 -->
        ${btn(44, 44, 9, "RESET")}${btn(40, 88, 16, "POWER", "#4f8c97")}
        <rect class="led" x="35" y="112" width="9" height="1.8" rx=".9" fill="#3f3"/>
        ${btn(260, 104, 15, "OPEN", "#4f8c97")}
        <text x="128" y="128" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#5a5b61">1</text>
        <text x="186" y="128" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#5a5b61">2</text>
      </g>
      <!-- 앞면: 가운데 홈 + 단자 둘 -->
      <g transform="${b.front}">
        <path d="M0 0h${b.W}v${b.H - 3}q0 3 -3 3h${-b.W + 6}q-3 0 -3 -3z" fill="url(#fr${id})"/>
        <path d="M0 .5h${b.W}" stroke="#e1e2e6" stroke-width="1"/>
        <path d="M100 2h108v32h-108z" fill="#8a8b90"/><path d="M100 2h108" stroke="#5e5f64" stroke-width="1.2"/><path d="M100 2v32M208 2v32" stroke="#6f7075" stroke-width=".8"/>
        ${port(108)}${port(160)}
        <rect x="0" y="${b.H - 2}" width="${b.W}" height="2" fill="#4c4d52"/>
      </g>`};
  }

  /* PS one(2000): 작고 둥근 흰빛 상자, 앞쪽 왼쪽 전원(I/⏻ RESET)·오른쪽 꺼내기(파란 ▲) 단추, 옆면은 매끈 */
  function psone(id){
    const b = box(58, 44, 236, 120, 26, .42, .5), lc = [118, 60], lr = 52;
    const [cx, cy] = b.pt(...lc);
    const rb = (u, w, sym, lab) => `<circle cx="${u}" cy="${w + 1.4}" r="12" fill="#a9abb0"/><circle cx="${u}" cy="${w}" r="12" fill="url(#bt${id})" stroke="#b4b6bb" stroke-width=".6" ${NS}/>
      <path d="M${u - 8} ${w - 6}a12 12 0 0 1 16 0" fill="none" stroke="#fff" stroke-opacity=".7"/>${sym}${lab ? `<text x="${u}" y="${w + 7}" text-anchor="middle" font-family="Arial" font-size="3" fill="#6b6d73">${lab}</text>` : ""}`;
    const port = u => `<rect x="${u}" y="3" width="30" height="4.5" rx="1.2" fill="#9a9ca1"/><rect x="${u + 2}" y="4.2" width="26" height="2.2" rx=".8" fill="#2a2b2e"/>
      <path d="M${u + 2} 10h26l-1.6 10h-22.8z" fill="#2a2b2e"/>${[0, 1, 2].map(i => `<rect x="${u + 6 + i * 6.6}" y="13" width="5" height="3.6" rx=".5" fill="#9b9da2"/>`).join("")}`;
    return {slot: {x: cx - 46, y: cy + 4, w: 92}, svg: `
      <defs>
        <linearGradient id="tp${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f2f4"/><stop offset="1" stop-color="#dcdde1"/></linearGradient>
        <linearGradient id="fr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d7d8dc"/><stop offset="1" stop-color="#a9abb0"/></linearGradient>
        <linearGradient id="sd${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b5b7bc"/><stop offset="1" stop-color="#cfd0d4"/></linearGradient>
        <radialGradient id="ld${id}" cx=".42" cy=".36" r=".8"><stop offset="0" stop-color="#fafbfc"/><stop offset="1" stop-color="#d4d5d9"/></radialGradient>
        <radialGradient id="bt${id}" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fbfbfc"/><stop offset="1" stop-color="#cdced3"/></radialGradient>
        <filter id="bl${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
      </defs>
      <ellipse cx="${b.x0 + b.W / 2 + 26}" cy="${b.yf + b.H + 4}" rx="${b.W / 2 + 26}" ry="9" fill="#000" opacity=".45" filter="url(#bl${id})"/>
      <!-- 둥근 몸통: 윗면 모양을 아래로 겹겹이 밀어 앞·옆 둘레를 만든다 -->
      <linearGradient id="ex${id}" gradientUnits="userSpaceOnUse" x1="${b.W - 60}" y1="0" x2="${b.W}" y2="0"><stop offset="0" stop-color="#c9cace"/><stop offset="1" stop-color="#a7a9ae"/></linearGradient>
      ${Array.from({length: b.H}, (_, i) => b.H - i).map(h => `<rect x="0" y="0" width="${b.W}" height="${b.D}" rx="24" fill="${h > b.H - 3 ? "#8d8f94" : `url(#ex${id})`}" transform="translate(0 ${h}) ${b.top}"/>`).join("")}
      <g transform="${b.top}">
        <rect x="0" y="0" width="${b.W}" height="${b.D}" rx="24" fill="url(#tp${id})"/>
        <path d="M30 4h176q16 0 22 14" fill="none" stroke="#fff" stroke-width="1.4" ${NS}/>
        <circle cx="${lc[0]}" cy="${lc[1] + 2}" r="${lr + 2}" fill="#b9bbc0"/><circle cx="${lc[0]}" cy="${lc[1]}" r="${lr}" fill="url(#ld${id})"/>
        <path d="M${lc[0] - 40} ${lc[1] - 30}a${lr} ${lr} 0 0 1 80 0" fill="none" stroke="#fff" stroke-width="1.2" ${NS}/>
        <text x="${lc[0] + 4}" y="${lc[1] - 26}" text-anchor="middle" font-family="Times New Roman,serif" font-weight="700" font-size="9" fill="#5a5c63" letter-spacing="1">SONY</text>
        ${PSLOGO(lc[0] - 5, lc[1] + 18, .45)}<text x="${lc[0] + 2}" y="${lc[1] + 34}" text-anchor="middle" font-family="Arial" font-style="italic" font-size="5.6" fill="#5a5c63">PS one</text>
        ${rb(24, 92, `<text x="24" y="92" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5" fill="#2f9a4a">I/⏻</text>`, "RESET")}
        ${rb(212, 96, `<path d="M207 97l5 -7 5 7z" fill="#4a7fd6"/><rect x="207" y="98.5" width="10" height="1.6" fill="#4a7fd6"/>`)}
        <rect class="led" x="20" y="108" width="8" height="1.6" rx=".8" fill="#3f3"/>
      </g>
      <g transform="${b.front}">
        <path d="M24 .6h${b.W - 48}" stroke="#fff" stroke-width="1"/>
        ${port(104)}${port(146)}
      </g>`};
  }

  function console_(kind){
    const id = ++uid, r = kind === "psone" ? psone(id) : ps(id, kind);
    return {svg: `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${r.svg}</svg>`, slot: r.slot};
  }
  function showcase(){ return console_("scph1000").svg; }

  /* 패드: 1997년 전은 아날로그 스틱 없는 패드(SCPH-1080), 뒤는 듀얼 쇼크(스틱 둘·ANALOG 단추·진동) — 240×110.
     실물처럼 L1·L2·R1·R2, 동그란 홈 안의 네 갈래 방향키, ○×△□ 색 기호, SELECT·START, 위로 나가는 줄 */
  function pad(kind){
    const id = ++uid, ds = kind === "scph7000" || kind === "psone", one = kind === "psone";
    const body = one ? "#e3e4e8" : "#b9babf", key = one ? "#5b6788" : "#36373c", keyHi = one ? "#7e8aab" : "#55565c";
    const shape = "M120 24L158 24C166 14 196 12 212 22C228 34 232 62 227 82C222 100 208 108 197 101C187 95 181 84 172 76C160 68 80 68 68 76C59 84 53 95 43 101C32 108 18 100 13 82C8 62 12 34 28 22C44 12 74 14 82 24Z";
    const arrow = `<path d="M-5.5 -19h11v9l-5.5 6l-5.5 -6z" fill="${key}"/><path d="M-4.5 -18h9" stroke="${keyHi}" stroke-width="1.2"/><path d="M0 -16l-2 3h4z" fill="${one ? "#c9cfe0" : "#77787e"}"/>`;
    const fb = (x, y, sym) => `<circle cx="${x}" cy="${y + 1}" r="7.4" fill="#000" opacity=".35"/><circle cx="${x}" cy="${y}" r="7.2" fill="url(#bb${id})"/>${sym}`;
    const stick = x => `<circle cx="${x}" cy="74" r="16" fill="${body}"/><circle cx="${x}" cy="74" r="16" fill="url(#sh${id})"/><circle cx="${x}" cy="74" r="12.5" fill="#26272b"/>
      <circle cx="${x}" cy="73" r="10.5" fill="${one ? "#55618a" : "#303136"}"/><circle cx="${x}" cy="73" r="7.5" fill="none" stroke="${one ? "#6e7aa0" : "#45464c"}" stroke-width="1.4"/><circle cx="${x - 3}" cy="70" r="3" fill="#fff" opacity=".12"/>`;
    return `<svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="p${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${one ? "#f4f5f7" : "#cdced2"}"/><stop offset=".55" stop-color="${body}"/><stop offset="1" stop-color="${one ? "#b9bbc1" : "#8b8c91"}"/></linearGradient>
        <radialGradient id="sh${id}" cx=".5" cy=".3" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></radialGradient>
        <radialGradient id="bb${id}" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#4a4b51"/><stop offset="1" stop-color="#1b1c1f"/></radialGradient>
      </defs>
      <path d="M134 22q0 -12 18 -22" fill="none" stroke="#2b2c30" stroke-width="3.4" stroke-linecap="round"/>
      <rect x="32" y="12" width="44" height="12" rx="5" fill="${one ? "#c4c6cc" : "#8f9095"}"/><rect x="164" y="12" width="44" height="12" rx="5" fill="${one ? "#c4c6cc" : "#8f9095"}"/>
      <path d="M36 14h36M168 14h36" stroke="#fff" stroke-opacity=".4"/>
      <path d="${shape}" fill="#000" opacity=".35" transform="translate(1 3)"/>
      <path d="${shape}" fill="url(#p${id})" stroke="${one ? "#a3a5ab" : "#6f7075"}" stroke-width=".8"/>
      <path d="M30 26C44 18 70 18 80 28" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.4"/><path d="M160 28C170 18 196 18 210 26" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.4"/>
      <!-- 방향키 -->
      <circle cx="56" cy="46" r="23" fill="#000" opacity=".1"/><circle cx="56" cy="46" r="22" fill="none" stroke="#fff" stroke-opacity=".3"/>
      <g transform="translate(56 46)">${[0, 90, 180, 270].map(a => `<g transform="rotate(${a})">${arrow}</g>`).join("")}</g>
      <!-- ○×△□ -->
      <circle cx="184" cy="46" r="23" fill="#000" opacity=".1"/><circle cx="184" cy="46" r="22" fill="none" stroke="#fff" stroke-opacity=".3"/>
      <g stroke-width="1.5" fill="none" stroke-linejoin="round">
        ${fb(184, 31, `<path d="M180.6 33.6l3.4 -6 3.4 6z" stroke="#33c29a"/>`)}
        ${fb(199, 46, `<circle cx="199" cy="46" r="3.4" stroke="#f04a5e"/>`)}
        ${fb(184, 61, `<path d="M181 58l6 6M187 58l-6 6" stroke="#7fb2ee"/>`)}
        ${fb(169, 46, `<rect x="166" y="43" width="6" height="6" stroke="#e78fd0"/>`)}
      </g>
      <!-- 가운데 -->
      <text x="120" y="35" text-anchor="middle" font-family="Times New Roman,serif" font-weight="700" font-size="10" fill="#2f3036" letter-spacing=".6">SONY</text>
      ${PSLOGO(115, 40, .35)}<text x="120" y="51.5" text-anchor="middle" font-family="Arial" font-weight="700" font-size="3.6" fill="#2f3036">${one ? "PS one" : "PlayStation"}</text>
      <rect x="96" y="49" width="12" height="5" rx="1.6" fill="${key}"/><text x="102" y="59" text-anchor="middle" font-family="Arial" font-size="3.2" fill="#3a3b40">SELECT</text>
      <path d="M132 48.5l11 2.5l-11 2.5z" fill="${key}"/><text x="138" y="59" text-anchor="middle" font-family="Arial" font-size="3.2" fill="#3a3b40">START</text>
      ${ds ? `${stick(94)}${stick(146)}<rect x="114" y="62" width="12" height="5" rx="1.4" fill="${key}"/><text x="120" y="61" text-anchor="middle" font-family="Arial" font-size="3" fill="#3a3b40">ANALOG</text>
        <rect class="led" x="116.5" y="69" width="7" height="2" rx=".6" fill="#5a1414"/>` : ""}
    </svg>`;
  }

  const img = (art, x, y, w, h, extra) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" ${extra || ""}/>` : "";
  function prop(k, art){
    const id = ++uid;
    switch (k){
      case "pscase":   // 일본판 CD 케이스(검은 띠 「PlayStation」) + 디스크
        return `<svg viewBox="0 0 120 100"><circle cx="92" cy="66" r="24" fill="#111"/><circle cx="92" cy="66" r="24" fill="url(#r${id})" opacity=".25"/><circle cx="92" cy="66" r="6" fill="#ccc"/>
          <defs><linearGradient id="r${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#36f"/><stop offset=".5" stop-color="#f3c"/><stop offset="1" stop-color="#3fc"/></linearGradient></defs>
          <rect x="6" y="10" width="80" height="80" rx="2" fill="#000"/>${img(art, 16, 12, 68, 76)}<rect x="6" y="10" width="10" height="80" fill="#111"/><text x="13" y="84" font-family="Arial" font-weight="700" font-size="6" fill="#fff" transform="rotate(-90 13 84)">PlayStation</text>
          <rect x="6" y="10" width="80" height="80" rx="2" fill="#fff" opacity=".1" stroke="#ccc"/></svg>`;
      case "memcard":  // 회색 메모리 카드(위가 단자, 윗모서리 한쪽이 비스듬) · 「MEMORY CARD」 띠와 로고
        return `<svg viewBox="0 0 70 60"><g transform="rotate(-10 34 30)"><path d="M17 9h31l5 5v40q0 2 -2 2h-34q-2 0 -2 -2v-43q0 -2 2 -2z" fill="#6f7076" transform="translate(1.5 2)"/>
          <path d="M17 9h31l5 5v40q0 2 -2 2h-34q-2 0 -2 -2v-43q0 -2 2 -2z" fill="#b6b7bc" stroke="#7a7b80" stroke-width=".6"/>
          <rect x="18" y="11" width="32" height="6" rx="1" fill="#97989d"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${20 + i * 5}" y="12.5" width="3" height="3" fill="#5e5f64"/>`).join("")}
          <rect x="18" y="21" width="32" height="26" rx="1" fill="#cdced2"/><rect x="18" y="21" width="32" height="7" fill="#3a3b40"/>
          <text x="34" y="26.4" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.2" fill="#fff">MEMORY CARD</text>
          ${PSLOGO(29, 31, .4)}<text x="34" y="44.5" text-anchor="middle" font-family="Arial" font-size="3" fill="#55565b">PlayStation · 15 BLOCK</text>
          <path d="M30 50h8l-4 3.4z" fill="#7a7b80"/></g></svg>`;
      case "multitap":
        return `<svg viewBox="0 0 120 60"><path d="M10 20h100l6 24h-112z" fill="#a9aab0" stroke="#666"/>${[0, 1, 2, 3].map(i => `<rect x="${18 + i * 24}" y="28" width="18" height="10" rx="2" fill="#222"/><text x="${27 + i * 24}" y="50" text-anchor="middle" font-family="Arial" font-size="6" fill="#444">${"ABCD"[i]}</text>`).join("")}<path d="M60 20q0 -14 30 -16" stroke="#555" stroke-width="2" fill="none"/></svg>`;
      case "mag":
        return `<svg viewBox="0 0 110 140"><rect x="6" y="6" width="96" height="128" fill="#fffbe6" stroke="#999"/>${img(art, 12, 34, 84, 76)}<rect x="6" y="6" width="96" height="28" fill="#1e3a8a"/>
          <text x="54" y="27" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="16" fill="#fff">게임 잡지</text><text x="54" y="124" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#c22">공략 · 체험판 CD</text></svg>`;
      case "pocket":   // 포켓스테이션
        return `<svg viewBox="0 0 70 70"><rect x="14" y="8" width="42" height="56" rx="6" fill="#e9eaee" stroke="#888"/><rect x="20" y="14" width="30" height="24" fill="#2a2b2f"/><rect x="23" y="17" width="24" height="18" fill="#9c9"/>
          <circle cx="26" cy="48" r="3" fill="#888"/><circle cx="35" cy="48" r="3" fill="#888"/><circle cx="44" cy="48" r="3" fill="#888"/><circle cx="35" cy="56" r="3" fill="#888"/></svg>`;
      case "demo":     // 체험판 CD 「デモデモ」
        return `<svg viewBox="0 0 90 90"><circle cx="45" cy="45" r="38" fill="#e9e9ee" stroke="#aaa"/><circle cx="45" cy="45" r="38" fill="url(#r${id})" opacity=".5"/><circle cx="45" cy="45" r="9" fill="#fff" stroke="#bbb"/>
          <defs><linearGradient id="r${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6c"/><stop offset=".5" stop-color="#6cf"/><stop offset="1" stop-color="#fe6"/></linearGradient></defs>
          <text x="45" y="26" text-anchor="middle" font-family="Arial Black" font-size="8" fill="#c22">DEMO</text><text x="45" y="70" text-anchor="middle" font-family="Arial" font-weight="700" font-size="6" fill="#333">체험판 CD</text></svg>`;
      case "trans":
        return `<svg viewBox="0 0 110 76"><rect x="10" y="16" width="80" height="54" rx="5" fill="#e9e3d2" stroke="#7a7262"/><rect x="18" y="26" width="64" height="20" rx="2" fill="#c8bfa8"/><text x="50" y="40" text-anchor="middle" font-family="Arial Black" font-size="9" fill="#444">220V→100V</text><rect x="62" y="52" width="16" height="10" rx="2" fill="#c22"/></svg>`;
    }
    return "";
  }

  window.PS1_RENDER = {console: console_, pad, prop, showcase};
})();
