/* 내집 오락실 · 닌텐도 64 — 본체·패드·소품을 실물처럼 그리는 SVG (그림 파일 없이 코드로)
   N64_RENDER.console(kind) → {svg, slot:{x,y,w}}  (400×170. slot.y = 팩이 꽂히는 윗면 가운데 틈)
   kind: n64(1996 숯빛 몸) · comboy(1997 현대 컴보이 64 — 같은 몸에 HYUNDAI COMBOY64 글씨)
         clear(1999 투명한 색 몸 — 클리어 블루) · pikachu(2000 피카츄 닌텐도 64 — 파란 몸, 노란 피카츄, 몬스터 볼 전원)
   사진: img/n64/*.jpg(위키미디어 공용, museum_photos.js). 컴보이 64 는 자유 사진을 찾지 못해 같은 몸에 이름만 바꿔 그렸다. */
(() => {
  "use strict";
  let uid = 0;
  const strip = s => s.replace(/^<svg[^>]*>|<\/svg>$/g, "");
  const blur = id => `<filter id="bl${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>`;
  const SKIN = {
    n64: {top: ["#5b5d63", "#36383d"], front: ["#3a3c41", "#1d1e22"], line: "#6e7077", op: 1},
    comboy: {top: ["#5b5d63", "#36383d"], front: ["#3a3c41", "#1d1e22"], line: "#6e7077", op: 1},
    clear: {top: ["#6fb4ff", "#2a6fd6"], front: ["#3f86e8", "#1a4aa0"], line: "#bfe0ff", op: .82},
    pikachu: {top: ["#4a8be0", "#1f58b5"], front: ["#2c6ccc", "#163f8a"], line: "#9cc4ff", op: 1},
  };

  /* N64 본체: 넓고 낮은 몸, 가운데 뒤쪽이 솟은 팩 자리(먼지 덮개), 그 앞 왼쪽 POWER·오른쪽 RESET 미닫이,
     앞면엔 패드 단자 넷, 왼쪽 앞에 「NINTENDO64」 글씨와 네 빛깔 N 큐브 */
  function body(id, kind){
    const S = SKIN[kind] || SKIN.n64, X = 30, Y = 36, W = 340, D = 78, H = 34;
    const logo = kind === "comboy"
      ? `<text x="${X + 22}" y="${Y + D + 15}" font-family="Arial" font-weight="700" font-size="6" fill="#9ab" letter-spacing="1.5">HYUNDAI</text>
         <text x="${X + 22}" y="${Y + D + 27}" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="11" fill="#fff">COMBOY<tspan fill="#e33">64</tspan></text>`
      : `<g transform="translate(${X + 22} ${Y + D + 12})">${cube(0, 0, 7)}</g>
         <text x="${X + 38}" y="${Y + D + 24}" font-family="Arial Black,Arial" font-weight="900" font-size="9.5" fill="#fff" letter-spacing=".5">NINTENDO<tspan fill="#e33">64</tspan></text>`;
    const pika = kind === "pikachu" ? `<g transform="translate(${X + 40} ${Y + 18})">
        <ellipse cx="30" cy="30" rx="26" ry="18" fill="#ffd21f" stroke="#c99700" stroke-width=".8"/>
        <path d="M12 18l-10 -16l18 10zM48 18l12 -16l-18 10z" fill="#ffd21f" stroke="#c99700" stroke-width=".6"/><path d="M2 2l4 6l3 -3zM60 2l-4 6l-3 -3z" fill="#222"/>
        <circle cx="21" cy="28" r="2.6" fill="#222"/><circle cx="39" cy="28" r="2.6" fill="#222"/><circle cx="14" cy="35" r="4" fill="#e33"/><circle cx="46" cy="35" r="4" fill="#e33"/>
        <path d="M27 35q3 3 6 0" stroke="#222" stroke-width="1" fill="none"/></g>` : "";
    const ports = [0, 1, 2, 3].map(i => {
      const px = X + 150 + i * 44;
      return `<path d="M${px} ${Y + D + 9}h30l-3 16h-24z" fill="#111" stroke="${S.line}" stroke-width=".6" opacity=".95"/><rect x="${px + 8}" y="${Y + D + 14}" width="14" height="4" rx="1" fill="#2a2b2f"/>`;
    }).join("");
    const power = kind === "pikachu"
      ? `<g transform="translate(${X + 108} ${Y + 52})"><circle r="8" fill="#fff" stroke="#222" stroke-width="1"/><path d="M-8 0a8 8 0 0 1 16 0z" fill="#e33" stroke="#222" stroke-width="1"/><circle r="2.6" fill="#fff" stroke="#222" stroke-width="1"/></g>`
      : `<rect x="${X + 98}" y="${Y + 46}" width="24" height="10" rx="3" fill="#2a2b2f" stroke="${S.line}" stroke-width=".5"/><rect x="${X + 100}" y="${Y + 48}" width="10" height="6" rx="1.5" fill="#8a8c92"/>`;
    return {slot: {x: 158, y: Y + 6, w: 84}, svg: `<defs>${blur(id)}
        <linearGradient id="t${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${S.top[0]}"/><stop offset="1" stop-color="${S.top[1]}"/></linearGradient>
        <linearGradient id="f${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${S.front[0]}"/><stop offset="1" stop-color="${S.front[1]}"/></linearGradient>
        <linearGradient id="h${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${S.top[0]}"/><stop offset="1" stop-color="${S.front[0]}"/></linearGradient></defs>
      <ellipse cx="200" cy="${Y + D + H + 6}" rx="180" ry="11" fill="#000" opacity=".5" filter="url(#bl${id})"/>
      <g opacity="${S.op}">
      <path d="M${X + 30} ${Y + 8}Q${X + 40} ${Y} ${X + 70} ${Y}H${X + W - 70}Q${X + W - 40} ${Y} ${X + W - 30} ${Y + 8}L${X + W} ${Y + D}H${X}Z" fill="url(#t${id})"/>
      <path d="M${X + 30} ${Y + 8}Q${X + 40} ${Y} ${X + 70} ${Y}H${X + W - 70}Q${X + W - 40} ${Y} ${X + W - 30} ${Y + 8}" stroke="${S.line}" stroke-width="1" fill="none"/>
      <path d="M${X + 112} ${Y + 4}Q${X + 118} ${Y - 10} ${X + 140} ${Y - 10}H${X + W - 140}Q${X + W - 118} ${Y - 10} ${X + W - 112} ${Y + 4}L${X + W - 104} ${Y + 40}H${X + 104}Z" fill="url(#h${id})" stroke="${S.line}" stroke-width=".6"/>
      <rect x="152" y="${Y + 2}" width="96" height="16" rx="3" fill="#141518" stroke="${S.line}" stroke-width=".6"/>
      <path d="M156 ${Y + 6}h88v4h-88z" fill="#2a2b30"/><path d="M156 ${Y + 11}h88" stroke="#000" stroke-width="2"/>
      ${power}<text x="${X + 110}" y="${Y + 66}" text-anchor="middle" font-family="Arial" font-size="5" fill="#ccc">POWER</text>
      <rect x="${X + W - 122}" y="${Y + 46}" width="24" height="10" rx="3" fill="#2a2b2f" stroke="${S.line}" stroke-width=".5"/><rect x="${X + W - 112}" y="${Y + 48}" width="8" height="6" rx="1.5" fill="#8a8c92"/>
      <text x="${X + W - 110}" y="${Y + 66}" text-anchor="middle" font-family="Arial" font-size="5" fill="#ccc">RESET</text>
      ${pika}
      <circle class="led" cx="${X + 92}" cy="${Y + 51}" r="2" fill="#f33"/>
      <path d="M${X} ${Y + D}H${X + W}V${Y + D + H - 6}q0 6 -6 6H${X + 6}q-6 0 -6 -6z" fill="url(#f${id})"/>
      <path d="M${X} ${Y + D + .6}H${X + W}" stroke="${S.line}" stroke-width="1"/>
      ${logo}${ports}
      </g>`};
  }
  // 네 빛깔 N 큐브(로고) — 빨강·초록·파랑·노랑 면
  function cube(x, y, s){
    return `<g transform="translate(${x} ${y})"><path d="M0 ${s * .5}L${s} 0L${s * 2} ${s * .5}L${s} ${s}z" fill="#f2c200"/>
      <path d="M0 ${s * .5}L${s} ${s}V${s * 2}L0 ${s * 1.5}z" fill="#1a9a3a"/><path d="M${s} ${s}L${s * 2} ${s * .5}V${s * 1.5}L${s} ${s * 2}z" fill="#d61f26"/>
      <path d="M${s * .3} ${s * .95}V${s * 1.6}M${s * .3} ${s * .95}L${s * .75} ${s * 1.75}V${s * 1.1}" stroke="#fff" stroke-width="${s * .14}" fill="none"/>
      <path d="M${s * 1.25} ${s * 1.75}V${s * 1.1}L${s * 1.7} ${s * .85}V${s * 1.5}" stroke="#fff" stroke-width="${s * .14}" fill="none"/></g>`;
  }

  function console_(kind){
    const id = ++uid, r = body(id, kind);
    return {svg: `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${r.svg}</svg>`, slot: r.slot};
  }

  /* N64 패드: 손잡이 셋(가운데에 3D 스틱), 왼쪽 십자, 오른쪽 파랑 A·초록 B·노랑 C 넷, 가운데 빨강 START */
  function pad1(x, y, rot, col){
    const c = col || "#8d8f95", d = "#55575d";
    return `<g transform="translate(${x} ${y}) rotate(${rot})">
      <path d="M10 16Q4 8 18 4H90Q104 8 98 16L104 52Q102 62 94 60L84 40H66L60 66Q54 76 48 66L42 40H24L14 60Q6 62 4 52Z" fill="${c}" stroke="#000" stroke-opacity=".5" stroke-width=".8"/>
      <path d="M18 4H90" stroke="#fff" stroke-opacity=".35"/>
      <path d="M15 17h6v-6h6v6h6v6h-6v6h-6v-6h-6z" fill="#2a2b2f"/>
      <circle cx="54" cy="44" r="7" fill="${d}"/><circle cx="54" cy="44" r="4.6" fill="#b9bbc0" stroke="#666" stroke-width=".6"/>
      <circle cx="54" cy="22" r="3.4" fill="#d61f26"/>
      <circle cx="76" cy="26" r="4.2" fill="#1f5fd6"/><circle cx="70" cy="18" r="4.2" fill="#1a9a3a"/>
      ${[[86, 14], [92, 20], [86, 26], [80, 20]].map(([u, v]) => `<circle cx="${u}" cy="${v}" r="2.8" fill="#f2c200"/>`).join("")}
      <text x="54" y="13" text-anchor="middle" font-family="Arial Black,Arial" font-size="4" fill="#333">NINTENDO64</text></g>`;
  }
  function pad(kind){
    const col = kind === "clear" ? "#5aa0f0" : kind === "pikachu" ? "#ffd21f" : null;
    return `<svg viewBox="0 0 240 110" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="overflow:visible;filter:drop-shadow(0 4px 3px #0007)">
      <path d="M58 40C46 -6 14 0 4 -30" stroke="#222" stroke-width="2.2" fill="none"/><path d="M176 36C196 0 228 10 236 -30" stroke="#222" stroke-width="2.2" fill="none"/>
      ${pad1(4, 26, -7, null)}${pad1(124, 30, 6, col)}</svg>`;
  }

  // 진열장(400×170): 숯빛 N64 · 클리어 블루 · 피카츄
  function showcase(){
    return `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g transform="translate(-18 70) scale(.52)">${strip(console_("clear").svg)}</g>
      <g transform="translate(70 16) scale(.66)">${strip(console_("n64").svg)}</g>
      <g transform="translate(200 76) scale(.52)">${strip(console_("pikachu").svg)}</g></svg>`;
  }

  const img = (art, x, y, w, h) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>` : `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#335"/>`;
  function prop(k, art){
    switch (k){
      case "cartbox":   // 팩 상자 — 가로로 긴 상자, 위에 N64 띠
        return `<svg viewBox="0 0 120 100"><rect x="6" y="8" width="110" height="88" fill="#000" opacity=".3"/><rect x="2" y="4" width="110" height="88" fill="#eee"/>
          ${img(art, 6, 20, 102, 68)}<rect x="2" y="4" width="110" height="14" fill="#1b1b1f"/>${cube(6, 6, 4)}
          <text x="20" y="14.5" font-family="Arial Black,Arial" font-weight="900" font-size="7" fill="#fff">NINTENDO<tspan fill="#e33">64</tspan></text></svg>`;
      case "cpak":      // 컨트롤러 팩 — 패드 아래에 꽂는 저장 팩
        return `<svg viewBox="0 0 70 60"><g transform="rotate(-8 35 30)"><rect x="12" y="10" width="46" height="40" rx="4" fill="#2a2b2f" stroke="#000"/><rect x="18" y="16" width="34" height="18" rx="2" fill="#c4c6cc"/>
          <text x="35" y="28" text-anchor="middle" font-family="Arial Black,Arial" font-size="5" fill="#333">Controller</text><text x="35" y="44" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5" fill="#aaa">Pak</text></g></svg>`;
      case "rumble":    // 진동팩 — 회색 몸, 건전지 두 개
        return `<svg viewBox="0 0 80 60"><g transform="rotate(6 40 30)"><rect x="12" y="8" width="56" height="44" rx="5" fill="#8d8f95" stroke="#333"/><rect x="18" y="14" width="44" height="14" rx="2" fill="#2a2b2f"/>
          <text x="40" y="24" text-anchor="middle" font-family="Arial Black,Arial" font-size="6" fill="#f2c200">RUMBLE</text><path d="M24 38q4 -6 8 0t8 0t8 0t8 0" stroke="#333" stroke-width="2" fill="none"/></g></svg>`;
      case "expak":     // 확장팩 — 본체 앞 덮개를 열고 꽂는 빨간 머리 팩(램 4MB 더)
        return `<svg viewBox="0 0 90 70"><g transform="rotate(-6 45 35)"><rect x="18" y="20" width="54" height="42" rx="3" fill="#2a2b2f" stroke="#000"/><rect x="18" y="10" width="54" height="16" rx="3" fill="#d61f26" stroke="#7a0d10"/>
          <text x="45" y="21" text-anchor="middle" font-family="Arial Black,Arial" font-size="6" fill="#fff">EXPANSION</text><text x="45" y="46" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#ccc">+4MB</text></g></svg>`;
      case "tpak":      // 64GB 팩 — 게임보이 팩을 꽂아 포켓몬을 옮기는
        return `<svg viewBox="0 0 80 70"><rect x="14" y="26" width="52" height="38" rx="4" fill="#8d8f95" stroke="#333"/><rect x="22" y="4" width="36" height="32" rx="2" fill="#7a7c82" stroke="#333"/>
          <rect x="26" y="8" width="28" height="18" fill="#c4c6cc"/>${img(art, 27, 9, 26, 16)}<text x="40" y="52" text-anchor="middle" font-family="Arial Black,Arial" font-size="6" fill="#333">64GB</text></svg>`;
      case "dd":        // 64DD — 본체 아래에 붙이는 자기 디스크 장치(1999 일본)
        return `<svg viewBox="0 0 120 60"><path d="M6 20h108v30q0 6 -6 6H12q-6 0 -6 -6z" fill="#2a2b2f"/><path d="M14 8h92l8 12H6z" fill="#3a3c41"/>
          <rect x="30" y="30" width="60" height="6" rx="2" fill="#000"/><text x="60" y="48" text-anchor="middle" font-family="Arial Black,Arial" font-size="7" fill="#ccc">64DD</text><circle cx="100" cy="33" r="2" fill="#3c3"/></svg>`;
      case "mag":
        return `<svg viewBox="0 0 110 140"><rect x="6" y="6" width="96" height="128" fill="#fffbe6" stroke="#999"/>${img(art, 12, 34, 84, 76)}<rect x="6" y="6" width="96" height="28" fill="#1f5fd6"/>
          <text x="54" y="27" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="16" fill="#fff">게임 잡지</text><text x="54" y="124" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#1f5fd6">닌텐도 64 특집</text></svg>`;
    }
    return "";
  }

  window.N64_RENDER = {console: console_, pad, prop, showcase};
})();
