/* 내집 오락실 · 3DO — 본체·패드·소품을 실물처럼 그리는 SVG (그림 파일 없이 코드로)
   TDO_RENDER.console(kind) → {svg, slot:{x,y,w}}  (400×170. slot = CD 가 놓이는 자리 — 앞 트레이 또는 윗뚜껑 가운데)
   kind: fz1(1993 파나소닉 R·E·A·L 앞 트레이) · alive(1994 금성 3DO 얼라이브, 한국 220V) · fz10(1995 파나소닉 윗뚜껑) · alive2(1995.12 LG 얼라이브 II)
   (전역 이름은 숫자로 시작할 수 없어 TDO_) */
(() => {
  "use strict";
  let uid = 0;
  const NS = `vector-effect="non-scaling-stroke"`;
  // 3DO 로고 — 굵은 기울임 「3DO」, (x, y) 는 글자 바탕선 가운데
  const LOGO = (x, y, s, col) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial Black,Arial,Helvetica" font-weight="900" font-style="italic" font-size="${s}" fill="${col}" letter-spacing="-.5">3DO</text>`;

  // 3/4 시점 상자(ps1_render.js 와 같은 틀) — 윗면 (u 가로, w 깊이 0=뒤 ~ D=앞), 옆면 (w, h), 앞면 (u, h)
  const box = (x0, yb, W, D, H, kx, ky) => ({x0, yb, W, D, H, kx, ky, yf: yb + ky * D,
    top: `matrix(1 0 ${-kx} ${ky} ${x0 + kx * D} ${yb})`,
    side: `matrix(${-kx} ${ky} 0 1 ${x0 + W + kx * D} ${yb})`,
    front: `translate(${x0} ${yb + ky * D})`,
    pt: (u, w) => [x0 + kx * D + u - kx * w, yb + ky * w]});

  const defs = (id, top, front, side) => `<defs>
      <linearGradient id="tp${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top[0]}"/><stop offset="1" stop-color="${top[1]}"/></linearGradient>
      <linearGradient id="fr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${front[0]}"/><stop offset="1" stop-color="${front[1]}"/></linearGradient>
      <linearGradient id="sd${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${side[0]}"/><stop offset="1" stop-color="${side[1]}"/></linearGradient>
      <radialGradient id="bt${id}" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#5a5c63"/><stop offset="1" stop-color="#1b1c20"/></radialGradient>
      <filter id="bl${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
    </defs>`;
  const shadow = (b, id) => `<ellipse cx="${b.x0 + b.W / 2 + 26}" cy="${b.yf + b.H + 4}" rx="${b.W / 2 + 28}" ry="10" fill="#000" opacity=".5" filter="url(#bl${id})"/>`;
  const vents = (b, n, col) => Array.from({length: n}, (_, i) => `<rect x="${10 + i * (b.D - 20) / n}" y="7" width="2.4" height="${b.H - 14}" rx="1" fill="${col}"/>`).join("");
  // 패드 단자(3DO 패드는 하나만 꽂고, 나머지는 패드 꼬리에 줄줄이 잇는다)
  const port = (u, h) => `<rect x="${u}" y="${h}" width="26" height="11" rx="2" fill="#0c0c0e"/><rect x="${u + 3}" y="${h + 3}" width="20" height="5" rx="1" fill="#2c2d33"/>
      ${[0, 1, 2, 3, 4].map(i => `<rect x="${u + 5 + i * 3.6}" y="${h + 4}" width="1.6" height="3" fill="#8d8f96"/>`).join("")}`;
  const btn = (u, h, w, label, col) => `<rect x="${u}" y="${h + 1.2}" width="${w}" height="9" rx="2" fill="#000"/><rect x="${u}" y="${h}" width="${w}" height="9" rx="2" fill="url(#bt${uid})" stroke="#55575e" stroke-width=".5" ${NS}/>
      <text x="${u + w / 2}" y="${h + 16}" text-anchor="middle" font-family="Arial" font-size="4" fill="${col || "#9a9ca4"}" letter-spacing=".3">${label}</text>`;

  /* FZ-1 · 얼라이브: 넓고 납작한 검은 상자, 앞면 왼쪽에 길게 나오는 CD 트레이, 오른쪽 전원·꺼내기·볼륨·헤드폰·패드 단자 */
  function wide(id, kind){
    const gs = kind === "alive";
    const b = box(10, 40, 318, 116, 40, .42, .5);
    const [tx, ty] = [b.x0 + 120, b.yf + 15];   // 트레이 가운데(화면 좌표)
    return {slot: {x: tx - 48, y: ty + 4, w: 96}, svg: `
      ${defs(id, gs ? ["#3a3b40", "#25262a"] : ["#34353a", "#1f2024"], gs ? ["#2c2d32", "#16171a"] : ["#26272b", "#121316"], ["#151619", "#24252a"])}
      ${shadow(b, id)}
      <g transform="${b.side}"><path d="M0 0h${b.D}v${b.H - 2}q0 2 -2 2h${-b.D + 2}z" fill="url(#sd${id})"/>${vents(b, 20, "#08080a")}</g>
      <g transform="${b.top}">
        <rect x="0" y="0" width="${b.W}" height="${b.D}" rx="5" fill="url(#tp${id})"/>
        <path d="M6 3h${b.W - 12}" stroke="#fff" stroke-opacity=".14" stroke-width="1.2" ${NS}/>
        <!-- 위에서 보이는 트레이 덮개 금 · 오른쪽 바람구멍 -->
        <rect x="40" y="${b.D - 66}" width="160" height="62" rx="3" fill="none" stroke="#0d0d10" stroke-width="1" ${NS}/>
        <rect x="41" y="${b.D - 65}" width="158" height="60" rx="3" fill="none" stroke="#fff" stroke-opacity=".06" stroke-width=".8" ${NS}/>
        ${Array.from({length: 9}, (_, i) => `<rect x="${232 + i * 8}" y="18" width="3" height="40" rx="1.4" fill="#0b0b0d"/>`).join("")}
        ${LOGO(120, b.D - 28, 22, gs ? "#6b6d74" : "#55575e")}
        ${gs ? `<text x="270" y="${b.D - 30}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="8.5" fill="#c9cbd1" letter-spacing=".6">ALIVE</text>
               <text x="270" y="${b.D - 19}" text-anchor="middle" font-family="Arial" font-size="4.6" fill="#8d9097" letter-spacing=".4">INTERACTIVE MULTIPLAYER</text>`
             : `<text x="270" y="${b.D - 30}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#b9bbc1" letter-spacing="1.6">R·E·A·L</text>
               <text x="270" y="${b.D - 19}" text-anchor="middle" font-family="Arial" font-size="4.6" fill="#8d9097" letter-spacing=".4">INTERACTIVE MULTIPLAYER</text>`}
      </g>
      <g transform="${b.front}">
        <path d="M0 0h${b.W}v${b.H - 3}q0 3 -3 3h${-b.W + 6}q-3 0 -3 -3z" fill="url(#fr${id})"/>
        <path d="M0 .5h${b.W}" stroke="#55575e" stroke-width="1"/>
        <!-- CD 트레이 -->
        <rect x="40" y="8" width="160" height="15" rx="2" fill="#0a0a0c"/><rect x="42" y="10" width="156" height="11" rx="1.5" fill="#1c1d21"/>
        <path d="M42 15.5h156" stroke="#2f3036" stroke-width=".8"/>
        <text x="190" y="31" text-anchor="end" font-family="Arial" font-size="4" fill="#7c7f86" letter-spacing=".4">COMPACT DISC</text>
        ${gs ? `<text x="14" y="21" font-family="Arial" font-weight="700" font-size="9.5" fill="#d23a3a" letter-spacing=".3">GoldStar</text>`
             : `<text x="12" y="21" font-family="Arial" font-weight="700" font-size="8" fill="#c9cbd1" letter-spacing=".4">Panasonic</text>`}
        ${btn(212, 9, 18, "POWER")}${btn(236, 9, 14, "OPEN/CLOSE")}
        <rect class="led" x="216" y="5" width="8" height="1.6" rx=".8" fill="#3f3"/>
        <circle cx="266" cy="15" r="5" fill="#0c0c0e"/><circle cx="266" cy="15" r="3.4" fill="url(#bt${id})"/><text x="266" y="27" text-anchor="middle" font-family="Arial" font-size="3.6" fill="#8d9097">VOLUME</text>
        ${port(282, 9)}
        <rect x="0" y="${b.H - 2}" width="${b.W}" height="2" fill="#050506"/>
      </g>`};
  }

  /* FZ-10 · 얼라이브 II: 작고 둥근 모서리 상자, 윗면에 네모난 CD 뚜껑과 OPEN 단추, 앞면은 전원·패드 단자 하나 */
  function top(id, kind){
    const lg = kind === "alive2";
    const b = box(54, 40, 250, 128, 32, .42, .5), lc = [112, 66];   // 뚜껑 가운데(평면도)
    const [cx, cy] = b.pt(...lc);
    return {slot: {x: cx - 46, y: cy + 4, w: 92}, svg: `
      ${defs(id, lg ? ["#3d3e44", "#26272c"] : ["#36373d", "#212226"], ["#2a2b30", "#121316"], ["#151619", "#2a2b30"])}
      ${shadow(b, id)}
      <g transform="${b.side}"><path d="M0 0h${b.D}v${b.H - 2}q0 2 -2 2h${-b.D + 2}z" fill="url(#sd${id})"/>${vents(b, 16, "#09090b")}</g>
      <g transform="${b.top}">
        <rect x="0" y="0" width="${b.W}" height="${b.D}" rx="14" fill="url(#tp${id})"/>
        <path d="M14 3h${b.W - 28}" stroke="#fff" stroke-opacity=".16" stroke-width="1.2" ${NS}/>
        <!-- CD 뚜껑 -->
        <rect x="${lc[0] - 62}" y="${lc[1] - 56}" width="124" height="112" rx="10" fill="#141518"/>
        <rect x="${lc[0] - 60}" y="${lc[1] - 55}" width="120" height="108" rx="9" fill="${lg ? "#34353b" : "#2e2f34"}"/>
        <path d="M${lc[0] - 52} ${lc[1] - 52}h104" stroke="#fff" stroke-opacity=".12" stroke-width="1" ${NS}/>
        ${LOGO(lc[0], lc[1] + 8, 26, lg ? "#6e7078" : "#5c5e66")}
        <text x="${lc[0]}" y="${lc[1] + 22}" text-anchor="middle" font-family="Arial" font-size="5" fill="#8d9097" letter-spacing=".5">INTERACTIVE MULTIPLAYER</text>
        <!-- 오른쪽: 이름과 OPEN 단추 -->
        ${lg ? `<text x="205" y="44" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="15" fill="#c8103e">LG</text>
                <text x="205" y="58" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#c9cbd1" letter-spacing=".5">ALIVE II</text>`
              : `<text x="205" y="48" text-anchor="middle" font-family="Arial" font-weight="700" font-size="9" fill="#c9cbd1" letter-spacing=".3">Panasonic</text>
                <text x="205" y="58" text-anchor="middle" font-family="Arial" font-size="5" fill="#8d9097" letter-spacing="1">R·E·A·L II</text>`}
        <circle cx="205" cy="${b.D - 34}" r="11" fill="#0c0c0e"/><circle cx="205" cy="${b.D - 35}" r="10" fill="url(#bt${id})"/>
        <text x="205" y="${b.D - 33}" text-anchor="middle" font-family="Arial" font-size="4.4" fill="#c9cbd1">OPEN</text>
      </g>
      <g transform="${b.front}">
        <path d="M10 0h${b.W - 20}q10 0 10 6v${b.H - 9}q0 3 -3 3h${-b.W + 6}q-3 0 -3 -3v${-b.H + 9}q0 -6 10 -6z" fill="url(#fr${id})"/>
        ${btn(18, 9, 20, "POWER")}<rect class="led" x="44" y="12" width="7" height="1.8" rx=".9" fill="#3f3"/>
        ${port(b.W - 50, 8)}
        <rect x="6" y="${b.H - 2}" width="${b.W - 12}" height="2" fill="#050506"/>
      </g>`};
  }

  function console_(kind){
    const id = ++uid, r = kind === "fz10" || kind === "alive2" ? top(id, kind) : wide(id, kind);
    return {svg: `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${r.svg}</svg>`, slot: r.slot};
  }
  function showcase(){ return console_("alive").svg; }

  /* 패드: 콩팥 모양 검은 패드 — 왼쪽 십자키, 오른쪽 A·B·C 비스듬히, 어깨 L·R, 가운데 X(멈춤)·P(일시 정지), 아래 볼륨·헤드폰 구멍,
     뒤쪽에 다음 패드를 꽂는 단자(데이지 체인) — 240×110. 금성 얼라이브 패드는 조금 밝은 회색 */
  function pad(kind){
    const id = ++uid, gs = kind === "alive" || kind === "alive2";
    const body = gs ? "#3b3c42" : "#1f2024", hi = gs ? "#55575e" : "#3a3b41";
    const shape = "M120 26C150 22 182 16 206 26C228 36 234 64 226 84C218 102 200 106 188 96C178 88 168 80 150 78L90 78C72 80 62 88 52 96C40 106 22 102 14 84C6 64 12 36 34 26C58 16 90 22 120 26Z";
    const fb = (x, y, l) => `<circle cx="${x}" cy="${y + 1.2}" r="8.4" fill="#000" opacity=".45"/><circle cx="${x}" cy="${y}" r="8.2" fill="url(#bb${id})"/>
      <text x="${x}" y="${y + 3}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="8" fill="#c9cbd1">${l}</text>`;
    return `<svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="p${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hi}"/><stop offset=".55" stop-color="${body}"/><stop offset="1" stop-color="#0b0b0d"/></linearGradient>
        <radialGradient id="bb${id}" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#4a4b52"/><stop offset="1" stop-color="#121316"/></radialGradient>
      </defs>
      <path d="M120 24q0 -12 -14 -22" fill="none" stroke="#111" stroke-width="3.4" stroke-linecap="round"/>
      <rect x="112" y="16" width="16" height="9" rx="2" fill="#111"/><rect x="115" y="18" width="10" height="4" fill="#2c2d33"/>
      <rect x="30" y="16" width="46" height="12" rx="5" fill="#141518"/><rect x="164" y="16" width="46" height="12" rx="5" fill="#141518"/>
      <text x="53" y="25" text-anchor="middle" font-family="Arial" font-weight="700" font-size="6" fill="#777">L</text><text x="187" y="25" text-anchor="middle" font-family="Arial" font-weight="700" font-size="6" fill="#777">R</text>
      <path d="${shape}" fill="#000" opacity=".4" transform="translate(1 3)"/>
      <path d="${shape}" fill="url(#p${id})" stroke="#000" stroke-width=".8"/>
      <path d="M34 30C56 22 84 24 100 30" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="1.4"/>
      <!-- 십자키 -->
      <circle cx="56" cy="50" r="21" fill="#000" opacity=".25"/>
      <path d="M50 34h12v10h10v12h-10v10h-12v-10h-10v-12h10z" fill="#141518" stroke="#3a3b41" stroke-width=".8"/>
      <path d="M53 37h6M43 47v6" stroke="#fff" stroke-opacity=".18"/>
      <!-- A·B·C 비스듬히 -->
      ${fb(164, 60, "A")}${fb(182, 50, "B")}${fb(200, 40, "C")}
      <!-- 가운데: 3DO 글자, X·P 단추 -->
      ${LOGO(120, 44, 12, gs ? "#8d9097" : "#6b6d74")}
      <rect x="102" y="52" width="12" height="5" rx="2.4" fill="#0c0c0e"/><text x="108" y="63" text-anchor="middle" font-family="Arial" font-size="4" fill="#9a9ca4">X</text>
      <rect x="126" y="52" width="12" height="5" rx="2.4" fill="#0c0c0e"/><text x="132" y="63" text-anchor="middle" font-family="Arial" font-size="4" fill="#9a9ca4">P</text>
      <!-- 볼륨·헤드폰 -->
      <rect x="108" y="69" width="24" height="4" rx="2" fill="#0c0c0e"/><rect x="${gs ? 122 : 114}" y="69.4" width="5" height="3.2" rx="1" fill="#55575e"/>
      <text x="120" y="77" text-anchor="middle" font-family="Arial" font-size="3" fill="#7c7f86">VOLUME · ◎</text>
      ${gs ? `<text x="120" y="35" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.6" fill="#d23a3a">GoldStar</text>` : ""}
    </svg>`;
  }

  const img = (art, x, y, w, h) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>` : "";
  function prop(k, art){
    const id = ++uid;
    switch (k){
      case "cdcase":   // 3DO CD 케이스 + 디스크(윗면 「3DO」 인쇄)
        return `<svg viewBox="0 0 120 100"><circle cx="92" cy="66" r="24" fill="#d8d8de"/><circle cx="92" cy="66" r="24" fill="url(#r${id})" opacity=".45"/><circle cx="92" cy="66" r="6" fill="#fff" stroke="#bbb"/>
          ${LOGO(92, 56, 9, "#333")}
          <defs><linearGradient id="r${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fd4ff"/><stop offset=".5" stop-color="#f4b6e8"/><stop offset="1" stop-color="#fff2a8"/></linearGradient></defs>
          <rect x="6" y="10" width="80" height="80" rx="2" fill="#111"/>${img(art, 8, 12, 76, 76)}
          <rect x="6" y="10" width="80" height="80" rx="2" fill="#fff" opacity=".1" stroke="#ccc"/></svg>`;
      case "mag":      // 3DO 전문 잡지
        return `<svg viewBox="0 0 110 140"><rect x="6" y="6" width="96" height="128" fill="#fffbe6" stroke="#999"/>${img(art, 12, 36, 84, 74)}<rect x="6" y="6" width="96" height="30" fill="#111"/>
          ${LOGO(32, 29, 16, "#e8c21a")}<text x="74" y="27" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="12" fill="#fff">매거진</text>
          <text x="54" y="124" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#c22">신작 · 공략 · 얼라이브</text></svg>`;
      case "cafe":     // 동네 「3DO 카페」 간판
        return `<svg viewBox="0 0 130 80"><rect x="4" y="8" width="122" height="56" rx="4" fill="#1a1230" stroke="#e8c21a" stroke-width="3"/>
          ${LOGO(40, 44, 24, "#e8c21a")}<text x="94" y="42" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="18" fill="#ff6a9a">카페</text>
          <text x="65" y="58" text-anchor="middle" font-family="Noto Sans KR,Arial" font-size="7" fill="#d7d0ff">게임 · 음료 · 시간제</text><path d="M30 64v14M100 64v14" stroke="#555" stroke-width="2"/></svg>`;
      case "capcom":   // 캡콤 6단추 격투 패드(슈퍼 스파 II X 와 함께)
        return `<svg viewBox="0 0 120 60"><path d="M10 14q50 -8 100 0q8 14 0 32q-50 8 -100 0q-8 -16 0 -32z" fill="#1d1e22" stroke="#000"/>
          <path d="M26 22h6v6h6v6h-6v6h-6v-6h-6v-6h6z" fill="#0c0c0e" stroke="#3a3b41" stroke-width=".6"/>
          ${[0, 1, 2].map(i => `<circle cx="${70 + i * 12}" cy="${24 - i * 2}" r="4.6" fill="${["#d23a3a", "#e8c21a", "#3a7ad2"][i]}"/><circle cx="${70 + i * 12}" cy="${36 - i * 2}" r="4.6" fill="${["#d23a3a", "#e8c21a", "#3a7ad2"][i]}"/>`).join("")}
          <text x="60" y="54" text-anchor="middle" font-family="Arial" font-weight="700" font-size="6" fill="#aaa">CAPCOM</text></svg>`;
      case "vcd":      // 비디오 CD 어댑터 — 3DO 로 영화 CD 를
        return `<svg viewBox="0 0 110 76"><rect x="10" y="22" width="90" height="40" rx="4" fill="#26272c" stroke="#111"/><rect x="18" y="30" width="44" height="8" rx="2" fill="#0c0c0e"/>
          <text x="80" y="38" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#c9cbd1">VIDEO</text><text x="80" y="47" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#c9cbd1">CD</text>
          <text x="40" y="54" text-anchor="middle" font-family="Arial" font-size="5" fill="#8d9097">MPEG ADAPTOR</text></svg>`;
      case "price":    // 백화점 가격 딱지
        return `<svg viewBox="0 0 100 80"><path d="M10 10h70l12 30 -12 30h-70z" fill="#fff6d0" stroke="#c22" stroke-width="2"/><circle cx="76" cy="40" r="4" fill="#fff" stroke="#c22"/>
          <text x="42" y="30" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="9" fill="#333">얼라이브 II</text>
          <text x="42" y="48" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="13" fill="#c22">20만원대</text>
          <text x="42" y="62" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#c22">가격 인하!</text></svg>`;
    }
    return "";
  }

  window.TDO_RENDER = {console: console_, pad, prop, showcase};
})();
