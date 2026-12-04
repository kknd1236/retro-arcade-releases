/* 내집 오락실 · 슈퍼 패미컴 — 본체·패드·소품을 실제 기계처럼 그리는 SVG (그림 파일 없이 코드로)
   SFC_RENDER.console(kind) → {svg, slot:{x,y,w}}  (좌표는 400×170 그림 기준. slot.y 는 롬팩이 꽂히는 윗면 틈의 선)
   kind: sfc(슈퍼 패미컴 SHVC-001 1990) · jr(슈퍼 패미컴 주니어 1998) · mini(클래식 미니 2017) */
(() => {
  "use strict";
  let uid = 0;
  const LOGO = ["#e4002b", "#f7b500", "#00a651", "#0072ce"];   // 슈퍼 패미컴 네 색(빨강·노랑·초록·파랑)

  function defs(id, c){
    return `<defs>
      <linearGradient id="tp${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.top1}"/><stop offset="1" stop-color="${c.top2}"/></linearGradient>
      <linearGradient id="fr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.fr1}"/><stop offset="1" stop-color="${c.fr2}"/></linearGradient>
      <linearGradient id="dk${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.dk1}"/><stop offset="1" stop-color="${c.dk2}"/></linearGradient>
      <linearGradient id="sh${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".45" stop-color="#fff" stop-opacity=".25"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <filter id="bl${id}" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
    </defs>`;
  }
  // 위에서 비스듬히 본 둥근 상자: 윗면(사다리꼴) + 앞면
  function box(id, x, y, w, d, h, top, front, r){
    const k = Math.round(d * 0.3); r = r || 10;
    return `
    <path d="M${x + r} ${y + d} H${x + w - r} Q${x + w} ${y + d} ${x + w} ${y + d + r * .6} V${y + d + h - r} Q${x + w} ${y + d + h} ${x + w - r} ${y + d + h} H${x + r} Q${x} ${y + d + h} ${x} ${y + d + h - r} V${y + d + r * .6} Q${x} ${y + d} ${x + r} ${y + d}Z" fill="${front}"/>
    <path d="M${x + k + r} ${y} H${x + w - k - r} Q${x + w - k} ${y} ${x + w - k + 3} ${y + 4} L${x + w - 1} ${y + d - 4} Q${x + w} ${y + d} ${x + w - r} ${y + d} H${x + r} Q${x} ${y + d} ${x + 1} ${y + d - 4} L${x + k - 3} ${y + 4} Q${x + k} ${y} ${x + k + r} ${y}Z" fill="${top}"/>
    <path d="M${x + r} ${y + d + .5} H${x + w - r}" stroke="#fff" stroke-width="1.4" opacity=".7"/>`;
  }
  const shadow = (id, cx, cy, rx) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="12" fill="#000" opacity=".45" filter="url(#bl${id})"/>`;
  // 미끄럼 스위치(POWER·RESET): 홈 + 손잡이
  const slider = (x, y, w, on, col, lab, s) => `<rect x="${x}" y="${y}" width="${w}" height="${9 * s}" rx="${3 * s}" fill="#4a4b50" opacity=".85"/>
    <rect x="${x + (on ? w * .45 : 1.5 * s)}" y="${y - 3 * s}" width="${w * .52}" height="${13 * s}" rx="${3 * s}" fill="${col}" stroke="#0005"/>
    ${Array.from({length: 3}, (_, i) => `<path d="M${x + (on ? w * .45 : 1.5 * s) + w * .1 + i * w * .14} ${y - 1 * s} v${9 * s}" stroke="#0004" stroke-width="${1.2 * s}"/>`).join("")}
    <text x="${x + w / 2}" y="${y + 19 * s}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="${5 * s}" fill="#555">${lab}</text>`;
  // 네 색 로고
  const dots = (x, y, r) => LOGO.map((c, i) => `<circle cx="${x + (i % 2) * r * 2.3}" cy="${y + Math.floor(i / 2) * r * 2.3}" r="${r}" fill="${c}"/>`).join("");
  const port = (cx, cy, s) => `<rect x="${cx - 9 * s}" y="${cy - 5 * s}" width="${18 * s}" height="${10 * s}" rx="${3 * s}" fill="#2a2b2f" stroke="#999" stroke-width=".8"/>
    <rect x="${cx - 6 * s}" y="${cy - 2 * s}" width="${12 * s}" height="${4 * s}" rx="${1 * s}" fill="#111"/>`;

  // 슈퍼 패미컴(SHVC-001): 밝은 회색 몸체, 진회색 POWER·RESET, 가운데 롬팩 틈, 앞의 꺼내기 단추
  function sfc(id, o){
    const s = o.scale || 1, X = o.x, Y = o.y, W = 270 * s, D = 72 * s, H = 34 * s, c = o.c;
    let g = defs(id, c) + shadow(id, X + W / 2, Y + D + H + 6 * s, W / 2 + 16) + box(id, X, Y, W, D, H, `url(#tp${id})`, `url(#fr${id})`, 12 * s);
    // 윗면 가운데 솟은 판(진회색 테두리) + 롬팩 틈
    const sx = X + W * .3, sw = W * .4, sy = Y + D * .38;
    g += `<path d="M${sx - 6 * s} ${Y + 8 * s} H${sx + sw + 6 * s} L${sx + sw + 14 * s} ${Y + D - 8 * s} H${sx - 14 * s}Z" fill="url(#dk${id})" opacity=".55"/>`;
    g += `<rect x="${sx}" y="${sy - 4 * s}" width="${sw}" height="${10 * s}" rx="${2 * s}" fill="#1a1b1e"/><rect x="${sx + 3 * s}" y="${sy - 1 * s}" width="${sw - 6 * s}" height="${3 * s}" fill="#000"/>`;
    g += `<path d="M${sx} ${sy + 6 * s} H${sx + sw}" stroke="#fff6" stroke-width="1"/>`;
    // POWER(왼쪽)·RESET(오른쪽) 미끄럼 스위치
    g += slider(X + W * .12, Y + D * .42, 34 * s, true, c.sw, "POWER", s);
    g += slider(X + W * .74, Y + D * .42, 34 * s, false, c.sw, "RESET", s);
    // 꺼내기(EJECT) 단추 — 앞쪽 가운데
    g += `<rect x="${X + W / 2 - 16 * s}" y="${Y + D - 13 * s}" width="${32 * s}" height="${9 * s}" rx="${3 * s}" fill="${c.ej}" stroke="#0004"/><text x="${X + W / 2}" y="${Y + D - 6.6 * s}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="${4.6 * s}" fill="#fff">EJECT</text>`;
    // 로고: 네 색 점 + SUPER Famicom
    g += dots(X + W * .1, Y + 12 * s, 2.3 * s);
    g += `<text x="${X + W * .1 + 12 * s}" y="${Y + 16 * s}" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="${8.5 * s}" fill="#5a5b62">${o.logo || "SUPER Famicom"}</text>`;
    // 앞면: 패드 단자 둘 + 전원 불빛
    g += port(X + W * .2, Y + D + H * .5, s) + port(X + W * .34, Y + D + H * .5, s);
    g += `<text x="${X + W * .27}" y="${Y + D + H * .5 + 12 * s}" text-anchor="middle" font-family="Arial" font-size="${4 * s}" fill="#666">CONTROLLER 1 · 2</text>`;
    g += `<circle cx="${X + W * .1}" cy="${Y + D + H * .45}" r="${2.4 * s}" fill="#ff3b2f"><animate attributeName="opacity" values="1;.6;1" dur="2.6s" repeatCount="indefinite"/></circle>`;
    g += `<text x="${X + W * .88}" y="${Y + D + H * .6}" text-anchor="end" font-family="Arial" font-weight="700" font-size="${5.5 * s}" fill="#777" letter-spacing="1">Nintendo</text>`;
    g += `<rect x="${X}" y="${Y + D}" width="${W}" height="${H}" fill="url(#sh${id})" opacity=".6"/>`;
    return {g, slot: {x: sx + 4 * s, y: sy, w: sw - 8 * s}};
  }
  // 슈퍼 패미컴 주니어(SHVC-101): 작고 둥근 몸, 꺼내기 단추 없음, POWER 만 미끄럼
  function jr(id, o){
    const X = 100, Y = 46, W = 200, D = 62, H = 26, c = o.c;
    let g = defs(id, c) + shadow(id, X + W / 2, Y + D + H + 6, W / 2 + 14) + box(id, X, Y, W, D, H, `url(#tp${id})`, `url(#fr${id})`, 18);
    const sx = X + W * .28, sw = W * .44, sy = Y + D * .4;
    g += `<rect x="${sx}" y="${sy - 4}" width="${sw}" height="${10}" rx="3" fill="#1a1b1e"/><rect x="${sx + 3}" y="${sy - 1}" width="${sw - 6}" height="3" fill="#000"/>`;
    g += slider(X + W * .07, Y + D * .42, 30, true, c.sw, "POWER", 1);
    g += `<rect x="${X + W * .78}" y="${Y + D * .4}" width="22" height="9" rx="4" fill="${c.sw}"/><text x="${X + W * .78 + 11}" y="${Y + D * .4 + 19}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5" fill="#555">RESET</text>`;
    g += dots(X + W * .32, Y + 11, 2.1) + `<text x="${X + W * .32 + 11}" y="${Y + 15}" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="7.5" fill="#5a5b62">SUPER Famicom</text>`;
    g += port(X + W * .3, Y + D + H * .5, 1) + port(X + W * .46, Y + D + H * .5, 1);
    g += `<circle cx="${X + W * .14}" cy="${Y + D + H * .5}" r="2.2" fill="#ff3b2f"/>`;
    return {g, slot: {x: sx + 4, y: sy, w: sw - 8}};
  }
  const LOOK = {
    sfc: {top1: "#e2e2e5", top2: "#c9c9ce", fr1: "#c4c4c9", fr2: "#96969d", dk1: "#7c7d84", dk2: "#5a5b61", sw: "#6a6b72", ej: "#7a7b82"},
  };

  function consoleSvg(kind){
    const id = "c" + (++uid);
    let r;
    if (kind === "jr") r = jr(id, {c: LOOK.sfc});
    else if (kind === "mini") r = sfc(id, {x: 133, y: 74, scale: .5, c: LOOK.sfc, logo: "SUPER Famicom"});
    else r = sfc(id, {x: 65, y: 34, c: LOOK.sfc});
    return {svg: `<svg viewBox="0 0 400 170" width="400" height="170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${r.g}</svg>`, slot: r.slot};
  }

  // 슈퍼 패미컴 패드: 개뼈다귀 모양, 십자키, A(빨강)·B(노랑)·X(파랑)·Y(초록), SELECT·START, L·R
  function padSvg(){
    return `<svg viewBox="0 0 170 80" width="170" height="80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs><linearGradient id="spb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6e6ea"/><stop offset="1" stop-color="#a9a9b0"/></linearGradient>
      <radialGradient id="spg" cx=".5" cy=".5"><stop offset="0" stop-color="#b8b8be"/><stop offset="1" stop-color="#8d8d94"/></radialGradient></defs>
      <ellipse cx="85" cy="74" rx="78" ry="6" fill="#000" opacity=".4"/>
      <path d="M22 18 Q10 18 8 26" stroke="#7a7a80" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M148 18 Q160 18 162 26" stroke="#7a7a80" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M40 12 H130 A30 30 0 0 1 130 70 Q85 62 40 70 A30 30 0 0 1 40 12Z" fill="url(#spb)" stroke="#8a8a90"/>
      <circle cx="40" cy="41" r="20" fill="url(#spg)" opacity=".6"/><circle cx="130" cy="41" r="21" fill="#7b7b83" opacity=".55"/>
      <path d="M36 28h8v9h9v8h-9v9h-8v-9h-9v-8h9z" fill="#2b2b2f"/><circle cx="40" cy="41" r="2.4" fill="#444"/>
      <rect x="70" y="44" width="11" height="4" rx="2" fill="#555" transform="rotate(-25 75 46)"/><rect x="88" y="44" width="11" height="4" rx="2" fill="#555" transform="rotate(-25 93 46)"/>
      <text x="76" y="55" text-anchor="middle" font-family="Arial" font-size="4" fill="#666">SELECT</text><text x="95" y="55" text-anchor="middle" font-family="Arial" font-size="4" fill="#666">START</text>
      <circle cx="130" cy="28" r="6.5" fill="#0072ce"/><circle cx="117" cy="41" r="6.5" fill="#00a651"/><circle cx="143" cy="41" r="6.5" fill="#e4002b"/><circle cx="130" cy="54" r="6.5" fill="#f7b500"/>
      <g font-family="Arial" font-weight="700" font-size="5" fill="#fff" text-anchor="middle"><text x="130" y="30">X</text><text x="117" y="43">Y</text><text x="143" y="43">A</text><text x="130" y="56">B</text></g>
      <path d="M38 12 Q52 7 66 12" stroke="#8d8d94" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M104 12 Q118 7 132 12" stroke="#8d8d94" stroke-width="4" fill="none" stroke-linecap="round"/>
      <text x="85" y="26" text-anchor="middle" font-family="Arial Black,Arial" font-style="italic" font-weight="900" font-size="6" fill="#666">SUPER Famicom</text>
      ${LOGO.map((c, i) => `<circle cx="${73 + i * 8}" cy="32" r="1.8" fill="${c}"/>`).join("")}
    </svg>`;
  }

  // 방 소품(바닥·벽에 놓이는 물건). art = 그해 게임 상자 그림 주소(잡지 표지·설명서에 씀)
  const SV = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
  function prop(k, art){
    const id = "p" + (++uid);
    if (k === "trans") return SV(110, 76, `<defs><linearGradient id="t${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d939b"/><stop offset="1" stop-color="#3c4046"/></linearGradient></defs>
      <ellipse cx="55" cy="72" rx="52" ry="5" fill="#000" opacity=".4"/>
      <path d="M8 14 L22 4 H104 L104 60 L90 70 H8Z" fill="#2e3136"/><path d="M22 4 H104 L90 14 H8Z" fill="#a9aeb6"/>
      <rect x="8" y="14" width="82" height="56" rx="2" fill="url(#t${id})"/>
      <rect x="14" y="19" width="70" height="17" rx="2" fill="#f3efe2"/>
      <text x="49" y="27" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="7" fill="#222">다운 트랜스</text>
      <text x="49" y="34" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5.6" fill="#c22">220V → 100V · 300W</text>
      <rect x="16" y="44" width="26" height="18" rx="3" fill="#e9e6dc" stroke="#555"/><rect x="22" y="49" width="3" height="8" fill="#222"/><rect x="33" y="49" width="3" height="8" fill="#222"/>
      <circle cx="76" cy="53" r="3.2" fill="#ff5a3a"><animate attributeName="opacity" values="1;.6;1" dur="3s" repeatCount="indefinite"/></circle>
      <path d="M90 60 C100 66 104 72 108 74" stroke="#111" stroke-width="3" fill="none"/>`);
    if (k === "mag") return SV(140, 100, `<rect x="4" y="5" width="134" height="95" fill="#000" opacity=".35"/>
      <rect x="0" y="0" width="134" height="95" fill="#fff"/>
      ${art ? `<image href="${art}" x="0" y="18" width="134" height="77" preserveAspectRatio="xMidYMid slice"/>` : `<rect x="0" y="18" width="134" height="77" fill="#335"/>`}
      <rect x="0" y="0" width="134" height="20" fill="#1c3f94"/>
      <text x="6" y="15" font-family="Black Han Sans,Noto Sans KR" font-size="14" fill="#fff">게임 챔프</text><text x="128" y="14" text-anchor="end" font-family="Arial" font-weight="700" font-size="6" fill="#ffe14d">12월호</text>
      <rect x="4" y="24" width="82" height="12" fill="#ffe14d"/><text x="7" y="33" font-family="Noto Sans KR,Arial" font-weight="700" font-size="7.5" fill="#a00">슈퍼 패미컴 신작 대공개</text>
      <rect x="4" y="74" width="80" height="16" fill="#000a"/><text x="7" y="85" font-family="Noto Sans KR,Arial" font-weight="700" font-size="7" fill="#fff">완전 공략 · 비밀 기술표</text>
      ${Array.from({length: 12}, (_, i) => `<rect x="${104 + i * 2}" y="80" width="${i % 3 ? 1 : 1.6}" height="11" fill="#111"/>`).join("")}<rect x="102" y="78" width="28" height="15" fill="none" stroke="#fff"/>`);
    if (k === "manual") return SV(100, 70, `<rect x="3" y="4" width="96" height="66" fill="#000" opacity=".3"/>
      <rect x="0" y="0" width="96" height="66" fill="#fbf8ef"/>
      ${art ? `<image href="${art}" x="4" y="4" width="88" height="40" preserveAspectRatio="xMidYMid slice"/>` : ""}
      <rect x="4" y="44" width="88" height="2" fill="#5a5b62"/>
      <text x="48" y="56" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#222">取扱説明書</text>
      ${LOGO.map((c, i) => `<circle cx="${8 + i * 5}" cy="62" r="1.8" fill="${c}"/>`).join("")}<text x="90" y="64" text-anchor="end" font-family="Arial" font-weight="700" font-size="5" fill="#555">SUPER Famicom</text>`);
    if (k === "tap") return SV(130, 72, `<ellipse cx="65" cy="68" rx="60" ry="5" fill="#000" opacity=".4"/>
      <path d="M8 22 L20 10 H122 V50 L110 62 H8Z" fill="#8f9097"/><path d="M20 10 H122 L110 22 H8Z" fill="#d5d5da"/><rect x="8" y="22" width="102" height="40" rx="3" fill="#bdbdc3"/>
      ${[0, 1, 2, 3].map(i => `<rect x="${14 + i * 24}" y="34" width="18" height="10" rx="3" fill="#2a2b2f"/><text x="${23 + i * 24}" y="53" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5" fill="#555">${i + 2}</text>`).join("")}
      <text x="60" y="30" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="6" fill="#444">SUPER MULTITAP</text>
      <path d="M110 40 C124 40 128 52 126 66" stroke="#555" stroke-width="3" fill="none"/>`);
    if (k === "mouse") return SV(110, 70, `<ellipse cx="56" cy="64" rx="52" ry="6" fill="#000" opacity=".35"/>
      <rect x="4" y="22" width="102" height="44" rx="4" fill="#3a5ca8"/><text x="10" y="60" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="6" fill="#fff8">MARIO PAINT</text>
      <path d="M40 14 C40 2 70 2 70 14 V40 C70 52 40 52 40 40Z" fill="#e2e2e6" stroke="#9a9aa0"/><path d="M55 4 V22 M40 22 H70" stroke="#9a9aa0" stroke-width="1.2"/>
      <path d="M55 4 C55 -6 30 -2 18 6" stroke="#666" stroke-width="2.2" fill="none"/>`);
    if (k === "sgb") return SV(84, 80, `<ellipse cx="42" cy="76" rx="38" ry="4" fill="#000" opacity=".35"/>
      <path d="M6 6 Q6 0 14 0 H70 Q78 0 78 6 V70 H6Z" fill="#c9c9ce"/><rect x="6" y="54" width="72" height="16" fill="#a9a9b0"/>
      <rect x="18" y="6" width="48" height="40" rx="3" fill="#f2f2f4" stroke="#999"/><rect x="24" y="12" width="36" height="20" fill="#8a9b2a"/>
      <text x="42" y="40" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="6.5" fill="#c22">SUPER GAME BOY</text>
      ${LOGO.map((c, i) => `<circle cx="${30 + i * 8}" cy="62" r="2" fill="${c}"/>`).join("")}`);
    if (k === "scope") return SV(150, 70, `<ellipse cx="75" cy="66" rx="70" ry="5" fill="#000" opacity=".35"/>
      <rect x="10" y="20" width="120" height="22" rx="10" fill="#3a3b40"/><rect x="118" y="16" width="26" height="30" rx="6" fill="#1d1e22"/><circle cx="131" cy="31" r="9" fill="#111" stroke="#666"/>
      <rect x="40" y="40" width="18" height="24" rx="4" fill="#2a2b2f"/><rect x="80" y="40" width="14" height="20" rx="4" fill="#2a2b2f"/>
      <rect x="22" y="8" width="40" height="14" rx="4" fill="#55575e"/><circle cx="30" cy="15" r="4" fill="#e4002b"/>
      <text x="70" y="35" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="7" fill="#ddd">SUPER SCOPE</text>`);
    if (k === "adapter") return SV(90, 60, `<ellipse cx="45" cy="56" rx="42" ry="4" fill="#000" opacity=".35"/>
      <path d="M6 18 L16 8 H86 V40 L76 50 H6Z" fill="#2a2b30"/><path d="M16 8 H86 L76 18 H6Z" fill="#55575e"/><rect x="6" y="18" width="70" height="32" rx="2" fill="#3c3d43"/>
      <rect x="22" y="10" width="50" height="5" rx="1" fill="#000"/>
      <text x="41" y="32" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="7" fill="#ffe14d">변환 어댑터</text>
      <text x="41" y="42" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5" fill="#ccc">SNES · 슈퍼컴보이 팩</text>`);
    if (k === "sfmem") return SV(80, 70, `<rect x="4" y="6" width="74" height="64" rx="4" fill="#000" opacity=".35"/>
      <path d="M0 8 Q0 0 8 0 H64 Q72 0 72 8 V62 H0Z" fill="#c9c9ce"/><rect x="8" y="8" width="56" height="38" rx="2" fill="#1d3f9a"/>
      <text x="36" y="24" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="7" fill="#fff">SF MEMORY</text>
      <text x="36" y="34" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="5.5" fill="#ffe14d">ニンテンドウパワー</text>
      <text x="36" y="42" text-anchor="middle" font-family="Arial" font-size="4.5" fill="#fff">32Mbit · 편의점에서 다시 쓰기</text>
      <rect x="0" y="54" width="72" height="8" fill="#a9a9b0"/>`);
    return "";
  }

  window.SFC_RENDER = {console: consoleSvg, pad: padSvg, prop};
})();
