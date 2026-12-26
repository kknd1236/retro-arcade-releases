/* 내집 오락실 · 플레이스테이션 3 — 본체·패드·소품을 실물처럼 그리는 SVG (그림 파일 없이 코드로)
   PS3_RENDER.console(kind) → {svg, slot:{x,y,w}}  (400×170. slot = 디스크가 들어가는 자리 — 초기형·슬림은 앞면 틈, 슈퍼 슬림은 윗면 미닫이 뚜껑)
   kind: fat60(2006 초기형 60GB · 반짝이는 검정 · 은색 띠) · fat80(2007 한국 정식판 80GB) · slim(2009 무광 슬림) · superslim(2012 위로 여는 슈퍼 슬림) */
(() => {
  "use strict";
  let uid = 0;
  const NS = `vector-effect="non-scaling-stroke"`;
  // 3/4 시점 상자 — ps1_render.js 와 같은 방식(윗면은 평면도 u×w 를 matrix 로 눕히고, 옆면 (w, h), 앞면 (u, h))
  const box = (x0, yb, W, D, H, kx, ky) => ({x0, yb, W, D, H, kx, ky, yf: yb + ky * D,
    top: `matrix(1 0 ${-kx} ${ky} ${x0 + kx * D} ${yb})`,
    side: `matrix(${-kx} ${ky} 0 1 ${x0 + W + kx * D} ${yb})`,
    front: `translate(${x0} ${yb + ky * D})`,
    pt: (u, w) => [x0 + kx * D + u - kx * w, yb + ky * w]});
  // 「PLAYSTATION 3」 글자(초기형은 영화 「스파이더맨」 과 같은 글꼴) · 슬림부터는 「PS3」
  const LOGO = (x, y, s, col, slim) => slim
    ? `<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="${14 * s}" fill="${col}" letter-spacing="${1.5 * s}">PS3</text>`
    : `<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial,Helvetica" font-weight="700" font-size="${9 * s}" fill="${col}" letter-spacing="${2.2 * s}" textLength="${118 * s}" lengthAdjust="spacingAndGlyphs">PLAYSTATION 3</text>`;
  const usb = (x, y) => `<rect x="${x}" y="${y}" width="9" height="4" rx=".6" fill="#050506" stroke="#3a3b40" stroke-width=".5"/><rect x="${x + 1.5}" y="${y + 1}" width="6" height="1.4" fill="#5a5b60"/>`;
  const dot = (x, y, r, col) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${col}"/>`;

  /* 초기형(2006~2008): 반짝이는 피아노 검정 · 윗면이 볼록 · 앞면 가운데 디스크 틈 · 왼쪽 은색 띠 · 터치 전원·꺼내기 */
  function fat(id, kind){
    const b = box(16, 38, 300, 120, 44, .42, .5);
    const slotY = 18, [sx] = [b.x0 + 150];
    return {slot: {x: sx - 44, y: b.yf + slotY - 30, w: 88, mode: "front"}, svg: `
      <defs>
        <linearGradient id="tp${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2c31"/><stop offset=".45" stop-color="#0b0b0d"/><stop offset="1" stop-color="#17181b"/></linearGradient>
        <linearGradient id="fr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3b40"/><stop offset=".12" stop-color="#121215"/><stop offset="1" stop-color="#050506"/></linearGradient>
        <linearGradient id="sd${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0c0c0e"/><stop offset="1" stop-color="#242529"/></linearGradient>
        <linearGradient id="cr${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8e9198"/><stop offset=".4" stop-color="#eef0f3"/><stop offset=".6" stop-color="#b5b8be"/><stop offset="1" stop-color="#e2e4e8"/></linearGradient>
        <radialGradient id="gl${id}" cx=".5" cy=".2" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
        <filter id="bl${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
      </defs>
      <ellipse cx="${b.x0 + b.W / 2 + 30}" cy="${b.yf + b.H + 4}" rx="${b.W / 2 + 34}" ry="10" fill="#000" opacity=".55" filter="url(#bl${id})"/>
      <!-- 오른쪽 옆면: 아래가 들어간 둥근 모서리 -->
      <g transform="${b.side}">
        <path d="M0 0h${b.D}v${b.H - 8}q0 8 -8 8h${-b.D + 16}q-8 0 -8 -8z" fill="url(#sd${id})"/>
        <path d="M8 ${b.H - 2}h${b.D - 16}" stroke="#000" stroke-width="2"/>
      </g>
      <!-- 윗면: 볼록한 검정 + 빛 반사, 왼쪽 은색 띠 -->
      <g transform="${b.top}">
        <rect x="0" y="0" width="${b.W}" height="${b.D}" rx="10" fill="url(#tp${id})"/>
        <ellipse cx="${b.W / 2}" cy="${b.D * .38}" rx="${b.W * .46}" ry="${b.D * .32}" fill="url(#gl${id})"/>
        <rect x="0" y="0" width="22" height="${b.D}" rx="8" fill="url(#cr${id})" opacity=".9"/>
        <path d="M22 4v${b.D - 8}" stroke="#000" stroke-opacity=".5" stroke-width="1" ${NS}/>
        <g transform="translate(${b.W / 2 + 6} ${b.D / 2 + 6})">${LOGO(0, 0, 1, "#b9bcc4")}</g>
      </g>
      <!-- 앞면 -->
      <g transform="${b.front}">
        <path d="M0 0h${b.W}v${b.H - 10}q0 10 -10 10h${-b.W + 20}q-10 0 -10 -10z" fill="url(#fr${id})"/>
        <path d="M6 .6h${b.W - 12}" stroke="#fff" stroke-opacity=".35" stroke-width="1"/>
        <rect x="0" y="0" width="22" height="${b.H - 4}" rx="6" fill="url(#cr${id})"/>
        <rect x="${150 - 64}" y="${slotY}" width="128" height="3.2" rx="1.6" fill="#000"/><path d="M${150 - 62} ${slotY + 3.6}h124" stroke="#4a4b50" stroke-width=".6"/>
        <text x="150" y="${slotY - 6}" text-anchor="middle" font-family="Arial" font-size="3.6" fill="#55565c" letter-spacing="1">BD · DVD · CD</text>
        ${usb(34, 14)}${usb(46, 14)}${usb(58, 14)}${usb(70, 14)}
        ${kind === "fat60" ? `<rect x="34" y="24" width="45" height="9" rx="1.5" fill="#0a0a0c" stroke="#2e2f34" stroke-width=".5"/><text x="56.5" y="30.2" text-anchor="middle" font-family="Arial" font-size="3.2" fill="#6a6b70">MS · SD · CF</text>` : ""}
        <path d="M248 15h18M248 27h18" stroke="#2c2d31" stroke-width="1"/>
        <text x="257" y="13" text-anchor="middle" font-family="Arial" font-size="3.6" fill="#8e9096">⏻</text><text x="257" y="25" text-anchor="middle" font-family="Arial" font-size="3.6" fill="#8e9096">⏏</text>
        <rect class="led" x="272" y="12" width="2.2" height="2.2" rx="1" fill="#3f3"/>
        <rect x="0" y="${b.H - 2}" width="${b.W}" height="2" fill="#000"/>
      </g>`};
  }

  /* 슬림(2009~): 무광 검정, 윗면 왼쪽은 반짝이는 줄, 「PS3」 글자 · 앞면 틈과 단추 둘 · 낮고 둥근 몸 */
  function slim(id){
    const b = box(30, 46, 280, 112, 32, .42, .5), slotY = 13, sx = b.x0 + 140;
    return {slot: {x: sx - 44, y: b.yf + slotY - 30, w: 88, mode: "front"}, svg: `
      <defs>
        <linearGradient id="tp${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a2b2f"/><stop offset="1" stop-color="#141517"/></linearGradient>
        <linearGradient id="fr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#25262a"/><stop offset="1" stop-color="#0b0b0c"/></linearGradient>
        <linearGradient id="sd${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#101113"/><stop offset="1" stop-color="#26272b"/></linearGradient>
        <filter id="bl${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
      </defs>
      <ellipse cx="${b.x0 + b.W / 2 + 28}" cy="${b.yf + b.H + 4}" rx="${b.W / 2 + 30}" ry="9" fill="#000" opacity=".5" filter="url(#bl${id})"/>
      <g transform="${b.side}"><path d="M0 0h${b.D}v${b.H - 6}q0 6 -6 6h${-b.D + 12}q-6 0 -6 -6z" fill="url(#sd${id})"/>
        ${Array.from({length: 10}, (_, i) => `<rect x="${20 + i * 8}" y="8" width="3" height="${b.H - 16}" rx="1" fill="#050506"/>`).join("")}</g>
      <g transform="${b.top}">
        <rect x="0" y="0" width="${b.W}" height="${b.D}" rx="14" fill="url(#tp${id})"/>
        <rect x="6" y="6" width="96" height="${b.D - 12}" rx="10" fill="#0a0a0b"/><rect x="8" y="8" width="92" height="${b.D - 16}" rx="9" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="1" ${NS}/>
        ${Array.from({length: 13}, (_, i) => `<path d="M14 ${14 + i * 7}h80" stroke="#fff" stroke-opacity=".05" stroke-width="2"/>`).join("")}
        <g transform="translate(${b.W / 2 + 46} ${b.D / 2 + 6})">${LOGO(0, 0, 1, "#c4c7ce", true)}</g>
      </g>
      <g transform="${b.front}">
        <path d="M0 0h${b.W}v${b.H - 8}q0 8 -8 8h${-b.W + 16}q-8 0 -8 -8z" fill="url(#fr${id})"/>
        <path d="M8 .6h${b.W - 16}" stroke="#fff" stroke-opacity=".18" stroke-width="1"/>
        <rect x="${140 - 60}" y="${slotY}" width="120" height="3" rx="1.5" fill="#000"/>
        ${usb(16, 11)}${usb(28, 11)}
        ${dot(240, 13, 3.4, "#1b1c1f")}${dot(254, 13, 3.4, "#1b1c1f")}<text x="240" y="14.4" text-anchor="middle" font-family="Arial" font-size="3.4" fill="#8e9096">⏻</text><text x="254" y="14.4" text-anchor="middle" font-family="Arial" font-size="3.4" fill="#8e9096">⏏</text>
        <rect class="led" x="264" y="12" width="2" height="2" rx="1" fill="#3f3"/>
      </g>`};
  }

  /* 슈퍼 슬림(2012~): 윗면 왼쪽은 잔 줄무늬, 오른쪽은 위로 미는 뚜껑(디스크를 위에서 얹는다) */
  function superslim(id){
    const b = box(44, 48, 262, 108, 28, .42, .5), lc = [186, 56];
    const [cx, cy] = b.pt(...lc);
    return {slot: {x: cx - 42, y: cy - 6, w: 84, mode: "top"}, svg: `
      <defs>
        <linearGradient id="tp${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a2b30"/><stop offset="1" stop-color="#141518"/></linearGradient>
        <linearGradient id="ld${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3b41"/><stop offset=".5" stop-color="#151619"/><stop offset="1" stop-color="#23242a"/></linearGradient>
        <linearGradient id="fr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f2024"/><stop offset="1" stop-color="#09090a"/></linearGradient>
        <linearGradient id="sd${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0e0e10"/><stop offset="1" stop-color="#232428"/></linearGradient>
        <filter id="bl${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
      </defs>
      <ellipse cx="${b.x0 + b.W / 2 + 26}" cy="${b.yf + b.H + 4}" rx="${b.W / 2 + 28}" ry="8" fill="#000" opacity=".5" filter="url(#bl${id})"/>
      <g transform="${b.side}"><path d="M0 0h${b.D}v${b.H - 4}q0 4 -4 4h${-b.D + 8}q-4 0 -4 -4z" fill="url(#sd${id})"/></g>
      <g transform="${b.top}">
        <rect x="0" y="0" width="${b.W}" height="${b.D}" rx="8" fill="url(#tp${id})"/>
        ${Array.from({length: 26}, (_, i) => `<path d="M8 ${6 + i * 3.8}h${108}" stroke="#000" stroke-opacity=".55" stroke-width="1.4"/><path d="M8 ${7.3 + i * 3.8}h108" stroke="#fff" stroke-opacity=".06" stroke-width=".8"/>`).join("")}
        <rect x="122" y="4" width="${b.W - 128}" height="${b.D - 8}" rx="6" fill="url(#ld${id})" stroke="#000" stroke-width="1" ${NS}/>
        <path d="M128 8h${b.W - 140}" stroke="#fff" stroke-opacity=".25" stroke-width="1" ${NS}/>
        <g transform="translate(${lc[0]} ${lc[1] + 30})">${LOGO(0, 0, .8, "#9ea1a8", true)}</g>
        <text x="${lc[0]}" y="${lc[1] - 30}" text-anchor="middle" font-family="Arial" font-size="5" fill="#6a6c72">◁ OPEN</text>
      </g>
      <g transform="${b.front}">
        <path d="M0 0h${b.W}v${b.H - 4}q0 4 -4 4h${-b.W + 8}q-4 0 -4 -4z" fill="url(#fr${id})"/>
        ${usb(14, 10)}${usb(26, 10)}
        ${dot(222, 12, 3, "#1b1c1f")}${dot(236, 12, 3, "#1b1c1f")}<text x="222" y="13.3" text-anchor="middle" font-family="Arial" font-size="3.2" fill="#8e9096">⏻</text><text x="236" y="13.3" text-anchor="middle" font-family="Arial" font-size="3.2" fill="#8e9096">⏏</text>
        <rect class="led" x="246" y="11" width="2" height="2" rx="1" fill="#3f3"/>
      </g>`};
  }

  function console_(kind){
    const id = ++uid, r = kind === "slim" ? slim(id) : kind === "superslim" ? superslim(id) : fat(id, kind);
    return {svg: `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${r.svg}</svg>`, slot: r.slot};
  }
  function showcase(){ return console_("fat60").svg; }

  /* 패드: 2006년 식스액시스(기울기 감지, 진동 없음) · 2007년부터 듀얼 쇼크 3(진동이 돌아옴) — 240×110.
     PS1 듀얼 쇼크와 같은 몸에 가운데 PS 단추, 위쪽 네 개 불빛(1~4번 패드), 줄 없는 블루투스 */
  function pad(kind){
    const id = ++uid, six = kind === "fat60";
    const body = "#1c1d21", key = "#2c2d32", keyHi = "#45464c";
    const shape = "M120 24L158 24C166 14 196 12 212 22C228 34 232 62 227 82C222 100 208 108 197 101C187 95 181 84 172 76C160 68 80 68 68 76C59 84 53 95 43 101C32 108 18 100 13 82C8 62 12 34 28 22C44 12 74 14 82 24Z";
    const arrow = `<path d="M-5.5 -19h11v9l-5.5 6l-5.5 -6z" fill="${key}"/><path d="M-4.5 -18h9" stroke="${keyHi}" stroke-width="1.2"/><path d="M0 -16l-2 3h4z" fill="#6a6b72"/>`;
    const fb = (x, y, sym) => `<circle cx="${x}" cy="${y + 1}" r="7.4" fill="#000" opacity=".5"/><circle cx="${x}" cy="${y}" r="7.2" fill="url(#bb${id})"/>${sym}`;
    const stick = x => `<circle cx="${x}" cy="74" r="16" fill="#0b0b0d"/><circle cx="${x}" cy="74" r="12.5" fill="#141518"/>
      <circle cx="${x}" cy="73" r="10.5" fill="#26272c"/><circle cx="${x}" cy="73" r="7.5" fill="none" stroke="#3a3b41" stroke-width="1.4"/><circle cx="${x - 3}" cy="70" r="3" fill="#fff" opacity=".1"/>`;
    return `<svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="p${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3b41"/><stop offset=".5" stop-color="${body}"/><stop offset="1" stop-color="#0a0a0c"/></linearGradient>
        <radialGradient id="bb${id}" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#3c3d43"/><stop offset="1" stop-color="#121315"/></radialGradient>
      </defs>
      <rect x="32" y="12" width="44" height="12" rx="5" fill="#2a2b30"/><rect x="164" y="12" width="44" height="12" rx="5" fill="#2a2b30"/>
      <path d="M36 14h36M168 14h36" stroke="#fff" stroke-opacity=".25"/>
      <path d="${shape}" fill="#000" opacity=".45" transform="translate(1 3)"/>
      <path d="${shape}" fill="url(#p${id})" stroke="#050506" stroke-width=".8"/>
      <path d="M30 26C44 18 70 18 80 28" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="1.4"/><path d="M160 28C170 18 196 18 210 26" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="1.4"/>
      <!-- 위쪽 네 불빛(몇 번 패드인지) -->
      ${[0, 1, 2, 3].map(i => `<rect x="${108 + i * 6.4}" y="21" width="3.6" height="1.6" rx=".6" fill="${i === 0 ? "#ff3b2f" : "#3a1414"}"/>`).join("")}
      <circle cx="56" cy="46" r="22" fill="#000" opacity=".25"/>
      <g transform="translate(56 46)">${[0, 90, 180, 270].map(a => `<g transform="rotate(${a})">${arrow}</g>`).join("")}</g>
      <circle cx="184" cy="46" r="22" fill="#000" opacity=".25"/>
      <g stroke-width="1.5" fill="none" stroke-linejoin="round">
        ${fb(184, 31, `<path d="M180.6 33.6l3.4 -6 3.4 6z" stroke="#33c29a"/>`)}
        ${fb(199, 46, `<circle cx="199" cy="46" r="3.4" stroke="#f04a5e"/>`)}
        ${fb(184, 61, `<path d="M181 58l6 6M187 58l-6 6" stroke="#7fb2ee"/>`)}
        ${fb(169, 46, `<rect x="166" y="43" width="6" height="6" stroke="#e78fd0"/>`)}
      </g>
      <text x="120" y="38" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.4" fill="#9a9ca3" letter-spacing=".8">${six ? "SIXAXIS" : "DUALSHOCK 3"}</text>
      <rect x="96" y="45" width="12" height="4.4" rx="1.6" fill="${key}"/><text x="102" y="54" text-anchor="middle" font-family="Arial" font-size="3.2" fill="#8a8c92">SELECT</text>
      <path d="M132 44.6l11 2.4l-11 2.4z" fill="${key}"/><text x="138" y="54" text-anchor="middle" font-family="Arial" font-size="3.2" fill="#8a8c92">START</text>
      <circle cx="120" cy="64" r="6" fill="#0c0c0e" stroke="#3a3b41" stroke-width=".8"/><text x="120" y="66.2" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="5.6" fill="#c9ccd3">PS</text>
      ${stick(94)}${stick(146)}
    </svg>`;
  }

  const img = (art, x, y, w, h, extra) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" ${extra || ""}/>` : "";
  function prop(k, art){
    switch (k){
      case "bdcase":   // 파란 블루레이 케이스 — 위에 검은 「PS3」 띠
        return `<svg viewBox="0 0 120 100"><g transform="rotate(-4 60 50)"><rect x="18" y="6" width="74" height="90" rx="5" fill="#0b3a8a" transform="translate(2 3)" opacity=".5"/>
          <rect x="18" y="6" width="74" height="90" rx="5" fill="#1559c9"/><rect x="22" y="10" width="66" height="82" rx="2" fill="#000"/>${img(art, 22, 22, 66, 70)}
          <rect x="22" y="10" width="66" height="12" fill="#0b0b0c"/><text x="30" y="19" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="8" fill="#fff">PS3</text>
          <text x="84" y="19" text-anchor="end" font-family="Arial" font-weight="700" font-size="4.4" fill="#9cc2ff">Blu-ray Disc</text>
          <rect x="18" y="6" width="74" height="90" rx="5" fill="#fff" opacity=".08"/></g></svg>`;
      case "hdmi":     // 처음 써 본 HDMI 줄
        return `<svg viewBox="0 0 110 70"><path d="M20 40C30 10 70 64 92 30" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round"/>
          <rect x="6" y="34" width="22" height="14" rx="2" fill="#2a2b2f"/><path d="M8 37h18v6l-3 3h-12l-3 -3z" fill="#c8cbd1"/>
          <rect x="84" y="18" width="22" height="14" rx="2" fill="#2a2b2f" transform="rotate(-20 95 25)"/><text x="56" y="66" text-anchor="middle" font-family="Arial Black,Arial" font-size="9" fill="#ddd">HDMI</text></svg>`;
      case "eye":      // 플레이스테이션 아이(2007) — 렌즈 하나·마이크 넷의 카메라
        return `<svg viewBox="0 0 90 80"><path d="M30 62h30l6 10h-42z" fill="#111"/><rect x="14" y="18" width="62" height="44" rx="10" fill="#1d1e22" stroke="#444"/>
          <circle cx="45" cy="40" r="14" fill="#08080a" stroke="#555" stroke-width="2"/><circle cx="45" cy="40" r="7" fill="#1a2a5a"/><circle cx="42" cy="37" r="2.4" fill="#9cf" opacity=".6"/>
          <circle cx="66" cy="26" r="2" fill="#3af"/><text x="45" y="14" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#ccc">PlayStation Eye</text></svg>`;
      case "move":     // 무브 컨트롤러(2010) — 불이 들어오는 공
        return `<svg viewBox="0 0 70 110"><defs><radialGradient id="mv" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#ff7ad9"/><stop offset="1" stop-color="#c0158f"/></radialGradient></defs>
          <circle cx="35" cy="22" r="22" fill="#ff4fc8" opacity=".25"/><circle cx="35" cy="22" r="16" fill="url(#mv)"/>
          <path d="M26 36h18l-2 66q0 4 -7 4t-7 -4z" fill="#1c1d21" stroke="#000"/><rect x="31" y="46" width="8" height="8" rx="2" fill="#3a3b41"/><circle cx="35" cy="66" r="3" fill="#2a2b30"/></svg>`;
      case "mag":      // 게임 잡지 + 부록 DVD
        return `<svg viewBox="0 0 110 140"><rect x="6" y="6" width="96" height="128" fill="#fffbe6" stroke="#999"/>${img(art, 12, 34, 84, 76)}<rect x="6" y="6" width="96" height="28" fill="#111"/>
          <text x="54" y="27" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="16" fill="#fff">게임 잡지</text><text x="54" y="124" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#c22">PS3 특집 · 부록 DVD</text></svg>`;
      case "plsbang":  // 동네 플스방 간판
        return `<svg viewBox="0 0 130 80"><rect x="4" y="8" width="122" height="56" rx="6" fill="#0a2a6a" stroke="#c9ccd2" stroke-width="3"/>
          <text x="65" y="36" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="20" fill="#fff">플스방</text>
          <text x="65" y="54" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="9" fill="#ffd34d">위닝 · 피파 · 철권 — 시간제</text><path d="M30 64v12M100 64v12" stroke="#777" stroke-width="3"/></svg>`;
      case "trophy":   // 트로피(2008) — 「띠링」 하고 뜨던 알림
        return `<svg viewBox="0 0 90 90"><path d="M28 14h34v18q0 20 -17 22q-17 -2 -17 -22z" fill="#6fd0ff" stroke="#2a7fb8"/><path d="M28 20h-10q0 14 12 16M62 20h10q0 14 -12 16" fill="none" stroke="#2a7fb8" stroke-width="3"/>
          <rect x="41" y="54" width="8" height="12" fill="#2a7fb8"/><rect x="30" y="66" width="30" height="8" rx="2" fill="#1d4f75"/><text x="45" y="86" text-anchor="middle" font-family="Arial" font-weight="700" font-size="8" fill="#ddd">트로피 획득!</text></svg>`;
    }
    return "";
  }

  window.PS3_RENDER = {console: console_, pad, prop, showcase};
})();
