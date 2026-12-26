/* 내집 오락실 · 세가 드림캐스트 — 본체·패드·소품을 실물처럼 그리는 SVG (그림 파일 없이 코드로)
   DC_RENDER.console(kind) → {svg, slot:{x,y,w}}  (400×170. slot = 디스크가 놓이는 자리: 윗면 둥근 뚜껑 가운데)
   kind: jp(1998 일본판 HKT-3000) · us(1999 북미판 HKT-3020 — 2001년 한국에 수입된 것도 이것) */
(() => {
  "use strict";
  let uid = 0;
  const ORANGE = "#f05a22";
  /* 드림캐스트 소용돌이 — 반원을 이어 붙여 바깥으로 도는 나선. (x, y) 가운데, s 크기 */
  const SWIRL = (x, y, s, c, w) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0a2 2 0 0 1 4 0a4 4 0 0 1 -8 0a6 6 0 0 1 12 0a8 8 0 0 1 -16 0a10 10 0 0 1 20 0" fill="none" stroke="${c}" stroke-width="${w || 2.4}" stroke-linecap="round"/>`;
  const LOGO = (x, y, size, c, anchor) => `<text x="${x}" y="${y}" text-anchor="${anchor || "start"}" font-family="Arial,Helvetica" font-weight="700" font-style="italic" font-size="${size}" fill="${c}" letter-spacing="-.2">Dreamcast</text>`;

  /* 3/4 시점 상자(PS1·PS2 방 렌더러와 같은 방식) — 윗면은 평면도(u 가로, w 깊이 0=뒤 ~ D=앞)를 matrix 로 눕히고, 옆면은 (w, h), 앞면은 (u, h) */
  const box = (x0, yb, W, D, H, kx, ky) => ({x0, yb, W, D, H, kx, ky, yf: yb + ky * D,
    top: `matrix(1 0 ${-kx} ${ky} ${x0 + kx * D} ${yb})`,
    side: `matrix(${-kx} ${ky} 0 1 ${x0 + W + kx * D} ${yb})`,
    front: `translate(${x0} ${yb + ky * D})`,
    pt: (u, w) => [x0 + kx * D + u - kx * w, yb + ky * w]});
  const NS = `vector-effect="non-scaling-stroke"`;

  /* 하얀 네모 몸(190×196×76mm). 윗면 뒤쪽 가운데에 둥근 뚜껑(가운데 주황 소용돌이 — 디스크 자리),
     앞쪽 왼쪽에 전원(POWER)·불, 오른쪽에 뚜껑 여는(OPEN) 둥근 단추, 앞면에 패드 단자 넷(A·B·C·D),
     오른쪽 옆면 뒤쪽에 갈아 끼우는 모뎀 덩어리. 북미판은 뚜껑 앞에 「Dreamcast」 글자, 일본판은 「Dreamcast」 와 「SEGA」 */
  function body(id, kind){
    const b = box(52, 6, 220, 190, 56, .42, .5);
    const lc = [b.W / 2, 88], lr = 78;
    const [cx, cy] = b.pt(...lc);
    return {slot: {x: cx - 46, y: cy + 2, w: 92}, svg: `
      <defs>
        <linearGradient id="tp${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f4f1"/><stop offset="1" stop-color="#dcdcd6"/></linearGradient>
        <linearGradient id="fr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9e9e4"/><stop offset=".6" stop-color="#cfcfc8"/><stop offset="1" stop-color="#b4b4ad"/></linearGradient>
        <linearGradient id="sd${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#aeaea7"/><stop offset="1" stop-color="#d2d2cb"/></linearGradient>
        <radialGradient id="ld${id}" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#fbfbf9"/><stop offset="1" stop-color="#d6d6d0"/></radialGradient>
        <filter id="bl${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
      </defs>
      <ellipse cx="${b.x0 + b.W / 2 + 40}" cy="${b.yf + b.H + 3}" rx="${b.W / 2 + 50}" ry="9" fill="#000" opacity=".5" filter="url(#bl${id})"/>
      <!-- 오른쪽 옆면: 뒤쪽에 모뎀, 앞쪽에 바람 구멍 -->
      <g transform="${b.side}">
        <path d="M0 0h${b.D}v${b.H}h${-b.D}z" fill="url(#sd${id})"/>
        <rect x="8" y="8" width="62" height="${b.H - 18}" rx="3" fill="#c3c3bc" stroke="#8e8e88" stroke-width=".8" ${NS}/>
        <rect x="14" y="14" width="22" height="9" rx="1.6" fill="#55554f"/><text x="52" y="22" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5" fill="#77776f">MODEM</text>
        ${Array.from({length: 10}, (_, i) => `<rect x="${96 + i * 8}" y="12" width="3" height="${b.H - 26}" rx="1.4" fill="#5a5a55" opacity=".55"/>`).join("")}
        <path d="M0 ${b.H - 4}h${b.D}" stroke="#8e8e88" stroke-width="1" ${NS}/>
      </g>
      <!-- 윗면: 뒤쪽 가운데 둥근 뚜껑, 앞쪽 단추 둘 -->
      <g transform="${b.top}">
        <rect x="0" y="0" width="${b.W}" height="${b.D}" rx="10" fill="url(#tp${id})"/>
        <circle cx="${lc[0]}" cy="${lc[1] + 2}" r="${lr + 2}" fill="#b9b9b2"/>
        <circle cx="${lc[0]}" cy="${lc[1]}" r="${lr}" fill="url(#ld${id})" stroke="#a8a8a1" stroke-width="1" ${NS}/>
        <circle cx="${lc[0]}" cy="${lc[1]}" r="${lr - 8}" fill="none" stroke="#c8c8c1" stroke-width="1" ${NS}/>
        <!-- 뚜껑 뒤쪽 작은 이름표(주황 소용돌이 + Dreamcast), 앞쪽 세모 손잡이 -->
        <rect x="${lc[0] - 26}" y="${lc[1] - lr + 10}" width="52" height="28" rx="4" fill="#fff" opacity=".7"/>
        ${SWIRL(lc[0] - 1, lc[1] - lr + 20, .8, kind === "us" ? ORANGE : "#e8452a", 2.4)}
        ${LOGO(lc[0], lc[1] - lr + 35, 7.6, "#6a6a64", "middle")}
        <path d="M${lc[0] - 14} ${lc[1] + lr - 14}h28l-14 18z" fill="#c4c4bd" stroke="#a0a099" stroke-width=".8" ${NS}/>
        <!-- 앞쪽 왼쪽 전원 단추 + 불, 오른쪽 뚜껑 여는 단추 -->
        <circle cx="28" cy="${b.D - 24}" r="10" fill="#cfcfc8" stroke="#9a9a93" stroke-width="1" ${NS}/><circle cx="28" cy="${b.D - 24}" r="7" fill="#e6e6e1"/>
        <circle class="led" cx="48" cy="${b.D - 22}" r="2.6" fill="${ORANGE}"/>
        <circle cx="${b.W - 28}" cy="${b.D - 24}" r="10" fill="#cfcfc8" stroke="#9a9a93" stroke-width="1" ${NS}/><circle cx="${b.W - 28}" cy="${b.D - 24}" r="7" fill="#e6e6e1"/>
        <text x="28" y="${b.D - 6}" text-anchor="middle" font-family="Arial" font-size="5.4" fill="#8a8a84">POWER</text>
        <text x="${b.W - 28}" y="${b.D - 6}" text-anchor="middle" font-family="Arial" font-size="5.4" fill="#8a8a84">OPEN</text>
        <path d="M6 ${b.D - .8}h${b.W - 12}" stroke="#fff" stroke-width="1.2" ${NS}/>
      </g>
      <!-- 앞면: 패드 단자 넷(A B C D) -->
      <g transform="${b.front}">
        <rect x="0" y="0" width="${b.W}" height="${b.H}" fill="url(#fr${id})"/>
        <path d="M0 .6h${b.W}" stroke="#fafaf7" stroke-width="1.2"/>
        ${[0, 1, 2, 3].map(i => {
          const x = 18 + i * 49;
          return `<rect x="${x}" y="15" width="38" height="20" rx="4" fill="#bdbdb6" stroke="#96968f" stroke-width=".6"/>
            <rect x="${x + 7}" y="19" width="24" height="10" rx="2" fill="#3a3a36"/><rect x="${x + 10}" y="22" width="18" height="3" rx="1" fill="#77776f"/>
            <text x="${x + 19}" y="44" text-anchor="middle" font-family="Arial" font-weight="700" font-size="6" fill="#8a8a84">${"ABCD"[i]}</text>`;
        }).join("")}
        <text x="${b.W / 2}" y="10.6" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="7.4" fill="#5a5a55" letter-spacing="1.2">SEGA</text>
        <path d="M0 ${b.H - 4}h${b.W}" stroke="#96968f" stroke-width="1"/>
      </g>`};
  }

  function console_(kind){
    const id = ++uid, r = body(id, kind || "jp");
    return {svg: `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${r.svg}</svg>`, slot: r.slot};
  }
  function showcase(){ return console_("jp").svg; }

  /* 패드: 드림캐스트 컨트롤러(하양, 위 가운데 비주얼 메모리 창, 왼쪽 위 아날로그 스틱·아래 방향키,
     오른쪽 A 빨강·B 파랑·X 노랑·Y 초록, 가운데 START, 뒤쪽 트리거 둘) — 240×110 */
  function pad(){
    const id = ++uid;
    const shape = "M58 12C80 6 160 6 182 12C206 18 222 40 226 66C230 92 216 108 198 104C184 100 176 86 166 80C150 74 90 74 74 80C64 86 56 100 42 104C24 108 10 92 14 66C18 40 34 18 58 12Z";
    const fb = (x, y, c, t) => `<circle cx="${x}" cy="${y + 1.2}" r="7.4" fill="#000" opacity=".25"/><circle cx="${x}" cy="${y}" r="7" fill="${c}"/><circle cx="${x - 2}" cy="${y - 2.4}" r="2.6" fill="#fff" opacity=".35"/>
      <text x="${x}" y="${y + 2.4}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="6.4" fill="#fff" opacity=".9">${t}</text>`;
    return `<svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="p${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbfbf8"/><stop offset=".6" stop-color="#e2e2dc"/><stop offset="1" stop-color="#b9b9b2"/></linearGradient>
        <linearGradient id="v${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fb7a0"/><stop offset="1" stop-color="#6f8a72"/></linearGradient>
      </defs>
      <path d="M120 10q0 -8 -14 -10" fill="none" stroke="#9a9a93" stroke-width="3" stroke-linecap="round"/>
      <path d="${shape}" fill="#000" opacity=".35" transform="translate(1 3)"/>
      <path d="${shape}" fill="url(#p${id})" stroke="#9a9a93" stroke-width=".8"/>
      <path d="M46 22C70 12 170 12 194 22" fill="none" stroke="#fff" stroke-width="1.4" opacity=".9"/>
      <!-- 비주얼 메모리 창 -->
      <rect x="96" y="14" width="48" height="34" rx="4" fill="#cfcfc8" stroke="#9a9a93" stroke-width=".6"/>
      <rect x="101" y="18" width="38" height="26" rx="2" fill="#33332f"/><rect x="104" y="21" width="32" height="20" rx="1" fill="url(#v${id})"/>
      ${SWIRL(120, 31, .62, "#24331f", 1.8)}
      <!-- 아날로그 스틱 -->
      <circle cx="58" cy="38" r="15" fill="#c8c8c1" stroke="#9a9a93" stroke-width=".6"/><circle cx="58" cy="37" r="11" fill="#dcdcd6"/><circle cx="58" cy="37" r="8" fill="#ecece8" stroke="#b4b4ad" stroke-width="1"/>
      <!-- 방향키 -->
      <g transform="translate(70 70)"><path d="M-4.5 -14h9v9.5h9.5v9h-9.5v9.5h-9v-9.5h-9.5v-9h9.5z" fill="#3a3a36"/><path d="M-3.5 -13h7" stroke="#6a6a64" stroke-width="1.2"/></g>
      <!-- A·B·X·Y -->
      ${fb(182, 54, "#d2232a", "A")}${fb(196, 40, "#2456b8", "B")}${fb(168, 40, "#f2c21b", "X")}${fb(182, 26, "#3a9a3a", "Y")}
      <path d="M116 64l9 3.6l-9 3.6z" fill="#3a3a36"/><text x="120" y="78" text-anchor="middle" font-family="Arial" font-size="4" fill="#77776f">START</text>
      ${SWIRL(150, 70, .4, ORANGE, 1.6)}
    </svg>`;
  }

  const img = (art, x, y, w, h, extra) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" ${extra || ""}/>` : "";
  function prop(k, art){
    const id = ++uid;
    switch (k){
      case "gdcase":  // 게임 케이스 — 투명 CD 케이스, 왼쪽 띠에 소용돌이와 「Dreamcast」
        return `<svg viewBox="0 0 120 100"><rect x="10" y="8" width="96" height="84" rx="2" fill="#000" transform="translate(3 3)" opacity=".4"/>
          <rect x="10" y="8" width="96" height="84" rx="2" fill="#f2f2ee"/>${img(art, 20, 10, 84, 80)}
          <rect x="10" y="8" width="10" height="84" fill="#fff" stroke="#bbb" stroke-width=".5"/>${SWIRL(15, 18, .26, ORANGE, 1.4)}
          <text transform="translate(17.4 82) rotate(-90)" font-family="Arial" font-weight="700" font-style="italic" font-size="5.6" fill="#555">Dreamcast</text>
          <rect x="10" y="8" width="96" height="84" rx="2" fill="#fff" opacity=".1" stroke="#999"/></svg>`;
      case "vmu":     // 비주얼 메모리 — 작은 화면과 방향키, A·B 단추가 달린 저장 장치 겸 작은 게임기
        return `<svg viewBox="0 0 70 60"><g transform="rotate(-10 35 30)"><path d="M18 6h34q4 0 4 4v32q0 10 -10 12h-22q-10 -2 -10 -12v-32q0 -4 4 -4z" fill="#000" opacity=".4" transform="translate(1.5 2)"/>
          <path d="M18 6h34q4 0 4 4v32q0 10 -10 12h-22q-10 -2 -10 -12v-32q0 -4 4 -4z" fill="#f0f0ec" stroke="#9a9a93" stroke-width=".7"/>
          <rect x="20" y="10" width="30" height="20" rx="2" fill="#33332f"/><rect x="22.5" y="12.5" width="25" height="15" fill="#9fb7a0"/>${SWIRL(35, 20, .34, "#24331f", 1.6)}
          <path d="M23 38h3v-3h3v3h3v3h-3v3h-3v-3h-3z" fill="#3a3a36"/><circle cx="42" cy="42" r="2.6" fill="#3a3a36"/><circle cx="48" cy="38" r="2.6" fill="#3a3a36"/>
          <text x="35" y="51" text-anchor="middle" font-family="Arial" font-weight="700" font-size="3.6" fill="#888">VISUAL MEMORY</text></g></svg>`;
      case "mag":
        return `<svg viewBox="0 0 110 140"><rect x="6" y="6" width="96" height="128" fill="#fffbe6" stroke="#999"/>${img(art, 12, 34, 84, 76)}<rect x="6" y="6" width="96" height="28" fill="${ORANGE}"/>
          <text x="54" y="27" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="16" fill="#fff">게임 잡지</text><text x="54" y="124" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#c22">드림캐스트 특집 · 화보</text></svg>`;
      case "keyboard":  // 드림캐스트 키보드(타이핑 오브 더 데드·인터넷)
        return `<svg viewBox="0 0 110 60"><g transform="rotate(-6 55 30)"><rect x="4" y="14" width="102" height="36" rx="4" fill="#000" opacity=".35" transform="translate(2 3)"/>
          <rect x="4" y="14" width="102" height="36" rx="4" fill="#ecece8" stroke="#9a9a93"/>
          ${Array.from({length: 4}, (_, r) => Array.from({length: 13}, (_, c) => `<rect x="${9 + c * 7.2 + (r % 2) * 2}" y="${18 + r * 7}" width="5.6" height="5.4" rx="1" fill="#d6d6d0" stroke="#aaa" stroke-width=".4"/>`).join("")).join("")}
          <rect x="30" y="45" width="44" height="3.6" rx="1" fill="#d6d6d0" stroke="#aaa" stroke-width=".4"/>${SWIRL(98, 47, .2, ORANGE, 1.2)}</g></svg>`;
      case "maracas":   // 삼바 데 아미고 마라카스 컨트롤러 — 빨간 마라카스 한 쌍
        return `<svg viewBox="0 0 120 60">${[0, 1].map(i => `<g transform="translate(${30 + i * 52} 30) rotate(${i ? 30 : -30})">
          <rect x="-3" y="4" width="6" height="22" rx="2" fill="#2a2a2a"/><ellipse cx="0" cy="-6" rx="13" ry="15" fill="#000" opacity=".3" transform="translate(1.5 2)"/>
          <ellipse cx="0" cy="-6" rx="13" ry="15" fill="#d8232a"/><ellipse cx="-4" cy="-12" rx="4" ry="5" fill="#fff" opacity=".35"/></g>`).join("")}</svg>`;
      case "mic":       // 마이크 — 패드 메모리 칸에 꽂아 「시맨」 에게 말을 걸던
        return `<svg viewBox="0 0 80 80"><g transform="rotate(14 40 40)"><rect x="34" y="34" width="12" height="36" rx="5" fill="#000" opacity=".3" transform="translate(2 2)"/>
          <rect x="34" y="34" width="12" height="36" rx="5" fill="#e6e6e1" stroke="#9a9a93"/><circle cx="40" cy="26" r="14" fill="#5a5a55"/>
          ${Array.from({length: 5}, (_, i) => `<path d="M${30 + i * 5} 16v20" stroke="#333" stroke-width="1.6"/>`).join("")}<circle cx="40" cy="26" r="14" fill="none" stroke="#aaa" stroke-width="1.4"/>
          <path d="M40 70q0 8 14 8" fill="none" stroke="#777" stroke-width="2"/></g></svg>`;
      case "gun":       // 드림캐스트 건 — 「하우스 오브 더 데드 2」
        return `<svg viewBox="0 0 130 110"><g transform="rotate(-14 65 55)"><path d="M18 40h86q6 0 6 6v8q0 4 -4 4h-46l-8 34q-2 6 -8 6h-12q-6 0 -5 -6l6 -34h-15q-6 0 -6 -6v-6q0 -6 6 -6z" fill="#000" opacity=".35" transform="translate(2 4)"/>
          <path d="M18 40h86q6 0 6 6v8q0 4 -4 4h-46l-8 34q-2 6 -8 6h-12q-6 0 -5 -6l6 -34h-15q-6 0 -6 -6v-6q0 -6 6 -6z" fill="${ORANGE}" stroke="#8a2a08" stroke-width=".8"/>
          <path d="M56 60q8 10 -2 16" fill="none" stroke="#333" stroke-width="2.4"/><rect x="62" y="44" width="36" height="6" rx="2" fill="#fff" opacity=".35"/>
          ${SWIRL(80, 51, .3, "#fff", 1.4)}</g></svg>`;
    }
    return "";
  }

  window.DC_RENDER = {console: console_, pad, prop, showcase};
})();
