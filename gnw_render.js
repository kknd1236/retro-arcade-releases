/* 내집 오락실 · 게임 & 워치 — 시리즈마다 다른 기계를 실물처럼 그리는 SVG (그림 파일 없이 코드로)
   이 방은 TV 대신 커다란 게임 & 워치(CSS, gnw.html 의 .tv)가 화면이다. 책상 위(.machine)에는 그해 시리즈의 실물 비율 기계가 놓인다.
   GNW_RENDER.console(kind) → {svg, slot:{x,y,w}}  (400×170. 게임 & 워치는 넣는 매체가 없어 slot 은 쓰지 않음)
   kind: silver(1980) · gold(1981) · wide(1981 와이드 스크린) · multi(1982 멀티 스크린, 접는 두 화면) · newwide(1982~) · panorama(1983) · revival(2020 복각) */
(() => {
  "use strict";
  let uid = 0;
  const PLATE = {silver: ["#e9eaee", "#a9abb2"], gold: ["#f3d98a", "#b8902e"], wide: ["#e9eaee", "#9fa1a8"], multi: ["#e86a2b", "#b04310"],
                 newwide: ["#e9eaee", "#9fa1a8"], panorama: ["#d6262f", "#8e1218"], revival: ["#d6262f", "#8e1218"]};

  const lcd = (x, y, w, h, id) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#2a2b2f"/><rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" fill="url(#lc${id})"/>
    <text x="${x + w - 8}" y="${y + 15}" text-anchor="end" font-family="'Courier New',monospace" font-weight="700" font-size="10" fill="#2a2f22" opacity=".75">12:00</text>
    <path d="M${x + 14} ${y + h - 14}l6 -10 6 10z M${x + w / 2 - 6} ${y + h - 22}h12v8h-12z" fill="#2a2f22" opacity=".6"/>`;
  const btn = (cx, cy, r, c) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c || "#d6262f"}" stroke="#0005"/><circle cx="${cx - r / 3}" cy="${cy - r / 3}" r="${r / 3}" fill="#fff" opacity=".35"/>`;
  const small = (x, y, t) => `<rect x="${x}" y="${y}" width="16" height="6" rx="3" fill="#555"/><text x="${x + 8}" y="${y + 13}" text-anchor="middle" font-family="Arial" font-size="4.5" fill="#333">${t}</text>`;
  function defs(id, k){
    const [a, b] = PLATE[k] || PLATE.silver;
    return `<defs><linearGradient id="pl${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient>
      <linearGradient id="lc${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9cfb0"/><stop offset="1" stop-color="#aeb595"/></linearGradient>
      <filter id="bl${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="5"/></filter></defs>`;
  }

  function device(kind, id){
    const k = PLATE[kind] ? kind : "silver";
    if (k === "multi") return `${defs(id, k)}<ellipse cx="200" cy="162" rx="120" ry="7" fill="#000" opacity=".45" filter="url(#bl${id})"/>
      <!-- 접는 두 화면: 위 덮개(비스듬히 열림) + 아래 몸 -->
      <path d="M110 8h180l6 72h-192z" fill="url(#pl${id})" stroke="#0006"/>${lcd(150, 16, 100, 56, id)}
      <rect x="104" y="80" width="192" height="80" rx="4" fill="url(#pl${id})" stroke="#0006"/>${lcd(150, 88, 100, 58, id)}
      <path d="M118 108h8v-8h8v8h8v8h-8v8h-8v-8h-8z" fill="#2a2b2f"/>${btn(272, 120, 9)}
      <text x="200" y="157" text-anchor="middle" font-family="Arial Black" font-size="6" fill="#fff" letter-spacing="1">GAME&amp;WATCH</text>`;
    if (k === "panorama") return `${defs(id, k)}<ellipse cx="200" cy="162" rx="110" ry="7" fill="#000" opacity=".45" filter="url(#bl${id})"/>
      <path d="M130 20h140l-10 60h-120z" fill="#3a3b40"/><rect x="140" y="26" width="120" height="48" fill="#89c3e8" opacity=".85"/><path d="M140 26l120 48" stroke="#fff" opacity=".3"/>
      <rect x="100" y="82" width="200" height="76" rx="6" fill="url(#pl${id})" stroke="#0006"/><rect x="150" y="90" width="100" height="30" fill="#2a2b2f"/>${btn(128, 132, 9, "#ffe14d")}${btn(272, 132, 9, "#ffe14d")}
      <text x="200" y="150" text-anchor="middle" font-family="Arial Black" font-size="6" fill="#fff">PANORAMA SCREEN</text>`;
    if (k === "revival") return `${defs(id, k)}<ellipse cx="200" cy="160" rx="120" ry="7" fill="#000" opacity=".45" filter="url(#bl${id})"/>
      <rect x="86" y="28" width="228" height="124" rx="10" fill="url(#pl${id})" stroke="#0006"/><rect x="104" y="36" width="192" height="12" fill="#c9a24a"/>
      <rect x="144" y="54" width="112" height="76" rx="3" fill="#111"/><rect x="150" y="60" width="100" height="64" fill="#5c94fc"/><rect x="150" y="112" width="100" height="12" fill="#c84c0c"/>
      <path d="M102 94h8v-8h8v8h8v8h-8v8h-8v-8h-8z" fill="#111"/>${btn(286, 98, 8, "#111")}${btn(300, 86, 8, "#111")}`;
    // 실버·골드·와이드·뉴 와이드: 가로로 긴 한 화면
    const W = k === "silver" || k === "gold" ? 200 : 236, X = 200 - W / 2, lw = k === "silver" || k === "gold" ? 96 : 128;
    return `${defs(id, k)}<ellipse cx="200" cy="150" rx="${W / 2 + 6}" ry="7" fill="#000" opacity=".45" filter="url(#bl${id})"/>
      <rect x="${X}" y="44" width="${W}" height="104" rx="6" fill="#2a2b2f"/><rect x="${X + 4}" y="48" width="${W - 8}" height="96" rx="4" fill="url(#pl${id})"/>
      <rect x="${X + 4}" y="48" width="${W - 8}" height="10" fill="${k === "newwide" ? "#d6262f" : "#0002"}"/>
      ${lcd(200 - lw / 2, 62, lw, 66, id)}
      ${k === "newwide" ? `<path d="M${X + 16} 96h8v-8h8v8h8v8h-8v8h-8v-8h-8z" fill="#2a2b2f"/>` : btn(X + 26, 112, 10)}${btn(X + W - 26, 112, 10)}
      ${small(X + 14, 64, "GAME A")}${small(X + W - 30, 64, "GAME B")}${small(X + W - 30, 80, "TIME")}
      <text x="200" y="140" text-anchor="middle" font-family="Arial Black" font-size="6" fill="#333" letter-spacing="1">${k === "gold" ? "GAME&amp;WATCH · GOLD" : k === "silver" ? "GAME&amp;WATCH" : k === "newwide" ? "GAME&amp;WATCH · NEW WIDE SCREEN" : "GAME&amp;WATCH · WIDE SCREEN"}</text>`;
  }

  function console_(kind){
    const id = ++uid;
    return {svg: `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${device(kind, id)}</svg>`, slot: {x: 0, y: 0, w: 0}};
  }
  function showcase(){ return console_("multi").svg; }
  // 앞쪽: 문방구에서 팔던 비슷한 전자 게임기(복제품) 하나 — 240×110
  function pad(){
    const id = ++uid;
    return `<svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg">${defs(id, "gold")}<g transform="rotate(-8 120 60)"><rect x="40" y="20" width="160" height="80" rx="6" fill="#1f5fbf"/><rect x="80" y="30" width="80" height="50" fill="url(#lc${id})"/>
      ${btn(58, 70, 8, "#ffe14d")}${btn(182, 70, 8, "#ffe14d")}<text x="120" y="94" text-anchor="middle" font-family="Arial Black" font-size="7" fill="#fff">ELECTRONIC GAME</text></g></svg>`;
  }

  const img = (art, x, y, w, h, extra) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" ${extra || ""}/>` : "";
  function prop(k, art){
    switch (k){
      case "batt":   // 단추 전지 LR43 두 알
        return `<svg viewBox="0 0 80 50">${[0, 1].map(i => `<g transform="translate(${10 + i * 30} ${i * 8})"><ellipse cx="14" cy="22" rx="14" ry="6" fill="#8f9197"/><rect x="0" y="12" width="28" height="10" fill="#b9bbc0"/><ellipse cx="14" cy="12" rx="14" ry="6" fill="#dfe1e4" stroke="#999"/><text x="14" y="14" text-anchor="middle" font-family="Arial" font-size="5" fill="#555">LR43</text></g>`).join("")}</svg>`;
      case "box":    // 기계 상자(그해 사진)
        return `<svg viewBox="0 0 110 90"><path d="M8 16l10 -8h88l-10 8z" fill="#ddd"/><path d="M96 16l10 -8v68l-10 8z" fill="#aaa"/><rect x="8" y="16" width="88" height="68" fill="#fff"/>${img(art, 12, 26, 80, 54)}<rect x="8" y="16" width="88" height="10" fill="#d6262f"/>
          <text x="52" y="24" text-anchor="middle" font-family="Arial Black" font-size="6" fill="#fff">GAME&amp;WATCH</text></svg>`;
      case "watch":  // 탁상 알람 — 게임 & 워치는 시계
        return `<svg viewBox="0 0 80 80"><circle cx="40" cy="44" r="28" fill="#f2f0ea" stroke="#999" stroke-width="3"/><path d="M40 44v-16M40 44l12 6" stroke="#222" stroke-width="2.5"/><circle cx="18" cy="16" r="9" fill="#c9a24a"/><circle cx="62" cy="16" r="9" fill="#c9a24a"/></svg>`;
      case "copy":   // 문방구 짝퉁 전자 게임 — 가짜 상표
        return `<svg viewBox="0 0 110 70"><rect x="8" y="10" width="94" height="52" rx="4" fill="#2fa84f" transform="rotate(6 55 36)"/><rect x="30" y="18" width="50" height="30" fill="#c9cfb0" transform="rotate(6 55 36)"/>
          <text x="55" y="58" text-anchor="middle" font-family="Arial Black" font-size="6" fill="#fff" transform="rotate(6 55 36)">GAME&amp;TIME</text></svg>`;
      case "mag":    // 어린이 잡지 — 「전자 게임기」 광고
        return `<svg viewBox="0 0 110 140"><rect x="6" y="6" width="96" height="128" fill="#fffbe6" stroke="#999"/>${img(art, 12, 34, 84, 70)}<rect x="6" y="6" width="96" height="28" fill="#1f5fbf"/>
          <text x="54" y="27" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="15" fill="#ffe14d">어린이 잡지</text><text x="54" y="122" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#c22">신기한 전자 게임기!</text></svg>`;
    }
    return "";
  }

  window.GNW_RENDER = {console: console_, pad, prop, showcase};
})();
