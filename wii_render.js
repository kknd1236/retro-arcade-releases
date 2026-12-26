/* 내집 오락실 · 닌텐도 Wii — 본체·리모컨·소품을 실물처럼 그리는 SVG (그림 파일 없이 코드로)
   WII_RENDER.console(kind) → {svg, slot:{x,y,w,h,mode}}  (400×170. slot = 디스크가 들어가는 자리)
   kind: white(2006 흰색 · 받침에 세워 둠) · kr(2008 한국판 흰색) · black(2009 검정) · family(2011 패밀리 에디션 · 가로로 눕힘) · mini(2012 Wii mini · 빨강, 위로 여는 뚜껑)
   slot.mode: "vfront"(세운 몸의 세로 틈) · "front"(눕힌 몸의 가로 틈) · "top"(위 뚜껑) */
(() => {
  "use strict";
  let uid = 0;
  const NS = `vector-effect="non-scaling-stroke"`;
  // 3/4 시점 상자 — ps3_render.js 와 같은 방식(윗면은 평면도 u×w 를 matrix 로 눕히고, 옆면 (w, h), 앞면 (u, h))
  const box = (x0, yb, W, D, H, kx, ky) => ({x0, yb, W, D, H, kx, ky, yf: yb + ky * D,
    top: `matrix(1 0 ${-kx} ${ky} ${x0 + kx * D} ${yb})`,
    side: `matrix(${-kx} ${ky} 0 1 ${x0 + W + kx * D} ${yb})`,
    front: `translate(${x0} ${yb + ky * D})`,
    pt: (u, w) => [x0 + kx * D + u - kx * w, yb + ky * w]});
  // 「Wii」 글자 — 가는 산세리프에 i 두 개(사람 둘이 나란히 선 모양)
  const LOGO = (x, y, s, col, rot) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial,Helvetica" font-weight="700" font-size="${11 * s}" fill="${col}" letter-spacing="${.6 * s}"${rot ? ` transform="rotate(${rot} ${x} ${y})"` : ""}>Wii</text>`;
  const COL = {
    white: {a: "#fbfcfd", b: "#e4e8ec", c: "#cdd3d9", d: "#b4bbc3", ln: "#9aa2ab", logo: "#b7bec6", btn: "#eef1f4"},
    black: {a: "#3a3d42", b: "#1e2024", c: "#141518", d: "#0b0c0e", ln: "#050506", logo: "#6e737b", btn: "#2b2e33"},
  };

  /* 세운 Wii(2006~2010): 앞면(좁은 면)에 세로 디스크 틈과 파란 불빛, 위쪽에 전원·리셋, 아래쪽에 꺼내기 · 옆면은 길고 매끈 · 아래 받침 */
  function upright(id, kind){
    const c = kind === "black" ? COL.black : COL.white;
    const b = box(128, 8, 38, 150, 104, .62, .3);
    const sx = b.x0 + 19, s0 = 24, s1 = 84;   // 틈: 앞면 가운데, 위에서 24~84
    const [fx, fy] = [b.x0, b.yf];
    return {slot: {x: sx - 42, y: fy + (s0 + s1) / 2 - 42, w: 84, h: 84, mode: "vfront"}, svg: `
      <defs>
        <linearGradient id="fr${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c.c}"/><stop offset=".35" stop-color="${c.a}"/><stop offset="1" stop-color="${c.b}"/></linearGradient>
        <linearGradient id="sd${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c.b}"/><stop offset=".6" stop-color="${c.a}"/><stop offset="1" stop-color="${c.c}"/></linearGradient>
        <linearGradient id="tp${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.a}"/><stop offset="1" stop-color="${c.b}"/></linearGradient>
        <linearGradient id="st${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.c}"/><stop offset="1" stop-color="${c.d}"/></linearGradient>
        <linearGradient id="bl${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fd7ff" stop-opacity="0"/><stop offset=".5" stop-color="#6fd7ff"/><stop offset="1" stop-color="#6fd7ff" stop-opacity="0"/></linearGradient>
        <filter id="bu${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>
        <filter id="gw${id}" x="-200%" y="-20%" width="500%" height="140%"><feGaussianBlur stdDeviation="2.4"/></filter>
      </defs>
      <ellipse cx="${b.x0 + 70}" cy="${b.yf + b.H + 6}" rx="110" ry="9" fill="#000" opacity=".5" filter="url(#bu${id})"/>
      <!-- 받침(세워 두는 판) -->
      <g transform="translate(${b.x0 - 12} ${b.yf + b.H - 6})"><path d="M0 8L${b.kx * b.D + 10} ${-b.ky * b.D + 8}L${b.kx * b.D + 72} ${-b.ky * b.D + 8}L62 8z" fill="url(#st${id})"/>
        <path d="M0 8h62v5h-62z" fill="${c.d}"/><path d="M62 8L${b.kx * b.D + 72} ${-b.ky * b.D + 8}v5L62 13z" fill="${c.d}" opacity=".8"/></g>
      <!-- 옆면: 길고 매끈한 판, 가는 바람 구멍 -->
      <g transform="${b.side}">
        <path d="M0 0h${b.D}v${b.H - 4}q0 4 -4 4h${-b.D + 8}q-4 0 -4 -4z" fill="url(#sd${id})" stroke="${c.ln}" stroke-width=".6" ${NS}/>
        ${Array.from({length: 9}, (_, i) => `<rect x="${b.D - 30}" y="${18 + i * 8}" width="18" height="2" rx="1" fill="${c.d}" opacity=".55"/>`).join("")}
        <path d="M4 1.2h${b.D - 8}" stroke="#fff" stroke-opacity=".7" stroke-width="1"/>
      </g>
      <!-- 윗면(세웠을 때 위로 가는 좁은 면): 게임큐브 단자 덮개 -->
      <g transform="${b.top}">
        <rect x="0" y="0" width="${b.W}" height="${b.D}" rx="4" fill="url(#tp${id})" stroke="${c.ln}" stroke-width=".6" ${NS}/>
        <rect x="5" y="${b.D * .3}" width="${b.W - 10}" height="${b.D * .55}" rx="3" fill="none" stroke="${c.c}" stroke-width="1" ${NS}/>
      </g>
      <!-- 앞면 -->
      <g transform="${b.front}">
        <rect x="0" y="0" width="${b.W}" height="${b.H}" rx="4" fill="url(#fr${id})" stroke="${c.ln}" stroke-width=".6" ${NS}/>
        <rect x="3" y="3" width="${b.W - 6}" height="14" rx="3" fill="${c.btn}" stroke="${c.c}" stroke-width=".6"/>
        <circle cx="10" cy="10" r="3.6" fill="${c.btn}" stroke="${c.d}" stroke-width=".8"/><text x="10" y="11.7" text-anchor="middle" font-family="Arial" font-size="4.4" fill="${c.ln}">⏻</text>
        <rect class="led" x="18" y="9" width="2.2" height="2.2" rx="1.1" fill="#3f3"/>
        <rect x="24" y="7" width="9" height="6" rx="2" fill="${c.btn}" stroke="${c.d}" stroke-width=".6"/>
        <!-- 세로 디스크 틈 + 파란 불빛 -->
        <rect class="slotlit" x="${19 - 4}" y="${s0 - 4}" width="8" height="${s1 - s0 + 8}" rx="4" fill="url(#bl${id})" filter="url(#gw${id})"/>
        <rect x="${19 - 1.6}" y="${s0}" width="3.2" height="${s1 - s0}" rx="1.6" fill="#0b0d10"/>
        <rect class="slotlit" x="${19 - .5}" y="${s0 + 6}" width="1" height="${s1 - s0 - 12}" fill="#9fe6ff"/>
        <rect x="11" y="${s1 + 6}" width="16" height="5" rx="2" fill="${c.btn}" stroke="${c.d}" stroke-width=".6"/><text x="19" y="${s1 + 10}" text-anchor="middle" font-family="Arial" font-size="3.6" fill="${c.ln}">⏏</text>
        ${LOGO(30, 52, .62, c.logo, -90)}
        <path d="M2 ${b.H - 1.2}h${b.W - 4}" stroke="#000" stroke-opacity=".25" stroke-width="1"/>
      </g>`};
  }

  /* Wii 패밀리 에디션(2011~): 게임큐브 단자를 뺀 가로 놓기 판 — 받침 없이 눕히고, 앞면 가운데 가로 틈 */
  function family(id){
    const c = COL.white, b = box(46, 44, 230, 120, 50, .5, .4), slotY = 22, sx = b.x0 + 115;
    return {slot: {x: sx - 44, y: b.yf + slotY - 30, w: 88, mode: "front"}, svg: `
      <defs>
        <linearGradient id="tp${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.a}"/><stop offset="1" stop-color="${c.b}"/></linearGradient>
        <linearGradient id="fr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.a}"/><stop offset="1" stop-color="${c.c}"/></linearGradient>
        <linearGradient id="sd${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c.c}"/><stop offset="1" stop-color="${c.a}"/></linearGradient>
        <linearGradient id="bl${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6fd7ff" stop-opacity="0"/><stop offset=".5" stop-color="#6fd7ff"/><stop offset="1" stop-color="#6fd7ff" stop-opacity="0"/></linearGradient>
        <filter id="bu${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
        <filter id="gw${id}" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="2.4"/></filter>
      </defs>
      <ellipse cx="${b.x0 + b.W / 2 + 30}" cy="${b.yf + b.H + 4}" rx="${b.W / 2 + 34}" ry="9" fill="#000" opacity=".5" filter="url(#bu${id})"/>
      <g transform="${b.side}"><path d="M0 0h${b.D}v${b.H - 4}q0 4 -4 4h${-b.D + 8}q-4 0 -4 -4z" fill="url(#sd${id})" stroke="${c.ln}" stroke-width=".6" ${NS}/>
        ${Array.from({length: 8}, (_, i) => `<rect x="${24 + i * 10}" y="14" width="3" height="${b.H - 28}" rx="1.5" fill="${c.d}" opacity=".5"/>`).join("")}</g>
      <g transform="${b.top}">
        <rect x="0" y="0" width="${b.W}" height="${b.D}" rx="6" fill="url(#tp${id})" stroke="${c.ln}" stroke-width=".6" ${NS}/>
        ${LOGO(b.W / 2 + 30, b.D / 2 + 8, 1.6, c.logo)}
      </g>
      <g transform="${b.front}">
        <rect x="0" y="0" width="${b.W}" height="${b.H}" rx="5" fill="url(#fr${id})" stroke="${c.ln}" stroke-width=".6" ${NS}/>
        <path d="M5 1.2h${b.W - 10}" stroke="#fff" stroke-opacity=".8" stroke-width="1"/>
        <rect class="slotlit" x="${115 - 66}" y="${slotY - 4}" width="132" height="8" rx="4" fill="url(#bl${id})" filter="url(#gw${id})"/>
        <rect x="${115 - 62}" y="${slotY - 1.6}" width="124" height="3.2" rx="1.6" fill="#0b0d10"/>
        <rect class="slotlit" x="${115 - 54}" y="${slotY - .5}" width="108" height="1" fill="#9fe6ff"/>
        <circle cx="16" cy="16" r="5" fill="${c.btn}" stroke="${c.d}" stroke-width=".8"/><text x="16" y="18" text-anchor="middle" font-family="Arial" font-size="5" fill="${c.ln}">⏻</text>
        <rect class="led" x="24" y="15" width="2.2" height="2.2" rx="1.1" fill="#3f3"/>
        <rect x="${b.W - 34}" y="12" width="12" height="7" rx="2.5" fill="${c.btn}" stroke="${c.d}" stroke-width=".6"/>
        <rect x="${b.W - 30}" y="${slotY + 8}" width="16" height="6" rx="2" fill="${c.btn}" stroke="${c.d}" stroke-width=".6"/><text x="${b.W - 22}" y="${slotY + 12.6}" text-anchor="middle" font-family="Arial" font-size="4" fill="${c.ln}">⏏</text>
        <path d="M10 ${b.H - 10}h44" stroke="${c.c}" stroke-width="1"/>
      </g>`};
  }

  /* Wii mini(2012~): 작은 빨간 몸에 검은 띠, 위로 여는 둥근 뚜껑 — 인터넷도 SD 카드도 빠진 마지막 Wii */
  function mini(id){
    const b = box(92, 44, 170, 120, 46, .5, .4), lc = [86, 60];
    const [cx, cy] = b.pt(...lc);
    return {slot: {x: cx - 42, y: cy - 6, w: 84, mode: "top"}, svg: `
      <defs>
        <linearGradient id="tp${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e2343a"/><stop offset="1" stop-color="#a5161d"/></linearGradient>
        <linearGradient id="fr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2b2f"/><stop offset="1" stop-color="#0b0b0c"/></linearGradient>
        <linearGradient id="sd${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a0f14"/><stop offset="1" stop-color="#b81d24"/></linearGradient>
        <radialGradient id="ld${id}" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#3a3b41"/><stop offset="1" stop-color="#111214"/></radialGradient>
        <filter id="bu${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
      </defs>
      <ellipse cx="${b.x0 + b.W / 2 + 30}" cy="${b.yf + b.H + 4}" rx="${b.W / 2 + 34}" ry="8" fill="#000" opacity=".5" filter="url(#bu${id})"/>
      <g transform="${b.side}"><path d="M0 0h${b.D}v${b.H - 4}q0 4 -4 4h${-b.D + 8}q-4 0 -4 -4z" fill="url(#sd${id})"/>
        <rect x="0" y="${b.H * .3}" width="${b.D}" height="${b.H * .4}" fill="#111214"/></g>
      <g transform="${b.top}">
        <rect x="0" y="0" width="${b.W}" height="${b.D}" rx="8" fill="url(#tp${id})"/>
        <ellipse cx="${lc[0]}" cy="${lc[1]}" rx="52" ry="50" fill="url(#ld${id})" stroke="#000" stroke-width="1" ${NS}/>
        <ellipse cx="${lc[0]}" cy="${lc[1]}" rx="46" ry="44" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="1" ${NS}/>
        ${LOGO(lc[0], lc[1] + 4, 1.1, "#c9ccd2")}
        <rect x="${b.W - 22}" y="10" width="12" height="12" rx="3" fill="#2a2b2f"/><text x="${b.W - 16}" y="18.6" text-anchor="middle" font-family="Arial" font-size="6" fill="#bbb">⏏</text>
      </g>
      <g transform="${b.front}">
        <rect x="0" y="0" width="${b.W}" height="${b.H}" rx="5" fill="url(#tp${id})"/>
        <rect x="0" y="${b.H * .3}" width="${b.W}" height="${b.H * .4}" fill="url(#fr${id})"/>
        <circle cx="16" cy="${b.H / 2}" r="5" fill="#2a2b2f" stroke="#000" stroke-width=".8"/><text x="16" y="${b.H / 2 + 2}" text-anchor="middle" font-family="Arial" font-size="5" fill="#bbb">⏻</text>
        <rect class="led" x="26" y="${b.H / 2 - 1}" width="2.2" height="2.2" rx="1.1" fill="#3f3"/>
        <text x="${b.W - 12}" y="${b.H / 2 + 3}" text-anchor="end" font-family="Arial" font-weight="700" font-size="7" fill="#c9ccd2">Wii mini</text>
      </g>`};
  }

  function console_(kind){
    const id = ++uid, r = kind === "family" ? family(id) : kind === "mini" ? mini(id) : upright(id, kind);
    return {svg: `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${r.svg}</svg>`, slot: r.slot};
  }
  function showcase(){ return console_("white").svg; }

  /* 패드: Wii 리모컨(TV 리모컨처럼 한 손에 쥐는 막대) + 눈차쿠(줄로 이어진 왼손 막대) — 240×110.
     검정 Wii 해에는 검정, 2011년부터 「Wii MotionPlus INSIDE」 리모컨 플러스, Wii mini 는 빨강 */
  function pad(kind){
    const id = ++uid;
    const c = kind === "black" ? COL.black : COL.white, red = kind === "mini", plus = kind === "family" || kind === "mini";
    const body = red ? "#c81e25" : c.a, edge = red ? "#7a0f14" : c.d, btn = red ? "#e8e9ec" : c.btn, ink = red ? "#5a0a0e" : c.ln;
    return `<svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="rm${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${red ? "#ec4a50" : "#fff"}"/><stop offset=".35" stop-color="${body}"/><stop offset="1" stop-color="${red ? "#8a1218" : c.c}"/></linearGradient>
        <radialGradient id="nk${id}" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="${red ? "#ec4a50" : "#fff"}"/><stop offset=".6" stop-color="${body}"/><stop offset="1" stop-color="${red ? "#8a1218" : c.c}"/></radialGradient>
      </defs>
      <!-- 눈차쿠 줄 -->
      <path d="M210 40C236 52 232 88 196 92C170 95 150 80 128 84" fill="none" stroke="${red ? "#9a141a" : c.c}" stroke-width="2.6" stroke-linecap="round"/>
      <!-- 리모컨(왼쪽이 위끝 · 전원 단추, 오른쪽이 아래끝 · 파란 불빛과 줄 꽂는 곳) -->
      <rect x="10" y="22" width="200" height="38" rx="12" fill="#000" opacity=".35" transform="translate(1 3)"/>
      <rect x="10" y="22" width="200" height="38" rx="12" fill="url(#rm${id})" stroke="${edge}" stroke-width=".8"/>
      <rect x="10.5" y="26" width="5" height="30" rx="2" fill="#1a1b1f"/>
      <circle cx="24" cy="32" r="3.4" fill="${btn}" stroke="${edge}" stroke-width=".6"/><text x="24" y="33.6" text-anchor="middle" font-family="Arial" font-size="4" fill="#d22">⏻</text>
      <g transform="translate(48 41)"><path d="M-4 -13h8v9h9v8h-9v9h-8v-9h-9v-8h9z" fill="#2a2b30"/><path d="M-3 -12h6" stroke="#55575d" stroke-width="1"/></g>
      <circle cx="80" cy="41" r="9.5" fill="#000" opacity=".2"/><circle cx="80" cy="40.5" r="9" fill="${btn}" stroke="${edge}" stroke-width=".8"/><text x="80" y="44" text-anchor="middle" font-family="Arial" font-weight="700" font-size="9" fill="${ink}">A</text>
      <circle cx="104" cy="32" r="3" fill="${btn}" stroke="${edge}" stroke-width=".6"/><text x="104" y="33.6" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5" fill="${ink}">−</text>
      <circle cx="116" cy="41" r="4.4" fill="${btn}" stroke="${edge}" stroke-width=".6"/><path d="M113.4 42l2.6 -2.6l2.6 2.6v2h-5.2z" fill="#3aa8ff"/>
      <circle cx="104" cy="50" r="3" fill="${btn}" stroke="${edge}" stroke-width=".6"/><text x="104" y="52" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5" fill="${ink}">+</text>
      <circle cx="140" cy="41" r="5" fill="${btn}" stroke="${edge}" stroke-width=".7"/><text x="140" y="43.4" text-anchor="middle" font-family="Arial" font-weight="700" font-size="6" fill="${ink}">1</text>
      <circle cx="156" cy="41" r="5" fill="${btn}" stroke="${edge}" stroke-width=".7"/><text x="156" y="43.4" text-anchor="middle" font-family="Arial" font-weight="700" font-size="6" fill="${ink}">2</text>
      ${[0, 1, 2, 3].map(i => `<rect x="${174 + i * 0}" y="${30 + i * 6.6}" width="2.2" height="2.2" rx=".6" fill="${i === 0 ? "#38b6ff" : (red ? "#6a0d12" : "#c9d3dc")}"/>`).join("")}
      ${LOGO(194, 44.5, .78, red ? "#f6c9cb" : c.logo, -90)}
      ${plus ? `<text x="128" y="57" text-anchor="middle" font-family="Arial" font-weight="700" font-size="3.6" fill="${ink}" opacity=".8">Wii MotionPlus INSIDE</text>` : ""}
      <rect x="209" y="35" width="4" height="12" rx="1.5" fill="#1a1b1f"/>
      <path d="M22 23.5h176" stroke="#fff" stroke-opacity=".6" stroke-width="1"/>
      <!-- 눈차쿠(왼손 · 아날로그 스틱과 C·Z 단추) -->
      <g transform="translate(78 84) rotate(-8)">
        <path d="M-56 0C-56 -14 -30 -20 0 -18C30 -16 50 -10 50 0C50 10 30 16 0 18C-30 20 -56 14 -56 0z" fill="#000" opacity=".3" transform="translate(1 3)"/>
        <path d="M-56 0C-56 -14 -30 -20 0 -18C30 -16 50 -10 50 0C50 10 30 16 0 18C-30 20 -56 14 -56 0z" fill="url(#nk${id})" stroke="${edge}" stroke-width=".8"/>
        <circle cx="-30" cy="0" r="10" fill="${red ? "#9a141a" : c.c}"/><circle cx="-30" cy="0" r="7" fill="#2a2b30"/><circle cx="-31.5" cy="-1.5" r="2.4" fill="#fff" opacity=".18"/>
        <rect x="44" y="-9" width="6" height="7" rx="2" fill="${btn}" stroke="${edge}" stroke-width=".5"/><rect x="44" y="2" width="6" height="7" rx="1" fill="${btn}" stroke="${edge}" stroke-width=".5"/>
        <text x="47" y="-4" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4" fill="${ink}">C</text><text x="47" y="7" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4" fill="${ink}">Z</text>
      </g>
    </svg>`;
  }

  const img = (art, x, y, w, h, extra) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" ${extra || ""}/>` : "";
  function prop(k, art){
    switch (k){
      case "sensor":   // 센서 바 — TV 위에 올려 두는 검은 막대(양 끝에 적외선 불빛)
        return `<svg viewBox="0 0 160 24"><rect x="2" y="4" width="156" height="14" rx="7" fill="#0b0c0e" stroke="#333" stroke-width="1"/>
          <rect x="6" y="7" width="148" height="8" rx="4" fill="#1a1416"/>${[0, 1, 2, 3, 4].map(i => `<circle cx="${14 + i * 5}" cy="11" r="1.4" fill="#5a1a22"/><circle cx="${146 - i * 5}" cy="11" r="1.4" fill="#5a1a22"/>`).join("")}
          <text x="80" y="13.6" text-anchor="middle" font-family="Arial" font-weight="700" font-size="6" fill="#55585e">Wii</text><path d="M60 18l-4 6M100 18l4 6" stroke="#111" stroke-width="2"/></svg>`;
      case "board":    // 밸런스 Wii 보드(2007) — 올라서서 무게중심을 재는 하얀 판
        return `<svg viewBox="0 0 160 70"><path d="M10 40Q8 18 40 14H120Q152 18 150 40Q148 58 120 60H40Q12 58 10 40z" fill="#000" opacity=".3" transform="translate(2 4)"/>
          <path d="M10 40Q8 18 40 14H120Q152 18 150 40Q148 58 120 60H40Q12 58 10 40z" fill="#f4f6f8" stroke="#aab1b9"/>
          <path d="M80 15V59" stroke="#cdd3d9" stroke-width="2"/><rect x="26" y="26" width="44" height="24" rx="10" fill="#e6eaee" stroke="#c4cad1"/><rect x="90" y="26" width="44" height="24" rx="10" fill="#e6eaee" stroke="#c4cad1"/>
          <circle cx="80" cy="56" r="2" fill="#3aa8ff"/><text x="80" y="10" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#ddd">밸런스 Wii 보드</text></svg>`;
      case "wheel":    // Wii 핸들(2008) — 리모컨을 끼우는 하얀 운전대
        return `<svg viewBox="0 0 110 100"><circle cx="55" cy="52" r="42" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="14" transform="translate(2 3)"/>
          <circle cx="55" cy="52" r="42" fill="none" stroke="#f2f4f6" stroke-width="13"/><circle cx="55" cy="52" r="42" fill="none" stroke="#b7bec6" stroke-width="1"/>
          <rect x="22" y="40" width="66" height="24" rx="10" fill="#f2f4f6" stroke="#b7bec6"/><rect x="28" y="45" width="54" height="14" rx="6" fill="#fff" stroke="#9aa2ab"/>
          <circle cx="44" cy="52" r="3" fill="#2a2b30"/><circle cx="62" cy="52" r="3" fill="#e8e9ec" stroke="#999"/><text x="55" y="20" text-anchor="middle" font-family="Arial" font-weight="700" font-size="8" fill="#9aa2ab">Wii Wheel</text></svg>`;
      case "zapper":   // Wii 재퍼(2007) — 리모컨과 눈차쿠를 끼우는 총 모양 틀
        return `<svg viewBox="0 0 120 80"><g transform="rotate(-8 60 40)"><path d="M8 26h92l8 6v10h-34l-6 30h-18l2 -30h-44z" fill="#000" opacity=".3" transform="translate(2 3)"/>
          <path d="M8 26h92l8 6v10h-34l-6 30h-18l2 -30h-44z" fill="#f2f4f6" stroke="#9aa2ab"/><rect x="40" y="29" width="62" height="10" rx="4" fill="#fff" stroke="#b7bec6"/>
          <rect x="12" y="30" width="24" height="8" rx="3" fill="#e6eaee" stroke="#b7bec6"/><path d="M64 42q2 10 -2 14" fill="none" stroke="#2a2b30" stroke-width="2.4"/></g>
          <text x="60" y="12" text-anchor="middle" font-family="Arial" font-weight="700" font-size="8" fill="#ddd">Wii Zapper</text></svg>`;
      case "strap":    // 손목 끈 — 「꼭 손목에 감고 휘두르세요」
        return `<svg viewBox="0 0 90 90"><path d="M45 70C10 70 8 20 30 14C44 10 50 28 45 40" fill="none" stroke="#e8ecf0" stroke-width="4" stroke-linecap="round"/>
          <path d="M45 70C10 70 8 20 30 14C44 10 50 28 45 40" fill="none" stroke="#9aa2ab" stroke-width="1"/><rect x="38" y="38" width="14" height="10" rx="3" fill="#f2f4f6" stroke="#9aa2ab"/>
          <rect x="40" y="62" width="10" height="16" rx="3" fill="#2a2b30"/><text x="45" y="88" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#ffd34d">손목에 꼭!</text></svg>`;
      case "classic":  // 클래식 컨트롤러 — 리모컨 끝에 꽂아 쓰는 옛 모양 패드
        return `<svg viewBox="0 0 120 70"><path d="M20 14H100Q116 14 116 34Q116 58 98 58Q88 58 82 46H38Q32 58 22 58Q4 58 4 34Q4 14 20 14z" fill="#000" opacity=".3" transform="translate(2 3)"/>
          <path d="M20 14H100Q116 14 116 34Q116 58 98 58Q88 58 82 46H38Q32 58 22 58Q4 58 4 34Q4 14 20 14z" fill="#f4f6f8" stroke="#9aa2ab"/>
          <g transform="translate(24 30)"><path d="M-2.5 -8h5v5.5h5.5v5h-5.5v5.5h-5v-5.5h-5.5v-5h5.5z" fill="#2a2b30"/></g>
          ${[[96, 24, "x"], [104, 31, "a"], [96, 38, "b"], [88, 31, "y"]].map(([x, y, t]) => `<circle cx="${x}" cy="${y}" r="4" fill="#e6eaee" stroke="#9aa2ab"/><text x="${x}" y="${y + 1.8}" text-anchor="middle" font-family="Arial" font-size="5" fill="#555">${t}</text>`).join("")}
          <circle cx="44" cy="42" r="6" fill="#2a2b30"/><circle cx="76" cy="42" r="6" fill="#2a2b30"/><circle cx="60" cy="28" r="3" fill="#e6eaee" stroke="#9aa2ab"/>
          <path d="M60 14V4" stroke="#c4cad1" stroke-width="2"/><text x="60" y="68" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#ddd">CLASSIC</text></svg>`;
      case "mag":      // 게임 잡지
        return `<svg viewBox="0 0 110 140"><rect x="6" y="6" width="96" height="128" fill="#fffbe6" stroke="#999"/>${img(art, 12, 34, 84, 76)}<rect x="6" y="6" width="96" height="28" fill="#0a7fd0"/>
          <text x="54" y="27" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="16" fill="#fff">게임 잡지</text><text x="54" y="124" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#c22">Wii 특집 · 휘둘러라!</text></svg>`;
      case "demo":     // 전자상가 시연대 팻말
        return `<svg viewBox="0 0 130 80"><rect x="4" y="8" width="122" height="56" rx="6" fill="#fff" stroke="#0a7fd0" stroke-width="3"/>
          <text x="65" y="34" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="17" fill="#0a7fd0">Wii 시연대</text>
          <text x="65" y="53" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="9" fill="#c22">한 판씩 · 줄 서세요</text><path d="M30 64v12M100 64v12" stroke="#777" stroke-width="3"/></svg>`;
    }
    return "";
  }

  window.WII_RENDER = {console: console_, pad, prop, showcase};
})();
