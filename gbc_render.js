/* 내집 오락실 · 게임보이 컬러 — 기계·소품을 실물처럼 그리는 SVG (그림 파일 없이 코드로)
   게임보이 방(gb_render.js)과 같은 짜임이다. 이 방도 TV 대신 커다란 게임보이 컬러(CSS, gbc.html 의 .tv)가 화면이다.
   GBC_RENDER.console(kind) → {svg, slot:{x,y,w}}  (400×170, 큰 게임보이 컬러 윗변의 팩 틈)
   GBC_RENDER.hand(kind) → 실물 비율의 작은 게임보이 컬러(진열장·인트로용)
   kind: purple(클리어 퍼플) · pokemon(포켓몬 특별판 — 노랑 몸·파랑 단추) · teal(블루) · berry(베리) · clear(클리어) */
(() => {
  "use strict";
  let uid = 0;
  // 몸 색 [밝은 쪽, 어두운 쪽, 단추]
  const BODY = {purple: ["#8a63cfdd", "#5b3896ee", "#3a2a5a"], pokemon: ["#ffd23f", "#e8a813", "#1f5fbf"], teal: ["#3fb2c9dd", "#1f7f9aee", "#1f3f55"],
    berry: ["#e2365a", "#a9183b", "#5a0f1f"], clear: ["#e9eef2bb", "#b6c0c8cc", "#555b63"]};
  const K = k => BODY[k] ? k : "purple";

  function console_(kind){
    const [, b] = BODY[K(kind)];
    return {svg: `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M96 158h208v12h-208z" fill="${b}"/><rect x="132" y="158" width="136" height="7" rx="2" fill="#2a2a2c"/><rect x="136" y="160" width="128" height="3" fill="#000"/></svg>`,
      slot: {x: 136, y: 162, w: 128}};
  }

  // 실물 비율 게임보이 컬러(세로) — 120×196, 화면 위쪽에 「GAME BOY COLOR」 글자가 색색으로
  function hand(kind, art){
    const id = ++uid, k = K(kind), [a, b, btn] = BODY[k];
    const logo = ["#e33", "#f93", "#fd3", "#3c6", "#39f"].map((c, i) => `<tspan fill="${c}">${"COLOR"[i]}</tspan>`).join("");
    return `<svg viewBox="0 0 120 196" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
      <clipPath id="c${id}"><rect x="28" y="22" width="64" height="58"/></clipPath></defs>
      <path d="M10 8q0 -6 6 -6h88q6 0 6 6v150q0 34 -50 36q-50 -2 -50 -36z" fill="url(#g${id})" stroke="#0004"/>
      <rect x="16" y="12" width="88" height="80" rx="6" fill="#26262a"/>
      <rect x="28" y="22" width="64" height="58" fill="#d7e3d0"/>${art ? `<image href="${art}" x="28" y="22" width="64" height="58" preserveAspectRatio="xMidYMid slice" clip-path="url(#c${id})"/>` : ""}
      <circle cx="21" cy="40" r="2" fill="#e22"/>
      <text x="60" y="89" text-anchor="middle" font-family="Arial" font-weight="700" font-style="italic" font-size="6.5" fill="#fff">GAME BOY ${logo}</text>
      <text x="60" y="104" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="${k === "pokemon" ? "#1f5fbf" : "#0007"}">Nintendo</text>
      <path d="M20 122h8v-8h8v8h8v8h-8v8h-8v-8h-8z" fill="#1c1c1f"/>
      <circle cx="84" cy="128" r="7.5" fill="${btn}"/><circle cx="100" cy="120" r="7.5" fill="${btn}"/>
      <rect x="40" y="150" width="14" height="4" rx="2" fill="${btn}"/><rect x="62" y="150" width="14" height="4" rx="2" fill="${btn}"/>
      ${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${80 + (i % 3) * 7}" cy="${162 + Math.floor(i / 3) * 7}" r="2" fill="#0004"/>`).join("")}</svg>`;
  }
  // 진열장(400×170): 포켓몬 특별판 한 대 — 보라색(클리어 퍼플)은 사용자 요청으로 뺌
  function showcase(){
    return `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="200" cy="164" rx="70" ry="6" fill="#000" opacity=".4"/>
      <g transform="translate(151 4) scale(.82) rotate(3 60 98)">${hand("pokemon").replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g></svg>`;
  }
  // 앞에 놓인 다른 색 게임보이 컬러와 통신 케이블 — 240×110
  function pad(kind){
    const other = {purple: "teal", pokemon: "purple", teal: "berry", berry: "clear", clear: "pokemon"}[K(kind)];
    return `<svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg"><g transform="translate(150 0) scale(.5) rotate(18 60 98)">${hand(other).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g>
      <path d="M8 20q40 -18 80 10t70 4" stroke="#2a2a2e" stroke-width="4" fill="none"/><rect x="2" y="14" width="14" height="10" rx="2" fill="#555"/></svg>`;
  }

  const img = (art, x, y, w, h, extra) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" ${extra || ""}/>` : "";
  function prop(k, art){
    switch (k){
      case "batt":   // AA 건전지 두 개
        return `<svg viewBox="0 0 110 60">${[0, 1].map(i => `<g transform="translate(${24 + i * 34} ${i ? 6 : 0}) rotate(${-8 + i * 14} 10 26)"><rect x="0" y="8" width="20" height="44" rx="3" fill="${i ? "#1f6fbf" : "#d22"}"/><rect x="0" y="34" width="20" height="18" rx="3" fill="#111"/><rect x="6" y="4" width="8" height="5" fill="#bbb"/><text x="10" y="28" text-anchor="middle" font-family="Arial Black" font-size="6" fill="#fff">AA</text></g>`).join("")}</svg>`;
      case "cartbox":  // 팩 상자(그해 상자 그림)
        return `<svg viewBox="0 0 100 110"><path d="M10 10l8 -6h76l-8 6z" fill="#ccc"/><path d="M86 10l8 -6v96l-8 6z" fill="#999"/><rect x="10" y="10" width="76" height="96" fill="#eee"/>${img(art, 12, 12, 72, 92)}<rect x="10" y="10" width="76" height="12" fill="#2a2a2e" opacity=".9"/><text x="48" y="19" text-anchor="middle" font-family="Arial" font-weight="700" font-style="italic" font-size="6" fill="#fff">GAME BOY COLOR</text></svg>`;
      case "cart":     // 투명 컬러 팩 + 검은 겸용 팩
        return `<svg viewBox="0 0 110 70">${[0, 1].map(i => `<g transform="translate(${10 + i * 46} ${i * 6}) rotate(${-10 + i * 16} 22 30)"><path d="${i ? "M0 0h40v52q0 6 -6 6h-34z" : "M0 0h40v52q0 6 -6 6h-28q-6 0 -6 -6z"}" fill="${i ? "#2a2a2e" : "#c9c4d8cc"}" stroke="#0003"/><rect x="5" y="10" width="30" height="28" fill="#fff"/>${img(art, 5, 10, 30, 28)}<path d="M4 4h32" stroke="#0003" stroke-width="2"/></g>`).join("")}</svg>`;
      case "link":     // 통신 케이블
        return `<svg viewBox="0 0 120 60"><path d="M10 40q30 -40 50 -10t50 -16" stroke="#3a3a40" stroke-width="5" fill="none"/><rect x="2" y="34" width="16" height="12" rx="2" fill="#666"/><rect x="104" y="8" width="16" height="12" rx="2" fill="#666"/></svg>`;
      case "ir":       // 적외선 통신 창(팩 끝의 검은 창) — 두 기계를 마주 보게
        return `<svg viewBox="0 0 110 60"><rect x="6" y="18" width="40" height="30" rx="4" fill="#5b3896"/><rect x="30" y="24" width="14" height="10" rx="2" fill="#200"/>
          <rect x="64" y="18" width="40" height="30" rx="4" fill="#ffd23f"/><rect x="66" y="24" width="14" height="10" rx="2" fill="#200"/>${[0, 1, 2].map(i => `<path d="M${48 + i * 5} ${22 + i * 2}q4 7 0 14" stroke="#f55" stroke-width="1.5" fill="none" opacity="${.9 - i * .25}"/>`).join("")}</svg>`;
      case "camera":   // 게임보이 카메라 + 프린터
        return `<svg viewBox="0 0 130 80"><rect x="6" y="30" width="44" height="40" rx="4" fill="#e9e3d2" stroke="#888"/><circle cx="28" cy="20" r="16" fill="#e23b3b"/><circle cx="28" cy="20" r="8" fill="#222"/><circle cx="26" cy="18" r="3" fill="#fff" opacity=".5"/>
          <rect x="60" y="26" width="64" height="44" rx="5" fill="#c9cbd0" stroke="#888"/><rect x="70" y="10" width="44" height="22" fill="#fff" stroke="#ccc"/>${img(art, 72, 12, 40, 18, `style="filter:grayscale(1)"`)}<text x="92" y="60" text-anchor="middle" font-family="Arial Black" font-size="6" fill="#444">PRINTER</text></svg>`;
      case "worm":     // 웜 라이트(백라이트가 없어 밤에)
        return `<svg viewBox="0 0 110 70"><rect x="10" y="20" width="70" height="44" rx="6" fill="#ffe14d" opacity=".35" stroke="#a87"/><path d="M80 30q14 -10 18 -20" stroke="#3c6" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="99" cy="9" r="6" fill="#ffd"/><circle cx="99" cy="9" r="14" fill="#ffd" opacity=".25"/></svg>`;
      case "mag":
        return `<svg viewBox="0 0 110 140"><rect x="6" y="6" width="96" height="128" fill="#fffbe6" stroke="#999"/>${img(art, 12, 34, 84, 76)}<rect x="6" y="6" width="96" height="28" fill="#1f5fbf"/>
          <text x="54" y="27" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="16" fill="#ffd23f">게임 잡지</text><text x="54" y="124" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#1d2a7a">금·은 공략 부록</text></svg>`;
    }
    return "";
  }

  window.GBC_RENDER = {console: console_, pad, prop, showcase, hand};
})();
