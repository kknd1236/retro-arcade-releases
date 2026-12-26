/* 내집 오락실 · Xbox 360 — 본체·패드·소품을 실물처럼 그리는 SVG (그림 파일 없이 코드로)
   X360_RENDER.console(kind) → {svg, slot:{x,y,w}}  (400×170. slot = 디스크가 들어가는 자리 — 모두 앞면 디스크 쟁반)
   kind: pro(2005 초기형 흰색 · 위에 떼는 하드 디스크 · 둥근 「링 오브 라이트」) · elite(2007 검은 엘리트 · HDMI)
         slim(2010 Xbox 360 S · 반짝이는 검정 · 터치 단추) · e(2013 Xbox 360 E · 무광·유광 두 빛 검정)
   (초대 Xbox 방은 다른 파일 xbox_render.js — 이 방은 X360_RENDER) */
(() => {
  "use strict";
  let uid = 0;
  const NS = `vector-effect="non-scaling-stroke"`;
  // 3/4 시점 상자 — ps3_render.js 와 같은 방식(윗면은 평면도 u×w 를 matrix 로 눕히고, 옆면 (w, h), 앞면 (u, h))
  const box = (x0, yb, W, D, H, kx, ky) => ({x0, yb, W, D, H, kx, ky, yf: yb + ky * D,
    top: `matrix(1 0 ${-kx} ${ky} ${x0 + kx * D} ${yb})`,
    side: `matrix(${-kx} ${ky} 0 1 ${x0 + W + kx * D} ${yb})`,
    front: `translate(${x0} ${yb + ky * D})`});
  // 「XBOX 360」 글자
  const LOGO = (x, y, s, col) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial,Helvetica" font-weight="700" font-size="${7 * s}" fill="${col}" letter-spacing="${1.6 * s}">XBOX 360</text>`;
  // 둥근 Xbox 단추(초록 공 + X) — 전원 단추·패드 가이드 단추
  const ORB = (x, y, r, id) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#orb${id})"/>
    <path d="M${x - r * .5} ${y - r * .55}Q${x} ${y - r * .1} ${x + r * .5} ${y + r * .55}M${x + r * .5} ${y - r * .55}Q${x} ${y - r * .1} ${x - r * .5} ${y + r * .55}" stroke="#eaffea" stroke-width="${r * .22}" fill="none" stroke-linecap="round"/>`;
  const ORB_DEF = id => `<radialGradient id="orb${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#b8ff7a"/><stop offset=".45" stop-color="#4fbf26"/><stop offset="1" stop-color="#1e5f0c"/></radialGradient>`;
  // 「링 오브 라이트」 — 넷으로 나뉜 초록 불(몇 번 패드인지). lit = 켜진 칸 수, red = 빨간 불
  const RING = (x, y, r, lit, red) => [0, 1, 2, 3].map(i => {
    const a0 = (-90 + i * 90 + 8) * Math.PI / 180, a1 = (-90 + i * 90 + 82) * Math.PI / 180;
    const on = i < lit, col = red ? "#ff2a1a" : "#5dff3a";
    return `<path d="M${x + r * Math.cos(a0)} ${y + r * Math.sin(a0)}A${r} ${r} 0 0 1 ${x + r * Math.cos(a1)} ${y + r * Math.sin(a1)}" stroke="${on ? col : "#2a3a2a"}" stroke-width="2.4" fill="none" stroke-linecap="round"${on ? ` class="led"` : ""}/>`;
  }).join("");
  const usb = (x, y, col) => `<rect x="${x}" y="${y}" width="8" height="3.6" rx=".6" fill="${col || "#111"}"/><rect x="${x + 1.4}" y="${y + .9}" width="5.2" height="1.3" fill="#8a8c92"/>`;

  /* 초기형(2005 흰색)·엘리트(2007 검정): 앞뒤가 안으로 오목한 몸, 윗면 왼쪽에 떼는 하드 디스크,
     앞면 왼쪽부터 디스크 쟁반, 오른쪽에 둥근 전원 단추와 링 오브 라이트, 아래 덮개 속 USB 둘 */
  function fat(id, kind){
    const elite = kind === "elite";
    const c = elite ? {t0: "#2a2b2f", t1: "#0d0d0f", f0: "#303136", f1: "#0b0b0d", s0: "#0c0c0e", s1: "#26272b", hdd: "#1b1c20", hddHi: "#3a3b41", tray: "#121316", trayHi: "#4a4b52", txt: "#9a9ca3", vent: "#000"}
                    : {t0: "#ffffff", t1: "#dfe1e4", f0: "#fbfbfc", f1: "#cfd2d6", s0: "#c3c6cb", s1: "#eceef0", hdd: "#b5b9bf", hddHi: "#e9ebee", tray: "#c9ccd1", trayHi: "#f3f4f6", txt: "#7a7d84", vent: "#8e9298"};
    const b = box(18, 40, 292, 124, 46, .42, .5);
    const trayY = 12, tx = 14, tw = 196;
    return {slot: {x: b.x0 + tx + tw / 2 - 44, y: b.yf + trayY - 30, w: 88}, svg: `
      <defs>
        <linearGradient id="tp${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.t0}"/><stop offset="1" stop-color="${c.t1}"/></linearGradient>
        <linearGradient id="fr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.f0}"/><stop offset=".5" stop-color="${c.f1}"/><stop offset="1" stop-color="${c.f0}"/></linearGradient>
        <linearGradient id="sd${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c.s0}"/><stop offset="1" stop-color="${c.s1}"/></linearGradient>
        <linearGradient id="hd${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.hddHi}"/><stop offset="1" stop-color="${c.hdd}"/></linearGradient>
        <linearGradient id="tr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.trayHi}"/><stop offset="1" stop-color="${c.tray}"/></linearGradient>
        ${ORB_DEF(id)}
        <filter id="bl${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
      </defs>
      <ellipse cx="${b.x0 + b.W / 2 + 30}" cy="${b.yf + b.H + 4}" rx="${b.W / 2 + 34}" ry="10" fill="#000" opacity=".5" filter="url(#bl${id})"/>
      <!-- 오른쪽 옆면: 바람구멍(동그란 구멍 무늬) -->
      <g transform="${b.side}">
        <path d="M0 0h${b.D}v${b.H - 6}q0 6 -6 6h${-b.D + 12}q-6 0 -6 -6z" fill="url(#sd${id})"/>
        ${Array.from({length: 6}, (_, r) => Array.from({length: 14}, (_, k) => `<circle cx="${22 + k * 6.4}" cy="${9 + r * 5.6}" r="1.5" fill="${c.vent}" opacity=".55"/>`).join("")).join("")}
      </g>
      <!-- 윗면: 왼쪽에 떼는 하드 디스크(「XBOX 360」 글자), 오른쪽 바람구멍 -->
      <g transform="${b.top}">
        <rect x="0" y="0" width="${b.W}" height="${b.D}" rx="12" fill="url(#tp${id})"/>
        <path d="M0 18Q${b.W / 2} 6 ${b.W} 18" fill="none" stroke="#000" stroke-opacity=".08" stroke-width="2"/>
        <rect x="10" y="14" width="118" height="${b.D - 28}" rx="10" fill="url(#hd${id})" stroke="#000" stroke-opacity=".25" stroke-width="1" ${NS}/>
        ${Array.from({length: 9}, (_, i) => `<path d="M22 ${26 + i * 8}h94" stroke="#000" stroke-opacity=".12" stroke-width="2"/>`).join("")}
        <g transform="translate(69 ${b.D / 2 + 4})">${LOGO(0, 0, 1.1, elite ? "#c9ccd3" : "#6a6e75")}</g>
        ${Array.from({length: 5}, (_, r) => Array.from({length: 12}, (_, k) => `<circle cx="${170 + k * 9}" cy="${30 + r * 15}" r="2.2" fill="${c.vent}" opacity=".4"/>`).join("")).join("")}
      </g>
      <!-- 앞면: 오목하게 들어간 빛, 디스크 쟁반, 전원 단추, 꺼내기 단추 -->
      <g transform="${b.front}">
        <path d="M0 0h${b.W}v${b.H - 8}q0 8 -8 8h${-b.W + 16}q-8 0 -8 -8z" fill="url(#fr${id})"/>
        <path d="M6 .6h${b.W - 12}" stroke="#fff" stroke-opacity="${elite ? .3 : .9}" stroke-width="1"/>
        <rect x="${tx}" y="${trayY}" width="${tw}" height="15" rx="2" fill="url(#tr${id})" stroke="#000" stroke-opacity=".35" stroke-width=".6"/>
        <path d="M${tx + 3} ${trayY + 15.6}h${tw - 6}" stroke="#000" stroke-opacity=".5" stroke-width="1"/>
        <g transform="translate(${tx + tw / 2} ${trayY + 10})">${LOGO(0, 0, .82, elite ? "#8e9198" : "#8a8e95")}</g>
        <rect x="${tx}" y="${trayY + 21}" width="40" height="7" rx="1.5" fill="#000" opacity=".12"/>${usb(tx + 6, trayY + 22.6, elite ? "#050506" : "#7a7d84")}${usb(tx + 20, trayY + 22.6, elite ? "#050506" : "#7a7d84")}
        <circle cx="${b.W - 38}" cy="${b.H / 2 - 2}" r="13" fill="${elite ? "#1a1b1f" : "#e9ebee"}" stroke="#000" stroke-opacity=".2"/>
        ${RING(b.W - 38, b.H / 2 - 2, 11, 1)}
        ${ORB(b.W - 38, b.H / 2 - 2, 7.6, id)}
        <rect x="${b.W - 68}" y="${b.H / 2 - 5}" width="12" height="6" rx="3" fill="${elite ? "#26272c" : "#d7dade"}" stroke="#000" stroke-opacity=".2"/><text x="${b.W - 62}" y="${b.H / 2 - .5}" text-anchor="middle" font-family="Arial" font-size="4" fill="${c.txt}">⏏</text>
        ${elite ? `<text x="${b.W - 38}" y="${b.H - 4}" text-anchor="middle" font-family="Arial" font-size="3.4" fill="#6a6c72" letter-spacing=".6">ELITE · 120GB</text>` : ""}
      </g>`};
  }

  /* Xbox 360 S(2010~): 반짝이는 검정 윗면 · 각진 몸 · 바람구멍 · 손만 대면 켜지는 전원·꺼내기 */
  function slim(id){
    const b = box(28, 46, 280, 118, 34, .42, .5), trayY = 10, tx = 14, tw = 170;
    return {slot: {x: b.x0 + tx + tw / 2 - 44, y: b.yf + trayY - 30, w: 88}, svg: `
      <defs>
        <linearGradient id="tp${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a3b40"/><stop offset=".3" stop-color="#0a0a0b"/><stop offset="1" stop-color="#1c1d20"/></linearGradient>
        <linearGradient id="fr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2b2f"/><stop offset="1" stop-color="#08080a"/></linearGradient>
        <linearGradient id="sd${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0d0d0f"/><stop offset="1" stop-color="#232428"/></linearGradient>
        ${ORB_DEF(id)}
        <filter id="bl${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
      </defs>
      <ellipse cx="${b.x0 + b.W / 2 + 28}" cy="${b.yf + b.H + 4}" rx="${b.W / 2 + 30}" ry="9" fill="#000" opacity=".5" filter="url(#bl${id})"/>
      <g transform="${b.side}"><path d="M0 0h${b.D}v${b.H - 4}q0 4 -4 4h${-b.D + 8}q-4 0 -4 -4z" fill="url(#sd${id})"/>
        ${Array.from({length: 14}, (_, i) => `<rect x="${14 + i * 7}" y="7" width="3" height="${b.H - 14}" rx="1" fill="#000"/>`).join("")}</g>
      <g transform="${b.top}">
        <rect x="0" y="0" width="${b.W}" height="${b.D}" rx="6" fill="url(#tp${id})"/>
        <path d="M${b.W * .55} 0L${b.W * .35} ${b.D}" stroke="#fff" stroke-opacity=".06" stroke-width="40"/>
        ${Array.from({length: 2}, (_, s) => Array.from({length: 7}, (_, i) => `<rect x="${s ? 190 : 20}" y="${20 + i * 12}" width="70" height="5" rx="2.5" fill="#000" opacity=".8"/>`).join("")).join("")}
        <g transform="translate(${b.W / 2} ${b.D / 2 + 4})">${LOGO(0, 0, 1, "#5a5c62")}</g>
      </g>
      <g transform="${b.front}">
        <path d="M0 0h${b.W}v${b.H - 4}q0 4 -4 4h${-b.W + 8}q-4 0 -4 -4z" fill="url(#fr${id})"/>
        <path d="M4 .6h${b.W - 8}" stroke="#fff" stroke-opacity=".25" stroke-width="1"/>
        <rect x="${tx}" y="${trayY}" width="${tw}" height="3" rx="1.5" fill="#000"/><path d="M${tx} ${trayY + 3.6}h${tw}" stroke="#3a3b40" stroke-width=".6"/>
        <g transform="translate(${tx + tw / 2} ${trayY + 12})">${LOGO(0, 0, .7, "#55575d")}</g>
        ${usb(tx + tw + 14, 10)}${usb(tx + tw + 26, 10)}
        ${ORB(b.W - 30, 13, 6, id)}<circle cx="${b.W - 30}" cy="13" r="8.4" fill="none" stroke="#5dff3a" stroke-opacity=".7" stroke-width="1" class="led"/>
        <text x="${b.W - 48}" y="15" text-anchor="middle" font-family="Arial" font-size="4.4" fill="#8e9096">⏏</text>
      </g>`};
  }

  /* Xbox 360 E(2013~): Xbox One 을 닮은 두 빛 검정 — 무광 몸에 유광 가운데 띠, 눌러지는 단추 */
  function e(id){
    const b = box(30, 48, 276, 116, 32, .42, .5), trayY = 10, tx = 16, tw = 160;
    return {slot: {x: b.x0 + tx + tw / 2 - 44, y: b.yf + trayY - 30, w: 88}, svg: `
      <defs>
        <linearGradient id="tp${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#26272b"/><stop offset="1" stop-color="#141517"/></linearGradient>
        <linearGradient id="gs${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#08080a"/><stop offset=".5" stop-color="#2e2f34"/><stop offset="1" stop-color="#08080a"/></linearGradient>
        <linearGradient id="fr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#202125"/><stop offset="1" stop-color="#0a0a0c"/></linearGradient>
        <linearGradient id="sd${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0e0e10"/><stop offset="1" stop-color="#202125"/></linearGradient>
        ${ORB_DEF(id)}
        <filter id="bl${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
      </defs>
      <ellipse cx="${b.x0 + b.W / 2 + 26}" cy="${b.yf + b.H + 4}" rx="${b.W / 2 + 28}" ry="8" fill="#000" opacity=".5" filter="url(#bl${id})"/>
      <g transform="${b.side}"><path d="M0 0h${b.D}v${b.H - 4}q0 4 -4 4h${-b.D + 8}q-4 0 -4 -4z" fill="url(#sd${id})"/>
        ${Array.from({length: 4}, (_, r) => Array.from({length: 18}, (_, k) => `<rect x="${10 + k * 5.6}" y="${7 + r * 5}" width="3" height="2.4" fill="#000"/>`).join("")).join("")}</g>
      <g transform="${b.top}">
        <rect x="0" y="0" width="${b.W}" height="${b.D}" rx="5" fill="url(#tp${id})"/>
        <rect x="${b.W * .32}" y="0" width="${b.W * .36}" height="${b.D}" fill="url(#gs${id})"/>
        ${Array.from({length: 16}, (_, i) => `<path d="M10 ${8 + i * 6.4}h${b.W * .32 - 20}M${b.W * .68 + 10} ${8 + i * 6.4}h${b.W * .32 - 20}" stroke="#000" stroke-opacity=".6" stroke-width="1.6"/>`).join("")}
        <g transform="translate(${b.W / 2} ${b.D / 2 + 4})">${LOGO(0, 0, .9, "#6a6c72")}</g>
      </g>
      <g transform="${b.front}">
        <path d="M0 0h${b.W}v${b.H - 4}q0 4 -4 4h${-b.W + 8}q-4 0 -4 -4z" fill="url(#fr${id})"/>
        <rect x="${b.W * .32}" y="0" width="${b.W * .36}" height="${b.H}" fill="#fff" opacity=".05"/>
        <rect x="${tx}" y="${trayY}" width="${tw}" height="3" rx="1" fill="#000"/>
        ${usb(tx + tw + 12, 10)}${usb(tx + tw + 24, 10)}
        <rect x="${b.W - 50}" y="9" width="9" height="6" rx="1.5" fill="#1b1c1f" stroke="#3a3b40" stroke-width=".5"/><text x="${b.W - 45.5}" y="13.6" text-anchor="middle" font-family="Arial" font-size="3.8" fill="#8e9096">⏏</text>
        ${ORB(b.W - 28, 12, 5.6, id)}<circle cx="${b.W - 28}" cy="12" r="7.6" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width=".9" class="led"/>
      </g>`};
  }

  function console_(kind){
    const id = ++uid, r = kind === "slim" ? slim(id) : kind === "e" ? e(id) : fat(id, kind);
    return {svg: `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${r.svg}</svg>`, slot: r.slot};
  }
  function showcase(){ return console_("pro").svg; }

  /* 패드: Xbox 360 무선 패드 — 왼쪽 위 스틱·왼쪽 아래 방향키(엇갈린 배치), 오른쪽 ABXY, 가운데 둥근 가이드 단추와 링 오브 라이트.
     초기형은 흰색, 엘리트부터는 검정 — 240×110 */
  function pad(kind){
    const id = ++uid, white = kind === "pro";
    const body = white ? "#f4f5f6" : "#1d1e22", hi = white ? "#ffffff" : "#3a3b41", lo = white ? "#c9ccd1" : "#0a0a0c", key = white ? "#2e3035" : "#2a2b30";
    const shape = "M120 26C140 26 156 18 176 18C200 18 220 30 228 56C234 78 230 100 214 104C200 108 192 96 182 84C172 74 160 72 120 72C80 72 68 74 58 84C48 96 40 108 26 104C10 100 6 78 12 56C20 30 40 18 64 18C84 18 100 26 120 26Z";
    const fb = (x, y, col, ch) => `<circle cx="${x}" cy="${y + 1}" r="7.4" fill="#000" opacity=".35"/><circle cx="${x}" cy="${y}" r="7" fill="${col}"/><circle cx="${x - 2}" cy="${y - 2.4}" r="3" fill="#fff" opacity=".35"/>
      <text x="${x}" y="${y + 2.8}" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="8" fill="#fff" opacity=".9">${ch}</text>`;
    const stick = (x, y) => `<circle cx="${x}" cy="${y}" r="14" fill="${lo}"/><circle cx="${x}" cy="${y}" r="11" fill="#1a1b1e"/>
      <circle cx="${x}" cy="${y - 1}" r="9.4" fill="#2c2d32"/><circle cx="${x}" cy="${y - 1}" r="6.6" fill="none" stroke="#45464c" stroke-width="1.4"/><circle cx="${x - 3}" cy="${y - 4}" r="2.6" fill="#fff" opacity=".12"/>`;
    return `<svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="p${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hi}"/><stop offset=".55" stop-color="${body}"/><stop offset="1" stop-color="${lo}"/></linearGradient>
        <radialGradient id="gd${id}" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#f4f5f6"/><stop offset="1" stop-color="#8e9298"/></radialGradient>
        ${ORB_DEF(id)}
      </defs>
      <path d="M40 22Q60 10 88 18L86 24Q62 18 44 28Z" fill="${white ? "#d9dce0" : "#2a2b30"}"/><path d="M200 22Q180 10 152 18L154 24Q178 18 196 28Z" fill="${white ? "#d9dce0" : "#2a2b30"}"/>
      <path d="${shape}" fill="#000" opacity=".35" transform="translate(1 3)"/>
      <path d="${shape}" fill="url(#p${id})" stroke="${white ? "#a9adb3" : "#050506"}" stroke-width=".8"/>
      <path d="M40 30C54 22 80 22 96 30" fill="none" stroke="#fff" stroke-opacity="${white ? .9 : .25}" stroke-width="1.4"/>
      ${stick(60, 44)}
      <g transform="translate(88 70)"><circle r="11" fill="${lo}"/><path d="M-3.4 -9h6.8v5.6h5.6v6.8h-5.6v5.6h-6.8v-5.6h-5.6v-6.8h5.6z" fill="${key}"/><circle r="9.6" fill="none" stroke="#000" stroke-opacity=".2"/></g>
      ${stick(152, 70)}
      <circle cx="180" cy="44" r="21" fill="${lo}" opacity=".35"/>
      ${fb(180, 30, "#e6c21a", "Y")}${fb(194, 44, "#d6301f", "B")}${fb(180, 58, "#45a31b", "A")}${fb(166, 44, "#1f5fd6", "X")}
      <circle cx="120" cy="40" r="12.5" fill="url(#gd${id})"/>
      ${RING(120, 40, 11, 1)}
      ${ORB(120, 40, 7.4, id)}
      <circle cx="102" cy="46" r="3.4" fill="${key}"/><path d="M100.6 46l2.4 -1.6v3.2z" fill="#ccc"/>
      <circle cx="138" cy="46" r="3.4" fill="${key}"/><path d="M137 44.4l2.4 1.6l-2.4 1.6z" fill="#ccc"/>
      <text x="120" y="64" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.4" fill="${white ? "#9a9da3" : "#6a6c72"}" letter-spacing=".8">XBOX 360</text>
    </svg>`;
  }

  const img = (art, x, y, w, h, extra) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" ${extra || ""}/>` : "";
  function prop(k, art){
    switch (k){
      case "dvdcase":   // 초록 Xbox 360 케이스 — 위에 「XBOX 360」 띠
        return `<svg viewBox="0 0 120 100"><g transform="rotate(-4 60 50)"><rect x="20" y="4" width="70" height="94" rx="4" fill="#0c3a0a" transform="translate(2 3)" opacity=".5"/>
          <rect x="20" y="4" width="70" height="94" rx="4" fill="#3c9a1e"/><rect x="24" y="8" width="62" height="86" rx="2" fill="#000"/>${img(art, 24, 22, 62, 72)}
          <rect x="24" y="8" width="62" height="14" fill="#5dc22a"/>
          <circle cx="32" cy="15" r="4.2" fill="#fff"/><path d="M29.8 12.6l4.4 4.8M34.2 12.6l-4.4 4.8" stroke="#3c9a1e" stroke-width="1.2"/>
          <text x="84" y="18" text-anchor="end" font-family="Arial" font-weight="700" font-size="6.4" fill="#fff" letter-spacing=".6">XBOX 360</text>
          <rect x="20" y="4" width="70" height="94" rx="4" fill="#fff" opacity=".08"/></g></svg>`;
      case "headset":   // Xbox Live 헤드셋 — 패드 아래에 꽂던 한쪽 귀 마이크
        return `<svg viewBox="0 0 110 80"><path d="M26 44C26 16 76 10 80 40" fill="none" stroke="#2a2b30" stroke-width="5" stroke-linecap="round"/>
          <ellipse cx="26" cy="50" rx="12" ry="15" fill="#1d1e22" stroke="#444"/><circle cx="26" cy="50" r="6" fill="#3c9a1e"/>
          <path d="M30 60Q46 74 62 66" fill="none" stroke="#2a2b30" stroke-width="3" stroke-linecap="round"/><circle cx="64" cy="65" r="3.4" fill="#111"/>
          <path d="M36 62C56 80 82 66 98 74" fill="none" stroke="#555" stroke-width="1.4"/><text x="70" y="22" font-family="Arial" font-weight="700" font-size="8" fill="#ddd">LIVE</text></svg>`;
      case "kinect":    // 키넥트(2010) — TV 위에 얹은 검은 막대, 카메라 둘·적외선
        return `<svg viewBox="0 0 200 50"><rect x="6" y="6" width="188" height="26" rx="13" fill="#141517" stroke="#3a3b40"/><rect x="20" y="10" width="160" height="18" rx="9" fill="#060607"/>
          <circle cx="66" cy="19" r="5.4" fill="#111" stroke="#444"/><circle cx="66" cy="19" r="2.4" fill="#3a1414"/><circle cx="88" cy="19" r="5" fill="#111" stroke="#444"/><circle cx="88" cy="19" r="2.2" fill="#1a2a5a"/>
          <circle cx="136" cy="19" r="5.4" fill="#111" stroke="#444"/><circle cx="76" cy="19" r="1.2" fill="#5dff3a" class="led"/>
          <text x="166" y="22" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5.6" fill="#7a7c82">KINECT</text>
          <path d="M92 32h16l4 12h-24z" fill="#1b1c1f"/><rect x="76" y="43" width="48" height="5" rx="2" fill="#111"/></svg>`;
      case "points":    // 마이크로소프트 포인트 카드 — Xbox Live 마켓플레이스에서 아케이드 게임을 사던 카드
        return `<svg viewBox="0 0 80 100"><rect x="8" y="6" width="64" height="88" rx="5" fill="#3c9a1e"/><rect x="8" y="6" width="64" height="30" rx="5" fill="#fff"/>
          <text x="40" y="20" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#3c9a1e">Microsoft</text><text x="40" y="30" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#333">Points</text>
          <text x="40" y="60" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="15" fill="#fff">1600</text>
          <rect x="16" y="70" width="48" height="12" rx="2" fill="#c9ccd1"/><text x="40" y="78.6" text-anchor="middle" font-family="Arial" font-size="5" fill="#666">긁어서 코드 확인</text></svg>`;
      case "mag":       // 게임 잡지 + 부록 DVD
        return `<svg viewBox="0 0 110 140"><rect x="6" y="6" width="96" height="128" fill="#fffbe6" stroke="#999"/>${img(art, 12, 34, 84, 76)}<rect x="6" y="6" width="96" height="28" fill="#2a7a12"/>
          <text x="54" y="27" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="16" fill="#fff">게임 잡지</text><text x="54" y="124" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#c22">Xbox 360 특집 · 부록 DVD</text></svg>`;
      case "news":      // 신문 쪽 — 「레드 링」(빨간 불 셋) 보증 3년 연장(2007.7)
        return `<svg viewBox="0 0 130 90"><g transform="rotate(3 65 45)"><rect x="6" y="6" width="118" height="78" fill="#f1ede2" stroke="#b9b2a2"/>
          <text x="14" y="22" font-family="Noto Sans KR,Arial" font-weight="700" font-size="9.4" fill="#222">「빨간 불 셋」 보증 3년으로</text>
          <path d="M14 30h100M14 36h100M14 42h70M14 48h90M14 54h60" stroke="#999" stroke-width="2"/>
          <circle cx="102" cy="62" r="13" fill="#e9ebee" stroke="#999"/>${RING(102, 62, 11, 3, true)}<circle cx="102" cy="62" r="6" fill="#bbb"/>
          <text x="14" y="76" font-family="Noto Sans KR,Arial" font-size="7" fill="#555">2007 · 마이크로소프트</text></g></svg>`;
      case "achieve":   // 도전 과제 — 「띠링」 하고 아래에서 올라오던 알림(게이머 점수)
        return `<svg viewBox="0 0 120 60"><rect x="4" y="12" width="112" height="34" rx="17" fill="#1b1c1f" stroke="#555"/>
          <circle cx="22" cy="29" r="12" fill="#3c9a1e"/><text x="22" y="33" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="10" fill="#fff">G</text>
          <text x="40" y="26" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#fff">도전 과제 달성</text><text x="40" y="38" font-family="Arial" font-size="8" fill="#9cdc6a">20G · 첫 판 깼다!</text></svg>`;
    }
    return "";
  }

  window.X360_RENDER = {console: console_, pad, prop, showcase};
})();
