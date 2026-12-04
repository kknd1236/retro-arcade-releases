/* 오락실 입구 · 내집 오락실 진열장 — 각 방의 렌더러(nes·pce·sfc·md·gnw·dos·x68k·gb·gbc·neogeo·ps1·gba·sms·ps2 _render)로 실제 게임기 그림을 그려 넣는다.
   MSX(대우 아이큐2000)·PC엔진·부러웠던 PC 는 인트로 상자와 같은 실물 사진(img/entry/con-*.webp)을 쓴다. ENTRY_MSX(SVG)는 예전 그림으로 남겨 둔다.
   렌더러마다 그라디언트 id 가 c1, c2… 로 겹칠 수 있어 그림마다 id 앞에 머리글자를 붙여 따로 쓴다. */
(() => {
  "use strict";

  // 대우 아이큐2000(CPC-300, MSX2): 검회색 키보드 일체형 · 뒤쪽 카트리지 슬롯에 노란 롬팩 · 앞면 DAEWOO / IQ-2000
  function msx(){
    const X = 40, Y = 52, W = 320, D = 78, H = 20, k = 18;   // 윗면(사다리꼴로 앞쪽이 넓음) · 앞면 높이
    let keys = "";
    const rows = [[14, 0], [14, 6], [13, 10], [12, 14]];
    rows.forEach(([n, off], r) => {
      const y = Y + 30 + r * 10, kw = 15.2, x0 = X + 26 + off + r * 2;
      for (let i = 0; i < n; i++) keys += `<rect x="${(x0 + i * (kw + 2)).toFixed(1)}" y="${y}" width="${kw}" height="8" rx="1.4" fill="url(#mk)" stroke="#0a0a0b" stroke-width=".6"/>`;
    });
    keys += `<rect x="${X + 86}" y="${Y + 70}" width="130" height="7" rx="1.4" fill="url(#mk)" stroke="#0a0a0b" stroke-width=".6"/>`;   // 스페이스
    // 오른쪽 커서 키 · 왼쪽 기능 키 줄
    for (let i = 0; i < 5; i++) keys += `<rect x="${X + 30 + i * 22}" y="${Y + 19}" width="20" height="6" rx="1.2" fill="#8a8c92" stroke="#0a0a0b" stroke-width=".5"/>`;
    keys += `<rect x="${X + 282}" y="${Y + 50}" width="9" height="8" rx="1" fill="#c9cbd0"/><rect x="${X + 272}" y="${Y + 60}" width="9" height="8" rx="1" fill="#c9cbd0"/><rect x="${X + 282}" y="${Y + 60}" width="9" height="8" rx="1" fill="#c9cbd0"/><rect x="${X + 292}" y="${Y + 60}" width="9" height="8" rx="1" fill="#c9cbd0"/>`;
    const g = `<defs>
      <linearGradient id="mt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#55575c"/><stop offset="1" stop-color="#2b2c30"/></linearGradient>
      <linearGradient id="mf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2b2f"/><stop offset="1" stop-color="#121315"/></linearGradient>
      <linearGradient id="mk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3c3d42"/><stop offset="1" stop-color="#1c1d20"/></linearGradient>
      <linearGradient id="mr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd94a"/><stop offset="1" stop-color="#d49a10"/></linearGradient>
    </defs>
    <ellipse cx="200" cy="${Y + D + H + 6}" rx="170" ry="8" fill="#000" opacity=".45"/>
    <!-- 롬팩(뒤쪽 슬롯에 꽂힘) -->
    <rect x="${X + 214}" y="${Y - 26}" width="64" height="34" rx="2" fill="url(#mr)" stroke="#7a5404"/>
    <rect x="${X + 222}" y="${Y - 21}" width="48" height="16" rx="1" fill="#fff6d8"/>
    <text x="${X + 246}" y="${Y - 9.5}" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="7" fill="#c2185b">MSX</text>
    <!-- 윗면 -->
    <path d="M${X + k} ${Y}h${W - 2 * k}l${k} ${D}h${-W}z" fill="url(#mt)" stroke="#0b0b0c"/>
    <rect x="${X + 206}" y="${Y + 4}" width="80" height="6" rx="1.5" fill="#0b0b0c"/>
    <rect x="${X + 30}" y="${Y + 5}" width="60" height="4" rx="1" fill="#1b1c1f"/>
    ${keys}
    <!-- 앞면 -->
    <path d="M${X} ${Y + D}h${W}v${H}q0 3 -3 3h${-W + 6}q-3 0 -3 -3z" fill="url(#mf)" stroke="#0b0b0c"/>
    <text x="${X + 14}" y="${Y + D + 14}" font-family="Arial Black,Arial" font-weight="900" font-size="9" letter-spacing="1" fill="#e6e6e6">DAEWOO</text>
    <text x="${X + W - 14}" y="${Y + D + 14}" text-anchor="end" font-family="Arial" font-weight="700" font-size="8.5" fill="#f2c14e">IQ-2000 <tspan fill="#9fd0ff">MSX2</tspan></text>
    <circle cx="${X + 160}" cy="${Y + D + 10}" r="2" fill="#ff3b2e"/>
    <rect x="${X}" y="${Y + D}" width="${W}" height="1.2" fill="#6a6c72"/>`;
    return `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${g}</svg>`;
  }

  window.ENTRY_MSX = msx;   // 골목길 입구 초안(entry_draft.html)도 같은 그림을 쓴다

  // 그림마다 id·url(#…)·href="#…" 앞에 머리글자를 붙여 서로 겹치지 않게
  const scope = (svg, p) => svg.replace(/\bid="([^"]+)"/g, `id="${p}$1"`).replace(/url\(#([^)]+)\)/g, `url(#${p}$1)`).replace(/href="#([^"]+)"/g, `href="#${p}$1"`);
  // MSX·PC엔진·부러웠던 PC 는 각 방 인트로 상자에 붙은 실물 사진(배경을 오려 낸 webp)을 그대로 진열한다
  const photo = (k, alt) => `<img src="img/entry/con-${k}.webp" alt="${alt}" draggable="false">`;
  const DRAW = {
    msx: () => photo("msx", "대우 아이큐2000(검은 CPC-300E) 사진"),
    nes: () => window.NES_RENDER && NES_RENDER.console("fc").svg,
    pce: () => photo("pce", "PC엔진 본체와 패드 사진"),
    md: () => window.MD_RENDER && MD_RENDER.console("md1").svg,
    sfc: () => window.SFC_RENDER && SFC_RENDER.console("sfc").svg,
    gnw: () => window.GNW_RENDER && GNW_RENDER.showcase(),
    dos: () => photo("dos", "IBM PC 5150 사진"),
    x68k: () => window.X68K_RENDER && X68K_RENDER.showcase("xvi"),
    fmt: () => window.FMT_RENDER && FMT_RENDER.showcase("m1"),
    gb: () => window.GB_RENDER && GB_RENDER.showcase(),
    samsho: () => window.SAMSHO_RENDER && SAMSHO_RENDER.showcase(),
    neogeo: () => window.NEOGEO_RENDER && NEOGEO_RENDER.showcase(),
    ps1: () => window.PS1_RENDER && PS1_RENDER.showcase(),
    saturn: () => window.SATURN_RENDER && SATURN_RENDER.showcase(),
    n64: () => window.N64_RENDER && N64_RENDER.showcase(),
    xbox: () => window.XBOX_RENDER && XBOX_RENDER.showcase(),
    vita: () => window.VITA_RENDER && VITA_RENDER.showcase(),
    tekken: () => window.TEKKEN_RENDER && TEKKEN_RENDER.showcase(),
    "3do": () => window.TDO_RENDER && TDO_RENDER.showcase(),
    gbc: () => window.GBC_RENDER && GBC_RENDER.showcase(),
    wii: () => window.WII_RENDER && WII_RENDER.showcase(),
    gba: () => window.GBA_RENDER && GBA_RENDER.showcase(),
    dc: () => window.DC_RENDER && DC_RENDER.showcase(),
    psp: () => window.PSP_RENDER && PSP_RENDER.showcase(),
    pc98: () => window.PC98_RENDER && PC98_RENDER.showcase("vm"),
    nds: () => window.NDS_RENDER && NDS_RENDER.showcase(),
    sms: () => window.SMS_RENDER && SMS_RENDER.showcase(),
    ps2: () => window.PS2_RENDER && PS2_RENDER.showcase(),
    ps3: () => window.PS3_RENDER && PS3_RENDER.showcase(),
    ngcd: () => window.NGCD_RENDER && NGCD_RENDER.showcase(),
    gc: () => window.GC_RENDER && GC_RENDER.showcase(),
    x360: () => window.X360_RENDER && X360_RENDER.showcase(),
    n3ds: () => window.N3DS_RENDER && N3DS_RENDER.showcase(),
    sf: () => window.SF_RENDER && SF_RENDER.showcase(),
    kof: () => window.KOF_RENDER && KOF_RENDER.showcase(),
    vf: () => window.VF_RENDER && VF_RENDER.showcase(),
    garou: () => window.GAROU_RENDER && GAROU_RENDER.showcase(),
  };
  window.ENTRY_DRAW = DRAW;   // 골목길 입구 초안도 같은 그림을 쓴다
  document.querySelectorAll(".homeWall i[data-con]").forEach(el => {
    const k = el.dataset.con, svg = DRAW[k] && DRAW[k]();
    if (svg) el.innerHTML = scope(svg, "e" + k + "_");   // 크기는 CSS(.homeWall a > i svg / img)가 정한다
  });
})();
