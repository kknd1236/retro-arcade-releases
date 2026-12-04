/* 내집 오락실 · 버추어 파이터 방 — 오락실 기판·소품을 코드로 그리는 SVG (그림 파일 없이)
   VF_RENDER.console(kind) → {svg, slot:{x,y,w}}  (400×170. slot.y = 게임 롬 보드가 꽂히는 틈의 아랫선)
   kind: m1(세가 모델 1 · 두 장 겹침) · m2(모델 2A-CRX) · stv(ST-V) · m3(모델 3 Step 1.0 · 회색 철판) · n2(NAOMI 2) · lb(린드버그 · PC 상자) · alls(ALLS UX) · apm3 · home(가정용)
   VF_RENDER.pad(kind) → 240×110 오락실 레버와 펀치·킥·가드(+닷지) 단추 · VF_RENDER.showcase() → 입구 진열장 · VF_RENDER.prop(k, art) → 방 소품 */
(() => {
  "use strict";
  let uid = 0;
  // (같은 속성을 두 번 쓰면 박물관에서 data: 그림으로 쓸 때 XML 오류 — fill 을 o 에서 정하면 기본 fill 을 뺀다)
  const T = (x, y, s, txt, o) => `<text x="${x}" y="${y}" font-family="Arial,Helvetica" font-size="${s}" ${o && /fill=/.test(o) ? "" : 'fill="#d8d8dc"'} ${o || ""}>${txt}</text>`;
  const chip = (x, y, w, h, label) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1" fill="#101113" stroke="#2c2d32" stroke-width=".6"/>${label ? T(x + w / 2, y + h / 2 + 2, 4.4, label, 'text-anchor="middle" fill="#8f9096"') : ""}`;
  const caps = (x, y, n, dx) => Array.from({length: n}, (_, i) => `<circle cx="${x + i * dx}" cy="${y}" r="3" fill="#1c1d21" stroke="#555a62" stroke-width=".7"/><circle cx="${x + i * dx}" cy="${y}" r="1.2" fill="#8a8e98"/>`).join("");
  // 금박 손가락(앞가장자리)
  const fingers = (x, y, w) => Array.from({length: Math.floor(w / 5)}, (_, i) => `<rect x="${x + i * 5 + 1}" y="${y}" width="3" height="6" fill="#d9b25a"/>`).join("");

  // 윗면이 보이는 납작한 기판(평행사변형) — 앞쪽 가장자리에 손가락, 한쪽에 칩들
  function pcb(x, y, w, h, kx, color, id, chips){
    const top = `M${x + kx} ${y}h${w}l${-kx} ${h}h${-w}z`;
    return `<path d="M${x} ${y + h}h${w}v7h${-w}z" fill="#0b0b0d"/><path d="${top}" fill="${color}" stroke="#000" stroke-width=".8"/>
      <path d="M${x + kx + 4} ${y + 3}h${w - 8}" stroke="#fff" stroke-opacity=".18"/>${chips || ""}${fingers(x + 8, y + h + 1, w - 16)}`;
  }

  function m1(id){
    const a = pcb(10, 104, 360, 34, 24, "#1d5a3a", id, chip(60, 110, 40, 14, "V60") + chip(110, 110, 44, 14, "TGP") + chip(164, 112, 34, 12, "68000") + caps(250, 128, 5, 14) + chip(320, 110, 30, 12, "MPCM"));
    return {slot: {x: 150, y: 90, w: 100}, svg: `${pcb(30, 82, 330, 30, 22, "#25694a", id, chip(80, 88, 44, 12, "CG") + chip(134, 88, 44, 12, "DSP") + caps(230, 102, 4, 14))}${a}
      <rect x="120" y="86" width="160" height="5" rx="1" fill="#06080a"/>${T(190, 150, 6, "SEGA MODEL 1  (CPU + CG BOARD)", 'text-anchor="middle" letter-spacing="1.5" fill="#bfeacb"')}`};
  }
  function m2(id){
    return {slot: {x: 150, y: 96, w: 100}, svg: `<path d="M16 98h340l14 6v32h-354z" fill="#2c3a8f"/><path d="M16 98h340l14 6h-340z" fill="#5a6bd0"/><rect x="16" y="104" width="340" height="32" fill="#232e72"/>
      ${caps(40, 122, 6, 16)}${chip(150, 108, 48, 16, "i960")}${chip(208, 108, 52, 16, "TGP")}${chip(270, 108, 46, 16, "SCSP")}
      <rect x="110" y="92" width="180" height="6" rx="1" fill="#06080a"/>${T(190, 143, 6, "SEGA MODEL 2A-CRX  (GE AEROSPACE)", 'text-anchor="middle" letter-spacing="1" fill="#d7e2ff"')}`};
  }
  function stv(id){
    return {slot: {x: 160, y: 96, w: 100}, svg: `${pcb(10, 100, 360, 36, 22, "#3a2f6a", id, chip(60, 108, 46, 14, "SH-2") + chip(114, 108, 46, 14, "SH-2") + chip(168, 108, 42, 14, "VDP1") + chip(218, 108, 42, 14, "VDP2") + caps(290, 126, 4, 14))}
      <rect x="130" y="94" width="150" height="6" rx="1" fill="#06080a"/>${T(205, 138, 6, "SEGA ST-V  (TITAN VIDEO · 새턴 구조)", 'text-anchor="middle" letter-spacing="1" fill="#e1dcff"')}`};
  }
  function m3(id){
    return {slot: {x: 150, y: 96, w: 100}, svg: `<path d="M16 98h340l14 6v32h-354z" fill="#6c7078"/><path d="M16 98h340l14 6h-340z" fill="#9aa0a8"/>
      <rect x="16" y="104" width="340" height="32" fill="#585c64"/>${Array.from({length: 18}, (_, i) => `<rect x="${40 + i * 17}" y="108" width="9" height="2" rx="1" fill="#23252a"/>`).join("")}
      ${chip(60, 118, 44, 12, "PowerPC")}${chip(114, 118, 52, 12, "REAL3D")}${chip(176, 118, 34, 12, "SCSP")}
      <rect x="110" y="92" width="180" height="6" rx="1" fill="#06080a"/>${T(195, 143, 6, "SEGA MODEL 3 STEP 1.0  (LOCKHEED MARTIN)", 'text-anchor="middle" letter-spacing="1" fill="#dfe3ea"')}`};
  }
  function n2(id){
    return {slot: {x: 130, y: 96, w: 100}, svg: `<rect x="20" y="104" width="340" height="32" rx="3" fill="#2d3a8a"/><rect x="20" y="104" width="340" height="3" fill="#6b7bd8"/>
      ${chip(50, 114, 44, 14, "SH-4")}${chip(104, 114, 44, 14, "PowerVR")}${chip(158, 114, 40, 14, "ELAN")}${caps(220, 124, 5, 14)}
      <rect x="250" y="86" width="100" height="18" rx="2" fill="#2a2b30"/>${T(300, 98, 6, "GD-ROM", 'text-anchor="middle"')}
      <rect x="130" y="95" width="150" height="6" rx="1" fill="#06080a"/>${T(190, 143, 6, "SEGA NAOMI 2", 'text-anchor="middle" letter-spacing="2" fill="#dfe6ff"')}`};
  }
  // PC 부품 기판(린드버그·ALLS·APM3) — 상자 모양
  function pcbox(label, col){
    return {slot: {x: 150, y: 94, w: 100}, svg: `<path d="M30 96h320l20 8v32h-340z" fill="#1c1d21"/><path d="M30 96h320l20 8h-340z" fill="#44464d"/>
      <rect x="30" y="104" width="340" height="32" fill="#232428"/>${Array.from({length: 12}, (_, i) => `<rect x="${60 + i * 13}" y="110" width="9" height="2" fill="#0b0b0d"/>`).join("")}
      <rect x="290" y="112" width="64" height="16" rx="2" fill="${col}"/>${T(322, 124, 7, label[0], 'text-anchor="middle" fill="#fff"')}<circle cx="50" cy="122" r="3" fill="#2fbf3a"/>
      <rect x="120" y="92" width="160" height="6" rx="1" fill="#06080a"/>${T(185, 150, 6, label[1], 'text-anchor="middle" letter-spacing="1.5" fill="#cfd4dc"')}`};
  }
  const lb = () => pcbox(["Lindbergh", "SEGA LINDBERGH  (PENTIUM 4 · 리눅스)"], "#a23a1a");
  const alls = () => pcbox(["ALLS UX", "SEGA ALLS UX  (WINDOWS 10 IoT)"], "#0d3a8a");
  const apm3 = () => pcbox(["APM3", "ALL.Net P-ras MULTI Ver.3"], "#1a7a5a");
  function home(){
    return {slot: {x: 150, y: 94, w: 100}, svg: `<path d="M30 100h320l20 8v28h-340z" fill="#14151a"/><path d="M30 100h320l20 8h-340z" fill="#3a3c44"/>
      <rect x="30" y="108" width="340" height="28" fill="#1b1c22"/><rect x="170" y="112" width="60" height="4" rx="2" fill="#050506"/><circle cx="330" cy="122" r="3" fill="#3fa9ff"/>
      <rect x="120" y="92" width="160" height="6" rx="1" fill="#06080a"/>${T(185, 150, 6, "새턴 · 32X · 드림캐스트 · PS2 · PS3 · Xbox 360 …", 'text-anchor="middle" letter-spacing="1" fill="#cfd4dc"')}`};
  }
  const KINDS = {m1, m2, stv, m3, n2, lb, alls, apm3, home};
  function console_(kind){
    const id = ++uid, r = (KINDS[kind] || m2)(id);
    return {svg: `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><ellipse cx="190" cy="158" rx="180" ry="7" fill="#000" opacity=".45"/>${r.svg}</svg>`, slot: r.slot};
  }

  // 오락실 레버(파란 공)와 단추 — 펀치·킥·가드(+VF3 이후 닷지) 240×110
  function pad(kind){
    const id = ++uid;
    const btn = (x, y, c, t) => `<circle cx="${x}" cy="${y + 2}" r="12" fill="#000" opacity=".5"/><circle cx="${x}" cy="${y}" r="12" fill="${c}"/><circle cx="${x - 3}" cy="${y - 3}" r="4" fill="#fff" opacity=".25"/><text x="${x}" y="${y + 3}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="9" fill="#111">${t}</text>`;
    return `<svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="sp${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e2f35"/><stop offset="1" stop-color="#16171a"/></linearGradient>
      <radialGradient id="sb${id}" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="#4a6ae8"/><stop offset=".5" stop-color="#1a2fa0"/><stop offset="1" stop-color="#080f3b"/></radialGradient></defs>
      <path d="M10 24q-4 0 -4 6v52q0 10 10 10h208q10 0 10 -10v-52q0 -6 -4 -6z" fill="url(#sp${id})" stroke="#050506"/><path d="M14 26h212" stroke="#fff" stroke-opacity=".18"/>
      <circle cx="50" cy="56" r="22" fill="#0d0d10"/><circle cx="50" cy="56" r="17" fill="#1f2025"/><rect x="48" y="26" width="4" height="30" fill="#16171a"/><circle cx="50" cy="22" r="13" fill="url(#sb${id})"/><ellipse cx="46" cy="17" rx="4" ry="2.6" fill="#fff" opacity=".4"/>
      ${btn(118, 48, "#f0c14a", "P")}${btn(150, 42, "#6ac26a", "K")}${btn(182, 42, "#e8584c", "G")}${btn(214, 56, "#8aa0e8", "D")}
      ${T(150, 96, 6, "PUNCH · KICK · GUARD · (DODGE · VF3)", 'text-anchor="middle" letter-spacing="1" fill="#9a9ca5"')}</svg>`;
  }

  // 진열장(400×170): 모델 2 기판 + 모델 3 기판 + VF 명찰
  function showcase(){
    const a = console_("m2").svg, b = console_("m3").svg, strip = s => s.replace(/^<svg[^>]*>|<\/svg>$/g, "");
    return `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g transform="translate(-20 -22) scale(.78)">${strip(a)}</g><g transform="translate(110 20) scale(.78)">${strip(b)}</g>
      <g transform="translate(70 60)"><rect x="0" y="0" width="48" height="52" rx="3" fill="#10131c" stroke="#4a8cff" stroke-width="2"/><text x="24" y="24" text-anchor="middle" font-family="Arial Black,Arial" font-size="12" fill="#ffd24d">VF</text><text x="24" y="38" text-anchor="middle" font-family="Arial" font-weight="700" font-size="6" fill="#fff">SEGA AM2</text></g></svg>`;
  }

  const img = (art, x, y, w, h, extra) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" ${extra || ""}/>` : "";
  function prop(k, art){
    switch (k){
      case "coin":    // 100원 동전 탑 — 한 판 값
        return `<svg viewBox="0 0 90 70">${[0, 1, 2, 3, 4, 5].map(i => `<ellipse cx="30" cy="${58 - i * 6}" rx="22" ry="7" fill="#b9bcc2" stroke="#6c6f77"/><ellipse cx="30" cy="${56 - i * 6}" rx="22" ry="7" fill="#d9dce2" stroke="#8d9099"/>`).join("")}
          <ellipse cx="70" cy="58" rx="14" ry="5" fill="#d9dce2" stroke="#8d9099"/><text x="30" y="24" text-anchor="middle" font-family="Arial Black" font-size="9" fill="#555">100</text></svg>`;
      case "jamma":   // JAMMA 하네스
        return `<svg viewBox="0 0 110 76"><rect x="6" y="8" width="62" height="22" rx="2" fill="#e6dfc8" stroke="#8a8264"/>${Array.from({length: 14}, (_, i) => `<rect x="${10 + i * 4.2}" y="12" width="2.6" height="14" fill="#c4a24a"/>`).join("")}
          <path d="M68 19q20 -4 28 18t-20 30" stroke="#c4372f" stroke-width="3" fill="none"/><path d="M68 22q22 -2 28 18" stroke="#2a6ee8" stroke-width="3" fill="none"/><path d="M68 25q18 4 20 16" stroke="#e5c13a" stroke-width="3" fill="none"/><text x="37" y="44" text-anchor="middle" font-family="Arial" font-weight="700" font-size="9" fill="#e6dfc8">JAMMA</text></svg>`;
      case "card":    // VF.NET 의 IC 카드 → Aime
        return `<svg viewBox="0 0 100 70"><g transform="rotate(-8 50 36)"><rect x="8" y="10" width="84" height="52" rx="5" fill="#1d3a8a" stroke="#0a1840"/><rect x="14" y="16" width="26" height="20" rx="2" fill="#e5c13a"/><path d="M18 20h18M18 26h18M18 32h18" stroke="#a08414"/>
          <text x="66" y="30" text-anchor="middle" font-family="Arial Black,Arial" font-size="11" fill="#fff">VF.NET</text><text x="50" y="54" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#9fc4ff">IC CARD</text></g></svg>`;
      case "doll":    // UFO 캐처 인형(버파 첫 상품은 인형이었다)
        return `<svg viewBox="0 0 80 90"><ellipse cx="40" cy="80" rx="26" ry="6" fill="#000" opacity=".3"/><circle cx="40" cy="26" r="18" fill="#f2cba0" stroke="#7a5a30"/><path d="M24 20q16 -22 32 0q-6 -4 -16 -4t-16 4z" fill="#222"/><rect x="22" y="44" width="36" height="30" rx="8" fill="#fff" stroke="#999"/><path d="M22 52l-10 14M58 52l10 14" stroke="#fff" stroke-width="8" stroke-linecap="round"/><rect x="22" y="58" width="36" height="5" fill="#d8232a"/>
          <circle cx="34" cy="26" r="2" fill="#222"/><circle cx="46" cy="26" r="2" fill="#222"/><text x="40" y="86" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#555">AKIRA</text></svg>`;
      case "mag":     // 게임 잡지 — 버추어 파이터 특집
        return `<svg viewBox="0 0 110 140"><rect x="6" y="6" width="96" height="128" fill="#fffbe6" stroke="#999"/>${img(art, 12, 34, 84, 76)}<rect x="6" y="6" width="96" height="28" fill="#1d4fb8"/>
          <text x="54" y="27" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="16" fill="#fff">게임 잡지</text><text x="54" y="124" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#1d4fb8">버추어 파이터 특집</text></svg>`;
    }
    return "";
  }

  window.VF_RENDER = {console: console_, pad, prop, showcase};
})();
