/* 내집 오락실 · 스트리트 파이터 방 — 오락실 기판·소품을 코드로 그리는 SVG (그림 파일 없이)
   SF_RENDER.console(kind) → {svg, slot:{x,y,w}}  (400×170. slot.y = 게임 B보드(그해 게임)가 꽂히는 틈의 아랫선)
   kind: sf1(1987 전용 기판) · cps1(CPS-1 A+B 두 장) · cps2(CPS-2 플라스틱 상자 B보드) · cps3(CD 드라이브 + 보안 카트리지)
         · zn(ZN-1·2 회색 철판) · naomi(세가 NAOMI) · it(아이티) · tx(Type X2 — PC 상자) · home(가정용 게임기)
   SF_RENDER.pad(kind) → 240×110 오락실 레버와 여섯 버튼 · SF_RENDER.showcase() → 입구 진열장 · SF_RENDER.prop(k, art) → 방 소품 */
(() => {
  "use strict";
  let uid = 0;
  // (같은 속성을 두 번 쓰면 박물관에서 data: 그림으로 쓸 때 XML 오류 — fill 을 o 에서 정하면 기본 fill 을 뺀다)
  const T = (x, y, s, txt, o) => `<text x="${x}" y="${y}" font-family="Arial,Helvetica" font-size="${s}" ${o && /fill=/.test(o) ? "" : 'fill="#d8d8dc"'} ${o || ""}>${txt}</text>`;
  const chip = (x, y, w, h, label) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1" fill="#101113" stroke="#2c2d32" stroke-width=".6"/>${label ? T(x + w / 2, y + h / 2 + 2, 4.4, label, 'text-anchor="middle" fill="#8f9096"') : ""}`;
  const caps = (x, y, n, dx) => Array.from({length: n}, (_, i) => `<circle cx="${x + i * dx}" cy="${y}" r="3" fill="#1c1d21" stroke="#555a62" stroke-width=".7"/><circle cx="${x + i * dx}" cy="${y}" r="1.2" fill="#8a8e98"/>`).join("");
  // JAMMA 금박 손가락(앞가장자리)
  const fingers = (x, y, w) => Array.from({length: Math.floor(w / 5)}, (_, i) => `<rect x="${x + i * 5 + 1}" y="${y}" width="3" height="6" fill="#d9b25a"/>`).join("");

  // 윗면이 보이는 납작한 기판(평행사변형) — 앞쪽 가장자리에 손가락, 한쪽에 칩들
  function pcb(x, y, w, h, kx, color, id, chips){
    const top = `M${x + kx} ${y}h${w}l${-kx} ${h}h${-w}z`;
    return `<path d="M${x} ${y + h}h${w}v7h${-w}z" fill="#0b0b0d"/><path d="${top}" fill="${color}" stroke="#000" stroke-width=".8"/>
      <path d="M${x + kx + 4} ${y + 3}h${w - 8}" stroke="#fff" stroke-opacity=".18"/>${chips || ""}${fingers(x + 8, y + h + 1, w - 16)}`;
  }

  function sf1(id){
    const chips = chip(60, 98, 54, 16, "68000") + chip(122, 98, 36, 12, "Z80") + chip(166, 100, 30, 12, "YM2151") + chip(204, 98, 40, 12, "ROM") + chip(252, 100, 40, 12, "ROM") + caps(80, 124, 4, 14) + chip(300, 114, 40, 12, "MSM5205");
    return {slot: {x: 150, y: 96, w: 100}, svg: `${pcb(20, 90, 340, 46, 26, "#1e5a3a", id, chips)}
      <rect x="140" y="92" width="120" height="6" rx="1" fill="#06080a"/>${T(200, 126, 6, "STREET FIGHTER", 'text-anchor="middle" letter-spacing="2" fill="#ffe27a"')}${T(200, 140, 5, "CAPCOM 1987", 'text-anchor="middle"')}`};
  }
  function cps1(id){
    const a = pcb(10, 100, 360, 40, 24, "#1b5a38", id, chip(60, 108, 40, 14, "CPS-A") + chip(110, 108, 40, 14, "CPS-B") + chip(160, 110, 34, 12, "68000") + chip(204, 110, 28, 12, "Z80") + caps(250, 128, 5, 14) + chip(320, 108, 30, 12, "OKI"));
    return {slot: {x: 150, y: 98, w: 100}, svg: `<path d="M30 98h330v6h-330z" fill="#2c2d32"/>${a}
      <rect x="120" y="94" width="160" height="6" rx="1" fill="#06080a"/>${T(200, 138, 6, "CP SYSTEM  A-BOARD", 'text-anchor="middle" letter-spacing="1.5" fill="#bfeacb"')}`};
  }
  function cps2(id){
    return {slot: {x: 150, y: 96, w: 100}, svg: `<path d="M20 96h330l20 6v34h-350z" fill="#18264a"/><path d="M20 96h330l20 6h-330z" fill="#2a4a9a"/>
      <rect x="20" y="102" width="330" height="34" fill="#18264a"/><rect x="20" y="102" width="330" height="3" fill="#3b63c4"/>
      ${caps(50, 122, 6, 16)}${chip(160, 108, 50, 18, "QSound")}${chip(220, 108, 50, 18, "CPS-B")}${chip(280, 108, 38, 18, "68000")}
      <rect x="110" y="92" width="180" height="6" rx="1" fill="#06080a"/>${fingers(30, 136, 300)}${T(185, 142, 6, "CP SYSTEM II  A-BOARD (QSound)", 'text-anchor="middle" letter-spacing="1" fill="#d7e2ff"')}`};
  }
  function cps3(id){
    return {slot: {x: 160, y: 96, w: 100}, svg: `${pcb(10, 100, 360, 36, 22, "#215c52", id, chip(60, 108, 50, 14, "SH-2") + chip(120, 108, 42, 14, "SIMM") + chip(170, 108, 42, 14, "SIMM") + chip(220, 108, 42, 14, "SIMM") + caps(290, 126, 4, 14))}
      <rect x="30" y="72" width="64" height="26" rx="2" fill="#4b4d56"/><rect x="34" y="76" width="56" height="18" fill="#26272c"/>${T(62, 88, 6, "CD-ROM", 'text-anchor="middle"')}
      <rect x="130" y="94" width="150" height="6" rx="1" fill="#06080a"/>${T(205, 138, 6, "CP SYSTEM III  (보안 카트리지 + CD)", 'text-anchor="middle" letter-spacing="1" fill="#c8f0e6"')}`};
  }
  function zn(id){
    return {slot: {x: 150, y: 96, w: 100}, svg: `<path d="M16 98h340l14 6v32h-354z" fill="#6c7078"/><path d="M16 98h340l14 6h-340z" fill="#9aa0a8"/>
      <rect x="16" y="104" width="340" height="32" fill="#585c64"/>${Array.from({length: 18}, (_, i) => `<rect x="${40 + i * 17}" y="108" width="9" height="2" rx="1" fill="#23252a"/>`).join("")}
      ${chip(60, 118, 40, 12, "R3000A")}${chip(110, 118, 34, 12, "GPU")}${chip(154, 118, 34, 12, "Q-SOUND")}
      <rect x="110" y="92" width="180" height="6" rx="1" fill="#06080a"/>${T(195, 143, 6, "SONY ZN-1 / ZN-2  (CAPCOM)", 'text-anchor="middle" letter-spacing="1" fill="#dfe3ea"')}`};
  }
  function naomi(id){
    return {slot: {x: 130, y: 96, w: 100}, svg: `<rect x="20" y="104" width="340" height="32" rx="3" fill="#2d3a8a"/><rect x="20" y="104" width="340" height="3" fill="#6b7bd8"/>
      ${chip(50, 114, 44, 14, "SH-4")}${chip(104, 114, 44, 14, "PowerVR2")}${caps(180, 124, 5, 14)}
      <rect x="250" y="86" width="100" height="18" rx="2" fill="#2a2b30"/>${T(300, 98, 6, "GD-ROM", 'text-anchor="middle"')}
      <rect x="130" y="95" width="150" height="6" rx="1" fill="#06080a"/>${T(190, 143, 6, "SEGA NAOMI", 'text-anchor="middle" letter-spacing="2" fill="#dfe6ff"')}`};
  }
  function it(id){
    return {slot: {x: 150, y: 96, w: 100}, svg: `${pcb(20, 96, 340, 40, 24, "#3a2f6a", id, chip(60, 104, 52, 16, "CPU") + chip(122, 104, 46, 16, "DSP") + chip(178, 104, 60, 16, "ROM") + caps(260, 122, 5, 14))}
      <rect x="120" y="92" width="160" height="6" rx="1" fill="#06080a"/>${T(200, 142, 6, "INCREDIBLE TECHNOLOGIES", 'text-anchor="middle" letter-spacing="1" fill="#e1dcff"')}`};
  }
  function tx(id){
    return {slot: {x: 150, y: 94, w: 100}, svg: `<path d="M30 96h320l20 8v32h-340z" fill="#1c1d21"/><path d="M30 96h320l20 8h-340z" fill="#44464d"/>
      <rect x="30" y="104" width="340" height="32" fill="#232428"/>${Array.from({length: 12}, (_, i) => `<rect x="${60 + i * 13}" y="110" width="9" height="2" fill="#0b0b0d"/>`).join("")}
      <rect x="290" y="112" width="60" height="16" rx="2" fill="#0d3a8a"/>${T(320, 124, 7, "Type X2", 'text-anchor="middle" fill="#fff"')}<circle cx="50" cy="122" r="3" fill="#2fbf3a"/>
      <rect x="120" y="92" width="160" height="6" rx="1" fill="#06080a"/>${T(185, 150, 6, "TAITO  Type X2 / NESiCAxLive", 'text-anchor="middle" letter-spacing="1.5" fill="#cfd4dc"')}`};
  }
  function home(id){
    return {slot: {x: 150, y: 94, w: 100}, svg: `<path d="M30 100h320l20 8v28h-340z" fill="#14151a"/><path d="M30 100h320l20 8h-340z" fill="#3a3c44"/>
      <rect x="30" y="108" width="340" height="28" fill="#1b1c22"/><rect x="170" y="112" width="60" height="4" rx="2" fill="#050506"/><circle cx="330" cy="122" r="3" fill="#3fa9ff"/>
      <rect x="120" y="92" width="160" height="6" rx="1" fill="#06080a"/>${T(185, 150, 6, "PC엔진 · 새턴 · PS · Xbox · 스위치 …", 'text-anchor="middle" letter-spacing="1" fill="#cfd4dc"')}`};
  }
  const KINDS = {sf1, cps1, cps2, cps3, zn, naomi, it, tx, home};
  function console_(kind){
    const id = ++uid, r = (KINDS[kind] || cps1)(id);
    return {svg: `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><ellipse cx="190" cy="158" rx="180" ry="7" fill="#000" opacity=".45"/>${r.svg}</svg>`, slot: r.slot};
  }

  // 오락실 레버(검은 공)와 여섯 버튼(두 줄) — 240×110
  function pad(kind){
    const id = ++uid;
    const btn = (x, y, c) => `<circle cx="${x}" cy="${y + 2}" r="11" fill="#000" opacity=".5"/><circle cx="${x}" cy="${y}" r="11" fill="${c}"/><circle cx="${x - 3}" cy="${y - 3}" r="4" fill="#fff" opacity=".25"/>`;
    return `<svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="sp${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e2f35"/><stop offset="1" stop-color="#16171a"/></linearGradient>
      <radialGradient id="sb${id}" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="#e2574c"/><stop offset=".5" stop-color="#9c1d16"/><stop offset="1" stop-color="#3b0907"/></radialGradient></defs>
      <path d="M10 24q-4 0 -4 6v52q0 10 10 10h208q10 0 10 -10v-52q0 -6 -4 -6z" fill="url(#sp${id})" stroke="#050506"/><path d="M14 26h212" stroke="#fff" stroke-opacity=".18"/>
      <circle cx="50" cy="56" r="22" fill="#0d0d10"/><circle cx="50" cy="56" r="17" fill="#1f2025"/><rect x="48" y="26" width="4" height="30" fill="#16171a"/><circle cx="50" cy="22" r="13" fill="url(#sb${id})"/><ellipse cx="46" cy="17" rx="4" ry="2.6" fill="#fff" opacity=".4"/>
      ${btn(110, 40, "#e8e8ee")}${btn(140, 34, "#e8e8ee")}${btn(170, 34, "#e8e8ee")}${btn(106, 70, "#2a6ee8")}${btn(136, 64, "#2a6ee8")}${btn(166, 64, "#2a6ee8")}
      <circle cx="205" cy="38" r="5" fill="#0b0b0d"/><circle cx="205" cy="60" r="5" fill="#0b0b0d"/>${T(120, 96, 6, "LP  MP  HP / LK  MK  HK", 'text-anchor="middle" letter-spacing="1" fill="#9a9ca5"')}</svg>`;
  }

  // 진열장(400×170): CPS-1 기판 + 두 번째 기판
  function showcase(){
    const a = console_("cps1").svg, b = console_("cps2").svg, strip = s => s.replace(/^<svg[^>]*>|<\/svg>$/g, "");
    return `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g transform="translate(-20 -22) scale(.78)">${strip(a)}</g><g transform="translate(110 20) scale(.78)">${strip(b)}</g>
      <g transform="translate(70 60)"><rect x="0" y="0" width="48" height="52" rx="3" fill="#1b1c20" stroke="#d8232a" stroke-width="2"/><text x="24" y="22" text-anchor="middle" font-family="Arial Black,Arial" font-size="9" fill="#ffd24d">SF II</text><text x="24" y="36" text-anchor="middle" font-family="Arial" font-weight="700" font-size="6" fill="#fff">CAPCOM</text></g></svg>`;
  }

  const img = (art, x, y, w, h, extra) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" ${extra || ""}/>` : "";
  function prop(k, art){
    switch (k){
      case "coin":    // 100원 동전 탑 — 오락실의 시작
        return `<svg viewBox="0 0 90 70">${[0, 1, 2, 3, 4, 5].map(i => `<ellipse cx="30" cy="${58 - i * 6}" rx="22" ry="7" fill="#b9bcc2" stroke="#6c6f77"/><ellipse cx="30" cy="${56 - i * 6}" rx="22" ry="7" fill="#d9dce2" stroke="#8d9099"/>`).join("")}
          <ellipse cx="70" cy="58" rx="14" ry="5" fill="#d9dce2" stroke="#8d9099"/><text x="30" y="24" text-anchor="middle" font-family="Arial Black" font-size="9" fill="#555">100</text></svg>`;
      case "jamma":   // JAMMA 하네스 — 기판과 캐비닛을 잇는 56핀 배선
        return `<svg viewBox="0 0 110 76"><rect x="6" y="8" width="62" height="22" rx="2" fill="#e6dfc8" stroke="#8a8264"/>${Array.from({length: 14}, (_, i) => `<rect x="${10 + i * 4.2}" y="12" width="2.6" height="14" fill="#c4a24a"/>`).join("")}
          <path d="M68 19q20 -4 28 18t-20 30" stroke="#c4372f" stroke-width="3" fill="none"/><path d="M68 22q22 -2 28 18" stroke="#2a6ee8" stroke-width="3" fill="none"/><path d="M68 25q18 4 20 16" stroke="#e5c13a" stroke-width="3" fill="none"/><text x="37" y="44" text-anchor="middle" font-family="Arial" font-weight="700" font-size="9" fill="#e6dfc8">JAMMA</text></svg>`;
      case "stick":   // 가정용 아케이드 스틱 — SF IV 이후 격투 게임 대회의 도구
        return `<svg viewBox="0 0 120 80"><path d="M8 24h104v44q0 6 -6 6h-92q-6 0 -6 -6z" fill="#1b1c20" stroke="#050506"/><circle cx="32" cy="46" r="13" fill="#0d0d10"/><rect x="30.6" y="26" width="3" height="20" fill="#44464d"/><circle cx="32" cy="22" r="8" fill="#e04a3c"/>
          ${[[62, 38], [76, 34], [90, 34], [60, 56], [74, 52], [88, 52]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="6" fill="${i < 3 ? "#e8e8ee" : "#2a6ee8"}"/>`).join("")}</svg>`;
      case "sfcart":  // 슈퍼 패미컴 SF II 팩 — 남의 집에서 부러워하던 기계
        return `<svg viewBox="0 0 90 80"><path d="M8 10q0 -4 4 -4h58q4 0 4 4v60q0 4 -4 4h-58q-4 0 -4 -4z" fill="#8c9096" stroke="#555"/><rect x="14" y="14" width="52" height="40" fill="#d8232a"/>${img(art, 14, 14, 52, 40)}
          <text x="40" y="66" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#fff">SUPER FAMICOM</text></svg>`;
      case "mag":     // 게임 잡지 — 기술표가 부록으로
        return `<svg viewBox="0 0 110 140"><rect x="6" y="6" width="96" height="128" fill="#fffbe6" stroke="#999"/>${img(art, 12, 34, 84, 76)}<rect x="6" y="6" width="96" height="28" fill="#d8232a"/>
          <text x="54" y="27" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="16" fill="#fff">게임 잡지</text><text x="54" y="124" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#d8232a">스파 기술표 부록</text></svg>`;
    }
    return "";
  }

  window.SF_RENDER = {console: console_, pad, prop, showcase};
})();
