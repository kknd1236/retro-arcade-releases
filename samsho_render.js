/* 내집 오락실 · 사무라이 쇼다운 방 — 오락실 기판·소품을 코드로 그리는 SVG (그림 파일 없이)
   SAMSHO_RENDER.console(kind) → {svg, slot:{x,y,w}}  (400×170. slot.y = 게임 롬이 꽂히는 틈의 아랫선)
   kind: mvs(네오지오 MVS 기판 + 큼직한 롬 카트리지) · cd(네오지오 CD 본체) · hng64(하이퍼 네오지오 64 — 큰 철판 기판)
         · aw(아토미스웨이브 — 드림캐스트 구조의 카트리지 기판) · tx2(타이토 Type X2 — PC 상자) · tx3(Type X3 · NESiCAxLive 2) · home(가정용 게임기)
   SAMSHO_RENDER.pad(kind) → 240×110 오락실 레버와 A·B·C·D 네 버튼 · SAMSHO_RENDER.showcase() → 입구 진열장 · SAMSHO_RENDER.prop(k, art) → 방 소품 */
(() => {
  "use strict";
  let uid = 0;
  // (같은 속성을 두 번 쓰면 박물관에서 data: 그림으로 쓸 때 XML 오류 — fill 을 o 에서 정하면 기본 fill 을 뺀다)
  const T = (x, y, s, txt, o) => `<text x="${x}" y="${y}" font-family="Arial,Helvetica" font-size="${s}" ${o && /fill=/.test(o) ? "" : 'fill="#d8d8dc"'} ${o || ""}>${txt}</text>`;
  const chip = (x, y, w, h, label) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1" fill="#101113" stroke="#2c2d32" stroke-width=".6"/>${label ? T(x + w / 2, y + h / 2 + 2, 4.4, label, 'text-anchor="middle" fill="#8f9096"') : ""}`;
  const caps = (x, y, n, dx) => Array.from({length: n}, (_, i) => `<circle cx="${x + i * dx}" cy="${y}" r="3" fill="#1c1d21" stroke="#555a62" stroke-width=".7"/><circle cx="${x + i * dx}" cy="${y}" r="1.2" fill="#8a8e98"/>`).join("");
  const fingers = (x, y, w) => Array.from({length: Math.floor(w / 5)}, (_, i) => `<rect x="${x + i * 5 + 1}" y="${y}" width="3" height="6" fill="#d9b25a"/>`).join("");

  // 윗면이 보이는 납작한 기판(평행사변형) — 앞쪽 가장자리에 손가락, 한쪽에 칩들
  function pcb(x, y, w, h, kx, color, id, chips){
    const top = `M${x + kx} ${y}h${w}l${-kx} ${h}h${-w}z`;
    return `<path d="M${x} ${y + h}h${w}v7h${-w}z" fill="#0b0b0d"/><path d="${top}" fill="${color}" stroke="#000" stroke-width=".8"/>
      <path d="M${x + kx + 4} ${y + 3}h${w - 8}" stroke="#fff" stroke-opacity=".18"/>${chips || ""}${fingers(x + 8, y + h + 1, w - 16)}`;
  }

  // 네오지오 MVS — 초록 기판 한 장 + 위에 꽂은 큼직한 검은 롬 카트리지(윗면 틈)
  function mvs(id){
    const chips = chip(50, 106, 54, 16, "68000") + chip(112, 106, 32, 12, "Z80") + chip(152, 108, 40, 12, "YM2610") + chip(200, 106, 48, 16, "LSPC2") + caps(80, 128, 4, 14) + chip(268, 108, 52, 14, "PRO-A0");
    return {slot: {x: 120, y: 96, w: 160}, svg: `${pcb(16, 98, 350, 40, 28, "#1c5e3c", id, chips)}
      <rect x="110" y="92" width="180" height="7" rx="1" fill="#06080a"/>${T(190, 148, 6, "SNK  NEO·GEO  MVS  (MV-1C)", 'text-anchor="middle" letter-spacing="1.5" fill="#d9f4e0"')}`};
  }
  function cd(id){   // 네오지오 CD — 위로 여는 뚜껑의 납작한 본체
    return {slot: {x: 150, y: 86, w: 100}, svg: `<path d="M30 92h320l20 8v36h-340z" fill="#d9d9de"/><path d="M30 92h320l20 8h-340z" fill="#f4f4f8"/>
      <rect x="30" y="100" width="340" height="36" fill="#bcbcc2"/><circle cx="200" cy="98" r="30" fill="#9aa0aa" stroke="#555" stroke-width="1.5"/><circle cx="200" cy="98" r="6" fill="#444"/>
      ${T(200, 150, 6, "SNK  NEO·GEO CD", 'text-anchor="middle" letter-spacing="2" fill="#333"')}<rect x="300" y="108" width="40" height="8" rx="1" fill="#d8232a"/>`};
  }
  function hng64(id){   // 하이퍼 네오지오 64 — 철판 케이스 속의 큰 기판과 카트리지
    return {slot: {x: 100, y: 94, w: 180}, svg: `<path d="M16 98h340l14 6v32h-354z" fill="#454a58"/><path d="M16 98h340l14 6h-340z" fill="#7a8196"/>
      <rect x="16" y="104" width="340" height="32" fill="#2e3340"/>${Array.from({length: 16}, (_, i) => `<rect x="${40 + i * 18}" y="108" width="9" height="2" rx="1" fill="#14161c"/>`).join("")}
      ${chip(52, 116, 50, 14, "VR4300")}${chip(110, 116, 42, 14, "GPU")}${chip(160, 116, 38, 14, "DSP-A")}${chip(206, 116, 40, 14, "V53")}${caps(270, 124, 4, 14)}
      <rect x="100" y="92" width="190" height="6" rx="1" fill="#06080a"/>${T(195, 146, 6, "HYPER NEO·GEO 64  (SNK 1997)", 'text-anchor="middle" letter-spacing="1" fill="#e4e8f2"')}`};
  }
  function aw(id){   // 아토미스웨이브 — 카트리지가 앞으로 꽂히는 둥근 모서리 기판
    return {slot: {x: 120, y: 94, w: 150}, svg: `<rect x="20" y="104" width="340" height="34" rx="4" fill="#5a2b78"/><rect x="20" y="104" width="340" height="3" fill="#a06ac8"/>
      ${chip(46, 114, 44, 14, "SH-4")}${chip(100, 114, 50, 14, "PowerVR2")}${chip(160, 114, 40, 14, "AICA")}${caps(224, 124, 5, 14)}
      <rect x="250" y="84" width="100" height="20" rx="2" fill="#2a2b30"/>${T(300, 98, 6, "AW CART", 'text-anchor="middle"')}
      <rect x="120" y="94" width="150" height="6" rx="1" fill="#06080a"/>${T(190, 148, 6, "SAMMY  ATOMISWAVE", 'text-anchor="middle" letter-spacing="2" fill="#efe0ff"')}`};
  }
  function tx2(id){   // 타이토 Type X2 — PC 상자
    return {slot: {x: 150, y: 94, w: 100}, svg: `<path d="M30 96h320l20 8v32h-340z" fill="#1c1d21"/><path d="M30 96h320l20 8h-340z" fill="#44464d"/>
      <rect x="30" y="104" width="340" height="32" fill="#232428"/>${Array.from({length: 12}, (_, i) => `<rect x="${60 + i * 13}" y="110" width="9" height="2" fill="#0b0b0d"/>`).join("")}
      <rect x="290" y="112" width="60" height="16" rx="2" fill="#0d3a8a"/>${T(320, 124, 7, "Type X2", 'text-anchor="middle" fill="#fff"')}<circle cx="50" cy="122" r="3" fill="#2fbf3a"/>
      <rect x="120" y="92" width="160" height="6" rx="1" fill="#06080a"/>${T(185, 150, 6, "TAITO  Type X2  (Windows XP Embedded)", 'text-anchor="middle" letter-spacing="1.2" fill="#cfd4dc"')}`};
  }
  function tx3(id){   // Type X3 / NESiCAxLive 2 — 같은 PC 상자에 네트워크 단자
    const r = tx2(id);
    return {slot: r.slot, svg: r.svg.replace("Type X2", "Type X3").replace("TAITO  Type X2  (Windows XP Embedded)", "TAITO  NESiCAxLive 2  (내려받는 오락실)").replace('fill="#2fbf3a"', 'fill="#3fa9ff"')};
  }
  function home(id){   // 가정용 게임기(디스크 슬롯)
    return {slot: {x: 150, y: 94, w: 100}, svg: `<path d="M30 100h320l20 8v28h-340z" fill="#14151a"/><path d="M30 100h320l20 8h-340z" fill="#3a3c44"/>
      <rect x="30" y="108" width="340" height="28" fill="#1b1c22"/><rect x="170" y="112" width="60" height="4" rx="2" fill="#050506"/><circle cx="330" cy="122" r="3" fill="#3fa9ff"/>
      <rect x="120" y="92" width="160" height="6" rx="1" fill="#06080a"/>${T(185, 150, 6, "PS1 · PS2 · Xbox 360 · PS4 · 스위치 · 폰 …", 'text-anchor="middle" letter-spacing="1" fill="#cfd4dc"')}`};
  }
  const KINDS = {mvs, cd, hng64, aw, tx2, tx3, home};
  function console_(kind){
    const id = ++uid, r = (KINDS[kind] || mvs)(id);
    return {svg: `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><ellipse cx="190" cy="158" rx="180" ry="7" fill="#000" opacity=".45"/>${r.svg}</svg>`, slot: r.slot};
  }

  // 오락실 레버(검은 공)와 A·B·C·D 네 버튼 — 240×110
  function pad(kind){
    const id = ++uid;
    const btn = (x, y, c, l) => `<circle cx="${x}" cy="${y + 2}" r="12" fill="#000" opacity=".5"/><circle cx="${x}" cy="${y}" r="12" fill="${c}"/><circle cx="${x - 3}" cy="${y - 3}" r="4" fill="#fff" opacity=".25"/>${T(x, y + 4, 11, l, 'text-anchor="middle" font-weight="700" fill="#111"')}`;
    return `<svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="sp${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e2f35"/><stop offset="1" stop-color="#16171a"/></linearGradient>
      <radialGradient id="sb${id}" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="#e2574c"/><stop offset=".5" stop-color="#9c1d16"/><stop offset="1" stop-color="#3b0907"/></radialGradient></defs>
      <path d="M10 24q-4 0 -4 6v52q0 10 10 10h208q10 0 10 -10v-52q0 -6 -4 -6z" fill="url(#sp${id})" stroke="#050506"/><path d="M14 26h212" stroke="#fff" stroke-opacity=".18"/>
      <circle cx="50" cy="56" r="22" fill="#0d0d10"/><circle cx="50" cy="56" r="17" fill="#1f2025"/><rect x="48" y="26" width="4" height="30" fill="#16171a"/><circle cx="50" cy="22" r="13" fill="url(#sb${id})"/><ellipse cx="46" cy="17" rx="4" ry="2.6" fill="#fff" opacity=".35"/>
      ${btn(112, 56, "#e5453b", "A")}${btn(142, 46, "#f1c232", "B")}${btn(172, 46, "#3aa4ff", "C")}${btn(202, 56, "#4dd16f", "D")}
      ${T(158, 96, 6, "A 약베기 B 중베기 C 강베기 D 킥", 'text-anchor="middle" letter-spacing=".5" fill="#9a9ca5"')}</svg>`;
  }

  // 진열장(400×170): MVS 기판 + 롬 카트리지
  function showcase(){
    const a = console_("mvs").svg, b = console_("hng64").svg, strip = s => s.replace(/^<svg[^>]*>|<\/svg>$/g, "");
    return `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g transform="translate(-20 -22) scale(.78)">${strip(a)}</g><g transform="translate(110 20) scale(.78)">${strip(b)}</g>
      <g transform="translate(70 56)"><rect x="0" y="0" width="52" height="56" rx="3" fill="#1b1c20" stroke="#d8232a" stroke-width="2"/><text x="26" y="20" text-anchor="middle" font-family="Arial Black,Arial" font-size="8" fill="#fff">SAMURAI</text><text x="26" y="32" text-anchor="middle" font-family="Arial Black,Arial" font-size="7.5" fill="#ffd24d">SHODOWN</text><text x="26" y="46" text-anchor="middle" font-family="Arial" font-weight="700" font-size="6" fill="#ccc">NEO·GEO</text></g></svg>`;
  }

  const img = (art, x, y, w, h, extra) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" ${extra || ""}/>` : "";
  function prop(k, art){
    switch (k){
      case "coin":    // 100원 동전 탑
        return `<svg viewBox="0 0 90 70">${[0, 1, 2, 3, 4, 5].map(i => `<ellipse cx="30" cy="${58 - i * 6}" rx="22" ry="7" fill="#b9bcc2" stroke="#6c6f77"/><ellipse cx="30" cy="${56 - i * 6}" rx="22" ry="7" fill="#d9dce2" stroke="#8d9099"/>`).join("")}
          <ellipse cx="70" cy="58" rx="14" ry="5" fill="#d9dce2" stroke="#8d9099"/><text x="30" y="24" text-anchor="middle" font-family="Arial Black" font-size="9" fill="#555">100</text></svg>`;
      case "jamma":   // 롬 카트리지(MVS) — 그해 게임 상자 그림 라벨
        return `<svg viewBox="0 0 110 76"><path d="M6 14q0 -6 6 -6h86q6 0 6 6v50q0 6 -6 6h-86q-6 0 -6 -6z" fill="#17181c" stroke="#050506"/><rect x="12" y="14" width="86" height="40" rx="2" fill="#d8232a"/>${img(art, 12, 14, 86, 40)}
          <text x="55" y="64" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="7" fill="#e8e8ea">NEO·GEO MVS</text></svg>`;
      case "stick":   // 가정용 아케이드 스틱
        return `<svg viewBox="0 0 120 80"><path d="M8 24h104v44q0 6 -6 6h-92q-6 0 -6 -6z" fill="#1b1c20" stroke="#050506"/><circle cx="32" cy="46" r="13" fill="#0d0d10"/><rect x="30.6" y="26" width="3" height="20" fill="#44464d"/><circle cx="32" cy="24" r="8" fill="#c0291e"/>
          ${[[64, 46], [78, 40], [92, 40], [106, 46]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="6" fill="${["#e5453b", "#f1c232", "#3aa4ff", "#4dd16f"][i]}"/>`).join("")}</svg>`;
      case "sfcart":  // 슈퍼 패미컴 사무라이 스피리츠 팩
        return `<svg viewBox="0 0 90 80"><path d="M8 10q0 -4 4 -4h58q4 0 4 4v60q0 4 -4 4h-58q-4 0 -4 -4z" fill="#8c9096" stroke="#555"/><rect x="14" y="14" width="52" height="40" fill="#d8232a"/>${img(art, 14, 14, 52, 40)}
          <text x="40" y="66" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#fff">SUPER FAMICOM</text></svg>`;
      case "mag":     // 게임 잡지 — 기술표 부록
        return `<svg viewBox="0 0 110 140"><rect x="6" y="6" width="96" height="128" fill="#fffbe6" stroke="#999"/>${img(art, 12, 34, 84, 76)}<rect x="6" y="6" width="96" height="28" fill="#d8232a"/>
          <text x="54" y="27" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="16" fill="#fff">게임 잡지</text><text x="54" y="124" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#555">사무라이 기술표</text></svg>`;
    }
    return "";
  }

  window.SAMSHO_RENDER = {console: console_, pad, prop, showcase};
})();
