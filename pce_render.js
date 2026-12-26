/* 내집 오락실 · PC엔진 — 본체·패드를 실제 기계처럼 그리는 SVG (그림 파일 없이 코드로)
   PCE_RENDER.console(kind) → {svg, slot:{x,y,w}, top:{x,y,w}}  (좌표는 400×170 그림 기준, 1px = 1단위)
   kind: pce(흰색 PC엔진 1987) · core(CoreGrafx 1989) · duo(PC Engine Duo 1991) · duor(Duo-R 1993) · mini(PC Engine mini 2020) */
(() => {
  "use strict";
  let uid = 0;

  // 위에서 비스듬히 본 상자: 윗면(사다리꼴) + 앞면 + 그림자
  function box(id, x, y, w, d, h, c){
    const k = Math.round(d * 0.32);
    return `
    <ellipse cx="${x + w / 2}" cy="${y + d + h + 6}" rx="${w / 2 + 18}" ry="12" fill="#000" opacity=".45" filter="url(#bl${id})"/>
    <path d="M${x + 4} ${y + d} L${x + w - 4} ${y + d} Q${x + w} ${y + d} ${x + w} ${y + d + 4} L${x + w} ${y + d + h - 8} Q${x + w} ${y + d + h} ${x + w - 8} ${y + d + h} L${x + 8} ${y + d + h} Q${x} ${y + d + h} ${x} ${y + d + h - 8} L${x} ${y + d + 4} Q${x} ${y + d} ${x + 4} ${y + d}Z" fill="url(#fr${id})"/>
    <path d="M${x + k + 6} ${y} L${x + w - k - 6} ${y} Q${x + w - k} ${y} ${x + w - k + 2} ${y + 3} L${x + w - 1} ${y + d - 3} Q${x + w} ${y + d} ${x + w - 5} ${y + d} L${x + 5} ${y + d} Q${x} ${y + d} ${x + 1} ${y + d - 3} L${x + k - 2} ${y + 3} Q${x + k} ${y} ${x + k + 6} ${y}Z" fill="url(#tp${id})"/>
    <path d="M${x + 5} ${y + d + .5} L${x + w - 5} ${y + d + .5}" stroke="${c.edge}" stroke-width="1.6" opacity=".9"/>
    <path d="M${x + 8} ${y + d + h - .5} L${x + w - 8} ${y + d + h - .5}" stroke="#000" stroke-width="1" opacity=".35"/>`;
  }
  function defs(id, c){
    return `<defs>
      <linearGradient id="tp${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.top1}"/><stop offset="1" stop-color="${c.top2}"/></linearGradient>
      <linearGradient id="fr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.fr1}"/><stop offset="1" stop-color="${c.fr2}"/></linearGradient>
      <linearGradient id="sh${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".45" stop-color="#fff" stop-opacity=".22"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <radialGradient id="pt${id}"><stop offset="0" stop-color="#333"/><stop offset="1" stop-color="#050505"/></radialGradient>
      <filter id="bl${id}" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
    </defs>`;
  }
  // 줄무늬 통풍구
  const vents = (x, y, n, len, gap, col) => Array.from({length: n}, (_, i) => `<path d="M${x} ${y + i * gap} h${len}" stroke="${col}" stroke-width="2" stroke-linecap="round"/>`).join("");
  // 패드 단자(8핀 DIN)
  const port = (cx, cy, r, id) => `<circle cx="${cx}" cy="${cy}" r="${r + 2}" fill="#000" opacity=".25"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#pt${id})" stroke="#888" stroke-width="1"/>` +
    Array.from({length: 8}, (_, i) => { const a = Math.PI * (0.15 + i * 0.1) ; return `<circle cx="${(cx + Math.cos(a + Math.PI) * r * .55).toFixed(1)}" cy="${(cy - Math.sin(a) * r * .55 + r * .2).toFixed(1)}" r=".9" fill="#c9a24a"/>`; }).join("");
  // HuCard 꽂는 틈
  const slot = (x, y, w, dark) => `<rect x="${x - 3}" y="${y - 3}" width="${w + 6}" height="12" rx="4" fill="${dark ? "#000" : "#9a9a92"}" opacity=".55"/><rect x="${x}" y="${y}" width="${w}" height="6" rx="2.5" fill="#050505"/><rect x="${x + 2}" y="${y + 4.5}" width="${w - 4}" height="1" fill="#555"/>`;

  function pce(id, o){
    const s = o.scale || 1, X = o.x, Y = o.y, W = 280 * s, D = 62 * s, H = 40 * s, k = Math.round(D * 0.32);
    const c = o.c;
    const sl = {x: X + 44 * s, y: Y + D + 12 * s, w: 172 * s};
    let g = defs(id, c) + box(id, X, Y, W, D, H, c);
    // 윗면: 뒤쪽 통풍구, 앞쪽 전원 스위치 레일과 손잡이
    g += vents(X + W * .56, Y + 9 * s, 6, W * .34, 5.5 * s, c.vent);
    g += `<path d="M${X + 14 * s} ${Y + D - 17 * s} L${X + W - 14 * s} ${Y + D - 17 * s} L${X + W - 8 * s} ${Y + D - 4 * s} L${X + 8 * s} ${Y + D - 4 * s}Z" fill="${c.rail}"/>`;
    g += `<rect x="${X + 22 * s}" y="${Y + D - 15 * s}" width="${46 * s}" height="${10 * s}" rx="${2 * s}" fill="${c.knob}" stroke="#0004"/>` + vents(X + 30 * s, Y + D - 12.5 * s, 3, 30 * s, 2.6 * s, "#0003");
    g += `<text x="${X + 76 * s}" y="${Y + D - 7.5 * s}" font-family="Arial" font-weight="700" font-size="${6 * s}" fill="${c.ink2}">POWER ◀ OFF · ON ▶</text>`;
    // 로고
    g += `<text x="${X + k + 12 * s}" y="${Y + 26 * s}" font-family="Arial Black,Arial" font-style="italic" font-weight="900" font-size="${17 * s}" fill="${c.logo}" letter-spacing="-.5">${o.logo || "PC Engine"}</text>`;
    if (o.logo2) g += `<text x="${X + k + 13 * s}" y="${Y + 36 * s}" font-family="Arial" font-weight="700" font-size="${6.5 * s}" fill="${c.ink2}" letter-spacing="1">${o.logo2}</text>`;
    if (o.stripe) g += `<rect x="${X + k + 12 * s}" y="${Y + 30 * s}" width="${110 * s}" height="${2 * s}" fill="${o.stripe}"/>`;
    g += `<text x="${X + W - 70 * s}" y="${Y + D - 22 * s}" font-family="Arial Black,Arial" font-weight="900" font-size="${9 * s}" fill="${c.nec}" letter-spacing="1">NEC</text>`;
    // 앞면: HuCard 틈, 패드 단자
    g += slot(sl.x, sl.y, sl.w, c.dark);
    g += `<text x="${sl.x}" y="${sl.y + 22 * s}" font-family="Arial" font-weight="700" font-size="${5.5 * s}" fill="${c.ink2}" letter-spacing="1">HuCARD ▲</text>`;
    g += port(X + W - 38 * s, Y + D + 20 * s, 8 * s, id);
    g += `<text x="${X + W - 54 * s}" y="${Y + D + 36 * s}" font-family="Arial" font-size="${4.6 * s}" fill="${c.ink2}">CONTROLLER</text>`;
    g += `<rect x="${X}" y="${Y + D}" width="${W}" height="${H}" fill="url(#sh${id})" opacity=".6"/>`;
    return {g, slot: sl, top: {x: X + W * .32, y: Y + 4 * s, w: W * .36}};
  }

  function duo(id, o){
    const X = 46, Y = 20, W = 308, D = 78, H = 44, c = o.c;
    const sl = {x: X + 30, y: Y + D + 14, w: 150};
    let g = defs(id, c) + box(id, X, Y, W, D, H, c);
    // CD 뚜껑
    const cx = X + W * .63, cy = Y + D * .5;
    g += `<ellipse cx="${cx}" cy="${cy + 2}" rx="96" ry="31" fill="#000" opacity=".3"/>`;
    g += `<ellipse cx="${cx}" cy="${cy}" rx="94" ry="29" fill="${c.lid}" stroke="${c.edge}" stroke-width="1.5"/>`;
    g += `<ellipse cx="${cx}" cy="${cy - 2}" rx="80" ry="22" fill="none" stroke="${c.lidline}" stroke-width="1"/>`;
    g += `<text x="${cx}" y="${cy + 3}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="${c.ink2}" letter-spacing="2">CD-ROM² SYSTEM</text>`;
    g += `<rect x="${cx + 74}" y="${cy + 18}" width="22" height="8" rx="2" fill="${c.knob}"/><text x="${cx + 85}" y="${cy + 24}" text-anchor="middle" font-family="Arial" font-size="5" font-weight="700" fill="#333">OPEN</text>`;
    // 로고
    g += `<text x="${X + 34}" y="${Y + 30}" font-family="Arial" font-style="italic" font-weight="700" font-size="9" fill="${c.ink2}">PC Engine</text>`;
    g += `<text x="${X + 32}" y="${Y + 54}" font-family="Arial Black,Arial" font-style="italic" font-weight="900" font-size="25" fill="${c.logo}">${o.logo}</text>`;
    // 앞면
    g += slot(sl.x, sl.y, sl.w, c.dark);
    g += `<text x="${sl.x}" y="${sl.y + 22}" font-family="Arial" font-weight="700" font-size="5.5" fill="${c.ink2}" letter-spacing="1">HuCARD ▲</text>`;
    g += `<rect x="${X + W - 100}" y="${Y + D + 13}" width="26" height="9" rx="2" fill="${c.knob}"/><text x="${X + W - 87}" y="${Y + D + 30}" text-anchor="middle" font-family="Arial" font-size="4.6" fill="${c.ink2}">POWER</text>`;
    g += `<circle cx="${X + W - 64}" cy="${Y + D + 17}" r="2.5" fill="#3f6"><animate attributeName="opacity" values="1;.55;1" dur="2.4s" repeatCount="indefinite"/></circle>`;
    g += port(X + W - 32, Y + D + 20, 8, id);
    g += `<rect x="${X}" y="${Y + D}" width="${W}" height="${H}" fill="url(#sh${id})" opacity=".5"/>`;
    return {g, slot: sl, top: {x: cx - 52, y: cy - 30, w: 104}};
  }

  const LOOK = {
    pce: {top1: "#ffffff", top2: "#e3e3dc", fr1: "#efefe9", fr2: "#c9c9c0", edge: "#fff", vent: "#c9c9c0", rail: "#b6b6ae", knob: "#8e8e86", ink2: "#6a6a62", logo: "#4a4a4a", nec: "#1c3f94"},
    core: {top1: "#3a3c42", top2: "#202125", fr1: "#26272c", fr2: "#0f1013", edge: "#55585f", vent: "#141518", rail: "#15161a", knob: "#5a5d66", ink2: "#9aa0aa", logo: "#3c8cff", nec: "#cfd6e4", dark: true},
    duo: {top1: "#34353a", top2: "#17181b", fr1: "#202125", fr2: "#0a0a0c", edge: "#4c4f56", lid: "#1d1e22", lidline: "#3a3c42", knob: "#8f939c", ink2: "#a7acb6", logo: "url(#gold)", dark: true},
    duor: {top1: "#fbfaf6", top2: "#dedcd4", fr1: "#ecebe5", fr2: "#c3c1b8", edge: "#fff", lid: "#b9b8b2", lidline: "#d6d5cf", knob: "#8e8d86", ink2: "#6a6a62", logo: "#1e5fbf"},
  };

  function consoleSvg(kind){
    const id = "c" + (++uid);
    let r;
    if (kind === "core") r = pce(id, {x: 60, y: 34, c: LOOK.core, logo: "CoreGrafx", logo2: "PC Engine", stripe: "#3c8cff"});
    else if (kind === "duo") r = duo(id, {c: LOOK.duo, logo: "DUO"});
    else if (kind === "duor") r = duo(id, {c: LOOK.duor, logo: "Duo-R"});
    else if (kind === "mini") r = pce(id, {x: 130, y: 70, scale: .5, c: LOOK.pce, logo: "PC Engine", logo2: "mini"});
    else r = pce(id, {x: 60, y: 34, c: LOOK.pce, logo: "PC Engine", logo2: "HE SYSTEM"});
    const gold = `<defs><linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a0"/><stop offset=".5" stop-color="#c99a2e"/><stop offset="1" stop-color="#fff2c0"/></linearGradient></defs>`;
    return {svg: `<svg viewBox="0 0 400 170" width="400" height="170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${gold}${r.g}</svg>`, slot: r.slot, top: r.top};
  }

  // PC엔진 패드: 방향키, SELECT·RUN, II·I, 연사 스위치
  function padSvg(dark){
    const b = dark ? ["#3a3c42", "#1b1c20"] : ["#f4f4ef", "#c9c9c0"], f = dark ? "#0e0f12" : "#2a2b2f";
    return `<svg viewBox="0 0 170 80" width="170" height="80" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs><linearGradient id="pb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${b[0]}"/><stop offset="1" stop-color="${b[1]}"/></linearGradient>
      <radialGradient id="pr" cx=".35" cy=".35"><stop offset="0" stop-color="#ff7a7a"/><stop offset="1" stop-color="#8a0a0a"/></radialGradient></defs>
      <ellipse cx="85" cy="72" rx="80" ry="8" fill="#000" opacity=".4"/>
      <rect x="6" y="8" width="158" height="60" rx="16" fill="url(#pb)"/>
      <rect x="12" y="13" width="146" height="50" rx="12" fill="${f}"/>
      <path d="M33 25h10v10h10v10h-10v10h-10v-10h-10v-10h10z" fill="#1a1a1a" stroke="#555" stroke-width="1"/>
      <circle cx="38" cy="40" r="3" fill="#333"/>
      <rect x="66" y="44" width="14" height="5" rx="2.5" fill="#777"/><rect x="86" y="44" width="14" height="5" rx="2.5" fill="#777"/>
      <text x="73" y="56" text-anchor="middle" font-family="Arial" font-size="4.5" fill="#aaa">SELECT</text><text x="93" y="56" text-anchor="middle" font-family="Arial" font-size="4.5" fill="#aaa">RUN</text>
      <rect x="112" y="19" width="10" height="6" rx="1" fill="#555"/><rect x="134" y="19" width="10" height="6" rx="1" fill="#555"/>
      <rect x="112" y="19" width="5" height="6" fill="#bbb"/><rect x="139" y="19" width="5" height="6" fill="#bbb"/>
      <text x="128" y="32" text-anchor="middle" font-family="Arial" font-size="4.5" fill="#aaa">TURBO</text>
      <circle cx="117" cy="45" r="8" fill="url(#pr)" stroke="#000" stroke-opacity=".5"/><circle cx="139" cy="41" r="8" fill="url(#pr)" stroke="#000" stroke-opacity=".5"/>
      <text x="117" y="60" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5" fill="#ccc">II</text><text x="139" y="56" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5" fill="#ccc">I</text>
      <text x="85" y="24" text-anchor="middle" font-family="Arial" font-style="italic" font-weight="700" font-size="7" fill="#bbb">PC Engine</text>
    </svg>`;
  }

  // 방 소품(바닥·벽에 놓이는 물건). art = 그해 게임 상자 그림 주소(잡지 표지·설명서에 씀)
  const SV = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
  const contacts = (x, y, w, n) => Array.from({length: n}, (_, i) => `<rect x="${(x + i * w / n).toFixed(1)}" y="${y}" width="${(w / n * .6).toFixed(1)}" height="6" fill="#d9b44a"/>`).join("");
  function prop(k, art){
    const id = "p" + (++uid);
    if (k === "trans") return SV(110, 76, `<defs><linearGradient id="t${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d939b"/><stop offset="1" stop-color="#3c4046"/></linearGradient></defs>
      <ellipse cx="55" cy="72" rx="52" ry="5" fill="#000" opacity=".4"/>
      <path d="M8 14 L22 4 H104 L104 60 L90 70 H8Z" fill="#2e3136"/><path d="M22 4 H104 L90 14 H8Z" fill="#a9aeb6"/>
      <rect x="8" y="14" width="82" height="56" rx="2" fill="url(#t${id})"/>
      ${Array.from({length: 6}, (_, i) => `<rect x="${14 + i * 12}" y="7" width="8" height="2" rx="1" fill="#555" transform="skewX(-50)"/>`).join("")}
      <rect x="14" y="19" width="70" height="17" rx="2" fill="#f3efe2"/>
      <text x="49" y="27" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="7" fill="#222">다운 트랜스</text>
      <text x="49" y="34" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5.6" fill="#c22">220V → 110V · 300W</text>
      <rect x="16" y="44" width="26" height="18" rx="3" fill="#e9e6dc" stroke="#555"/><rect x="22" y="49" width="3" height="8" fill="#222"/><rect x="33" y="49" width="3" height="8" fill="#222"/>
      <rect x="52" y="46" width="12" height="14" rx="2" fill="#111"/><rect x="54" y="47" width="8" height="6" rx="1" fill="#d22"/>
      <circle cx="76" cy="53" r="3.2" fill="#ff5a3a"><animate attributeName="opacity" values="1;.6;1" dur="3s" repeatCount="indefinite"/></circle>
      <path d="M90 60 C100 66 104 72 108 74" stroke="#111" stroke-width="3" fill="none"/>`);
    if (k === "cdrom") return SV(120, 78, `<ellipse cx="60" cy="74" rx="56" ry="5" fill="#000" opacity=".4"/>
      <path d="M6 30 L20 16 H114 V58 L100 72 H6Z" fill="#b9b5ab"/><path d="M20 16 H114 L100 30 H6Z" fill="#efece5"/><rect x="6" y="30" width="94" height="42" rx="2" fill="#dcd8cf"/>
      <rect x="12" y="40" width="54" height="5" rx="2" fill="#333"/><text x="12" y="62" font-family="Arial" font-weight="700" font-size="6" fill="#555">INTERFACE UNIT</text>
      <path d="M26 6 L36 0 H110 V18 L100 26 H26Z" fill="#6c6f76"/><path d="M36 0 H110 L100 8 H26Z" fill="#9a9ea6"/>
      <ellipse cx="68" cy="5" rx="26" ry="4" fill="#4a4d54" stroke="#bbb" stroke-width=".6"/><ellipse cx="68" cy="5" rx="4" ry="1" fill="#ddd"/>
      <text x="30" y="20" font-family="Arial" font-weight="900" font-style="italic" font-size="6.5" fill="#eee">CD-ROM² SYSTEM</text>
      <text x="86" y="66" font-family="Arial Black,Arial" font-weight="900" font-size="7" fill="#1c3f94">NEC</text>`);
    if (k === "syscard") return SV(84, 54, `<rect x="2" y="4" width="80" height="48" rx="4" fill="#000" opacity=".35"/>
      <rect x="0" y="0" width="80" height="48" rx="4" fill="#f4f4ef"/><rect x="4" y="3" width="72" height="34" rx="2" fill="#ff8a1e"/>
      <path d="M4 3 h72 v12 L4 30Z" fill="#ffb24e" opacity=".6"/>
      <text x="40" y="16" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="7.5" fill="#fff">SUPER</text>
      <text x="40" y="25" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5.5" fill="#fff">SYSTEM CARD</text>
      <text x="40" y="33" text-anchor="middle" font-family="Arial" font-size="4.5" fill="#fff">CD-ROM² · Ver.3.0</text>
      <text x="6" y="44" font-family="Arial" font-style="italic" font-weight="900" font-size="5.5" fill="#c22">HuCARD</text><text x="74" y="44" text-anchor="end" font-family="Arial" font-weight="900" font-size="5" fill="#1c3f94">NEC</text>
      ${contacts(4, 47, 72, 19)}`);
    if (k === "acard") return SV(120, 66, `<rect x="3" y="5" width="114" height="60" rx="5" fill="#000" opacity=".4"/>
      <rect x="0" y="0" width="114" height="58" rx="5" fill="#1a1a1c"/><rect x="5" y="4" width="104" height="40" rx="3" fill="#2a0c0c"/>
      <path d="M5 30 L109 12 V44 H5Z" fill="#c4161e"/><path d="M5 36 L109 20 V24 L5 40Z" fill="#f2c14e"/>
      <text x="12" y="20" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="11" fill="#fff">ARCADE</text>
      <text x="76" y="20" font-family="Arial" font-weight="700" font-size="8" fill="#f2c14e">CARD</text>
      <text x="100" y="40" text-anchor="end" font-family="Arial" font-weight="700" font-size="5.5" fill="#fff">RAM 2MB · DUO</text>
      <text x="8" y="53" font-family="Arial" font-weight="900" font-size="5.5" fill="#bbb">NEC HOME ELECTRONICS</text>
      ${contacts(10, 57, 94, 24)}`);
    if (k === "mag") return SV(140, 100, `<rect x="4" y="5" width="134" height="95" fill="#000" opacity=".35"/>
      <rect x="0" y="0" width="134" height="95" fill="#fff"/>
      ${art ? `<image href="${art}" x="0" y="18" width="134" height="77" preserveAspectRatio="xMidYMid slice"/>` : `<rect x="0" y="18" width="134" height="77" fill="#335"/>`}
      <rect x="0" y="0" width="134" height="20" fill="#d6262f"/>
      <text x="6" y="15" font-family="Black Han Sans,Noto Sans KR" font-size="14" fill="#fff">게임 매거진</text><text x="128" y="14" text-anchor="end" font-family="Arial" font-weight="700" font-size="6" fill="#ffe14d">7월호</text>
      <rect x="4" y="24" width="68" height="12" fill="#ffe14d"/><text x="7" y="33" font-family="Noto Sans KR,Arial" font-weight="700" font-size="7.5" fill="#a00">PC엔진 신작 총정리</text>
      <rect x="4" y="74" width="80" height="16" fill="#000a"/><text x="7" y="85" font-family="Noto Sans KR,Arial" font-weight="700" font-size="7" fill="#fff">CD-ROM² 특집 · 공략 32쪽</text>
      ${Array.from({length: 12}, (_, i) => `<rect x="${104 + i * 2}" y="80" width="${i % 3 ? 1 : 1.6}" height="11" fill="#111"/>`).join("")}<rect x="102" y="78" width="28" height="15" fill="none" stroke="#fff"/>`);
    if (k === "manual") return SV(100, 70, `<rect x="3" y="4" width="96" height="66" fill="#000" opacity=".3"/>
      <rect x="0" y="0" width="96" height="66" fill="#fbf8ef"/>
      ${art ? `<image href="${art}" x="4" y="4" width="88" height="40" preserveAspectRatio="xMidYMid slice"/>` : ""}
      <rect x="4" y="44" width="88" height="2" fill="#c22"/>
      <text x="48" y="56" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#222">取扱説明書</text>
      <text x="6" y="64" font-family="Arial" font-style="italic" font-weight="900" font-size="5.5" fill="#c22">HuCARD</text><text x="90" y="64" text-anchor="end" font-family="Arial" font-weight="700" font-size="5" fill="#555">HUDSON SOFT</text>`);
    if (k === "ycable") return SV(120, 80, `<path d="M6 70 C 20 40, 60 78, 70 50 S 96 20, 86 14" stroke="#141414" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <path d="M6 70 l-4 3" stroke="#ccc" stroke-width="2.4"/><rect x="2" y="66" width="12" height="7" rx="2" fill="#2a2a2a" transform="rotate(-30 8 70)"/>
      <path d="M86 14 C 96 10, 104 10, 108 12 M86 14 C 98 18, 104 24, 108 28 M86 14 C 94 26, 100 38, 106 44" stroke="#141414" stroke-width="2.4" fill="none"/>
      ${[["#ffd400", 12], ["#f4f4f4", 28], ["#d11", 44]].map(([c, y]) => `<rect x="106" y="${y - 4}" width="12" height="8" rx="2" fill="${c}" stroke="#0006"/><rect x="117" y="${y - 1.5}" width="3" height="3" fill="#c9a24a"/>`).join("")}
      <rect x="80" y="10" width="10" height="8" rx="2" fill="#1d1d1d"/>`);
    return "";
  }

  window.PCE_RENDER = {console: consoleSvg, pad: padSvg, prop};
})();
