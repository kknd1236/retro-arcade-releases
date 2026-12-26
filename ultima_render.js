/* 내집 오락실 · 울티마 시리즈 방 — 방 안 기계와 소품을 코드로 그리는 SVG (그림 파일 없이)
   ULTIMA_RENDER.console(kind) → {svg, slot:{x,y,w}}  kind: apple2(애플 IIe — 애플 II 방 그림을 빌림) · dos(386 PC — 도스 방 그림) · pc(펜티엄 윈도 PC)
   ULTIMA_RENDER.pad(kind) → 애플 II 조이스틱 · PC 자판(빌림) · ULTIMA_RENDER.prop(k, art) → 소품(울티마 상자 속 물건은 이 파일, 디스켓·잡지·마우스·모뎀은 빌림)
   ULTIMA_RENDER.showcase() → 진열장 그림 */
(() => {
  "use strict";
  const A2 = () => window.APPLE2_RENDER || null, DOS = () => window.DOS_RENDER || null;
  const KIND = {apple2: ["a2", "ee"], dos: ["dos", "386"], pc: ["dos", "pentium"]};
  function console_(kind){
    const [who, k] = KIND[kind] || KIND.apple2, R = who === "a2" ? A2() : DOS();
    return R ? R.console(k) : {svg: "", slot: {x: 150, y: 94, w: 100}};
  }
  function pad(kind){
    const [who, k] = KIND[kind] || KIND.apple2, R = who === "a2" ? A2() : DOS();
    return R ? R.pad(k) : "";
  }
  const img = (art, x, y, w, h) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>` : "";
  // 울티마 상자 속 물건(「feelies」) — 천 지도 · 앙크 · 문스톤 · 펠로십 메달
  const OWN = {
    map: () => `<svg viewBox="0 0 130 100"><path d="M8 14q20 -6 38 0t38 0t38 0v74q-20 6 -38 0t-38 0t-38 0z" fill="#e7d9b4" stroke="#8a7346" stroke-width="2"/>
      <path d="M46 14v74M84 14v74" stroke="#b8a372" stroke-dasharray="3 3"/><path d="M20 40q10 -14 24 -6t20 10q12 -10 22 0t20 -4q6 10 0 20t-18 4q-10 12 -26 6t-22 4q-14 -6 -20 -34z" fill="#9db57a" stroke="#5b6e3c"/>
      <circle cx="62" cy="52" r="3" fill="#a3322a"/><text x="65" y="84" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-size="10" fill="#5a4a2a">Britannia</text></svg>`,
    ankh: () => `<svg viewBox="0 0 110 76"><path d="M18 8q-8 30 30 42" stroke="#c9b06a" stroke-width="1.4" fill="none" stroke-dasharray="1.5 1.5"/>
      <g transform="translate(46 10)"><ellipse cx="14" cy="12" rx="10" ry="12" fill="none" stroke="#d7b75a" stroke-width="5"/><path d="M14 24v34M0 32h28" stroke="#d7b75a" stroke-width="6" stroke-linecap="round"/>
      <path d="M14 24v34" stroke="#fff3b8" stroke-width="1.4" opacity=".7"/></g></svg>`,
    moon: () => `<svg viewBox="0 0 110 76"><ellipse cx="55" cy="62" rx="30" ry="6" fill="#000" opacity=".35"/>
      <path d="M55 10l26 20l-10 30h-32l-10 -30z" fill="#4a2a8a" stroke="#2a1450" stroke-width="2"/><path d="M55 10l-10 22h20zM45 32l-6 28M65 32l6 28" stroke="#b9a2ff" stroke-width="1.2" fill="none" opacity=".8"/>
      <path d="M52 16l-6 12" stroke="#fff" stroke-width="2" opacity=".6"/></svg>`,
    medal: () => `<svg viewBox="0 0 110 76"><path d="M30 4l25 30l25 -30" stroke="#2a2a6a" stroke-width="5" fill="none"/>
      <circle cx="55" cy="46" r="22" fill="#c9a24a" stroke="#7a5a1a" stroke-width="3"/><path d="M55 30l14 24h-28z" fill="none" stroke="#7a5a1a" stroke-width="3"/>
      <text x="55" y="74" text-anchor="middle" font-family="Georgia,serif" font-size="7" fill="#e7d9b4">UNITY · TRUST · WORTHINESS</text></svg>`,
    box: art => `<svg viewBox="0 0 90 115"><rect x="6" y="4" width="78" height="106" rx="2" fill="#2a1a0e" stroke="#c9a24a" stroke-width="2"/>${img(art, 10, 8, 70, 74)}
      <rect x="10" y="84" width="70" height="22" fill="#000" opacity=".55"/><text x="45" y="99" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="13" fill="#e8c766" letter-spacing="2">ULTIMA</text></svg>`,
  };
  function prop(k, art){
    if (OWN[k]) return OWN[k](art);
    if (k === "disks" || k === "copy") return A2() ? A2().prop(k, art) : "";
    return DOS() ? DOS().prop(k, art) : "";
  }
  function showcase(){   // 진열장(400×170): 애플 IIe + 천 지도 + 앙크
    const a = console_("apple2").svg.replace(/^<svg[^>]*>|<\/svg>$/g, "");
    return `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g transform="translate(-14 4) scale(.82)">${a}</g>
      <g transform="translate(272 16) scale(.92)">${OWN.map().replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g><g transform="translate(300 96) scale(.7)">${OWN.ankh().replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g></svg>`;
  }
  window.ULTIMA_RENDER = {console: console_, pad, prop, showcase};
})();
