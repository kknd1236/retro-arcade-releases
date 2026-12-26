/* 내집 오락실 · 아랑전설 방 — 네오지오 MVS·하이퍼 네오지오 64 등 방 안 기계를 코드로 그리는 SVG (그림 파일 없이)
   GAROU_RENDER.console(kind) → {svg, slot:{x,y,w}}  (400×170. slot.y = 롬팩이 꽂히는 틈의 아랫선)
   kind: mvs(오락실 MVS 기판) · hng(하이퍼 네오지오 64) · ngpc(네오지오 포켓 컬러) · home(가정용 게임기) · pc(현세대 PC·콘솔) · aes(네오지오 방 그림을 빌림)
   GAROU_RENDER.pad(kind) → 오락실 레버와 A·B·C·D(네오지오 방의 스틱 그림을 빌림) · GAROU_RENDER.prop(k, art) → 방 소품(네오지오 방 것을 빌리고 아랑 소품만 더함)
   GAROU_RENDER.showcase() → 입구 진열장 */
(() => {
  "use strict";
  const NG = () => window.NEOGEO_RENDER || null;
  const T = (x, y, s, txt, o) => `<text x="${x}" y="${y}" font-family="Arial,Helvetica" font-size="${s}" ${o && /fill=/.test(o) ? "" : 'fill="#d8d8dc"'} ${o || ""}>${txt}</text>`;
  const chip = (x, y, w, h, label) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1" fill="#101113" stroke="#2c2d32" stroke-width=".6"/>${label ? T(x + w / 2, y + h / 2 + 2, 4.4, label, 'text-anchor="middle" fill="#8f9096"') : ""}`;
  const caps = (x, y, n, dx) => Array.from({length: n}, (_, i) => `<circle cx="${x + i * dx}" cy="${y}" r="3" fill="#1c1d21" stroke="#555a62" stroke-width=".7"/><circle cx="${x + i * dx}" cy="${y}" r="1.2" fill="#8a8e98"/>`).join("");
  const fingers = (x, y, w) => Array.from({length: Math.floor(w / 5)}, (_, i) => `<rect x="${x + i * 5 + 1}" y="${y}" width="3" height="6" fill="#d9b25a"/>`).join("");
  // 윗면이 보이는 납작한 기판(평행사변형)
  function pcb(x, y, w, h, kx, color, chips){
    return `<path d="M${x} ${y + h}h${w}v7h${-w}z" fill="#0b0b0d"/><path d="M${x + kx} ${y}h${w}l${-kx} ${h}h${-w}z" fill="${color}" stroke="#000" stroke-width=".8"/>
      <path d="M${x + kx + 4} ${y + 3}h${w - 8}" stroke="#fff" stroke-opacity=".18"/>${chips || ""}${fingers(x + 8, y + h + 1, w - 16)}`;
  }

  function mvs(){   // 네오지오 MVS — 큼직한 초록 기판 한 장에 롬팩 슬롯, 뒤에 JAMMA 손가락
    const chips = chip(60, 100, 56, 18, "68000") + chip(124, 100, 34, 12, "Z80A") + chip(166, 102, 40, 12, "YM2610") + chip(214, 100, 50, 14, "LSPC2") + chip(272, 102, 40, 12, "PRO-B0") + caps(76, 126, 5, 14);
    return {slot: {x: 120, y: 96, w: 160}, svg: `${pcb(20, 92, 340, 46, 26, "#1e5a3a", chips)}
      <rect x="100" y="92" width="190" height="7" rx="1" fill="#06080a"/>${Array.from({length: 24}, (_, i) => `<rect x="${106 + i * 7.6}" y="93" width="4" height="5" fill="#d9b25a"/>`).join("")}
      ${T(200, 128, 6, "NEO·GEO  MVS  MV-1", 'text-anchor="middle" letter-spacing="2" fill="#ffe27a"')}${T(200, 142, 5, "SNK 1990 — 롬팩을 갈아 끼우는 오락실 기판", 'text-anchor="middle"')}`};
  }
  function hng(){   // 하이퍼 네오지오 64 — 파란 기판, 큰 3D 칩
    return {slot: {x: 130, y: 96, w: 140}, svg: `${pcb(20, 94, 340, 42, 24, "#1b2f6a", chip(60, 102, 52, 18, "VR4300") + chip(120, 102, 44, 16, "3D-GPU") + chip(172, 104, 40, 12, "V53") + caps(236, 124, 6, 14))}
      <rect x="110" y="92" width="180" height="7" rx="1" fill="#06080a"/>${T(200, 142, 6, "HYPER NEO·GEO 64  (1997 · 3D)", 'text-anchor="middle" letter-spacing="1.5" fill="#dfe6ff"')}`};
  }
  function ngpc(){  // 네오지오 포켓 컬러 — 세로로 긴 작은 본체
    return {slot: {x: 160, y: 62, w: 80}, svg: `<rect x="140" y="30" width="120" height="116" rx="12" fill="#2b2d33" stroke="#050506"/><rect x="152" y="40" width="96" height="62" rx="4" fill="#0a1a0a"/><rect x="158" y="46" width="84" height="50" fill="#a9d4a0"/>
      <circle cx="168" cy="124" r="9" fill="#111"/><circle cx="168" cy="124" r="5" fill="#444"/><circle cx="226" cy="120" r="6" fill="#d8232a"/><circle cx="240" cy="116" r="6" fill="#d8232a"/>
      <rect x="170" y="26" width="60" height="5" fill="#06080a"/>${T(200, 160, 6, "NEO·GEO POCKET COLOR · 1999", 'text-anchor="middle" fill="#cfd4dc"')}`};
  }
  function home(){  // 가정용 — 이식판이 도는 게임기 일반
    return {slot: {x: 150, y: 94, w: 100}, svg: `<path d="M30 100h320l20 8v28h-340z" fill="#14151a"/><path d="M30 100h320l20 8h-340z" fill="#3a3c44"/>
      <rect x="30" y="108" width="340" height="28" fill="#1b1c22"/><rect x="170" y="112" width="60" height="4" rx="2" fill="#050506"/><circle cx="330" cy="122" r="3" fill="#3fa9ff"/>
      <rect x="120" y="92" width="160" height="6" rx="1" fill="#06080a"/>${T(185, 150, 6, "슈퍼 패미컴 · 메가드라이브 · PC엔진 · 새턴 · PS · 드림캐스트 …", 'text-anchor="middle" letter-spacing=".5" fill="#cfd4dc"')}`};
  }
  function pc(){    // 현세대 — 얇은 검은 콘솔과 컨트롤러 불빛
    return {slot: {x: 140, y: 94, w: 120}, svg: `<path d="M40 96h300l20 8v32h-320z" fill="#0c0d12"/><path d="M40 96h300l20 8h-320z" fill="#2b2e3c"/><rect x="40" y="104" width="320" height="32" fill="#14151c"/>
      <rect x="150" y="112" width="100" height="3" rx="1.5" fill="#3fa9ff"/><circle cx="330" cy="122" r="3" fill="#ff4a4a"/>
      <rect x="130" y="92" width="140" height="6" rx="1" fill="#06080a"/>${T(190, 150, 6, "PS5 · Xbox Series · 윈도 · 스위치 2 — 2025", 'text-anchor="middle" letter-spacing="1" fill="#cfd4dc"')}`};
  }
  const KINDS = {mvs, hng, ngpc, home, pc};
  function console_(kind){
    const ng = NG();
    if ((kind === "aes" || kind === "cd" || kind === "cdz") && ng) return ng.console(kind);
    const r = (KINDS[kind] || mvs)();
    return {svg: `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><ellipse cx="190" cy="158" rx="180" ry="7" fill="#000" opacity=".45"/>${r.svg}</svg>`, slot: r.slot};
  }
  function pad(kind){ const ng = NG(); return ng ? ng.pad(kind) : ""; }

  const img = (art, x, y, w, h, extra) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" ${extra || ""}/>` : "";
  function prop(k, art){
    const ng = NG();
    if (k === "wolf"){   // 늑대 포스터 — 시리즈 이름(餓狼 = 굶주린 늑대)
      return `<svg viewBox="0 0 110 140"><rect x="6" y="6" width="98" height="128" fill="#1a1b22" stroke="#d8232a" stroke-width="3"/>${img(art, 12, 12, 86, 84)}
        <path d="M30 70l10-26 8 14 8-24 10 22 8-12 6 26z" fill="#c9ccd6" opacity=".85"/><text x="55" y="116" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="18" fill="#ffd24d">餓狼伝説</text>
        <text x="55" y="130" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#fff">FATAL FURY</text></svg>`;
    }
    if (k === "cap"){    // 테리의 빨간 모자
      return `<svg viewBox="0 0 110 76"><path d="M14 52q0 -34 40 -34t40 34z" fill="#d8232a" stroke="#6b0f13" stroke-width="2"/><path d="M8 52h96q4 0 4 5q0 4 -6 4h-90q-6 0 -6 -4q0 -5 4 -5z" fill="#a8141a" stroke="#6b0f13"/>
        <circle cx="54" cy="34" r="7" fill="#fff" opacity=".9"/><text x="54" y="38" text-anchor="middle" font-family="Arial Black" font-size="9" fill="#d8232a">T</text></svg>`;
    }
    return ng ? ng.prop(k, art) : "";
  }

  function showcase(){   // 진열장(400×170): MVS 기판 + 늑대 포스터
    const a = console_("mvs").svg.replace(/^<svg[^>]*>|<\/svg>$/g, "");
    return `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g transform="translate(-10 -6) scale(.9)">${a}</g>
      <g transform="translate(262 18)"><rect x="0" y="0" width="86" height="118" rx="3" fill="#1a1b22" stroke="#d8232a" stroke-width="3"/><text x="43" y="52" text-anchor="middle" font-family="Arial Black,Arial" font-size="20" fill="#ffd24d">餓狼</text><text x="43" y="76" text-anchor="middle" font-family="Arial Black,Arial" font-size="20" fill="#ffd24d">伝説</text>
      <text x="43" y="100" text-anchor="middle" font-family="Arial" font-weight="700" font-size="8" fill="#fff" letter-spacing="1">FATAL FURY</text></g></svg>`;
  }

  window.GAROU_RENDER = {console: console_, pad, prop, showcase};
})();
