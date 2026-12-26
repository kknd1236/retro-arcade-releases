/* 내집 오락실 · 닌텐도 DS — 기계·소품을 실물처럼 그리는 SVG (그림 파일 없이 코드로)
   이 방도 게임보이 어드밴스 방처럼 TV 대신 활짝 연 커다란 DS(CSS, nds.html 의 .tv)가 화면이다 — 위 화면에 영상, 아래 터치스크린에 상자 그림.
   NDS_RENDER.console(kind) → {svg, slot:{x,y,w}}  (400×170, .machine 이 큰 DS 윗변 뒤에 놓여 카드가 몸 뒤 슬롯-1 로 들어가는 모양)
   NDS_RENDER.hand(kind) → 실물 비율의 작은 DS(진열장·인트로용, 200×130 — 활짝 연 세로 모양)
   kind: ds(2004 처음 DS · 플래티넘 실버) · lite(2006 DS Lite · 크리스털 화이트) · dsi(2008 DSi · 매트 블랙) */
(() => {
  "use strict";
  let uid = 0;
  const BODY = {ds: ["#d3d6dc", "#8f949c"], lite: ["#ffffff", "#d9dce2"], dsi: ["#3a3b40", "#141518"]};
  const LINE = {ds: "#6d727a", lite: "#b9bdc4", dsi: "#000"};
  const BTN = {ds: "#2a2b30", lite: "#e9ebef", dsi: "#2a2b30"};
  const strip = s => s.replace(/^<svg[^>]*>|<\/svg>$/g, "");

  // 윗변 뒤쪽의 카드 슬롯(슬롯-1) — 어드밴스 방과 같은 자리(400×170 의 아래쪽), 카드가 작아 틈도 좁다
  function console_(kind){
    const [, b] = BODY[kind] || BODY.lite;
    return {svg: `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M140 158h120v12h-120z" fill="${b}"/><rect x="158" y="158" width="84" height="7" rx="2" fill="#1c1c20"/><rect x="161" y="160" width="78" height="3" fill="#000"/></svg>`,
      slot: {x: 162, y: 162, w: 76}};
  }

  // 작은 DS — 200×130 안에 활짝 연 세로 모양(위 뚜껑 화면 · 경첩 · 아래 몸 터치스크린)
  function hand(kind, art){
    const id = ++uid, k = BODY[kind] ? kind : "lite", [a, b] = BODY[k], ln = LINE[k], bt = BTN[k];
    const grad = `<defs><linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
      <clipPath id="c${id}"><rect x="77" y="10" width="46" height="35"/></clipPath></defs>`;
    const r = k === "ds" ? 4 : 7, w = k === "dsi" ? 78 : 74, x = 100 - w / 2;
    const top = `<rect x="${x}" y="2" width="${w}" height="60" rx="${r}" fill="url(#g${id})" stroke="${ln}"/>
      <rect x="74" y="7" width="52" height="41" rx="2" fill="#111"/><rect x="77" y="10" width="46" height="35" fill="#9fb3c8"/>
      ${art ? `<image href="${art}" x="77" y="10" width="46" height="35" preserveAspectRatio="xMidYMid slice" clip-path="url(#c${id})"/>` : ""}
      ${k === "ds" ? `<circle cx="70" cy="27" r="3" fill="#0003"/><circle cx="130" cy="27" r="3" fill="#0003"/>`
                   : `${[0, 1, 2].map(i => `<circle cx="68" cy="${22 + i * 4}" r="1" fill="#0005"/><circle cx="132" cy="${22 + i * 4}" r="1" fill="#0005"/>`).join("")}`}
      ${k === "dsi" ? `<circle cx="100" cy="5" r="1.6" fill="#000"/>` : ""}`;
    const hinge = `<rect x="${x + 4}" y="60" width="${w - 8}" height="8" rx="4" fill="${b}" stroke="${ln}"/>`;
    const bot = `<rect x="${x}" y="66" width="${w}" height="60" rx="${r}" fill="url(#g${id})" stroke="${ln}"/>
      <rect x="83" y="72" width="34" height="27" rx="1" fill="#222"/><rect x="85" y="74" width="30" height="23" fill="#c9d3dc"/>
      <path d="M71 82h4v-4h4v4h4v4h-4v4h-4v-4h-4z" fill="${bt === "#e9ebef" ? "#555" : bt}"/>
      ${[[129, 80], [124, 85], [134, 85], [129, 90]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="2.4" fill="${bt === "#e9ebef" ? "#666" : bt}"/>`).join("")}
      <circle cx="${k === "dsi" ? 74 : 128}" cy="${k === "dsi" ? 112 : 104}" r="1.4" fill="${k === "dsi" ? "#7af" : "#4d4"}"/>
      <text x="100" y="118" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5" letter-spacing=".5" fill="${k === "dsi" ? "#888" : "#999"}">${k === "ds" ? "NINTENDO DS" : k === "lite" ? "Nintendo DS Lite" : "Nintendo DSi"}</text>`;
    return `<svg viewBox="0 0 200 130" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${grad}${top}${hinge}${bot}</svg>`;
  }

  // 진열장(400×170): DS(2004)·DS Lite(2006)·DSi(2008)
  function showcase(){
    return `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="200" cy="162" rx="170" ry="7" fill="#000" opacity=".4"/>
      <g transform="translate(-30 30)">${strip(hand("ds"))}</g>
      <g transform="translate(100 18) scale(1.05)">${strip(hand("lite"))}</g>
      <g transform="translate(230 30)">${strip(hand("dsi"))}</g></svg>`;
  }

  // 앞에 놓인 접힌 DS Lite 와 터치펜 — 240×110
  function pad(kind){
    const [a, b] = BODY[kind === "lite" ? "dsi" : "lite"];
    return `<svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg"><g transform="rotate(-6 120 55)">
      <rect x="70" y="18" width="104" height="68" rx="12" fill="${a}" stroke="#0004"/><rect x="70" y="50" width="104" height="5" fill="${b}"/>
      <text x="122" y="40" text-anchor="middle" font-family="Arial" font-weight="700" font-size="9" fill="#999">Nintendo DS</text></g>
      <g transform="rotate(-24 120 60)"><rect x="10" y="88" width="150" height="5" rx="2.5" fill="#9aa0a8"/><rect x="10" y="88" width="16" height="5" rx="2.5" fill="#d0d4da"/><path d="M160 88l10 2.5l-10 2.5z" fill="#6d727a"/></g></svg>`;
  }

  const img = (art, x, y, w, h, extra) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" ${extra || ""}/>` : "";
  // DS 카드 한 장(35×33mm 비율) — 왼쪽 위가 깎인 모양
  const card = (x, y, s, art, rot) => `<g transform="translate(${x} ${y}) rotate(${rot || 0} 17 17) scale(${s})">
    <path d="M5 0h29v34h-34v-29z" fill="#3a3b40"/><rect x="3" y="4" width="28" height="22" fill="#fff"/>${img(art, 3, 4, 28, 22)}
    <rect x="6" y="28" width="22" height="3" fill="#222"/><text x="30" y="33" text-anchor="end" font-family="Arial" font-weight="700" font-size="3" fill="#aaa">DS</text></g>`;
  function prop(k, art){
    switch (k){
      case "card":     // DS 카드 두 장
        return `<svg viewBox="0 0 110 70">${card(14, 10, 1.3, art, -10)}${card(60, 16, 1.3, "", 12)}</svg>`;
      case "cardcase": // 카드 케이스(그해 상자 그림) — 어드밴스 종이 상자 대신 플라스틱 케이스
        return `<svg viewBox="0 0 100 110"><rect x="12" y="6" width="80" height="98" rx="4" fill="#e9ebef" stroke="#999"/><rect x="16" y="10" width="72" height="90" fill="#fff"/>${img(art, 16, 22, 72, 78)}
          <rect x="16" y="10" width="72" height="12" fill="#e4002b"/><text x="52" y="19" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#fff">NINTENDO DS</text></svg>`;
      case "charger":  // 처음 DS 부터 충전지 — AC 어댑터
        return `<svg viewBox="0 0 110 60"><rect x="8" y="16" width="40" height="34" rx="5" fill="#d9dce2" stroke="#999"/><rect x="18" y="6" width="5" height="12" fill="#bbb"/><rect x="33" y="6" width="5" height="12" fill="#bbb"/><path d="M48 34q30 -20 56 8" stroke="#555" stroke-width="4" fill="none"/><text x="28" y="38" text-anchor="middle" font-family="Arial" font-weight="700" font-size="6" fill="#777">AC</text></svg>`;
      case "gbacart":  // 슬롯-2 에 꽂던 어드밴스 팩(DS·DS Lite 아래쪽)
        return `<svg viewBox="0 0 100 64"><g transform="rotate(-8 50 32)"><path d="M10 10q0 -4 4 -4h66q4 0 4 4v44h-74z" fill="#8d8e94"/><rect x="18" y="12" width="58" height="34" fill="#fff"/><text x="47" y="33" text-anchor="middle" font-family="Arial" font-weight="700" font-style="italic" font-size="8" fill="#3a2f80">GAME BOY ADVANCE</text></g></svg>`;
      case "rumble":   // 진동 팩(슬롯-2)
        return `<svg viewBox="0 0 90 50"><rect x="10" y="10" width="70" height="30" rx="3" fill="#ececf0" stroke="#999"/><text x="45" y="29" text-anchor="middle" font-family="Arial" font-weight="700" font-size="8" fill="#e4002b">RUMBLE</text></svg>`;
      case "wifi":     // 닌텐도 와이파이 USB 커넥터(2005)
        return `<svg viewBox="0 0 80 50"><rect x="22" y="8" width="36" height="30" rx="5" fill="#f4f5f7" stroke="#999"/><rect x="30" y="36" width="20" height="10" fill="#bbb"/><path d="M30 22q10 -10 20 0M34 27q6 -6 12 0" stroke="#00a0e9" stroke-width="2.5" fill="none"/><circle cx="40" cy="31" r="2" fill="#00a0e9"/></svg>`;
      case "sdcard":   // DSi 의 SD 카드
        return `<svg viewBox="0 0 80 50"><g transform="rotate(10 40 25)"><path d="M24 6h28l6 6v32h-34z" fill="#1d4fa0"/><rect x="28" y="16" width="24" height="16" fill="#fff"/><text x="40" y="28" text-anchor="middle" font-family="Arial" font-weight="700" font-size="8" fill="#1d4fa0">SD</text></g></svg>`;
      case "tcard":    // 교통카드 — 지하철에서 DS 를 하던 어른들
        return `<svg viewBox="0 0 100 64"><g transform="rotate(-6 50 32)"><rect x="8" y="8" width="84" height="50" rx="5" fill="#ff7a00"/><rect x="8" y="40" width="84" height="8" fill="#fff6"/><text x="16" y="28" font-family="Noto Sans KR,Arial" font-weight="700" font-size="11" fill="#fff">교통카드</text><circle cx="78" cy="22" r="8" fill="#fff3"/></g></svg>`;
      case "mag":
        return `<svg viewBox="0 0 110 140"><rect x="6" y="6" width="96" height="128" fill="#fffbe6" stroke="#999"/>${img(art, 12, 34, 84, 76)}<rect x="6" y="6" width="96" height="28" fill="#e4002b"/>
          <text x="54" y="27" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="16" fill="#fff">게임 잡지</text><text x="54" y="124" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#e4002b">DS 한글판 특집</text></svg>`;
    }
    return "";
  }

  window.NDS_RENDER = {console: console_, pad, prop, showcase, hand};
})();
