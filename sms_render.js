/* 내집 오락실 · 세가 마스터 시스템 — 본체·패드·소품을 실물처럼 그리는 SVG (그림 파일 없이 코드로)
   SMS_RENDER.console(kind) → {svg, slot:{x,y,w}}  (400×170. slot.y = 팩이 꽂히는 윗면 틈)
   kind: mk3(1985 세가 마크 III · 흰 몸) · sms(1987 마스터 시스템 · 검은 몸 빨간 줄) · gamboy(1989 삼성 겜보이 — 같은 몸에 GAM*BOY 글씨)
         sms2(1990 마스터 시스템 II · 겜보이 2 — 작고 둥근 몸) · aladdin(1992 알라딘보이 — 같은 몸에 ALADDIN BOY 글씨)
   사진: img/sms/mk3.jpg · sms.jpg · sms2.jpg(위키미디어 공용, museum_photos.js). 겜보이·알라딘보이는 자유 사진을 찾지 못해 같은 몸체에 이름만 바꿔 그렸다. */
(() => {
  "use strict";
  let uid = 0;
  const strip = s => s.replace(/^<svg[^>]*>|<\/svg>$/g, "");
  const blur = id => `<filter id="bl${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>`;

  /* 마크 III: 흰 납작한 몸, 위 뒤쪽에 팩 틈, 앞면 왼쪽에 카드 틈(세가 카드), 검은 띠에 「SEGA MARK III」 */
  function mk3(id){
    const X = 50, Y = 40, W = 300, D = 70, H = 40, k = 14;
    return {slot: {x: 150, y: Y + 14, w: 100}, svg: `<defs>${blur(id)}
        <linearGradient id="t${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f4f1"/><stop offset="1" stop-color="#d9d9d4"/></linearGradient>
        <linearGradient id="f${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6e6e1"/><stop offset="1" stop-color="#b9b9b3"/></linearGradient></defs>
      <ellipse cx="200" cy="${Y + D + H + 6}" rx="170" ry="10" fill="#000" opacity=".5" filter="url(#bl${id})"/>
      <path d="M${X + k} ${Y}H${X + W - k}L${X + W} ${Y + D}H${X}Z" fill="url(#t${id})"/>
      <rect x="140" y="${Y + 10}" width="120" height="12" rx="2" fill="#2a2a2c"/><rect x="146" y="${Y + 14}" width="108" height="4" fill="#000"/>
      ${Array.from({length: 9}, (_, i) => `<path d="M${X + 28 + i * 8} ${Y + 30}h4v26h-4z" fill="#c4c4be"/>`).join("")}
      <path d="M${X} ${Y + D}H${X + W}V${Y + D + H - 5}q0 5 -5 5H${X + 5}q-5 0 -5 -5z" fill="url(#f${id})"/>
      <rect x="${X}" y="${Y + D + 8}" width="${W}" height="14" fill="#1b1b1e"/>
      <text x="${X + 12}" y="${Y + D + 19}" font-family="Arial Black,Arial" font-weight="900" font-size="10" fill="#fff" letter-spacing="1">SEGA</text>
      <text x="${X + 60}" y="${Y + D + 19}" font-family="Arial" font-weight="700" font-size="9" fill="#e33" letter-spacing="2">MARK III</text>
      <rect x="${X + W - 120}" y="${Y + D + 26}" width="80" height="6" rx="1" fill="#2a2a2c"/><text x="${X + W - 80}" y="${Y + D + 38}" text-anchor="middle" font-family="Arial" font-size="4" fill="#666">SEGA CARD</text>
      <rect x="${X + 16}" y="${Y + D + 26}" width="18" height="8" rx="2" fill="#c33"/><text x="${X + 25}" y="${Y + D + 38}" text-anchor="middle" font-family="Arial" font-size="4" fill="#666">POWER</text>
      <circle class="led" cx="${X + 44}" cy="${Y + D + 30}" r="2" fill="#f33"/>`};
  }

  /* 마스터 시스템(1형): 검은 각진 몸, 윗면에 빨간 줄 무늬와 팩 틈, 앞면 카드 틈, 오른쪽 POWER·PAUSE */
  function sms1(id, brand){
    const X = 40, Y = 30, W = 320, D = 80, H = 40, k = 16;
    const name = brand === "gamboy" ? `<text x="${X + 14}" y="${Y + D + 22}" font-family="Arial" font-weight="700" font-size="7" fill="#9ab" letter-spacing="1">SAMSUNG</text>
        <text x="${X + 70}" y="${Y + D + 23}" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="11" fill="#fff">GAM<tspan fill="#e33">*</tspan>BOY</text>`
      : `<text x="${X + 14}" y="${Y + D + 23}" font-family="Arial Black,Arial" font-weight="900" font-size="11" fill="#fff" letter-spacing="1">SEGA</text>
        <text x="${X + 64}" y="${Y + D + 22}" font-family="Arial" font-weight="700" font-size="7" fill="#ccc" letter-spacing="2">MASTER SYSTEM</text>`;
    return {slot: {x: 190, y: Y + 22, w: 110}, svg: `<defs>${blur(id)}
        <linearGradient id="t${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#36373b"/><stop offset="1" stop-color="#1a1b1e"/></linearGradient>
        <linearGradient id="f${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#202124"/><stop offset="1" stop-color="#0a0a0b"/></linearGradient></defs>
      <ellipse cx="200" cy="${Y + D + H + 6}" rx="180" ry="11" fill="#000" opacity=".5" filter="url(#bl${id})"/>
      <path d="M${X + k} ${Y}H${X + W - k}L${X + W} ${Y + D}H${X}Z" fill="url(#t${id})"/>
      <path d="M${X + k + 2} ${Y + 1}H${X + W - k - 2}" stroke="#5a5c62" stroke-width="1"/>
      ${Array.from({length: 7}, (_, i) => `<path d="M${X + 30 + i * 3} ${Y + 10 + i * 9}H${X + 140 + i * 2}" stroke="#c4161c" stroke-width="2.2"/>`).join("")}
      <rect x="180" y="${Y + 16}" width="130" height="14" rx="2" fill="#0d0d0f" stroke="#444" stroke-width=".6"/><rect x="186" y="${Y + 21}" width="118" height="4" fill="#000"/>
      <rect x="${X + W - 70}" y="${Y + 44}" width="16" height="10" rx="2" fill="#555"/><rect x="${X + W - 46}" y="${Y + 44}" width="16" height="10" rx="2" fill="#555"/>
      <text x="${X + W - 62}" y="${Y + 62}" text-anchor="middle" font-family="Arial" font-size="4.5" fill="#aaa">POWER</text><text x="${X + W - 38}" y="${Y + 62}" text-anchor="middle" font-family="Arial" font-size="4.5" fill="#aaa">PAUSE</text>
      <path d="M${X} ${Y + D}H${X + W}V${Y + D + H - 5}q0 5 -5 5H${X + 5}q-5 0 -5 -5z" fill="url(#f${id})"/>
      <path d="M${X} ${Y + D + .6}H${X + W}" stroke="#c4161c" stroke-width="1.6"/>
      ${name}
      <rect x="${X + W - 140}" y="${Y + D + 14}" width="90" height="7" rx="1" fill="#000" stroke="#333" stroke-width=".6"/><text x="${X + W - 95}" y="${Y + D + 30}" text-anchor="middle" font-family="Arial" font-size="4" fill="#888">CARD</text>
      <circle class="led" cx="${X + W - 30}" cy="${Y + D + 18}" r="2" fill="#f33"/>`};
  }

  /* 마스터 시스템 II(겜보이 2·알라딘보이): 작고 둥근 검은 몸, 위에 팩 틈, 앞쪽에 둥근 POWER·PAUSE, 빨간 SEGA 글씨 */
  function sms2(id, brand){
    const X = 80, Y = 44, W = 240, D = 70, H = 30;
    const name = brand === "aladdin" ? `<text x="${X + 18}" y="${Y + 40}" font-family="Arial" font-weight="700" font-size="6" fill="#9ab" letter-spacing="1">SAMSUNG</text>
        <text x="${X + 18}" y="${Y + 54}" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="11" fill="#f2c94c">ALADDIN BOY</text>`
      : brand === "gamboy2" ? `<text x="${X + 18}" y="${Y + 40}" font-family="Arial" font-weight="700" font-size="6" fill="#9ab" letter-spacing="1">SAMSUNG</text>
        <text x="${X + 18}" y="${Y + 54}" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="11" fill="#fff">GAM<tspan fill="#e33">*</tspan>BOY II</text>`
      : `<text x="${X + 18}" y="${Y + 52}" font-family="Arial Black,Arial" font-weight="900" font-size="12" fill="#e4262c">SEGA</text><text x="${X + 66}" y="${Y + 52}" font-family="Arial" font-weight="700" font-size="6" fill="#ccc" letter-spacing="1">MASTER SYSTEM II</text>`;
    return {slot: {x: 160, y: Y + 12, w: 96}, svg: `<defs>${blur(id)}
        <linearGradient id="t${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3b3f"/><stop offset="1" stop-color="#18191c"/></linearGradient></defs>
      <ellipse cx="200" cy="${Y + D + H + 4}" rx="140" ry="9" fill="#000" opacity=".5" filter="url(#bl${id})"/>
      <path d="M${X + 14} ${Y}H${X + W - 14}Q${X + W} ${Y} ${X + W + 4} ${Y + 20}L${X + W + 8} ${Y + D}Q${X + W + 8} ${Y + D + H} ${X + W - 20} ${Y + D + H}H${X + 12}Q${X - 8} ${Y + D + H} ${X - 8} ${Y + D}L${X - 4} ${Y + 20}Q${X} ${Y} ${X + 14} ${Y}Z" fill="url(#t${id})"/>
      <path d="M${X - 8} ${Y + D}H${X + W + 8}" stroke="#0a0a0b" stroke-width="2"/>
      <rect x="150" y="${Y + 8}" width="116" height="12" rx="3" fill="#0b0b0d" stroke="#444" stroke-width=".6"/><rect x="156" y="${Y + 12}" width="104" height="4" fill="#000"/>
      ${name}
      <circle cx="${X + W - 48}" cy="${Y + 46}" r="9" fill="#2a2b2f" stroke="#555"/><circle cx="${X + W - 22}" cy="${Y + 46}" r="9" fill="#2a2b2f" stroke="#555"/>
      <text x="${X + W - 48}" y="${Y + 62}" text-anchor="middle" font-family="Arial" font-size="4.5" fill="#aaa">POWER</text><text x="${X + W - 22}" y="${Y + 62}" text-anchor="middle" font-family="Arial" font-size="4.5" fill="#aaa">PAUSE</text>
      <circle class="led" cx="${X + W - 64}" cy="${Y + 46}" r="2" fill="#f33"/>
      <path d="M${X + 4} ${Y + D + 14}h${W - 8}" stroke="#2c2d31" stroke-width="1"/>`};
  }

  function console_(kind){
    const id = ++uid;
    const r = kind === "mk3" ? mk3(id) : kind === "sms" || kind === "gamboy" ? sms1(id, kind) : sms2(id, kind);
    return {svg: `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${r.svg}</svg>`, slot: r.slot};
  }

  /* 네모난 패드(십자 + 1·2) — 마크 III 는 흰 몸에 검은 판, 그 뒤로는 검은 몸 · 겜보이 패드는 둥근 십자였다고 한다 */
  function pad1(x, y, rot, white, round){
    const body = white ? "#e8e8e3" : "#1c1d20", face = white ? "#2a2a2c" : "#2c2d31";
    const dpad = round ? `<circle cx="28" cy="25" r="12" fill="#111214" stroke="#3a3b40"/><path d="M28 16v18M19 25h18" stroke="#333" stroke-width="4" stroke-linecap="round"/>`
      : `<path d="M24 13h8v8h8v8h-8v8h-8v-8h-8v-8h8z" fill="#111214" stroke="#3a3b40" stroke-width=".6"/>`;
    return `<g transform="translate(${x} ${y}) rotate(${rot})">
      <rect x="0" y="0" width="104" height="50" rx="4" fill="${body}" stroke="#000" stroke-width=".8"/>
      <rect x="6" y="6" width="92" height="38" rx="2" fill="${face}"/>${dpad}
      <circle cx="68" cy="28" r="7" fill="#c4161c"/><circle cx="86" cy="28" r="7" fill="#c4161c"/>
      <text x="68" y="42" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.6" fill="#ddd">1</text><text x="86" y="42" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.6" fill="#ddd">2</text>
      <text x="76" y="14" text-anchor="middle" font-family="Arial Black,Arial" font-size="5" fill="#ddd">SEGA</text></g>`;
  }
  function pad(kind){
    const white = kind === "mk3", round = kind === "gamboy";
    return `<svg viewBox="0 0 240 110" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="overflow:visible;filter:drop-shadow(0 4px 3px #0007)">
      <path d="M52 30C40 -10 10 0 2 -30" stroke="#111" stroke-width="2.2" fill="none"/><path d="M180 34C200 0 230 10 238 -30" stroke="#111" stroke-width="2.2" fill="none"/>
      ${pad1(4, 30, -6, white, round)}${pad1(128, 36, 5, white, round)}</svg>`;
  }

  // 진열장(400×170): 마크 III · 마스터 시스템 · 마스터 시스템 II
  function showcase(){
    return `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g transform="translate(-30 60) scale(.55)">${strip(console_("mk3").svg)}</g>
      <g transform="translate(90 20) scale(.6)">${strip(console_("sms").svg)}</g>
      <g transform="translate(200 70) scale(.55)">${strip(console_("sms2").svg)}</g></svg>`;
  }

  const img = (art, x, y, w, h) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>` : `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#335"/>`;
  function prop(k, art){
    switch (k){
      case "cartbox":   // 세가 팩 상자 — 흰 바탕 격자 무늬 테두리(서양판)
        return `<svg viewBox="0 0 100 120"><rect x="6" y="6" width="88" height="110" fill="#000" opacity=".3"/><rect x="2" y="2" width="88" height="110" fill="#fff"/>
          ${Array.from({length: 11}, (_, i) => `<path d="M2 ${2 + i * 10}h88M${2 + i * 8} 2v110" stroke="#ccc" stroke-width=".6"/>`).join("")}
          <rect x="2" y="2" width="88" height="14" fill="#111"/><text x="46" y="12" text-anchor="middle" font-family="Arial Black,Arial" font-size="7" fill="#fff">SEGA</text>${img(art, 10, 22, 72, 82)}</svg>`;
      case "card":      // 세가 카드(마이 카드) — 신용카드만 한 게임
        return `<svg viewBox="0 0 90 60">${[0, 1].map(i => `<g transform="translate(${8 + i * 30} ${6 + i * 6}) rotate(${-12 + i * 20} 22 16)"><rect x="0" y="0" width="44" height="30" rx="3" fill="${i ? "#e33" : "#2a6fd6"}"/><rect x="4" y="4" width="36" height="16" fill="#fff"/>${img(art, 4, 4, 36, 16)}<text x="22" y="27" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.5" fill="#fff">SEGA CARD</text></g>`).join("")}</svg>`;
      case "phaser":    // 라이트 페이저 — 검은 광선총
        return `<svg viewBox="0 0 120 70"><path d="M10 26h70l18 -6v14l-18 -2v10h-24l-6 22h-16l4 -22h-28z" fill="#1d1e21" stroke="#000"/><path d="M14 30h60" stroke="#444" stroke-width="2"/><rect x="40" y="38" width="6" height="8" fill="#c4161c"/><path d="M98 22v12" stroke="#3a3b40" stroke-width="3"/></svg>`;
      case "glasses":   // 3D 안경
        return `<svg viewBox="0 0 110 50"><path d="M6 14h98v22q-8 8 -22 6l-14 -10h-26l-14 10q-14 2 -22 -6z" fill="#1d1e21"/><ellipse cx="32" cy="26" rx="18" ry="9" fill="#5a6a7a" opacity=".85"/><ellipse cx="78" cy="26" rx="18" ry="9" fill="#5a6a7a" opacity=".85"/><text x="55" y="12" text-anchor="middle" font-family="Arial Black,Arial" font-size="6" fill="#555">SEGA 3-D</text></svg>`;
      case "stick":     // 컨트롤 스틱
        return `<svg viewBox="0 0 90 80"><rect x="6" y="40" width="78" height="32" rx="4" fill="#1d1e21"/><rect x="40" y="16" width="6" height="30" fill="#333"/><circle cx="43" cy="16" r="10" fill="#c4161c"/><circle cx="66" cy="54" r="5" fill="#c4161c"/><circle cx="20" cy="54" r="5" fill="#c4161c"/></svg>`;
      case "adapter":   // 220V 어댑터(겜보이)
        return `<svg viewBox="0 0 110 60"><rect x="8" y="16" width="40" height="34" rx="5" fill="#2a2a2e"/><rect x="18" y="6" width="5" height="12" fill="#bbb"/><rect x="33" y="6" width="5" height="12" fill="#bbb"/><path d="M48 34q30 -20 56 8" stroke="#2a2a2e" stroke-width="4" fill="none"/><text x="28" y="38" text-anchor="middle" font-family="Arial" font-weight="700" font-size="6" fill="#aaa">220V</text></svg>`;
      case "mag":
        return `<svg viewBox="0 0 110 140"><rect x="6" y="6" width="96" height="128" fill="#fffbe6" stroke="#999"/>${img(art, 12, 34, 84, 76)}<rect x="6" y="6" width="96" height="28" fill="#c4161c"/>
          <text x="54" y="27" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="16" fill="#fff">게임 잡지</text><text x="54" y="124" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#c4161c">겜보이 신작 소식</text></svg>`;
    }
    return "";
  }

  window.SMS_RENDER = {console: console_, pad, prop, showcase};
})();
