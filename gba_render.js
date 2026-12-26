/* 내집 오락실 · 게임보이 어드밴스 — 기계·소품을 실물처럼 그리는 SVG (그림 파일 없이 코드로)
   이 방도 게임보이 방처럼 TV 대신 커다란 게임보이 어드밴스(CSS, gba.html 의 .tv)가 화면이다. GBA_RENDER.console(kind) 는 그 윗변 뒤쪽 팩 틈만 그린다.
   GBA_RENDER.console(kind) → {svg, slot:{x,y,w}}  (400×170, .machine 이 큰 어드밴스 윗변에 겹쳐 놓임)
   GBA_RENDER.hand(kind) → 실물 비율의 작은 어드밴스(진열장·인트로용, 200×130)
   kind: gba(2001 가로형 · 바이올렛) · sp(2003 접는 SP · 실버) · micro(2005 게임보이 마이크로 · 검정) */
(() => {
  "use strict";
  let uid = 0;
  const BODY = {gba: ["#6a5bb0", "#463a86"], sp: ["#d6dae0", "#9ea4ad"], micro: ["#3a3b40", "#16171a"]};
  const strip = s => s.replace(/^<svg[^>]*>|<\/svg>$/g, "");

  // 윗변 뒤쪽의 팩 틈 — 게임보이 방과 같은 자리(400×170 의 아래쪽)
  function console_(kind){
    const [, b] = BODY[kind] || BODY.gba;
    return {svg: `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M110 158h180v12h-180z" fill="${b}"/><rect x="140" y="158" width="120" height="7" rx="2" fill="#1c1c20"/><rect x="144" y="160" width="112" height="3" fill="#000"/></svg>`,
      slot: {x: 144, y: 162, w: 112}};
  }

  // 작은 어드밴스 — 200×130
  function hand(kind, art){
    const id = ++uid, k = BODY[kind] ? kind : "gba", [a, b] = BODY[k];
    const scr = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#9aa39a"/>${art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#c${id})"/>` : ""}
      <clipPath id="c${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>`;
    const grad = `<defs><linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
    const pad = (x, y, s) => `<path d="M${x - s} ${y - s / 3}h${s * 2 / 3}v${-s * 2 / 3}h${s * 2 / 3}v${s * 2 / 3}h${s * 2 / 3}v${s * 2 / 3}h${-s * 2 / 3}v${s * 2 / 3}h${-s * 2 / 3}v${-s * 2 / 3}h${-s * 2 / 3}z" fill="#1c1c1f"/>`;
    if (k === "sp"){   // 반쯤 열린 SP — 위 뚜껑에 화면, 아래 몸에 단추
      return `<svg viewBox="0 0 200 130" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${grad}
        <rect x="52" y="4" width="96" height="62" rx="8" fill="url(#g${id})" stroke="#0004"/><rect x="60" y="10" width="80" height="52" rx="4" fill="#222"/>${scr(68, 14, 64, 43)}
        <rect x="52" y="64" width="96" height="62" rx="8" fill="url(#g${id})" stroke="#0004"/><rect x="52" y="64" width="96" height="6" fill="#0002"/>
        ${pad(74, 94, 9)}<circle cx="128" cy="90" r="6" fill="#3a3c44"/><circle cx="116" cy="100" r="6" fill="#3a3c44"/>
        <rect x="88" y="112" width="10" height="3" rx="1.5" fill="#555"/><rect x="102" y="112" width="10" height="3" rx="1.5" fill="#555"/>
        <text x="100" y="80" text-anchor="middle" font-family="Arial" font-weight="700" font-style="italic" font-size="6" fill="#444">GAME BOY ADVANCE SP</text></svg>`;
    }
    if (k === "micro"){   // 작고 납작한 마이크로
      return `<svg viewBox="0 0 200 130" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${grad}
        <rect x="40" y="30" width="120" height="66" rx="8" fill="url(#g${id})" stroke="#000"/><rect x="40" y="26" width="26" height="6" rx="3" fill="#555"/><rect x="134" y="26" width="26" height="6" rx="3" fill="#555"/>
        <rect x="70" y="38" width="60" height="44" rx="2" fill="#0b0b0d"/>${scr(74, 42, 52, 35)}
        ${pad(55, 62, 7)}<circle cx="148" cy="57" r="5" fill="#c9cbd0"/><circle cx="140" cy="67" r="5" fill="#c9cbd0"/>
        <text x="100" y="91" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5" letter-spacing="1" fill="#aaa">GAME BOY micro</text></svg>`;
    }
    // 2001 게임보이 어드밴스 — 가로로 누운 몸, 가운데 화면, 왼쪽 십자 · 오른쪽 A·B, 어깨에 L·R
    return `<svg viewBox="0 0 200 130" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${grad}
      <path d="M30 18h140q12 0 18 18l6 40q4 30 -26 34q-20 2 -30 -8h-76q-10 10 -30 8q-30 -4 -26 -34l6 -40q6 -18 18 -18z" fill="url(#g${id})" stroke="#0005"/>
      <path d="M26 22q8 -8 30 -6v6h-34z" fill="#3a3070"/><path d="M174 22q-8 -8 -30 -6v6h34z" fill="#3a3070"/>
      <rect x="58" y="22" width="84" height="66" rx="5" fill="#2a2a34"/>${scr(66, 28, 68, 46)}
      <text x="100" y="84" text-anchor="middle" font-family="Arial" font-weight="700" font-style="italic" font-size="5.5" fill="#ccc">GAME BOY ADVANCE</text>
      ${pad(36, 60, 10)}<circle cx="174" cy="52" r="7" fill="#2c2550"/><circle cx="160" cy="64" r="7" fill="#2c2550"/>
      <circle cx="44" cy="90" r="2" fill="#2c2550"/><circle cx="44" cy="98" r="2" fill="#2c2550"/>
      ${[0, 1, 2, 3, 4].map(i => `<circle cx="${150 + i * 4}" cy="${92 + (i % 2) * 3}" r="1.2" fill="#0005"/>`).join("")}
      <circle cx="44" cy="36" r="2" fill="#4d4"/></svg>`;
  }
  // 진열장(400×170): 어드밴스(2001)·SP(2003)·마이크로(2005)
  function showcase(){
    return `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="200" cy="160" rx="170" ry="8" fill="#000" opacity=".4"/>
      <g transform="translate(-14 36) scale(1)">${strip(hand("gba"))}</g>
      <g transform="translate(150 14) scale(.9)">${strip(hand("sp"))}</g>
      <g transform="translate(268 60) scale(.6)">${strip(hand("micro"))}</g></svg>`;
  }
  // 앞에 놓인 친구 어드밴스와 통신 케이블 — 240×110
  function pad(kind){
    const other = kind === "gba" ? "sp" : kind === "sp" ? "gba" : "sp";
    return `<svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg"><g transform="translate(110 4) scale(.62) rotate(10 100 65)">${strip(hand(other))}</g>
      <path d="M10 40q40 -24 70 6t60 -6" stroke="#5a4b9a" stroke-width="4" fill="none"/><rect x="2" y="34" width="14" height="10" rx="2" fill="#6a5bb0"/><circle cx="62" cy="34" r="6" fill="#5a4b9a"/></svg>`;
  }

  const img = (art, x, y, w, h, extra) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" ${extra || ""}/>` : "";
  function prop(k, art){
    switch (k){
      case "batt":   // AA 건전지 두 개(처음 어드밴스)
        return `<svg viewBox="0 0 110 60">${[0, 1].map(i => `<g transform="translate(${20 + i * 34} ${i ? 6 : 0}) rotate(${-8 + i * 16} 10 26)"><rect x="0" y="8" width="20" height="44" rx="3" fill="${i ? "#1f6fbf" : "#d22"}"/><rect x="0" y="34" width="20" height="18" rx="3" fill="#111"/><rect x="6" y="4" width="8" height="5" fill="#bbb"/><text x="10" y="28" text-anchor="middle" font-family="Arial Black" font-size="6" fill="#fff">AA</text></g>`).join("")}</svg>`;
      case "charger":   // SP·마이크로 충전기
        return `<svg viewBox="0 0 110 60"><rect x="8" y="16" width="40" height="34" rx="5" fill="#2a2a2e"/><rect x="18" y="6" width="5" height="12" fill="#bbb"/><rect x="33" y="6" width="5" height="12" fill="#bbb"/><path d="M48 34q30 -20 56 8" stroke="#2a2a2e" stroke-width="4" fill="none"/><text x="28" y="38" text-anchor="middle" font-family="Arial" font-weight="700" font-size="6" fill="#aaa">AC</text></svg>`;
      case "cartbox":  // 팩 상자(그해 상자 그림)
        return `<svg viewBox="0 0 100 110"><path d="M10 10l8 -6h76l-8 6z" fill="#ccc"/><path d="M86 10l8 -6v96l-8 6z" fill="#999"/><rect x="10" y="10" width="76" height="96" fill="#eee"/>${img(art, 12, 12, 72, 92)}<rect x="10" y="10" width="76" height="12" fill="#3a2f80" opacity=".92"/><text x="48" y="19" text-anchor="middle" font-family="Arial" font-weight="700" font-style="italic" font-size="6" fill="#fff">GAME BOY ADVANCE</text></svg>`;
      case "cart":     // 작은 가로 팩 두 개
        return `<svg viewBox="0 0 110 70">${[0, 1].map(i => `<g transform="translate(${8 + i * 50} ${8 + i * 8}) rotate(${-10 + i * 18} 22 18)"><path d="M0 4q0 -4 4 -4h36q4 0 4 4v30h-44z" fill="${i ? "#2a2a2e" : "#8d8e94"}"/><rect x="5" y="6" width="34" height="22" fill="#fff"/>${img(art, 5, 6, 34, 22)}</g>`).join("")}</svg>`;
      case "link":     // 통신 케이블(보라 플러그)
        return `<svg viewBox="0 0 120 60"><path d="M10 40q30 -40 50 -10t50 -16" stroke="#3a3a40" stroke-width="4" fill="none"/><rect x="2" y="34" width="16" height="12" rx="2" fill="#6a5bb0"/><rect x="104" y="8" width="16" height="12" rx="2" fill="#6a5bb0"/><circle cx="60" cy="30" r="6" fill="#6a5bb0"/></svg>`;
      case "player":   // 게임보이 플레이어(게임큐브 아래에 붙여 TV 로)
        return `<svg viewBox="0 0 130 80"><rect x="10" y="10" width="110" height="40" rx="6" fill="#4b3f8f"/><rect x="10" y="44" width="110" height="26" rx="4" fill="#2a2450"/><rect x="40" y="52" width="50" height="8" rx="2" fill="#111"/>${img(art, 30, 14, 40, 28)}<text x="96" y="34" text-anchor="middle" font-family="Arial" font-weight="700" font-style="italic" font-size="7" fill="#eee">GAME BOY</text><text x="96" y="42" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5" fill="#ccc">PLAYER</text></svg>`;
      case "ereader":  // 카드 e 리더 + 카드
        return `<svg viewBox="0 0 100 80"><rect x="8" y="18" width="60" height="46" rx="5" fill="#9ea4ad"/><rect x="14" y="28" width="48" height="6" rx="2" fill="#333"/><text x="38" y="52" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#333">e-Reader</text>
          <g transform="rotate(12 80 40)"><rect x="66" y="12" width="28" height="40" rx="2" fill="#fff" stroke="#aaa"/>${img(art, 68, 14, 24, 26)}<rect x="68" y="44" width="24" height="5" fill="#222" opacity=".6"/></g></svg>`;
      case "wireless": // 무선 어댑터(파이어레드·리프그린 상자에 들어 있던)
        return `<svg viewBox="0 0 70 50"><rect x="14" y="6" width="40" height="34" rx="6" fill="#d8dce2" stroke="#999"/><rect x="22" y="38" width="24" height="8" rx="2" fill="#8d8e94"/><path d="M26 16q8 -8 16 0M29 21q5 -5 10 0" stroke="#5a4b9a" stroke-width="2.5" fill="none"/><circle cx="34" cy="26" r="2.5" fill="#5a4b9a"/></svg>`;
      case "light":    // 웜 라이트 — 처음 어드밴스는 화면에 불이 없었다
        return `<svg viewBox="0 0 110 70"><path d="M20 60q10 -40 50 -44" stroke="#333" stroke-width="4" fill="none"/><rect x="12" y="56" width="20" height="10" rx="3" fill="#6a5bb0"/><circle cx="74" cy="14" r="8" fill="#ffd"/><circle cx="74" cy="14" r="20" fill="#ffd" opacity=".25"/></svg>`;
      case "mag":
        return `<svg viewBox="0 0 110 140"><rect x="6" y="6" width="96" height="128" fill="#fffbe6" stroke="#999"/>${img(art, 12, 34, 84, 76)}<rect x="6" y="6" width="96" height="28" fill="#3a2f80"/>
          <text x="54" y="27" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="16" fill="#fff">게임 잡지</text><text x="54" y="124" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#3a2f80">휴대 게임기 특집</text></svg>`;
    }
    return "";
  }

  window.GBA_RENDER = {console: console_, pad, prop, showcase, hand};
})();
