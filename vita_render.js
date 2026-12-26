/* 내집 오락실 · PS Vita(플레이스테이션 비타) — 기계·소품을 실물처럼 그리는 SVG (그림 파일 없이 코드로)
   이 방도 게임보이 어드밴스 방처럼 TV 대신 커다란 비타(CSS, vita.html 의 .tv)가 화면이다. 가로로 넓은 5인치 16:9 화면.
   VITA_RENDER.console(kind) → {svg, slot:{x,y,w}}  (400×170, .machine 이 큰 비타 윗변에 겹쳐 놓임 — 게임 카드 틈만 그린다)
   VITA_RENDER.hand(kind, art) → 실물 비율의 작은 비타(진열장·인트로용, 200×130)
   kind: oled(2011 PCH-1000 · 5인치 OLED · 반짝이는 검정) · slim(2013 PCH-2000 · 얇아진 LCD · 둥근 몸) */
(() => {
  "use strict";
  let uid = 0;
  const BODY = {oled: ["#2a2b31", "#07070a"], slim: ["#33343a", "#141519"]};
  const strip = s => s.replace(/^<svg[^>]*>|<\/svg>$/g, "");

  // 윗변의 게임 카드 틈 — 400×170 의 아래쪽(커다란 비타 윗변에 닿는 곳)
  function console_(kind){
    const [, b] = BODY[kind] || BODY.oled;
    return {svg: `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M150 160h100v10h-100z" fill="${b}"/><rect x="164" y="160" width="72" height="6" rx="2" fill="#000"/><rect x="168" y="162" width="64" height="2" fill="#2a2b30"/>
      <text x="200" y="156" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" letter-spacing="2" fill="#0006">GAME CARD</text></svg>`,
      slot: {x: 170, y: 164, w: 60}};
  }

  // 작은 비타 — 200×130 (가로로 긴 몸, 가운데 16:9 화면, 왼쪽 십자·스틱, 오른쪽 △○✕□·스틱)
  function hand(kind, art){
    const id = ++uid, k = BODY[kind] ? kind : "oled", [a, b] = BODY[k];
    const slim = k === "slim";
    const body = slim
      ? `<rect x="6" y="30" width="188" height="78" rx="34" fill="url(#g${id})" stroke="#000"/>`
      : `<path d="M44 30h112q38 0 38 39t-38 39h-112q-38 0 -38 -39t38 -39z" fill="url(#g${id})" stroke="#000"/>`;
    const pad = (x, y, s) => `<path d="M${x - s} ${y - s / 3}h${s * 2 / 3}v${-s * 2 / 3}h${s * 2 / 3}v${s * 2 / 3}h${s * 2 / 3}v${s * 2 / 3}h${-s * 2 / 3}v${s * 2 / 3}h${-s * 2 / 3}v${-s * 2 / 3}h${-s * 2 / 3}z" fill="#3a3b42"/>`;
    const stick = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="#0b0b0d" stroke="#44454c"/><circle cx="${x}" cy="${y}" r="4.6" fill="#26272c"/>`;
    const face = (x, y) => `<g font-family="Arial" font-weight="700" font-size="5.5" text-anchor="middle">
      <circle cx="${x}" cy="${y - 8}" r="4" fill="#1b1c20"/><text x="${x}" y="${y - 6}" fill="#3fc6a0">△</text>
      <circle cx="${x + 8}" cy="${y}" r="4" fill="#1b1c20"/><text x="${x + 8}" y="${y + 2}" fill="#f0556a">○</text>
      <circle cx="${x}" cy="${y + 8}" r="4" fill="#1b1c20"/><text x="${x}" y="${y + 10}" fill="#7aa7ff">✕</text>
      <circle cx="${x - 8}" cy="${y}" r="4" fill="#1b1c20"/><text x="${x - 8}" y="${y + 2}" fill="#e88ad0">□</text></g>`;
    return `<svg viewBox="0 0 200 130" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs><linearGradient id="g${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
        <clipPath id="c${id}"><rect x="54" y="42" width="92" height="52"/></clipPath></defs>
      ${body}<path d="M40 34h120" stroke="#fff2" stroke-width="1.5"/>
      <rect x="50" y="38" width="100" height="60" rx="3" fill="#000"/>
      <rect x="54" y="42" width="92" height="52" fill="${art ? "#000" : "#0d1630"}"/>
      ${art ? `<image href="${art}" x="54" y="42" width="92" height="52" preserveAspectRatio="xMidYMid slice" clip-path="url(#c${id})"/>`
            : `<circle cx="78" cy="60" r="7" fill="#ffb03a" opacity=".9"/><circle cx="100" cy="66" r="7" fill="#4ad1ff" opacity=".9"/><circle cx="122" cy="58" r="7" fill="#ff5fa0" opacity=".9"/>`}
      <path d="M54 42h92l-40 52h-52z" fill="#fff" opacity=".06"/>
      ${pad(28, 54, 8)}${stick(36, 84)}${face(172, 54)}${stick(164, 84)}
      <circle cx="30" cy="100" r="3.2" fill="#1b1c20" stroke="#555"/><rect x="164" y="98" width="8" height="2.6" rx="1.3" fill="#3a3b42"/><rect x="176" y="98" width="8" height="2.6" rx="1.3" fill="#3a3b42"/>
      <circle cx="${slim ? 156 : 154}" cy="44" r="1.6" fill="#16171b" stroke="#3a3b42" stroke-width=".6"/>
      <text x="100" y="104" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5" letter-spacing="1.5" fill="#8a8c93">${slim ? "PS Vita" : "SONY"}</text></svg>`;
  }
  // PS 비타 TV(2013) — 손바닥만 한 하얀 상자, 280×110 안에
  function pstv(){
    return `<svg viewBox="0 0 120 70" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M10 30l50 -18 52 14 -50 20z" fill="#f2f3f5"/><path d="M10 30v14l52 18v-16z" fill="#c9ccd2"/><path d="M62 46v16l50 -20v-16z" fill="#dfe2e7"/>
      <rect x="28" y="38" width="16" height="2" rx="1" fill="#2b6fd6" transform="skewY(19)"/>
      <text x="62" y="30" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5" fill="#9a9da5" transform="rotate(-2 62 30)">PS Vita TV</text></svg>`;
  }
  // 진열장(400×170): PCH-1000(2011)·PCH-2000(2013)·PS 비타 TV(2013)
  function showcase(){
    return `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="200" cy="160" rx="170" ry="8" fill="#000" opacity=".4"/>
      <g transform="translate(-6 20) scale(1.05)">${strip(hand("oled"))}</g>
      <g transform="translate(196 52) scale(.8)">${strip(hand("slim"))}</g>
      <g transform="translate(300 10) scale(.8)">${strip(pstv())}</g></svg>`;
  }
  // 앞에 놓인 다른 비타와 충전 줄 — 240×110
  function pad(kind){
    const other = kind === "slim" ? "oled" : "slim";
    return `<svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg"><g transform="translate(96 6) scale(.68) rotate(8 100 65)">${strip(hand(other))}</g>
      <path d="M8 70q40 -30 70 0t40 -10" stroke="#1b1c20" stroke-width="4" fill="none"/><rect x="2" y="64" width="18" height="12" rx="2" fill="#2a2b30"/><rect x="104" y="54" width="12" height="8" rx="1" fill="#9a9da5"/></svg>`;
  }

  const img = (art, x, y, w, h, extra) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" ${extra || ""}/>` : "";
  function prop(k, art){
    switch (k){
      case "cardcase":   // 게임 카드 케이스(그해 상자 그림) — DVD 보다 훨씬 작은 파란 띠 케이스
        return `<svg viewBox="0 0 100 110"><path d="M14 10l6 -6h66l-6 6z" fill="#cfd3da"/><path d="M80 10l6 -6v92l-6 6z" fill="#9aa0a8"/><rect x="14" y="10" width="66" height="92" rx="3" fill="#e9ecf1"/>${img(art, 17, 22, 60, 77)}<rect x="14" y="10" width="66" height="12" rx="3" fill="#1d4fb8"/><text x="47" y="19" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#fff">PS Vita</text></svg>`;
      case "memcard":    // 비타 전용 메모리 카드 — 비싸기로 이름났다
        return `<svg viewBox="0 0 90 60"><g transform="rotate(-12 45 30)"><rect x="18" y="12" width="34" height="40" rx="3" fill="#1b1c20" stroke="#55575e"/><path d="M42 12h10v8z" fill="#55575e"/><rect x="23" y="18" width="24" height="18" rx="2" fill="#2b6fd6"/><text x="35" y="31" text-anchor="middle" font-family="Arial" font-weight="700" font-size="8" fill="#fff">16GB</text><text x="35" y="46" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.5" fill="#aaa">MEMORY CARD</text></g>
          <g transform="rotate(10 70 30)"><rect x="56" y="16" width="26" height="30" rx="3" fill="#1b1c20" stroke="#55575e"/><rect x="60" y="20" width="18" height="13" rx="2" fill="#5a5c66"/><text x="69" y="29.5" text-anchor="middle" font-family="Arial" font-weight="700" font-size="6" fill="#fff">8GB</text></g></svg>`;
      case "charger":    // 충전기 — PCH-1000 은 전용 단자, PCH-2000 부터 마이크로 USB
        return `<svg viewBox="0 0 110 60"><rect x="8" y="16" width="40" height="34" rx="5" fill="#2a2a2e"/><rect x="18" y="6" width="5" height="12" fill="#bbb"/><rect x="33" y="6" width="5" height="12" fill="#bbb"/><path d="M48 34q30 -20 52 6" stroke="#2a2a2e" stroke-width="4" fill="none"/><rect x="96" y="36" width="10" height="7" rx="1" fill="#777"/><text x="28" y="38" text-anchor="middle" font-family="Arial" font-weight="700" font-size="6" fill="#aaa">USB</text></svg>`;
      case "pstv":       // PS 비타 TV — 비타 게임을 TV 로
        return pstv();
      case "ps4":        // PS4 와 리모트 플레이 — 거실 PS4 게임을 비타 화면으로
        return `<svg viewBox="0 0 140 80"><path d="M8 40l70 -22 56 12 -70 24z" fill="#1b1c20"/><path d="M8 40v10l56 16v-12z" fill="#0b0b0d"/><path d="M64 54v12l70 -24v-12z" fill="#26272c"/><path d="M40 33l32 -10" stroke="#3a7bff" stroke-width="2"/><path d="M36 46l26 8" stroke="#3a7bff" stroke-width="1.4" opacity=".8"/>
          <path d="M96 10q12 -8 24 0M100 15q8 -5 16 0" stroke="#7fb0ff" stroke-width="2" fill="none"/><text x="72" y="76" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#9aa">REMOTE PLAY</text></svg>`;
      case "arcard":     // AR 카드 — 첫 비타 상자에 들어 있던 카드, 뒷면 카메라로 비추면 화면 위로 게임이
        return `<svg viewBox="0 0 100 70">${[0, 1, 2].map(i => `<g transform="translate(${8 + i * 26} ${10 + (i % 2) * 6}) rotate(${-14 + i * 14} 16 22)"><rect width="32" height="44" rx="3" fill="#fff" stroke="#999"/><rect x="4" y="4" width="24" height="24" fill="#111"/><rect x="9" y="9" width="14" height="14" fill="#fff"/><text x="16" y="20" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#111">${["0", "1", "2"][i]}</text><text x="16" y="38" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.5" fill="#2b6fd6">AR CARD</text></g>`).join("")}</svg>`;
      case "subway":     // 지하철 노선도 — 맞은편 자리에서 빛나던 까만 화면
        return `<svg viewBox="0 0 120 80"><rect x="4" y="4" width="112" height="72" rx="3" fill="#f6f6f2" stroke="#999"/>
          <path d="M14 56h30l12 -20h40" stroke="#33a23d" stroke-width="5" fill="none"/><path d="M20 20h40l14 30h34" stroke="#f26b21" stroke-width="5" fill="none"/><path d="M60 10v60" stroke="#0052a4" stroke-width="5"/>
          ${[[44, 56], [56, 36], [96, 36], [60, 20], [74, 50], [60, 64]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="#fff" stroke="#333" stroke-width="1.4"/>`).join("")}
          <text x="100" y="70" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#333">지하철</text></svg>`;
      case "psplus":     // PS 플러스 — 다달이 내려받던 게임
        return `<svg viewBox="0 0 90 60"><g transform="rotate(-8 45 30)"><rect x="10" y="10" width="70" height="42" rx="4" fill="#111"/><rect x="10" y="10" width="70" height="42" rx="4" fill="url(#pp)"/><defs><linearGradient id="pp" x1="0" x2="1"><stop offset="0" stop-color="#f5b800" stop-opacity=".9"/><stop offset=".5" stop-color="#f5b800" stop-opacity="0"/></linearGradient></defs>
          <path d="M26 24h6v-6h6v6h6v6h-6v6h-6v-6h-6z" fill="#f5c400"/><text x="60" y="34" text-anchor="middle" font-family="Arial" font-weight="700" font-size="8" fill="#fff">PS Plus</text>${img(art, 52, 38, 22, 10)}</g></svg>`;
      case "mag":
        return `<svg viewBox="0 0 110 140"><rect x="6" y="6" width="96" height="128" fill="#fffbe6" stroke="#999"/>${img(art, 12, 34, 84, 76)}<rect x="6" y="6" width="96" height="28" fill="#1d4fb8"/>
          <text x="54" y="27" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="16" fill="#fff">게임 잡지</text><text x="54" y="124" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#1d4fb8">PS 비타 특집</text></svg>`;
    }
    return "";
  }

  window.VITA_RENDER = {console: console_, pad, prop, showcase, hand, pstv};
})();
