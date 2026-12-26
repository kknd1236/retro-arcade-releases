/* 내집 오락실 · 네오지오 CD — 본체·패드·소품 SVG (그림 파일 없이 코드로)
   네오지오 방의 그림(neogeo_render.js)을 먼저 불러 둔다 — 톱 로더(cd)·CDZ·CD 패드·CD 케이스·잡지는 그쪽 그림을 그대로 쓰고,
   여기서는 CD 방에만 있는 것을 더 그린다.
   NGCD_RENDER.console(kind) → {svg, slot:{x,y,w}}  (400×170. slot = CD 가 내려앉는 곳)
   kind: front(1994.9 첫 판 · 앞으로 트레이가 나오는 프런트 로더, 일본에만 약 2만 5천 대) · top(1994.11 톱 로더) · cdz(1995.12 CDZ) */
(() => {
  "use strict";
  const NG = window.NEOGEO_RENDER;
  let uid = 0;
  const T = (x, y, s, txt, o) => `<text x="${x}" y="${y}" font-family="Arial,Helvetica" font-size="${s}" fill="#b9babe" ${o || ""}>${txt}</text>`;
  const cdLogo = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" text-anchor="middle"><text x="0" y="0" font-family="Times New Roman,serif" font-weight="700" font-size="16" fill="none" stroke="#d6d7da" stroke-width=".7" letter-spacing=".4">NEO·GEO<tspan font-family="Arial" font-size="15" dx="4">CD</tspan></text></g>`;
  // 은빛 CD 한 장(무지개 빛) — 가운데 (cx, cy), 반지름 r, 납작한 정도 k(1 = 정면)
  const disc = (cx, cy, r, k, id) => `<defs><radialGradient id="dg${id}" cx=".5" cy=".5" r=".5"><stop offset=".18" stop-color="#eee"/><stop offset=".22" stop-color="#9aa"/><stop offset=".26" stop-color="#e8e8ee"/><stop offset=".6" stop-color="#cfe6ff"/><stop offset=".8" stop-color="#f6c9ef"/><stop offset="1" stop-color="#fff3b0"/></radialGradient></defs>
    <ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${r * k}" fill="url(#dg${id})" stroke="#8a8d96" stroke-width=".6"/><ellipse cx="${cx}" cy="${cy}" rx="${r * .18}" ry="${r * .18 * k}" fill="#1a1b1e"/>
    <path d="M${cx - r * .7} ${cy - r * k * .3}q${r * .5} ${-r * k * .5} ${r * 1.2} ${-r * k * .2}" fill="none" stroke="#fff" stroke-width="1.4" opacity=".55"/>`;

  /* 프런트 로더(1994.9.9 첫 판): 넓고 납작한 검은 상자. 윗면 앞쪽에 NEO·GEO CD, 뒤쪽 바람구멍,
     앞면 왼쪽에 트레이(열려서 CD 를 받는 중), 오른쪽에 POWER·OPEN 단추와 패드 단자 1·2 */
  function front(id){
    const x0 = 24, yb = 40, W = 300, D = 92, H = 40, kx = .36, ky = .46, yf = yb + ky * D;
    const top = `matrix(1 0 ${-kx} ${ky} ${x0 + kx * D} ${yb})`, side = `matrix(${-kx} ${ky} 0 1 ${x0 + W + kx * D} ${yb})`;
    // 앞면 트레이: 앞면 u 30~170 에서 앞으로 46 만큼 나온 판(평면도 좌표를 앞면 밖으로)
    const tu0 = 30, tu1 = 170, out = 46;
    const P = (u, w) => [x0 + kx * D + u - kx * w, yb + ky * w];
    const [a0, b0] = P(tu0, D), [a1] = P(tu1, D), [c0, d0] = P(tu0, D + out), [c1] = P(tu1, D + out);
    const tcx = (a0 + a1 + c0 + c1) / 4, tcy = (b0 + d0) / 2 + 2;
    return {slot: {x: tcx - 46, y: tcy - 6, w: 92}, svg: `
      <defs>
        <linearGradient id="tp${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e2f34"/><stop offset="1" stop-color="#18191c"/></linearGradient>
        <linearGradient id="fr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#25262b"/><stop offset="1" stop-color="#09090b"/></linearGradient>
        <linearGradient id="sd${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0e0e10"/><stop offset="1" stop-color="#1e1f23"/></linearGradient>
        <linearGradient id="tr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3b41"/><stop offset="1" stop-color="#1b1c20"/></linearGradient>
        <filter id="bl${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
      </defs>
      <ellipse cx="${x0 + W / 2 + 20}" cy="${yf + H + 6}" rx="${W / 2 + 36}" ry="10" fill="#000" opacity=".6" filter="url(#bl${id})"/>
      <g transform="${side}"><path d="M0 0h${D}v${H - 2}q0 2 -2 2h${-D + 2}z" fill="url(#sd${id})"/>
        ${Array.from({length: 6}, (_, i) => `<rect x="${14 + i * 12}" y="6" width="6" height="${H - 12}" rx="1.4" fill="#050506"/>`).join("")}</g>
      <g transform="${top}">
        <rect x="0" y="0" width="${W}" height="${D}" rx="5" fill="url(#tp${id})"/>
        <path d="M3 1h${W - 6}" stroke="#55575e" stroke-width="1"/>
        ${[0, 1, 2, 3].map(g => `<g transform="translate(${196 + g * 24} 6)">${Array.from({length: 6}, (_, i) => `<rect x="0" y="${i * 3.4}" width="19" height="1.8" rx=".6" fill="#050506"/>`).join("")}</g>`).join("")}
        <text x="14" y="16" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="10" fill="#e9e9ec">SNK</text>
        <path d="M18 ${D - 8}h${W - 36}" stroke="#0a0a0c" stroke-width="1.2"/>
      </g>
      ${cdLogo(x0 + kx * D * .3 + 150, yb + ky * D * .72, .95)}
      <g transform="translate(${x0} ${yf})">
        <path d="M0 0h${W}v${H - 2}q0 2 -2 2h${-W + 4}q-2 0 -2 -2z" fill="url(#fr${id})"/>
        <path d="M0 .5h${W}" stroke="#4b4d54"/>
        <rect x="${tu0 - 4}" y="8" width="${tu1 - tu0 + 8}" height="12" rx="2" fill="#050506"/>
        ${T(tu0, 32, 3.6, "CD-ROM · 1X")}
        <circle cx="206" cy="14" r="6" fill="#0a0a0c"/><circle cx="206" cy="13.4" r="4.8" fill="#c9cacd"/>${T(206, 27, 3.2, "POWER", `text-anchor="middle"`)}
        <rect x="222" y="10" width="14" height="6" rx="1.4" fill="#c9cacd"/>${T(229, 27, 3.2, "OPEN", `text-anchor="middle"`)}
        <circle class="led" cx="246" cy="13" r="1.4" fill="#f33"/>
        <rect x="256" y="8" width="16" height="9" rx="1.5" fill="#3a3b40"/><rect x="258" y="10" width="12" height="5" rx="1" fill="#050506"/>${T(264, 24, 3.2, "1", `text-anchor="middle"`)}
        <rect x="276" y="8" width="16" height="9" rx="1.5" fill="#3a3b40"/><rect x="278" y="10" width="12" height="5" rx="1" fill="#050506"/>${T(284, 24, 3.2, "2", `text-anchor="middle"`)}
        <rect x="0" y="${H - 4}" width="${W}" height="4" fill="#050506"/>
      </g>
      <!-- 열린 트레이 -->
      <path d="M${a0} ${b0 + 10}L${a1} ${b0 + 10}L${c1} ${d0 + 10}L${c0} ${d0 + 10}z" fill="#08080a"/>
      <path d="M${a0} ${b0 + 8}L${a1} ${b0 + 8}L${c1} ${d0 + 8}L${c0} ${d0 + 8}z" fill="url(#tr${id})" stroke="#000" stroke-width=".8"/>
      <ellipse cx="${tcx}" cy="${tcy + 8}" rx="40" ry="${40 * ky * .9}" fill="#121316" stroke="#000" stroke-width=".6"/>
      <path d="M${c0} ${d0 + 8}L${c1} ${d0 + 8}v4L${c0} ${d0 + 12}z" fill="#2a2b30"/>`};
  }

  function console_(kind){
    if (kind === "top") return NG.console("cd");
    if (kind === "cdz") return NG.console("cdz");
    const id = ++uid, r = front(id);
    return {svg: `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${r.svg}</svg>`, slot: r.slot};
  }

  // 진열장: 뚜껑 위에 CD 한 장을 얹은 톱 로더
  function showcase(){
    const id = ++uid, r = NG.console("cd");
    return r.svg.replace("</svg>", `${disc(r.slot.x + r.slot.w / 2, r.slot.y - 10, 44, .4, id)}</svg>`);
  }

  const img = (art, x, y, w, h) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>` : "";
  function prop(k, art){
    const id = ++uid;
    switch (k){
      case "price":    // 가격표 — 롬팩 3만 엔쯤이 CD 로 7천 엔쯤(일본 위키백과)
        return `<svg viewBox="0 0 120 90"><rect x="6" y="8" width="108" height="76" rx="3" fill="#fffbe6" stroke="#b9a978" transform="rotate(-4 60 46)"/>
          <g transform="rotate(-4 60 46)" font-family="Noto Sans KR,Arial" text-anchor="middle"><rect x="6" y="8" width="108" height="16" fill="#d8232a"/><text x="60" y="20" font-family="Black Han Sans,Arial Black" font-size="11" fill="#fff">가 격 표</text>
          <text x="60" y="40" font-size="9" fill="#555">롬팩 <tspan text-decoration="line-through">3만 엔쯤</tspan></text>
          <text x="60" y="62" font-family="Black Han Sans,Arial Black" font-size="16" fill="#c22">7천 엔쯤</text><text x="60" y="76" font-size="8" font-weight="700" fill="#333">CD 판</text></g></svg>`;
      case "loading":  // 「NOW LOADING」 쪽지와 모래시계
        return `<svg viewBox="0 0 120 80"><rect x="8" y="10" width="76" height="58" fill="#000" stroke="#333" transform="rotate(5 46 39)"/>
          <g transform="rotate(5 46 39)"><text x="46" y="38" text-anchor="middle" font-family="Press Start 2P,monospace" font-size="6.4" fill="#fff">NOW</text><text x="46" y="50" text-anchor="middle" font-family="Press Start 2P,monospace" font-size="6.4" fill="#fff">LOADING</text>
          ${[0, 1, 2].map(i => `<rect x="${36 + i * 8}" y="56" width="5" height="5" fill="#d8232a"/>`).join("")}</g>
          <path d="M92 16h22l-8 20 8 20h-22l8 -20z" fill="#cfe6ff" stroke="#7a6a4a" stroke-width="2"/><path d="M95 52l8 -10 8 10z" fill="#e8c46a"/><path d="M99 22h8l-4 8z" fill="#e8c46a"/></svg>`;
      case "audiocd":  // 음악 CD — 네오지오 CD 는 음악 CD 도 틀었다
        return `<svg viewBox="0 0 110 100"><rect x="8" y="12" width="84" height="76" rx="2" fill="#1b1c20" stroke="#555"/><rect x="12" y="16" width="76" height="68" fill="#2a2240"/>
          <text x="50" y="36" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="11" fill="#ffd34d">게임 음악</text><text x="50" y="50" text-anchor="middle" font-family="Arial Black" font-size="8" fill="#fff">SNK SOUND</text>
          ${disc(64, 74, 22, .32, id)}</svg>`;
      case "cdcase": case "mag": case "trans":
        return NG.prop(k, art);
      case "disc2":    // 상자에서 꺼낸 CD 알맹이(상자 그림 조각을 라벨로)
        return `<svg viewBox="0 0 100 100">${disc(50, 50, 44, 1, id)}<clipPath id="lc${id}"><circle cx="50" cy="50" r="26"/></clipPath><g clip-path="url(#lc${id})" opacity=".85">${img(art, 24, 24, 52, 52)}</g><circle cx="50" cy="50" r="7" fill="#1a1b1e" stroke="#ccc" stroke-width="2"/></svg>`;
    }
    return "";
  }

  window.NGCD_RENDER = {console: console_, pad: () => NG.pad("cd"), prop, showcase};
})();
