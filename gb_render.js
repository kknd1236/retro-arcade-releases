/* 내집 오락실 · 게임보이 / 게임보이 컬러 — 기계·소품을 실물처럼 그리는 SVG (그림 파일 없이 코드로)
   이 방은 TV 대신 커다란 게임보이(CSS, gb.html 의 .tv)가 화면이다. GB_RENDER.console(kind) 는 그 위쪽 팩 틈만 그린다.
   GB_RENDER.console(kind) → {svg, slot:{x,y,w}}  (400×170, .machine 이 큰 게임보이 윗변에 겹쳐 놓임)
   GB_RENDER.hand(kind) → 실물 비율의 작은 게임보이(진열장·인트로용)
   kind: dmg(1989 회색 · 초록 화면) · pocket(1996 작아진 포켓) · color(1998 게임보이 컬러) */
(() => {
  "use strict";
  let uid = 0;
  const BODY = {dmg: ["#d8d6cf", "#b9b6ad"], pocket: ["#c9cbd0", "#a7a9ae"], color: ["#7a4fc0", "#5b3896"]};
  const SCR = {dmg: "#8bac0f", pocket: "#b7b9a4", color: "#d7e3d0"};

  function console_(kind){
    const [a, b] = BODY[kind] || BODY.dmg;
    return {svg: `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M90 158h220v12h-220z" fill="${b}"/><rect x="128" y="158" width="144" height="7" rx="2" fill="#2a2a2c"/><rect x="132" y="160" width="136" height="3" fill="#000"/></svg>`,
      slot: {x: 132, y: 162, w: 136}};
  }

  // 실물 비율 게임보이(세로) — 120×200
  function hand(kind, art){
    const id = ++uid, k = BODY[kind] ? kind : "dmg", [a, b] = BODY[k], color = k === "color";
    return `<svg viewBox="0 0 120 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
      <clipPath id="c${id}"><rect x="30" y="${color ? 26 : 28}" width="60" height="54"/></clipPath></defs>
      <path d="M8 6q0 -4 4 -4h96q4 0 4 4v170q0 20 -26 22h-74q-4 0 -4 -4z" fill="url(#g${id})" stroke="#0004"/>
      <rect x="16" y="12" width="88" height="${color ? 76 : 82}" rx="5" fill="${color ? "#2a2a2e" : "#6f6f78"}" ${color ? "" : `style="border-radius:5px 5px 18px 5px"`}/>
      <rect x="30" y="${color ? 26 : 28}" width="60" height="54" fill="${SCR[k]}"/>${art ? `<image href="${art}" x="30" y="${color ? 26 : 28}" width="60" height="54" preserveAspectRatio="xMidYMid slice" clip-path="url(#c${id})" opacity="${color ? 1 : .55}" style="${color ? "" : "filter:grayscale(1) sepia(1) hue-rotate(40deg) saturate(3)"}"/>` : ""}
      <circle cx="22" cy="44" r="2" fill="#c22"/>
      <text x="16" y="104" font-family="Arial" font-weight="700" font-style="italic" font-size="${color ? 8 : 7}" fill="${color ? "#fff" : "#1d2a7a"}">${color ? "GAME BOY COLOR" : k === "pocket" ? "GAME BOY pocket" : "Nintendo GAME BOY"}</text>
      <path d="M22 128h8v-8h8v8h8v8h-8v8h-8v-8h-8z" fill="#1c1c1f"/>
      <circle cx="86" cy="132" r="8" fill="#8c1a4b"/><circle cx="102" cy="124" r="8" fill="#8c1a4b"/>
      <rect x="44" y="160" width="14" height="4" rx="2" fill="#777" transform="rotate(-25 51 162)"/><rect x="62" y="160" width="14" height="4" rx="2" fill="#777" transform="rotate(-25 69 162)"/>
      ${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${78 + i * 5}" y="${170 - i}" width="2.2" height="16" rx="1" fill="#0003" transform="rotate(-28 ${78 + i * 5} 178)"/>`).join("")}</svg>`;
  }
  // 진열장(400×170): 회색 게임보이(1989) 한 대 — 보라색 게임보이 컬러는 사용자 요청으로 뺌
  function showcase(){
    return `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="200" cy="164" rx="70" ry="6" fill="#000" opacity=".4"/>
      <g transform="translate(151 2) scale(.82) rotate(-3 60 100)">${hand("dmg").replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g></svg>`;
  }
  // 앞에 놓인 친구 게임보이와 통신 케이블 — 240×110
  function pad(kind){
    return `<svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg"><g transform="translate(150 0) scale(.5) rotate(18 60 100)">${hand(kind === "color" ? "pocket" : kind === "pocket" ? "color" : "dmg").replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g>
      <path d="M8 20q40 -18 80 10t70 4" stroke="#2a2a2e" stroke-width="4" fill="none"/><rect x="2" y="14" width="14" height="10" rx="2" fill="#555"/></svg>`;
  }

  const img = (art, x, y, w, h, extra) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" ${extra || ""}/>` : "";
  function prop(k, art){
    const id = ++uid;
    switch (k){
      case "batt":   // 건전지 네 개
        return `<svg viewBox="0 0 110 60">${[0, 1, 2, 3].map(i => `<g transform="translate(${8 + i * 24} ${i % 2 ? 6 : 0}) rotate(${-8 + i * 5} 10 26)"><rect x="0" y="8" width="20" height="44" rx="3" fill="${i % 2 ? "#1f6fbf" : "#d22"}"/><rect x="0" y="34" width="20" height="18" rx="3" fill="#111"/><rect x="6" y="4" width="8" height="5" fill="#bbb"/><text x="10" y="28" text-anchor="middle" font-family="Arial Black" font-size="6" fill="#fff">AA</text></g>`).join("")}</svg>`;
      case "cartbox":  // 팩 상자(그해 상자 그림)
        return `<svg viewBox="0 0 100 110"><path d="M10 10l8 -6h76l-8 6z" fill="#ccc"/><path d="M86 10l8 -6v96l-8 6z" fill="#999"/><rect x="10" y="10" width="76" height="96" fill="#eee"/>${img(art, 12, 12, 72, 92)}<rect x="10" y="10" width="76" height="12" fill="#1d2a7a" opacity=".9"/><text x="48" y="19" text-anchor="middle" font-family="Arial" font-weight="700" font-style="italic" font-size="7" fill="#fff">GAME BOY</text></svg>`;
      case "cart":     // 흩어진 팩 두 개
        return `<svg viewBox="0 0 110 70">${[0, 1].map(i => `<g transform="translate(${10 + i * 46} ${i * 6}) rotate(${-10 + i * 16} 22 30)"><path d="M0 0h40v52q0 6 -6 6h-34z" fill="${i ? "#2a2a2e" : "#bdbcb6"}"/><rect x="5" y="10" width="30" height="28" fill="#fff"/>${img(art, 5, 10, 30, 28)}<path d="M4 4h32" stroke="#0003" stroke-width="2"/></g>`).join("")}</svg>`;
      case "link":     // 통신 케이블
        return `<svg viewBox="0 0 120 60"><path d="M10 40q30 -40 50 -10t50 -16" stroke="#3a3a40" stroke-width="5" fill="none"/><rect x="2" y="34" width="16" height="12" rx="2" fill="#666"/><rect x="104" y="8" width="16" height="12" rx="2" fill="#666"/></svg>`;
      case "camera":   // 게임보이 카메라 + 프린터
        return `<svg viewBox="0 0 130 80"><rect x="6" y="30" width="44" height="40" rx="4" fill="#e9e3d2" stroke="#888"/><circle cx="28" cy="20" r="16" fill="#e23b3b"/><circle cx="28" cy="20" r="8" fill="#222"/><circle cx="26" cy="18" r="3" fill="#fff" opacity=".5"/>
          <rect x="60" y="26" width="64" height="44" rx="5" fill="#c9cbd0" stroke="#888"/><rect x="70" y="10" width="44" height="22" fill="#fff" stroke="#ccc"/>${img(art, 72, 12, 40, 18, `style="filter:grayscale(1)"`)}<text x="92" y="60" text-anchor="middle" font-family="Arial Black" font-size="6" fill="#444">PRINTER</text></svg>`;
      case "sgb":      // 슈퍼 게임보이
        return `<svg viewBox="0 0 100 80"><path d="M10 10h80v54q0 8 -8 8h-64q-8 0 -8 -8z" fill="#5a5b62"/><rect x="24" y="0" width="52" height="34" fill="#bdbcb6"/><rect x="30" y="4" width="40" height="26" fill="#fff"/>${img(art, 30, 4, 40, 26)}
          <text x="50" y="58" text-anchor="middle" font-family="Arial" font-weight="700" font-style="italic" font-size="8" fill="#eee">SUPER GAME BOY</text></svg>`;
      case "light":    // 확대경 라이트(밤에 이불 속)
        return `<svg viewBox="0 0 110 70"><rect x="10" y="20" width="70" height="44" rx="6" fill="#ffe14d" opacity=".35" stroke="#a87"/><path d="M80 30l20 -20" stroke="#333" stroke-width="5"/><circle cx="102" cy="8" r="6" fill="#ffd"/><circle cx="102" cy="8" r="14" fill="#ffd" opacity=".25"/></svg>`;
      case "mag":
        return `<svg viewBox="0 0 110 140"><rect x="6" y="6" width="96" height="128" fill="#fffbe6" stroke="#999"/>${img(art, 12, 34, 84, 76)}<rect x="6" y="6" width="96" height="28" fill="#c22"/>
          <text x="54" y="27" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="16" fill="#fff">게임 잡지</text><text x="54" y="124" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#1d2a7a">포켓몬 도감 부록</text></svg>`;
    }
    return "";
  }

  window.GB_RENDER = {console: console_, pad, prop, showcase, hand};
})();
