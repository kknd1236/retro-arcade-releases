/* 내집 오락실 · 킹 오브 파이터즈 방 — 기계 그림 (그림 파일 없이 코드로)
   KOF_RENDER.console(kind) → {svg, slot:{x,y,w}}  (400×170)
   kind: aes(네오지오 — neogeo_render.js 의 그림을 그대로) · aw(세미 아토미스웨이브 기판) · tx(타이토 Type X 오락실 PC 기판) · ps4 · ps5
   pad·prop·showcase 는 네오지오 방의 것을 빌린다(오락실 레버와 A·B·C·D 버튼, 동전·잡지·롬팩 상자·메모리 카드). */
(() => {
  "use strict";
  let uid = 0;
  const NG = () => window.NEOGEO_RENDER;
  const T = (x, y, s, txt, o) => `<text x="${x}" y="${y}" font-family="Arial,Helvetica" font-size="${s}" ${o && /fill=/.test(o) ? "" : 'fill="#d8d8dc"'} ${o || ""}>${txt}</text>`;
  const shadow = (id, cx, cy, rx) => `<defs><filter id="bl${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="6"/></filter></defs><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="9" fill="#000" opacity=".6" filter="url(#bl${id})"/>`;

  // 세미 아토미스웨이브: 녹색 PCB 위에 카트리지(롬 보드)가 꽂힌 납작한 기판
  function aw(id){
    return {slot: {x: 150, y: 78, w: 100}, svg: `${shadow(id, 200, 150, 170)}
      <path d="M30 118 h340 v14 h-340z" fill="#0b0b0d"/>
      <path d="M50 70 h320 l-20 48 h-320 z" fill="#1d5a3a" stroke="#000" stroke-width=".8"/>
      <path d="M60 74 h300" stroke="#fff" stroke-opacity=".2"/>
      <rect x="86" y="86" width="44" height="18" fill="#101113" stroke="#2c2d32"/><text x="108" y="98" font-size="6" fill="#9a9a9a" text-anchor="middle" font-family="Arial">SH-4</text>
      <rect x="140" y="88" width="38" height="14" fill="#101113" stroke="#2c2d32"/><text x="159" y="98" font-size="5" fill="#9a9a9a" text-anchor="middle" font-family="Arial">PowerVR</text>
      <rect x="260" y="86" width="40" height="16" fill="#101113" stroke="#2c2d32"/><text x="280" y="97" font-size="5" fill="#9a9a9a" text-anchor="middle" font-family="Arial">AICA</text>
      <rect x="140" y="52" width="120" height="30" rx="3" fill="#2a2b30" stroke="#000"/><rect x="146" y="58" width="108" height="18" rx="2" fill="#0b0b0d"/>
      ${T(200, 70, 8, "ATOMISWAVE", 'text-anchor="middle" fill="#ff9a2c" letter-spacing="2" font-weight="700"')}
      ${T(200, 134, 7, "SAMMY CORPORATION · ATOMISWAVE", 'text-anchor="middle" fill="#9fa0a6"')}
      ${Array.from({length: 26}, (_, i) => `<rect x="${64 + i * 11}" y="124" width="6" height="6" fill="#d9b25a"/>`).join("")}`};
  }
  // 타이토 Type X² : 오락실 PC 기판 — 검은 철제 상자, 앞에 타이토 로고
  function tx(id){
    return {slot: {x: 150, y: 70, w: 100}, svg: `${shadow(id, 200, 150, 160)}
      <rect x="50" y="64" width="300" height="76" rx="5" fill="#26272c" stroke="#000"/>
      <rect x="50" y="64" width="300" height="10" rx="5" fill="#34353b"/>
      ${Array.from({length: 14}, (_, i) => `<rect x="${64 + i * 6}" y="86" width="3" height="40" rx="1" fill="#0a0a0c"/>`).join("")}
      <rect x="170" y="82" width="150" height="46" rx="3" fill="#101114" stroke="#3a3b42"/>
      ${T(245, 102, 10, "TAITO", 'text-anchor="middle" fill="#ff5a3c" font-weight="700" letter-spacing="2"')}
      ${T(245, 118, 7, "Type X² · NESiCAxLive", 'text-anchor="middle" fill="#b9babe"')}
      <rect x="140" y="56" width="120" height="10" rx="2" fill="#0b0b0d"/><rect x="150" y="58" width="100" height="5" rx="1" fill="#3a3b42"/>
      <circle cx="68" cy="76" r="3" fill="#3f6"/>`};
  }
  // 가정용 PS4(납작한 평행사변형) · PS5(흰 날개 + 검은 중앙)
  function ps4(id){
    return {slot: {x: 150, y: 80, w: 100}, svg: `${shadow(id, 200, 150, 150)}
      <path d="M70 80 h260 l-24 52 h-260 z" fill="#17181c" stroke="#000"/>
      <path d="M70 80 h260" stroke="#3f4046"/>
      <path d="M94 132 h212" stroke="#000" stroke-width="2"/>
      <rect x="170" y="84" width="140" height="3" fill="#0b0b0d"/>${T(200, 112, 9, "PlayStation 4", 'text-anchor="middle" fill="#dcdce2" font-weight="700"')}
      <rect x="320" y="88" width="3" height="20" fill="#2f6df0"/>`};
  }
  function ps5(id){
    return {slot: {x: 150, y: 74, w: 100}, svg: `${shadow(id, 200, 152, 80)}
      <path d="M150 40 q-18 0 -18 18 v78 q0 8 8 8 h12z" fill="#f2f2f5" stroke="#bdbdc4"/>
      <path d="M250 40 q18 0 18 18 v78 q0 8 -8 8 h-12z" fill="#f2f2f5" stroke="#bdbdc4"/>
      <rect x="156" y="36" width="88" height="112" rx="8" fill="#101114" stroke="#000"/>
      <rect x="164" y="44" width="72" height="96" rx="4" fill="#1b1c20"/>
      ${T(200, 98, 10, "PS5", 'text-anchor="middle" fill="#fff" font-weight="700" letter-spacing="2"')}
      <circle cx="200" cy="128" r="3" fill="#2f6df0"/>`};
  }
  const MAP = {aw, tx, ps4, ps5};
  function console_(kind){
    if (!MAP[kind]) return NG().console("aes");
    const id = "kof" + (++uid), r = MAP[kind](id);
    return {svg: `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${r.svg}</svg>`, slot: r.slot};
  }
  window.KOF_RENDER = {
    console: console_,
    pad: kind => NG().pad("aes"),
    prop: (k, art) => NG().prop(k, art),
    showcase: () => NG().showcase(),
  };
})();
