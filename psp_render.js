/* 내집 오락실 · PSP(플레이스테이션 포터블) — 기계·소품을 실물처럼 그리는 SVG (그림 파일 없이 코드로)
   이 방도 게임보이 어드밴스 방처럼 TV 대신 커다란 PSP(CSS, psp.html 의 .tv)가 화면이다. PSP_RENDER.console(kind) 는 그 윗변 뒤쪽의 열린 UMD 뚜껑만 그린다.
   PSP_RENDER.console(kind) → {svg, slot:{x,y,w}}  (400×170, .machine 이 큰 PSP 윗변에 겹쳐 놓임)
   PSP_RENDER.hand(kind) → 실물 비율의 작은 PSP(진열장·인트로용, 200×100)
   kind: p1000(2004 첫 PSP · 피아노 블랙) · p2000(2007 얇은 PSP · 세라믹 화이트) · p3000(2008 · 미스틱 실버) · go(2009 PSP go · 밀어 여는 몸, 진열장만) */
(() => {
  "use strict";
  let uid = 0;
  const BODY = {p1000: ["#34353b", "#0b0b0d"], p2000: ["#f6f6f3", "#c6c7ca"], p3000: ["#d2d5da", "#7f848d"], go: ["#2c2d32", "#0b0b0d"]};
  const INK = {p1000: "#9a9ca4", p2000: "#7a7c82", p3000: "#4a4d55", go: "#8a8c94"};
  const strip = s => s.replace(/^<svg[^>]*>|<\/svg>$/g, "");

  // 큰 PSP 윗변 뒤쪽 — 위로 젖혀 연 UMD 뚜껑과 디스크 자리(가운데 아래가 UMD 가 앉는 곳)
  function console_(kind){
    const [a, b] = BODY[kind] || BODY.p1000;
    return {svg: `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs><linearGradient id="umdLid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
      <path d="M148 150q0 -60 52 -64q52 4 52 64z" fill="url(#umdLid)" stroke="#0006"/>
      <path d="M160 148q0 -48 40 -52q40 4 40 52z" fill="#0004"/>
      <text x="200" y="128" text-anchor="middle" font-family="Arial" font-weight="700" font-size="8" letter-spacing="2" fill="${INK[kind] || INK.p1000}">UMD</text>
      <rect x="140" y="150" width="120" height="20" rx="4" fill="${b}"/><rect x="150" y="154" width="100" height="16" rx="3" fill="#141416"/>
      <circle cx="200" cy="170" r="9" fill="#2a2b30"/></svg>`,
      slot: {x: 168, y: 104, w: 64}};
  }

  // 작은 PSP — 200×100. art 를 주면 화면에 그 그림
  function hand(kind, art){
    const id = ++uid, k = BODY[kind] ? kind : "p1000", [a, b] = BODY[k], ink = INK[k];
    const grad = `<defs><linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;
    const scr = (x, y, w, h) => `<rect x="${x - 3}" y="${y - 3}" width="${w + 6}" height="${h + 6}" rx="2" fill="#050506"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#1d2230"/>
      ${art ? `<clipPath id="s${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#s${id})"/>`
            : `<path d="M${x} ${y + h * .7}q${w * .3} ${-h * .4} ${w} ${-h * .2}v${h * .5}h${-w}z" fill="#2c3a5a"/>`}
      <path d="M${x} ${y}h${w * .45}l${-w * .2} ${h}h${-w * .25}z" fill="#fff" opacity=".07"/>`;
    const pad = (x, y) => `<circle cx="${x}" cy="${y}" r="10" fill="#0003"/>${[[0, -6], [6, 0], [0, 6], [-6, 0]].map(([dx, dy]) => `<rect x="${x + dx - 3}" y="${y + dy - 3}" width="6" height="6" rx="1" fill="${ink}"/>`).join("")}`;
    const face = (x, y, s) => `<circle cx="${x}" cy="${y}" r="${s * 1.9}" fill="#0003"/>${[["#3bb39a", 0, -1], ["#e8455a", 1, 0], ["#6c8fe0", 0, 1], ["#d873c0", -1, 0]].map(([c, dx, dy]) =>
      `<circle cx="${x + dx * s}" cy="${y + dy * s}" r="${s * .55}" fill="${k === "p2000" || k === "p3000" ? "#e9eaee" : "#1a1a1d"}" stroke="${c}" stroke-width="1"/>`).join("")}`;
    if (k === "go"){   // PSP go — 위 화면을 밀어 올리면 아래에 단추가 나온다
      return `<svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${grad}
        <rect x="48" y="44" width="104" height="52" rx="16" fill="#1a1b1f" stroke="#0006"/>${pad(68, 66)}${face(132, 66, 6)}
        <rect x="44" y="4" width="112" height="60" rx="20" fill="url(#g${id})" stroke="#0006"/>${scr(62, 12, 76, 43)}
        <text x="100" y="62" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4" fill="${ink}">PSP go</text></svg>`;
    }
    const slim = k !== "p1000";
    return `<svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${grad}
      <rect x="6" y="18" width="188" height="72" rx="36" fill="url(#g${id})" stroke="#0007"/>
      <path d="M22 22h40v-4q-24 -2 -40 4z" fill="${ink}" opacity=".6"/><path d="M178 22h-40v-4q24 -2 40 4z" fill="${ink}" opacity=".6"/>
      <rect x="20" y="20" width="160" height="${slim ? 3 : 4}" rx="1.5" fill="#fff" opacity=".18"/>
      ${scr(54, 28, 92, 52)}
      ${pad(31, 46)}<ellipse cx="31" cy="70" rx="6" ry="5" fill="#0005"/><circle cx="31" cy="70" r="4" fill="${ink}"/>
      ${face(169, 50, 7)}
      <text x="55" y="25" font-family="Arial" font-weight="700" font-size="4.5" letter-spacing=".5" fill="${ink}">SONY</text>
      <text x="166" y="82" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="7" font-style="italic" fill="${ink}">PSP</text>
      ${[0, 1, 2, 3].map(i => `<rect x="${68 + i * 9}" y="84" width="6" height="2" rx="1" fill="${ink}" opacity=".8"/>`).join("")}
      ${[0, 1].map(i => `<rect x="${114 + i * 9}" y="84" width="6" height="2" rx="1" fill="${ink}" opacity=".8"/>`).join("")}
      <circle cx="16" cy="54" r="1.5" fill="#3f6"/></svg>`;
  }
  // 진열장(400×170): PSP-1000(2004)·PSP-2000(2007)·PSP-3000(2008)·PSP go(2009)
  function showcase(){
    return `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="200" cy="160" rx="175" ry="8" fill="#000" opacity=".4"/>
      <g transform="translate(4 8) scale(1.05)">${strip(hand("p1000"))}</g>
      <g transform="translate(206 22) scale(.92)">${strip(hand("p2000"))}</g>
      <g transform="translate(40 96) scale(.62)">${strip(hand("p3000"))}</g>
      <g transform="translate(250 98) scale(.58)">${strip(hand("go"))}</g></svg>`;
  }
  // 앞에 놓인 다른 사람의 PSP — 무선(애드혹)으로 함께 사냥. 240×110
  function pad(kind){
    const other = kind === "p1000" ? "p2000" : "p1000";
    return `<svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg"><g transform="translate(70 30) scale(.82) rotate(-6 100 50)">${strip(hand(other))}</g>
      ${[0, 1, 2].map(i => `<path d="M${40 - i * 9} ${44 - i * 9}q${20 + i * 9} ${-14 - i * 6} ${40 + i * 18} 0" stroke="#5fb4ff" stroke-width="3" fill="none" opacity="${.9 - i * .25}"/>`).join("")}
      <text x="60" y="16" text-anchor="middle" font-family="Arial" font-weight="700" font-size="9" fill="#5fb4ff">WLAN</text></svg>`;
  }

  const img = (art, x, y, w, h, extra) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" ${extra || ""}/>` : "";
  // UMD 한 장(껍데기 + 창으로 보이는 디스크) — 소품용
  const umd = (x, y, s, art, id) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 64v-34a32 32 0 0 1 64 0v34q0 6 -6 6h-52q-6 0 -6 -6z" fill="#d9dce2" stroke="#8a8e96"/>
      <circle cx="32" cy="32" r="26" fill="#bcc4d0"/><clipPath id="u${id}"><circle cx="32" cy="32" r="25"/></clipPath>${img(art, 7, 7, 50, 50, `clip-path="url(#u${id})" opacity=".9"`)}
      <circle cx="32" cy="32" r="6" fill="#e8ebf0" stroke="#999"/><rect x="18" y="60" width="28" height="6" rx="2" fill="#2a2b30"/>
      <text x="32" y="65" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.5" fill="#fff">UMD</text></g>`;
  function prop(k, art){
    const id = ++uid;
    switch (k){
      case "umdcase":   // UMD 케이스 — 위에 검은 「PSP」 띠, 그해 상자 그림
        return `<svg viewBox="0 0 100 120"><path d="M14 8l6 -5h62l-6 5z" fill="#ccc"/><path d="M76 8l6 -5v108l-6 5z" fill="#999"/><rect x="14" y="8" width="62" height="108" rx="3" fill="#eee"/>
          ${img(art, 16, 20, 58, 94)}<rect x="14" y="8" width="62" height="12" rx="2" fill="#111"/><text x="45" y="17" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="8" fill="#fff">PSP</text>
          <rect x="14" y="8" width="62" height="108" rx="3" fill="none" stroke="#fff8"/></svg>`;
      case "umd":       // 꺼내 놓은 UMD 한 장
        return `<svg viewBox="0 0 90 90">${umd(14, 8, 1, art, id)}</svg>`;
      case "umdvideo":  // UMD 비디오 영화(2005~) — 영화도 UMD 로 팔았다
        return `<svg viewBox="0 0 100 120"><rect x="18" y="8" width="62" height="108" rx="3" fill="#e9edf5"/><rect x="20" y="22" width="58" height="80" fill="#1a2340"/>
          <path d="M20 92l18 -30 12 16 8 -10 20 24z" fill="#3a4f80"/><circle cx="62" cy="40" r="7" fill="#f4e7a0"/>
          <rect x="18" y="8" width="62" height="14" rx="2" fill="#1d4fa8"/><text x="49" y="18" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#fff">UMD VIDEO</text>
          <text x="49" y="111" text-anchor="middle" font-family="Arial" font-weight="700" font-size="6" fill="#1d4fa8">MOVIE</text></svg>`;
      case "memstick":  // 메모리 스틱 PRO Duo
        return `<svg viewBox="0 0 80 50"><g transform="rotate(-12 40 25)"><rect x="12" y="14" width="56" height="24" rx="2" fill="#3a3f8f"/><path d="M12 14h8v-2h-8z" fill="#3a3f8f"/>
          <rect x="16" y="18" width="34" height="16" rx="1" fill="#e8e8f0"/><text x="33" y="25" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.5" fill="#3a3f8f">MEMORY STICK</text><text x="33" y="31" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5" fill="#d22">PRO Duo 1GB</text>
          ${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${55 + (i % 2) * 5}" y="${17 + Math.floor(i / 2) * 6}" width="3" height="4" fill="#d4b04a"/>`).join("")}</g></svg>`;
      case "charger":   // AC 어댑터
        return `<svg viewBox="0 0 110 60"><rect x="8" y="16" width="44" height="30" rx="5" fill="#2a2a2e"/><rect x="18" y="6" width="5" height="12" fill="#bbb"/><rect x="34" y="6" width="5" height="12" fill="#bbb"/>
          <path d="M52 32q30 -22 50 6" stroke="#2a2a2e" stroke-width="3.5" fill="none"/><circle cx="102" cy="38" r="4" fill="#e3b04a"/><text x="30" y="35" text-anchor="middle" font-family="Arial" font-weight="700" font-size="6" fill="#aaa">5V AC</text></svg>`;
      case "earphone":  // 리모컨 달린 이어폰(밸류 팩)
        return `<svg viewBox="0 0 110 70"><path d="M18 18q-6 30 30 34q20 2 30 -10M40 16q4 26 20 30" stroke="#ddd" stroke-width="2" fill="none"/>
          <circle cx="18" cy="16" r="7" fill="#eee" stroke="#999"/><circle cx="40" cy="14" r="7" fill="#eee" stroke="#999"/>
          <rect x="70" y="34" width="26" height="12" rx="4" fill="#c9ccd2" stroke="#888"/><circle cx="79" cy="40" r="2" fill="#555"/><circle cx="87" cy="40" r="2" fill="#555"/><path d="M96 40q8 0 10 14" stroke="#ddd" stroke-width="2" fill="none"/></svg>`;
      case "pouch":     // 파우치와 손목끈(밸류 팩)
        return `<svg viewBox="0 0 110 70"><rect x="8" y="14" width="80" height="44" rx="20" fill="#2e2f35"/><rect x="8" y="14" width="80" height="44" rx="20" fill="none" stroke="#555" stroke-dasharray="3 3"/>
          <text x="48" y="40" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="11" fill="#77797f">PSP</text><path d="M88 34q18 -4 16 14t-16 4" stroke="#444" stroke-width="2.5" fill="none"/></svg>`;
      case "mag":       // 게임 잡지 — 몬스터 헌터 공략
        return `<svg viewBox="0 0 110 140"><rect x="6" y="6" width="96" height="128" fill="#fffbe6" stroke="#999"/>${img(art, 12, 34, 84, 76)}<rect x="6" y="6" width="96" height="28" fill="#1c1c22"/>
          <text x="54" y="27" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="16" fill="#fff">게임 잡지</text><text x="54" y="124" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#c0392b">몬스터 헌터 공략</text></svg>`;
      case "jjajang":   // 평화반점 손님 테이블 — 짜장면 그릇·단무지
        return `<svg viewBox="0 0 130 70"><ellipse cx="50" cy="44" rx="40" ry="16" fill="#fff" stroke="#c33" stroke-width="2"/><ellipse cx="50" cy="40" rx="30" ry="10" fill="#3a2410"/>
          <path d="M30 38q10 -6 20 0t20 0" stroke="#5a3a1a" stroke-width="2" fill="none"/><path d="M68 14l-14 26M76 16l-18 25" stroke="#c9a46a" stroke-width="2.5"/>
          <ellipse cx="108" cy="50" rx="16" ry="7" fill="#fff" stroke="#c33"/><path d="M98 48h20M100 52h16" stroke="#f2d23a" stroke-width="3"/></svg>`;
    }
    return "";
  }

  window.PSP_RENDER = {console: console_, pad, prop, showcase, hand, umd};
})();
