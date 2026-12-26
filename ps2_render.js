/* 내집 오락실 · 플레이스테이션 2 — 본체·패드·소품을 실물처럼 그리는 SVG (그림 파일 없이 코드로)
   PS2_RENDER.console(kind) → {svg, slot:{x,y,w}}  (400×170. slot = 디스크가 놓이는 자리: 큰 PS2 는 앞으로 나온 트레이, 얇은 PS2 는 윗뚜껑 가운데)
   kind: scph10000(2000 첫 모델) · scph30000(2001) · scph50000(2003 · 리모컨 수신부) · scph70000(2004 얇은 PS2) · scph90000(2007 전원 내장 · 은색) */
(() => {
  "use strict";
  let uid = 0;
  // PS 로고(가로로 누운 「PS」 비슷한 모양, 한 색) — 크기 약 20×14, (x, y) 는 왼쪽 위
  const PSMARK = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><path d="M3 0l5 -1.6v13.2l-5 1.6z"/><path d="M8 -1.6q10 1 8.4 7.2q-1.6 4.4 -8.4 2.8v-2.4q4.4 1.2 4.8 -1.4q.4 -3 -4.8 -3.6z"/><path d="M0 12.4l11 -3.6 6.6 1.8 -11.4 3.8z" opacity=".8"/></g>`;
  const LOGO2 = (x, y, size, c, anchor) => `<text x="${x}" y="${y}" text-anchor="${anchor || "start"}" font-family="Arial,Helvetica" font-size="${size}" fill="${c}" letter-spacing=".2"><tspan font-weight="700">Play</tspan><tspan>Station</tspan><tspan font-weight="700" dx="${size * .25}">2</tspan></text>`;

  /* 3/4 시점 상자(PS1 방 렌더러와 같은 방식) — 윗면은 평면도(u 가로, w 깊이 0=뒤 ~ D=앞)를 matrix 로 눕히고, 옆면은 (w, h), 앞면은 (u, h) */
  const box = (x0, yb, W, D, H, kx, ky) => ({x0, yb, W, D, H, kx, ky, yf: yb + ky * D,
    top: `matrix(1 0 ${-kx} ${ky} ${x0 + kx * D} ${yb})`,
    side: `matrix(${-kx} ${ky} 0 1 ${x0 + W + kx * D} ${yb})`,
    front: `translate(${x0} ${yb + ky * D})`,
    pt: (u, w) => [x0 + kx * D + u - kx * w, yb + ky * w]});
  const NS = `vector-effect="non-scaling-stroke"`;

  // 앞면 패드 단자(넓은 사다리꼴)와 그 위 메모리 카드 틈 — 큰 PS2·얇은 PS2 공용
  const ports = (u, y, sc, dark) => [0, 1].map(i => {
    const x = u + i * 34 * sc;
    return `<g transform="translate(${x} ${y}) scale(${sc})">
      <rect x="1" y="0" width="28" height="4.4" rx="1" fill="${dark ? "#050506" : "#2a2b2f"}"/><rect x="3" y="1.2" width="24" height="2" rx=".6" fill="#000"/>
      <path d="M0 8h30l-1.6 9h-26.8z" fill="${dark ? "#050506" : "#2a2b2f"}"/><path d="M3 10h24l-1.2 5h-21.6z" fill="#000"/>
      ${[0, 1, 2].map(k => `<rect x="${6.4 + k * 6.4}" y="11.2" width="4.6" height="2.6" rx=".4" fill="#55565c"/>`).join("")}
      <text x="15" y="23" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4" fill="#6a6b72">${i + 1}</text></g>`;
  }).join("");

  /* SCPH-10000·30000·50000: 검은 큰 상자. 몸 가운데를 도는 홈, 옆면은 촘촘한 세로 바람 무늬,
     앞면 위쪽에 긴 트레이(「PlayStation 2」 글자), 오른쪽 끝에 RESET(초록·빨강 불)·꺼내기(파란 불) 단추가 위아래로,
     앞면 아래 띠에 패드·메모리 카드 단자(왼쪽)와 USB 둘·i.LINK(오른쪽). 디스크는 앞으로 나온 트레이에 얹는다 */
  function fat(id, kind){
    const b = box(14, 32, 286, 118, 62, .42, .5);
    const tw = 186, tu = 14, tray = 44;   // 트레이 폭·왼쪽 끝(앞면 u)·앞으로 나온 깊이
    const [cx, cy] = [b.x0 + tu + tw / 2 - b.kx * tray / 2, b.yf + 14 + b.ky * tray / 2];
    const fiftyk = kind === "scph50000";
    return {slot: {x: cx - 46, y: cy - 4, w: 92}, svg: `
      <defs>
        <linearGradient id="tp${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e3036"/><stop offset="1" stop-color="#16171b"/></linearGradient>
        <linearGradient id="fr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#26272c"/><stop offset=".5" stop-color="#121316"/><stop offset="1" stop-color="#0a0a0c"/></linearGradient>
        <linearGradient id="sd${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0d0e10"/><stop offset="1" stop-color="#202126"/></linearGradient>
        <linearGradient id="tr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2b30"/><stop offset="1" stop-color="#111215"/></linearGradient>
        <filter id="bl${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
      </defs>
      <ellipse cx="${b.x0 + b.W / 2 + 28}" cy="${b.yf + b.H + 4}" rx="${b.W / 2 + 34}" ry="10" fill="#000" opacity=".55" filter="url(#bl${id})"/>
      <!-- 오른쪽 옆면: 촘촘한 세로 바람 무늬 + 가운데 홈 -->
      <g transform="${b.side}">
        <path d="M0 0h${b.D}v${b.H}h${-b.D}z" fill="url(#sd${id})"/>
        ${Array.from({length: 34}, (_, i) => `<rect x="${6 + i * 3.3}" y="6" width="1.4" height="${b.H - 12}" fill="#000" opacity=".55"/><rect x="${7.4 + i * 3.3}" y="6" width=".6" height="${b.H - 12}" fill="#3a3b42" opacity=".6"/>`).join("")}
        <rect x="0" y="${b.H * .52}" width="${b.D}" height="3" fill="#000"/>
      </g>
      <!-- 윗면: 매끈한 검정, 앞쪽 가장자리 빛 -->
      <g transform="${b.top}">
        <rect x="0" y="0" width="${b.W}" height="${b.D}" fill="url(#tp${id})"/>
        <path d="M0 ${b.D - .8}h${b.W}" stroke="#55575f" stroke-width="1" ${NS}/>
        <path d="M${b.W - 70} 10h56" stroke="#3a3c44" stroke-width="1" ${NS}/>
        ${PSMARK(b.W - 54, b.D - 34, .9, "#3d3f47")}
      </g>
      <!-- 앞면 -->
      <g transform="${b.front}">
        <rect x="0" y="0" width="${b.W}" height="${b.H}" fill="url(#fr${id})"/>
        <path d="M0 .6h${b.W}" stroke="#4a4c54" stroke-width="1"/>
        <!-- 트레이 틈 -->
        <rect x="${tu}" y="9" width="${tw}" height="11" fill="#060607"/><rect x="${tu}" y="9" width="${tw}" height="1.2" fill="#000"/>
        <!-- 오른쪽 단추 둘(RESET 초록 불 · 꺼내기 파란 불) -->
        <rect x="${b.W - 58}" y="6" width="44" height="14" rx="2" fill="#1b1c20" stroke="#34353b" stroke-width=".6"/>
        <rect x="${b.W - 54}" y="9" width="14" height="8" rx="1" fill="#0d0e10"/><rect class="led" x="${b.W - 51}" y="12" width="8" height="2" rx="1" fill="#3f3"/>
        <rect x="${b.W - 34}" y="9" width="16" height="8" rx="1" fill="#0d0e10"/><path d="M${b.W - 29} 15l3 -4 3 4z" fill="#3c8cff"/>
        <text x="${b.W - 47}" y="25.6" text-anchor="middle" font-family="Arial" font-size="3" fill="#5f616a">RESET</text><text x="${b.W - 26}" y="25.6" text-anchor="middle" font-family="Arial" font-size="3" fill="#5f616a">▲</text>
        ${fiftyk ? `<rect x="${b.W - 90}" y="10" width="20" height="8" rx="2" fill="#2b0b10" opacity=".9"/>` : ""}
        <!-- 가운데를 도는 홈 -->
        <rect x="0" y="${b.H * .52}" width="${b.W}" height="3" fill="#000"/>
        <!-- 아래 띠: 패드·메모리 카드 단자, USB·i.LINK -->
        ${ports(16, b.H * .52 + 7, .82)}
        ${[0, 1].map(i => `<rect x="${b.W - 74 + i * 14}" y="${b.H * .52 + 12}" width="10" height="4.4" rx=".8" fill="#000" stroke="#3a3b42" stroke-width=".5"/>`).join("")}
        <rect x="${b.W - 40}" y="${b.H * .52 + 12}" width="9" height="4.4" rx="1.6" fill="#000" stroke="#3a3b42" stroke-width=".5"/>
        <text x="${b.W - 60}" y="${b.H * .52 + 22}" text-anchor="middle" font-family="Arial" font-size="3" fill="#55575f">USB</text><text x="${b.W - 35}" y="${b.H * .52 + 22}" text-anchor="middle" font-family="Arial" font-size="3" fill="#55575f">S400</text>
        <rect x="0" y="${b.H - 2}" width="${b.W}" height="2" fill="#000"/>
      </g>
      <!-- 앞으로 나온 트레이(디스크 자리) -->
      <g transform="matrix(1 0 ${-b.kx} ${b.ky} ${b.x0 + tu} ${b.yf + 14})">
        <path d="M0 0h${tw}v${tray}h${-tw}z" fill="url(#tr${id})" stroke="#000" stroke-width=".8" ${NS}/>
        <ellipse cx="${tw / 2}" cy="${tray / 2 + 2}" rx="${tray * .95}" ry="${tray * .44}" fill="#08090b" stroke="#3a3b42" stroke-width=".6" ${NS}/>
        <ellipse cx="${tw / 2}" cy="${tray / 2 + 2}" rx="6" ry="3.4" fill="#2c2d33"/>
      </g>
      <g transform="translate(${b.x0 + tu - b.kx * tray} ${b.yf + 14 + b.ky * tray})">
        <rect x="0" y="0" width="${tw}" height="6" fill="#16171a" stroke="#000" stroke-width=".6"/>
        ${LOGO2(8, 4.6, 4.4, "#6f86c8")}
      </g>`};
  }

  /* SCPH-70000·90000: 얇은 PS2. 윗면 왼쪽이 디스크 뚜껑(동그란 PS 자국), 오른쪽은 비스듬한 바람 무늬,
     앞면 왼쪽에 패드·메모리 카드 단자, 오른쪽에 전원(초록 불)·꺼내기(파란 불) 단추. 90000 은 은색으로 칠한다 */
  function slim(id, kind){
    const silver = kind === "scph90000";
    const b = box(46, 46, 262, 150, 26, .42, .5), lid = [0, 0, 168, 150];
    const lc = [86, 72];
    const [cx, cy] = b.pt(...lc);
    const c = silver ? {t0: "#dfe1e6", t1: "#aeb1b8", f0: "#c8cbd2", f1: "#8e9198", s0: "#9a9da4", s1: "#c2c5cc", ln: "#7d8088", mk: "#8e9198", tx: "#4d5058"}
                     : {t0: "#30323a", t1: "#15161a", f0: "#222329", f1: "#0b0b0d", s0: "#0e0f12", s1: "#25262c", ln: "#4c4e57", mk: "#3e4049", tx: "#6c6f78"};
    return {slot: {x: cx - 46, y: cy + 2, w: 92}, svg: `
      <defs>
        <linearGradient id="tp${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.t0}"/><stop offset="1" stop-color="${c.t1}"/></linearGradient>
        <linearGradient id="fr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.f0}"/><stop offset="1" stop-color="${c.f1}"/></linearGradient>
        <linearGradient id="sd${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c.s0}"/><stop offset="1" stop-color="${c.s1}"/></linearGradient>
        <filter id="bl${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
      </defs>
      <ellipse cx="${b.x0 + b.W / 2 + 30}" cy="${b.yf + b.H + 3}" rx="${b.W / 2 + 34}" ry="9" fill="#000" opacity=".5" filter="url(#bl${id})"/>
      <g transform="${b.side}"><path d="M0 0h${b.D}v${b.H}h${-b.D}z" fill="url(#sd${id})"/>
        ${Array.from({length: 26}, (_, i) => `<rect x="${10 + i * 5}" y="5" width="2" height="${b.H - 10}" fill="#000" opacity=".45"/>`).join("")}</g>
      <g transform="${b.top}">
        <rect x="0" y="0" width="${b.W}" height="${b.D}" fill="url(#tp${id})"/>
        <!-- 오른쪽 바람 무늬 -->
        ${Array.from({length: 15}, (_, i) => `<path d="M${lid[2] + 12 + i * 5.6} 8l-8 ${b.D - 16}" stroke="#000" stroke-opacity=".45" stroke-width="2.2" ${NS}/>`).join("")}
        <!-- 디스크 뚜껑 -->
        <rect x="${lid[0] + 4}" y="${lid[1] + 4}" width="${lid[2] - 8}" height="${lid[3] - 8}" rx="3" fill="none" stroke="${c.ln}" stroke-width="1" ${NS}/>
        <circle cx="${lc[0]}" cy="${lc[1]}" r="52" fill="none" stroke="${c.ln}" stroke-opacity=".5" stroke-width="1" ${NS}/>
        ${PSMARK(lc[0] - 10, lc[1] - 8, 1.1, c.mk)}
        ${LOGO2(lid[2] - 14, lid[3] - 14, 8, c.tx, "end")}
        <path d="M0 ${b.D - .8}h${b.W}" stroke="${c.ln}" stroke-width="1" ${NS}/>
      </g>
      <g transform="${b.front}">
        <rect x="0" y="0" width="${b.W}" height="${b.H}" fill="url(#fr${id})"/>
        <path d="M0 .6h${b.W}" stroke="${c.ln}" stroke-width="1"/>
        ${ports(16, 3, .78, true)}
        <rect x="${b.W - 66}" y="7" width="22" height="10" rx="2" fill="#0a0a0c" stroke="${c.ln}" stroke-width=".5"/><rect class="led" x="${b.W - 60}" y="11" width="10" height="2" rx="1" fill="#3f3"/>
        <rect x="${b.W - 38}" y="7" width="22" height="10" rx="2" fill="#0a0a0c" stroke="${c.ln}" stroke-width=".5"/><path d="M${b.W - 30} 14l3 -4 3 4z" fill="#3c8cff"/>
        <rect x="${b.W - 96}" y="9" width="12" height="6" rx="2" fill="#1d0508"/>
      </g>`};
  }

  function console_(kind){
    const id = ++uid, r = kind === "scph70000" || kind === "scph90000" ? slim(id, kind) : fat(id, kind);
    return {svg: `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${r.svg}</svg>`, slot: r.slot};
  }
  function showcase(){ return console_("scph30000").svg; }

  /* 패드: 듀얼 쇼크 2(검정, 아날로그 스틱 둘, 「DUALSHOCK 2」 글자, 모든 단추가 누르는 세기를 읽음) — 240×110.
     은색 얇은 PS2(90000) 해에는 은색 패드 */
  function pad(kind){
    const id = ++uid, sv = kind === "scph90000";
    const body = sv ? "#c9ccd2" : "#1e1f23", key = sv ? "#5a5e68" : "#0b0b0d", keyHi = sv ? "#80848e" : "#3a3b40", txt = sv ? "#3a3d45" : "#8a8c94";
    const shape = "M120 24L158 24C166 14 196 12 212 22C228 34 232 62 227 82C222 100 208 108 197 101C187 95 181 84 172 76C160 68 80 68 68 76C59 84 53 95 43 101C32 108 18 100 13 82C8 62 12 34 28 22C44 12 74 14 82 24Z";
    const arrow = `<path d="M-5.5 -19h11v9l-5.5 6l-5.5 -6z" fill="${key}"/><path d="M-4.5 -18h9" stroke="${keyHi}" stroke-width="1.2"/>`;
    const fb = (x, y, sym) => `<circle cx="${x}" cy="${y + 1}" r="7.4" fill="#000" opacity=".4"/><circle cx="${x}" cy="${y}" r="7.2" fill="url(#bb${id})"/>${sym}`;
    const stick = x => `<circle cx="${x}" cy="74" r="16" fill="${body}"/><circle cx="${x}" cy="74" r="16" fill="url(#sh${id})"/><circle cx="${x}" cy="74" r="12.5" fill="#050506"/>
      <circle cx="${x}" cy="73" r="10.5" fill="#1a1b1e"/><circle cx="${x}" cy="73" r="7.5" fill="none" stroke="#2c2d31" stroke-width="1.4"/><circle cx="${x - 3}" cy="70" r="3" fill="#fff" opacity=".1"/>`;
    return `<svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="p${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sv ? "#eceef2" : "#393a40"}"/><stop offset=".55" stop-color="${body}"/><stop offset="1" stop-color="${sv ? "#9a9da5" : "#0c0c0e"}"/></linearGradient>
        <radialGradient id="sh${id}" cx=".5" cy=".3" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></radialGradient>
        <radialGradient id="bb${id}" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#3c3d43"/><stop offset="1" stop-color="#0c0c0e"/></radialGradient>
      </defs>
      <path d="M134 22q0 -12 18 -22" fill="none" stroke="#111" stroke-width="3.4" stroke-linecap="round"/>
      <rect x="32" y="12" width="44" height="12" rx="5" fill="${sv ? "#a9acb4" : "#111215"}"/><rect x="164" y="12" width="44" height="12" rx="5" fill="${sv ? "#a9acb4" : "#111215"}"/>
      <path d="${shape}" fill="#000" opacity=".4" transform="translate(1 3)"/>
      <path d="${shape}" fill="url(#p${id})" stroke="${sv ? "#8c9098" : "#000"}" stroke-width=".8"/>
      <path d="M30 26C44 18 70 18 80 28" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="1.4"/><path d="M160 28C170 18 196 18 210 26" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="1.4"/>
      <circle cx="56" cy="46" r="23" fill="#000" opacity=".25"/>
      <g transform="translate(56 46)">${[0, 90, 180, 270].map(a => `<g transform="rotate(${a})">${arrow}</g>`).join("")}</g>
      <circle cx="184" cy="46" r="23" fill="#000" opacity=".25"/>
      <g stroke-width="1.5" fill="none" stroke-linejoin="round">
        ${fb(184, 31, `<path d="M180.6 33.6l3.4 -6 3.4 6z" stroke="#33c29a"/>`)}
        ${fb(199, 46, `<circle cx="199" cy="46" r="3.4" stroke="#f04a5e"/>`)}
        ${fb(184, 61, `<path d="M181 58l6 6M187 58l-6 6" stroke="#7fb2ee"/>`)}
        ${fb(169, 46, `<rect x="166" y="43" width="6" height="6" stroke="#e78fd0"/>`)}
      </g>
      <text x="120" y="34" text-anchor="middle" font-family="Arial" font-weight="700" font-size="6" fill="${txt}" letter-spacing=".4">DUALSHOCK<tspan font-size="7" dx="1.4">2</tspan></text>
      <text x="120" y="42" text-anchor="middle" font-family="Times New Roman,serif" font-weight="700" font-size="5" fill="${txt}" letter-spacing=".6">SONY</text>
      <rect x="96" y="49" width="12" height="5" rx="1.6" fill="${key}"/><text x="102" y="59" text-anchor="middle" font-family="Arial" font-size="3.2" fill="${txt}">SELECT</text>
      <path d="M132 48.5l11 2.5l-11 2.5z" fill="${key}"/><text x="138" y="59" text-anchor="middle" font-family="Arial" font-size="3.2" fill="${txt}">START</text>
      ${stick(94)}${stick(146)}<rect x="114" y="62" width="12" height="5" rx="1.4" fill="${key}"/><text x="120" y="61" text-anchor="middle" font-family="Arial" font-size="3" fill="${txt}">ANALOG</text>
      <rect class="led" x="116.5" y="69" width="7" height="2" rx=".6" fill="#e02020"/>
    </svg>`;
  }

  const img = (art, x, y, w, h, extra) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" ${extra || ""}/>` : "";
  function prop(k, art){
    const id = ++uid;
    switch (k){
      case "dvdcase":  // PS2 게임 케이스 — CD 케이스보다 길쭉한 검은 DVD 케이스, 위 띠에 「PlayStation 2」
        return `<svg viewBox="0 0 90 120"><rect x="8" y="4" width="70" height="110" rx="3" fill="#000" transform="translate(3 3)" opacity=".4"/>
          <rect x="8" y="4" width="70" height="110" rx="3" fill="#0c0c0e"/>${img(art, 12, 18, 62, 92)}
          <rect x="8" y="4" width="70" height="13" fill="#111" /><text x="14" y="13.4" font-family="Arial" font-size="6.4" fill="#fff"><tspan font-weight="700">Play</tspan>Station<tspan font-weight="700">2</tspan></text>
          <rect x="8" y="4" width="70" height="110" rx="3" fill="#fff" opacity=".07" stroke="#444"/></svg>`;
      case "memcard":  // 검은 8MB 메모리 카드
        return `<svg viewBox="0 0 70 60"><g transform="rotate(-10 34 30)"><path d="M17 9h31l5 5v40q0 2 -2 2h-34q-2 0 -2 -2v-43q0 -2 2 -2z" fill="#000" transform="translate(1.5 2)" opacity=".5"/>
          <path d="M17 9h31l5 5v40q0 2 -2 2h-34q-2 0 -2 -2v-43q0 -2 2 -2z" fill="#1a1b1f" stroke="#3a3b42" stroke-width=".6"/>
          <rect x="18" y="11" width="32" height="6" rx="1" fill="#0b0b0d"/>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${20 + i * 5}" y="12.5" width="3" height="3" fill="#7a7b82"/>`).join("")}
          <rect x="18" y="21" width="32" height="26" rx="1" fill="#26272c"/><rect x="18" y="21" width="32" height="7" fill="#1d3a8a"/>
          <text x="34" y="26.4" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.2" fill="#fff">MEMORY CARD</text>
          ${PSMARK(28, 31, .55, "#8a8c94")}<text x="34" y="44.5" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4" fill="#9a9ca4">8MB · PS2</text></g></svg>`;
      case "multitap":
        return `<svg viewBox="0 0 120 60"><path d="M10 20h100l6 24h-112z" fill="#1b1c20" stroke="#444"/>${[0, 1, 2, 3].map(i => `<rect x="${18 + i * 24}" y="28" width="18" height="10" rx="2" fill="#000"/><text x="${27 + i * 24}" y="50" text-anchor="middle" font-family="Arial" font-size="6" fill="#888">${"ABCD"[i]}</text>`).join("")}<path d="M60 20q0 -14 30 -16" stroke="#222" stroke-width="2" fill="none"/></svg>`;
      case "mag":
        return `<svg viewBox="0 0 110 140"><rect x="6" y="6" width="96" height="128" fill="#fffbe6" stroke="#999"/>${img(art, 12, 34, 84, 76)}<rect x="6" y="6" width="96" height="28" fill="#0a2a6a"/>
          <text x="54" y="27" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="16" fill="#fff">게임 잡지</text><text x="54" y="124" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#c22">PS2 특집 · 공략</text></svg>`;
      case "remote":   // DVD 리모컨
        return `<svg viewBox="0 0 110 60"><g transform="rotate(-8 55 30)"><rect x="8" y="18" width="94" height="26" rx="8" fill="#000" opacity=".4" transform="translate(2 3)"/><rect x="8" y="18" width="94" height="26" rx="8" fill="#1d1e22" stroke="#3a3b42"/>
          ${Array.from({length: 12}, (_, i) => `<rect x="${22 + (i % 6) * 9}" y="${23 + Math.floor(i / 6) * 8}" width="6" height="4" rx="1" fill="#4a4c54"/>`).join("")}
          <circle cx="86" cy="31" r="7" fill="#2c2d33" stroke="#55575f"/><circle cx="86" cy="31" r="2.4" fill="#3c8cff"/><rect x="10" y="27" width="5" height="8" rx="1" fill="#600"/>
          <text x="50" y="16" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5.6" fill="#ccc" transform="rotate(0)">DVD REMOTE</text></g></svg>`;
      case "eyetoy":   // 아이토이 카메라 — 받침에 올린 동그란 카메라
        return `<svg viewBox="0 0 80 80"><path d="M22 70h36l-6 -14h-24z" fill="#1a1b1f"/><circle cx="40" cy="36" r="24" fill="#2a2c33"/><circle cx="40" cy="36" r="24" fill="url(#e${id})"/>
          <defs><radialGradient id="e${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></radialGradient></defs>
          <circle cx="40" cy="36" r="11" fill="#000" stroke="#555" stroke-width="2"/><circle cx="37" cy="33" r="3" fill="#7af" opacity=".6"/><circle cx="58" cy="22" r="2" fill="#3c8cff"/>
          <text x="40" y="78" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#ccc">EyeToy</text></svg>`;
      case "guitar":   // 기타 히어로 기타 컨트롤러
        { const body = "M4 54q0 -20 18 -22l10 -12q6 -4 8 2l-4 11q10 2 16 10v22q-6 8 -16 10l4 11q-2 6 -8 2l-10 -12q-18 -2 -18 -22z";
          return `<svg viewBox="0 0 130 110"><g transform="rotate(-20 65 55)"><path d="${body}" fill="#000" opacity=".35" transform="translate(2 4)"/>
          <rect x="50" y="49" width="66" height="10" rx="2" fill="#2b1a10"/>${[0, 1, 2, 3, 4].map(i => `<rect x="${58 + i * 6}" y="50.5" width="4.4" height="7" rx="1" fill="${["#2c2", "#e22", "#fd2", "#29f", "#f80"][i]}"/>`).join("")}
          <rect x="114" y="45" width="13" height="18" rx="3" fill="#111"/>
          <path d="${body}" fill="#c8102e" stroke="#600" stroke-width=".8"/><path d="M10 48q4 -12 16 -14" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.6"/>
          <rect x="14" y="51" width="24" height="7" rx="3" fill="#e8e8ea"/><rect x="40" y="46" width="4" height="16" rx="1.6" fill="#ccc"/><circle cx="20" cy="66" r="3" fill="#ddd"/><circle cx="28" cy="68" r="3" fill="#ddd"/></g></svg>`; }
    }
    return "";
  }

  window.PS2_RENDER = {console: console_, pad, prop, showcase};
})();
