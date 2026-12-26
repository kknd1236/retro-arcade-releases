/* 내집 오락실 · 네오지오 — 본체·조이스틱·소품을 실물처럼 그리는 SVG (그림 파일 없이 코드로)
   NEOGEO_RENDER.console(kind) → {svg, slot:{x,y,w}}  (400×170. slot.y = 롬팩이 꽂히는 윗면 틈 · CD 기종은 뚜껑 가운데)
   kind: aes(가정용 1990, 검은 큰 본체 · 위에 롬팩) · cd(네오지오 CD 1994, 위로 여는 뚜껑) · cdz(1995 작은 CDZ) · mini(2018 미니 오락기) */
(() => {
  "use strict";
  let uid = 0;
  // 기계 위의 금색 「NEO·GEO」 (세리프) — 실물은 금박 글씨, 가운데 점
  const goldLogo = (x, y, s, sub, g) => `<g transform="translate(${x} ${y}) scale(${s})" text-anchor="middle">
    <text x="0" y="0" font-family="Times New Roman,Georgia,serif" font-weight="700" font-size="16" fill="url(#gold${g})" letter-spacing=".6">NEO·GEO</text>
    ${sub ? `<text x="0" y="5.6" font-family="Arial" font-weight="700" font-size="4.2" fill="url(#gold${g})" font-style="italic">MAX 330 MEGA</text>
    <text x="0" y="10.2" font-family="Arial" font-size="3.6" fill="#c9c9cc" letter-spacing=".2">PRO-GEAR SPEC</text>
    <text x="0" y="14.6" font-family="Arial" font-size="3.4" fill="#c9c9cc" letter-spacing=".2">ADVANCED ENTERTAINMENT SYSTEM</text>` : ""}</g>`;
  const GOLD = g => `<linearGradient id="gold${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1d98a"/><stop offset=".5" stop-color="#c79a3e"/><stop offset="1" stop-color="#8f6a22"/></linearGradient>`;
  const SNK = (x, y, s, col) => `<text x="${x}" y="${y}" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="${s}" fill="${col || "#e9e9ec"}" letter-spacing="-.3">SNK</text>`;
  // 옛 화면 글자용(진열장·소품 등)
  const logo = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><text x="0" y="0" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="16" fill="#e8e8ea" letter-spacing="-.5">NEO<tspan fill="#d8232a">·</tspan>GEO</text></g>`;

  /* 3/4 시점 상자 — 윗면은 평면도(u 가로, w 깊이 0=뒤 ~ D=앞)를 matrix 로 눕히고, 옆면은 (w, h), 앞면은 (u, h) */
  const box = (x0, yb, W, D, H, kx, ky) => ({x0, yb, W, D, H, kx, ky, yf: yb + ky * D,
    top: `matrix(1 0 ${-kx} ${ky} ${x0 + kx * D} ${yb})`,
    side: `matrix(${-kx} ${ky} 0 1 ${x0 + W + kx * D} ${yb})`,
    front: `translate(${x0} ${yb + ky * D})`,
    pt: (u, w) => [x0 + kx * D + u - kx * w, yb + ky * w]});
  const NS = `vector-effect="non-scaling-stroke"`;
  // 패드 단자(D-SUB 15핀) — 앞면 좌표
  const dsub = (u, h, w) => `<path d="M${u} ${h}h${w}l-2 8h${-w + 4}z" fill="#3a3b40"/><path d="M${u + 2} ${h + 1.4}h${w - 4}l-1.4 5.2h${-w + 6.8}z" fill="#050506"/>
    ${Array.from({length: 7}, (_, i) => `<circle cx="${u + 4.4 + i * (w - 8.8) / 6}" cy="${h + 3}" r=".5" fill="#9a8a5a"/>`).join("")}${Array.from({length: 6}, (_, i) => `<circle cx="${u + 5.6 + i * (w - 11) / 5}" cy="${h + 5.2}" r=".5" fill="#9a8a5a"/>`).join("")}`;
  // o 에 fill 이 있으면 그 색만 쓴다 — 예전엔 fill 이 두 번 적혀 XML(그림 한 장으로 넣는 입구 선반)에서 깨졌다(QA 16회차)
  const T = (x, y, s, txt, o) => `<text x="${x}" y="${y}" font-family="Arial,Helvetica" font-size="${s}"${/\bfill=/.test(o || "") ? "" : ' fill="#b9babe"'} ${o || ""}>${txt}</text>`;

  /* AES(1990): 넓고 깊은 검은 상자. 윗면 뒤에 롬팩 틈, 그 앞을 감싸는 말굽 모양 턱, 뒤 오른쪽 바람구멍,
     왼쪽 둥근 RESET, 앞쪽 금색 NEO·GEO, 앞면에 전원 스위치·패드 단자 1·2·헤드폰·볼륨·메모리 카드 틈 */
  function aes(id){
    const b = box(10, 44, 300, 150, 24, .36, .46);
    const s0 = 86, s1 = 214, sw = 19;                     // 롬팩 틈(평면도 u, 깊이 w)
    const [sx0, sy] = b.pt(s0, sw), [sx1] = b.pt(s1, sw);
    return {slot: {x: sx0 + 8, y: sy, w: sx1 - sx0 - 16}, cart: {x: sx0, y: sy, w: sx1 - sx0}, svg: `
      <defs>${GOLD(id)}
        <linearGradient id="tp${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c2d32"/><stop offset="1" stop-color="#18191c"/></linearGradient>
        <linearGradient id="fr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f2024"/><stop offset="1" stop-color="#09090b"/></linearGradient>
        <linearGradient id="sd${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0d0d0f"/><stop offset="1" stop-color="#1b1c20"/></linearGradient>
        <linearGradient id="hs${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b3c43"/><stop offset="1" stop-color="#222327"/></linearGradient>
        <radialGradient id="rs${id}" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#5a5c66"/><stop offset=".6" stop-color="#22232a"/><stop offset="1" stop-color="#0c0c0f"/></radialGradient>
        <filter id="bl${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
      </defs>
      <ellipse cx="${b.x0 + b.W / 2 + 28}" cy="${b.yf + b.H + 4}" rx="${b.W / 2 + 30}" ry="9" fill="#000" opacity=".6" filter="url(#bl${id})"/>
      <g transform="${b.side}"><path d="M0 0h${b.D}v${b.H - 2}q0 2 -2 2h${-b.D + 2}z" fill="url(#sd${id})"/><path d="M0 ${b.H - 4}h${b.D}" stroke="#000" stroke-width="1"/></g>
      <g transform="${b.top}">
        <rect x="0" y="0" width="${b.W}" height="${b.D}" rx="4" fill="url(#tp${id})"/>
        <path d="M2 1h${b.W - 4}" stroke="#55575e" stroke-width="1" ${NS}/>
        <!-- 판 나눔: 왼쪽(RESET) · 앞 오른쪽(메모리 카드) -->
        <path d="M58 60v${b.D - 60}M232 112v${b.D - 112}M232 112h68" fill="none" stroke="#050506" stroke-width="1.1" ${NS}/>
        <path d="M59 60v${b.D - 60}M233 113v${b.D - 113}" fill="none" stroke="#3c3d44" stroke-width=".6" ${NS}/>
        ${SNK(10, 13, 10)}
        <!-- 뒤 오른쪽 바람구멍 셋 -->
        ${[0, 1, 2].map(g => `<g transform="translate(${240 + g * 19} 5)">${Array.from({length: 5}, (_, i) => `<rect x="0" y="${i * 3.2}" width="15" height="1.8" rx=".6" fill="#050506"/>`).join("")}</g>`).join("")}
        <!-- 말굽 턱(롬팩을 감싸는 손잡이 모양) -->
        <path d="M64 8v52q0 30 30 30h112q30 0 30 -30v-52h-14v50q0 20 -20 20h-104q-20 0 -20 -20v-50z" fill="url(#hs${id})"/>
        <path d="M64 8v52q0 30 30 30h112q30 0 30 -30v-52" fill="none" stroke="#5a5c63" stroke-width=".8" ${NS}/>
        <path d="M78 8v50q0 20 20 20h104q20 0 20 -20v-50" fill="none" stroke="#050506" stroke-width="1" ${NS}/>
        <!-- 롬팩 틈과 덮개 -->
        <rect x="${s0 - 6}" y="10" width="${s1 - s0 + 12}" height="18" rx="2" fill="#121316"/>
        <rect x="${s0}" y="${sw - 3}" width="${s1 - s0}" height="6" rx="1" fill="#000"/>
        <path d="M${s0} ${sw + 3}h${s1 - s0}" stroke="#3a3b42" stroke-width=".8" ${NS}/>
        <!-- RESET -->
        <circle cx="34" cy="78" r="12" fill="#000"/><circle cx="34" cy="76.6" r="10.4" fill="url(#rs${id})"/><circle cx="31" cy="73" r="3" fill="#fff" opacity=".18"/>
        ${T(14, 96, 4.2, "RESET")}
        ${T(10, 138, 3.6, "POWER")}${T(10, 142.4, 3.6, "ON · OFF")}
        ${goldLogo(150, 112, .95, true, id)}
        ${T(266, 140, 3.8, "MEMORY CARD IN ▼", `text-anchor="middle" font-weight="700"`)}
      </g>
      <g transform="${b.front}">
        <path d="M0 0h${b.W}v${b.H - 2}q0 2 -2 2h${-b.W + 4}q-2 0 -2 -2z" fill="url(#fr${id})"/>
        <path d="M0 .5h${b.W}" stroke="#4b4d54" stroke-width="1"/>
        <path d="M56 1v${b.H - 4}M232 1v${b.H - 4}" stroke="#000" stroke-width="1"/>
        <!-- 전원 스위치 -->
        <rect x="8" y="8" width="20" height="8" rx="1.5" fill="#050506" stroke="#3a3b40" stroke-width=".6"/><rect x="9.5" y="9.5" width="8" height="5" rx="1" fill="#c9cacd"/>
        <circle class="led" cx="40" cy="12" r="1.5" fill="#f33"/>
        ${dsub(72, 7, 28)}${T(86, 21, 3.4, "1", `text-anchor="middle"`)}
        <circle cx="120" cy="12" r="2.6" fill="#050506" stroke="#555" stroke-width=".5"/>${T(120, 21, 2.8, "PHONES", `text-anchor="middle"`)}
        <rect x="132" y="11" width="26" height="2.2" rx="1" fill="#050506"/><rect x="150" y="9.4" width="3.4" height="5.4" rx=".8" fill="#9fa0a4"/>${T(145, 21, 2.8, "VOLUME", `text-anchor="middle"`)}
        ${dsub(176, 7, 28)}${T(190, 21, 3.4, "2", `text-anchor="middle"`)}
        <rect x="238" y="14" width="56" height="3.2" rx="1" fill="#000" stroke="#3a3b40" stroke-width=".5"/>
      </g>`};
  }

  /* 네오지오 CD(1994): 높은 검은 상자, 윗면을 덮는 큰 뚜껑(앞으로 둥근 턱), 뒤쪽 바람구멍, 앞쪽 왼쪽 둥근 POWER,
     오른쪽 옆면은 깊은 세로 홈, 앞면 양쪽에 패드 단자 */
  function cd(id){
    const b = box(18, 30, 282, 150, 38, .36, .46), lc = [156, 70];
    const [cx, cy] = b.pt(...lc);
    return {slot: {x: cx - 46, y: cy + 4, w: 92}, svg: `
      <defs>${GOLD(id)}
        <linearGradient id="tp${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e2f34"/><stop offset="1" stop-color="#1a1b1f"/></linearGradient>
        <linearGradient id="ld${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#36373d"/><stop offset="1" stop-color="#232429"/></linearGradient>
        <linearGradient id="fr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#232428"/><stop offset="1" stop-color="#0a0a0c"/></linearGradient>
        <linearGradient id="sd${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#101113"/><stop offset="1" stop-color="#202125"/></linearGradient>
        <radialGradient id="pw${id}" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#e3e4e7"/><stop offset="1" stop-color="#9c9da2"/></radialGradient>
        <filter id="bl${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
      </defs>
      <ellipse cx="${b.x0 + b.W / 2 + 28}" cy="${b.yf + b.H + 4}" rx="${b.W / 2 + 30}" ry="9" fill="#000" opacity=".6" filter="url(#bl${id})"/>
      <g transform="${b.side}"><path d="M0 0h${b.D}v${b.H - 3}q0 3 -3 3h${-b.D + 3}z" fill="url(#sd${id})"/>
        ${Array.from({length: 9}, (_, i) => `<rect x="${14 + i * 14}" y="5" width="7" height="${b.H - 9}" rx="1.5" fill="#050506"/><rect x="${21 + i * 14}" y="5" width="1.2" height="${b.H - 9}" fill="#3a3b42"/>`).join("")}</g>
      <g transform="${b.top}">
        <rect x="0" y="0" width="${b.W}" height="${b.D}" rx="8" fill="url(#tp${id})"/>
        <path d="M6 1h${b.W - 12}" stroke="#55575e" ${NS}/>
        <rect x="150" y="4" width="118" height="20" rx="2" fill="#0b0b0d"/>${Array.from({length: 6}, (_, i) => `<rect x="154" y="${6.5 + i * 2.8}" width="110" height="1.4" fill="#2a2b30"/>`).join("")}
        <!-- 큰 뚜껑 -->
        <path d="M66 26h176q6 0 6 6v74q0 14 -14 14h-160q-14 0 -14 -14v-74q0 -6 6 -6z" fill="#0a0a0c"/>
        <path d="M68 24h172q6 0 6 6v72q0 12 -12 12h-156q-12 0 -12 -12v-72q0 -6 6 -6z" fill="url(#ld${id})"/>
        <path d="M70 25h168" stroke="#5c5e66" ${NS}/><path d="M96 108q60 10 120 0" fill="none" stroke="#0a0a0c" stroke-width="1.2" ${NS}/>
        ${SNK(146, 50, 9)}
        <g transform="translate(150 72)" text-anchor="middle"><text x="0" y="0" font-family="Times New Roman,serif" font-weight="700" font-size="16" fill="none" stroke="#d6d7da" stroke-width=".7" letter-spacing=".4">NEO·GEO<tspan font-family="Arial" font-size="15" dx="4">CD</tspan></text>
          <text x="-4" y="6" font-family="Arial" font-size="3" fill="#b9babe" letter-spacing=".2">ADVANCED ENTERTAINMENT SYSTEM</text></g>
        ${[0, 1, 2, 3].map(i => `<circle cx="${150 + i * 4}" cy="96" r=".9" fill="#0a0a0c"/>`).join("")}
        <rect x="222" y="74" width="12" height="7" rx="1" fill="none" stroke="#b9babe" stroke-width=".5"/>${T(228, 79.4, 3, "disc", `text-anchor="middle" font-style="italic"`)}
        <!-- POWER -->
        <circle cx="34" cy="112" r="13" fill="#050506"/><circle cx="34" cy="110.6" r="11.4" fill="url(#pw${id})"/>${T(34, 112, 3.6, "POWER", `text-anchor="middle" fill="#55565c"`)}
      </g>
      <g transform="${b.front}">
        <path d="M0 0h${b.W}v${b.H - 3}q0 3 -3 3h${-b.W + 6}q-3 0 -3 -3z" fill="url(#fr${id})"/>
        <path d="M0 .5h${b.W}" stroke="#4b4d54"/><path d="M40 4q100 14 200 0" fill="none" stroke="#000" stroke-width="1.2"/>
        ${dsub(30, 16, 30)}${T(45, 31, 3.4, "1", `text-anchor="middle"`)}
        ${dsub(222, 16, 30)}${T(237, 31, 3.4, "2", `text-anchor="middle"`)}
        <circle class="led" cx="141" cy="22" r="1.4" fill="#f33"/>
        <rect x="0" y="${b.H - 4}" width="${b.W}" height="4" fill="#050506"/>
      </g>`};
  }

  /* 네오지오 CDZ(1995): 작고 거의 정사각, 짙은 회색. 가운데 둥근 사각 뚜껑, 앞 왼쪽 POWER·앞 오른쪽 OPEN 세모 단추,
     네 모서리 바람구멍, 앞면 가운데 오목한 곳에 단자 1·2, 오른쪽 옆면 홈 */
  function cdz(id){
    const b = box(52, 28, 232, 162, 34, .36, .46), lc = [116, 78];
    const [cx, cy] = b.pt(...lc);
    const vent = (u, w, n, len) => Array.from({length: n}, (_, i) => `<rect x="${u}" y="${w + i * 3.2}" width="${len}" height="1.6" rx=".6" fill="#16171a"/>`).join("");
    return {slot: {x: cx - 46, y: cy + 4, w: 92}, svg: `
      <defs>
        <linearGradient id="tp${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a4b51"/><stop offset="1" stop-color="#36373c"/></linearGradient>
        <linearGradient id="ld${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#55565d"/><stop offset="1" stop-color="#3c3d43"/></linearGradient>
        <linearGradient id="fr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3b40"/><stop offset="1" stop-color="#1c1d20"/></linearGradient>
        <linearGradient id="sd${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#232428"/><stop offset="1" stop-color="#34353a"/></linearGradient>
        <linearGradient id="tb${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9dade"/><stop offset="1" stop-color="#a3a4a9"/></linearGradient>
        <filter id="bl${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="6"/></filter>
      </defs>
      <ellipse cx="${b.x0 + b.W / 2 + 28}" cy="${b.yf + b.H + 4}" rx="${b.W / 2 + 30}" ry="9" fill="#000" opacity=".6" filter="url(#bl${id})"/>
      <g transform="${b.side}"><path d="M0 0h${b.D}v${b.H - 3}q0 3 -3 3h${-b.D + 3}z" fill="url(#sd${id})"/>
        ${Array.from({length: 7}, (_, i) => `<rect x="${60 + i * 13}" y="5" width="6" height="${b.H - 10}" rx="1.5" fill="#151619"/><rect x="${66 + i * 13}" y="5" width="1" height="${b.H - 10}" fill="#4a4b51"/>`).join("")}</g>
      <g transform="${b.top}">
        <rect x="0" y="0" width="${b.W}" height="${b.D}" rx="10" fill="url(#tp${id})"/>
        <path d="M8 1h${b.W - 16}" stroke="#6a6c73" ${NS}/>
        ${vent(16, 8, 4, 26)}${vent(194, 30, 5, 24)}${vent(198, 96, 4, 22)}${vent(14, 60, 3, 20)}
        <!-- 둥근 사각 받침과 뚜껑 -->
        <rect x="36" y="12" width="160" height="136" rx="40" fill="#2a2b2f"/>
        <rect x="38" y="12" width="156" height="132" rx="38" fill="#3f4046"/>
        <rect x="48" y="20" width="136" height="114" rx="30" fill="#17181b"/>
        <rect x="50" y="20" width="132" height="110" rx="28" fill="url(#ld${id})"/>
        <path d="M78 21h76" stroke="#7a7c84" ${NS}/>
        ${SNK(105, 56, 8, "#d6d7da")}
        <g transform="translate(116 78)" text-anchor="middle"><text x="0" y="0" font-family="Times New Roman,serif" font-weight="700" font-size="13" fill="none" stroke="#c9cace" stroke-width=".6" letter-spacing=".4">NEO·GEO<tspan font-family="Arial" font-size="12" dx="3">CDZ</tspan></text></g>
        <rect x="164" y="50" width="11" height="6" rx="1" fill="none" stroke="#c9cace" stroke-width=".5"/>
        ${[0, 1, 2, 3].map(i => `<circle cx="${140 + i * 4}" cy="120" r=".9" fill="#1a1b1e"/>`).join("")}
        <path d="M115 144l2 -8h2l-2 8z" fill="#17181b"/>
        <!-- 세모 단추 -->
        <path d="M8 120q-2 -6 4 -10l18 -12q6 -3 6 4v20q0 6 -6 6h-18q-4 0 -4 -8z" fill="url(#tb${id})"/>${T(15, 120, 3.2, "POWER", `fill="#5a5b61"`)}
        <path d="M224 146q2 4 -4 6h-22q-6 0 -2 -6l18 -16q6 -4 8 2z" fill="url(#tb${id})"/>${T(206, 147, 3.2, "OPEN", `fill="#5a5b61"`)}
      </g>
      <g transform="${b.front}">
        <path d="M0 0h${b.W}v${b.H - 3}q0 3 -3 3h${-b.W + 6}q-3 0 -3 -3z" fill="url(#fr${id})"/>
        <path d="M0 .5h${b.W}" stroke="#6a6c73"/>
        <path d="M40 4h132q6 0 6 6v12q0 4 -4 4h-136q-4 0 -4 -4v-12q0 -6 6 -6z" fill="#151619"/>
        ${dsub(62, 10, 30)}${T(54, 16, 4, "1")}${dsub(120, 10, 30)}${T(154, 16, 4, "2")}
        <circle class="led" cx="190" cy="14" r="1.3" fill="#f33"/>
        <rect x="0" y="${b.H - 5}" width="${b.W}" height="5" fill="#111214"/>
      </g>`};
  }
  function mini(id){   // 손바닥만 한 오락기 모양(2018)
    return {slot: {x: 170, y: 40, w: 60}, svg: `
      <defs><filter id="bl${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="5"/></filter></defs>
      <ellipse cx="200" cy="160" rx="70" ry="7" fill="#000" opacity=".5" filter="url(#bl${id})"/>
      <path d="M148 10h104v40l12 20v86h-128v-86l12 -20z" fill="#1b1c20" stroke="#000"/><rect x="156" y="16" width="88" height="14" fill="#d8232a"/>${logo(168, 28, .6)}
      <rect x="160" y="36" width="80" height="56" rx="3" fill="#000"/><rect x="164" y="40" width="72" height="48" fill="#0c2340"/>
      <path d="M140 94h120l8 20h-136z" fill="#2a2b2f"/><circle cx="168" cy="102" r="5" fill="#d8232a"/>${["#e33", "#ec3", "#3b3", "#36e"].map((c, i) => `<circle cx="${200 + i * 13}" cy="104" r="4" fill="${c}"/>`).join("")}`};
  }

  function console_(kind){
    const id = ++uid, r = kind === "cd" ? cd(id) : kind === "cdz" ? cdz(id) : kind === "mini" ? mini(id) : aes(id);
    return {svg: `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${r.svg}</svg>`, slot: r.slot};
  }
  // 실물 롬팩(검은 몸통·위쪽 어깨·회색 라벨 자리·아래 가로 홈) — 화면 좌표 (x, 아랫선 y, 너비 w, 높이 h)
  function cartSvg(x, y, w, h, label){
    const t = y - h, lw = w * .42;
    return `<path d="M${x} ${t + 8}q0 -3 3 -3h${w * .2}l4 -5h${w * .6 - 14}l4 5h${w * .2 - 2}q3 0 3 3v${h - 8}h${-w}z" fill="#141518" stroke="#000"/>
      <path d="M${x + w} ${t + 8}l5 -3v${h - 8}l-5 3z" fill="#08080a"/>
      <rect x="${x + (w - lw) / 2}" y="${t + 2}" width="${lw}" height="${h * .48}" rx="1" fill="#b7b8bc"/>
      ${label ? `<rect x="${x + (w - lw) / 2 + 2}" y="${t + 4}" width="${lw - 4}" height="${h * .48 - 4}" fill="#d8232a"/><text x="${x + w / 2}" y="${t + h * .3}" text-anchor="middle" font-family="Arial Black" font-style="italic" font-size="${lw * .17}" fill="#fff">NEO·GEO</text>` : ""}
      ${Array.from({length: 5}, (_, i) => `<path d="M${x + 2} ${y - 3 - i * 3}h${w - 4}" stroke="#2c2d32" stroke-width="1"/>`).join("")}
      <path d="M${x + w * .28} ${y - 16}v14M${x + w * .72} ${y - 16}v14" stroke="#000" stroke-width="1"/>`;
  }
  // 진열장: 롬팩을 꽂은 AES
  function showcase(){
    const id = ++uid, r = aes(id), c = r.cart;
    // 롬팩이 실물 비율(너비의 약 4/5 높이)로 서도록 본체를 줄여 아래로
    const k = .8, tx = 40, ty = 34, x = tx + k * (c.x + 4), y = ty + k * (c.y + 2), w = k * (c.w - 8);
    return `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g transform="translate(${tx} ${ty}) scale(${k})">${r.svg}</g>${cartSvg(x, y, w, Math.min(y - 2, w * .8), true)}</svg>`;
  }

  /* AES 조이스틱: 넓은 검은 상자 위 왼쪽에 검은 공 스틱(둥근 받침), 오른쪽 활처럼 휜 띠 위에 A·B·C·D,
     위쪽 SELECT·START, 앞쪽 금색 NEO·GEO — 240×110 */
  function stick(kind){
    const id = ++uid, cdpad = kind === "cd" || kind === "cdz";
    if (cdpad){   // CD 패드: 개뼈다귀 모양, 「딸깍」 엄지 스틱(흰 세모 여덟 개 테), A빨강 B노랑 C초록 D파랑
      const shape = "M58 14C82 12 96 22 120 22C144 22 160 12 184 14C214 16 232 40 230 64C228 90 206 102 184 98C164 94 150 84 120 84C90 84 76 94 56 98C34 102 12 90 10 64C8 40 28 16 58 14Z";
      const btn = (x, y, c1, c2, l, lx, ly) => `<circle cx="${x}" cy="${y + 1.6}" r="9" fill="#000" opacity=".5"/><circle cx="${x}" cy="${y}" r="9" fill="${c1}"/><circle cx="${x}" cy="${y}" r="9" fill="url(#bs${id})"/><circle cx="${x - 2.5}" cy="${y - 3}" r="3" fill="#fff" opacity=".35"/>
        <text x="${lx}" y="${ly}" text-anchor="middle" font-family="Arial Black,Arial" font-size="7" fill="#e9e9ec">${l}</text>`;
      return `<svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg"><defs>
        <linearGradient id="cp${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3c3d43"/><stop offset="1" stop-color="#1a1b1e"/></linearGradient>
        <radialGradient id="bs${id}" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient>
        <radialGradient id="th${id}" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#4a4b52"/><stop offset="1" stop-color="#101113"/></radialGradient></defs>
        <path d="M120 22q0 -12 10 -22" stroke="#111" stroke-width="3.4" fill="none"/>
        <path d="${shape}" fill="#000" opacity=".4" transform="translate(1 3)"/><path d="${shape}" fill="url(#cp${id})" stroke="#0b0b0d"/>
        <path d="M40 20C60 14 90 20 116 24" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="1.4"/>
        <circle cx="62" cy="56" r="27" fill="#1d1e22"/><circle cx="62" cy="56" r="26" fill="none" stroke="#4a4b52"/><circle cx="62" cy="56" r="18" fill="#0e0e10"/>
        ${Array.from({length: 8}, (_, i) => `<path d="M0 -24l-2.6 -3.6h5.2z" fill="#d9dade" transform="translate(62 56) rotate(${i * 45}) scale(1 -1) translate(0 48)"/>`).join("")}
        <circle cx="62" cy="58" r="13" fill="#000" opacity=".5"/><circle cx="62" cy="56" r="13" fill="url(#th${id})"/><circle cx="62" cy="56" r="8.5" fill="none" stroke="#2c2d33" stroke-width="1.4"/>
        ${SNK(108, 34, 9)}<text x="120" y="44" text-anchor="middle" font-family="Times New Roman,serif" font-weight="700" font-size="9" fill="#e9e9ec">NEO·GEO</text>
        <rect x="104" y="54" width="14" height="5" rx="2.5" fill="#5a5b62" transform="rotate(-14 111 56)"/><text x="111" y="51" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4" fill="#e9e9ec">SELECT</text>
        <rect x="100" y="70" width="14" height="5" rx="2.5" fill="#5a5b62" transform="rotate(-14 107 72)"/><text x="107" y="67" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4" fill="#e9e9ec">START</text>
        ${btn(158, 46, "#2fa64a", 0, "C", 146, 62)}${btn(184, 40, "#2f6fd6", 0, "D", 198, 54)}${btn(160, 72, "#e2382f", 0, "A", 148, 90)}${btn(186, 66, "#f2c21a", 0, "B", 200, 82)}
      </svg>`;
    }
    const b = box(8, 44, 196, 92, 16, .36, .45);
    const [jx, jy] = b.pt(46, 52);
    const pads = [[108, 74], [132, 66], [156, 60], [180, 57]];
    return `<svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg"><defs>${GOLD(id)}
      <linearGradient id="s${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2e2f35"/><stop offset="1" stop-color="#18191c"/></linearGradient>
      <linearGradient id="sf${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c1d21"/><stop offset="1" stop-color="#050506"/></linearGradient>
      <radialGradient id="ba${id}" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="#6b6d75"/><stop offset=".45" stop-color="#1e1f24"/><stop offset="1" stop-color="#050506"/></radialGradient>
      <radialGradient id="pb${id}" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#5b5d68"/><stop offset="1" stop-color="#25262c"/></radialGradient></defs>
      <ellipse cx="120" cy="${b.yf + b.H + 2}" rx="112" ry="5" fill="#000" opacity=".5"/>
      <path d="M${b.x0 + b.W + b.kx * b.D - 6} ${b.yb + 10}q14 -4 26 -18" stroke="#111" stroke-width="3" fill="none"/>
      <g transform="${b.side}"><path d="M0 0h${b.D}v${b.H - 2}q0 2 -2 2h${-b.D + 2}z" fill="#0c0c0e"/></g>
      <g transform="${b.top}">
        <rect x="0" y="0" width="${b.W}" height="${b.D}" rx="7" fill="url(#s${id})"/>
        <path d="M6 1h${b.W - 12}" stroke="#5a5c63" ${NS}/>
        ${SNK(8, 11, 8)}
        <circle cx="46" cy="52" r="27" fill="#0d0d10"/><circle cx="46" cy="51" r="25" fill="#1f2025"/>
        <path d="M100 84q40 -10 92 -36v18q-50 26 -92 34z" fill="#0b0b0d"/>
        ${pads.map(([u, w], i) => `<text x="${u - 12}" y="${w - 12}" font-family="Arial" font-size="3.6" fill="#b9babe">PAD ${"ABCD"[i]}</text>`).join("")}
        <rect x="104" y="12" width="14" height="5" rx="2.5" fill="#46474e"/><text x="111" y="22.6" text-anchor="middle" font-family="Arial" font-size="3.4" fill="#b9babe">SELECT</text>
        <rect x="128" y="20" width="14" height="5" rx="2.5" fill="#46474e"/><text x="135" y="30.6" text-anchor="middle" font-family="Arial" font-size="3.4" fill="#b9babe">START</text>
        ${goldLogo(80, 76, .62, true, id)}
      </g>
      <g transform="${b.front}"><path d="M0 0h${b.W}v${b.H - 2}q0 2 -2 2h${-b.W + 4}q-2 0 -2 -2z" fill="url(#sf${id})"/><path d="M0 .5h${b.W}" stroke="#44464d"/></g>
      ${pads.map(([u, w]) => { const [x, y] = b.pt(u, w); return `<ellipse cx="${x}" cy="${y + 1}" rx="9.6" ry="5.6" fill="#000"/><path d="M${x - 9} ${y}v-3h18v3a9 5 0 0 1 -18 0z" fill="#1d1e23"/><ellipse cx="${x}" cy="${y - 3}" rx="9" ry="4.8" fill="url(#pb${id})"/>`; }).join("")}
      <ellipse cx="${jx}" cy="${jy}" rx="6" ry="3" fill="#000"/><rect x="${jx - 2.2}" y="${jy - 34}" width="4.4" height="34" fill="#16171a"/><rect x="${jx - 1}" y="${jy - 34}" width="1.2" height="34" fill="#4a4b52"/>
      <circle cx="${jx}" cy="${jy - 40}" r="12" fill="url(#ba${id})"/><ellipse cx="${jx - 4}" cy="${jy - 45}" rx="3.6" ry="2.4" fill="#fff" opacity=".35"/>
    </svg>`;
  }

  const img = (art, x, y, w, h, extra) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" ${extra || ""}/>` : "";
  function prop(k, art){
    const id = ++uid;
    switch (k){
      case "cartbox":  // 큰 롬팩 상자(상자 그림)
        return `<svg viewBox="0 0 110 140"><path d="M14 6l10 -6h80l-10 6z" fill="#555"/><path d="M94 6l10 -6v130l-10 6z" fill="#222"/><rect x="14" y="6" width="80" height="130" fill="#111"/>${img(art, 16, 8, 76, 126)}
          <rect x="14" y="6" width="80" height="14" fill="#d8232a"/><text x="54" y="17" text-anchor="middle" font-family="Arial Black" font-style="italic" font-size="9" fill="#fff">NEO·GEO</text></svg>`;
      case "memcard":  // 메모리 카드
        return `<svg viewBox="0 0 80 60"><rect x="10" y="8" width="60" height="44" rx="3" fill="#1b1c20" stroke="#000" transform="rotate(-8 40 30)"/><rect x="16" y="14" width="48" height="20" fill="#d8232a" transform="rotate(-8 40 30)"/>
          <text x="40" y="28" text-anchor="middle" font-family="Arial Black" font-size="6" fill="#fff" transform="rotate(-8 40 30)">MEMORY CARD</text><rect x="16" y="40" width="48" height="6" fill="#c9a24a" transform="rotate(-8 40 30)"/></svg>`;
      case "coin":     // 오락실 100원 동전 탑 — 「오락실 기판과 같은 게임」
        return `<svg viewBox="0 0 90 70">${[0, 1, 2, 3, 4, 5, 6].map(i => `<ellipse cx="30" cy="${58 - i * 5}" rx="20" ry="7" fill="${i % 2 ? "#c9cbcf" : "#b7b9bd"}" stroke="#7a7c80"/>`).join("")}<ellipse cx="30" cy="28" rx="20" ry="7" fill="#dfe1e4" stroke="#7a7c80"/><text x="30" y="31" text-anchor="middle" font-family="Arial Black" font-size="7" fill="#666">100</text>
          ${[0, 1, 2].map(i => `<ellipse cx="68" cy="${60 - i * 5}" rx="16" ry="6" fill="#c9cbcf" stroke="#7a7c80"/>`).join("")}</svg>`;
      case "mag":      // 게임 잡지(그해 상자 그림 표지)
        return `<svg viewBox="0 0 110 140"><rect x="6" y="6" width="96" height="128" fill="#fffbe6" stroke="#999"/>${img(art, 12, 34, 84, 76)}<rect x="6" y="6" width="96" height="28" fill="#111"/>
          <text x="54" y="27" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="16" fill="#ffe14d">게임 잡지</text><text x="54" y="124" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#c22">격투 기술표 부록</text></svg>`;
      case "cdcase":   // 네오지오 CD 케이스
        return `<svg viewBox="0 0 110 100"><rect x="6" y="10" width="86" height="80" rx="2" fill="#111"/>${img(art, 12, 14, 76, 72)}<rect x="6" y="10" width="86" height="80" rx="2" fill="#fff" opacity=".12" stroke="#ccc"/><rect x="6" y="10" width="86" height="12" fill="#d8232a" opacity=".9"/>
          <text x="49" y="19" text-anchor="middle" font-family="Arial Black" font-size="7" fill="#fff" font-style="italic">NEO·GEO CD</text></svg>`;
      case "pocket":   // 네오지오 포켓 컬러
        return `<svg viewBox="0 0 110 70"><path d="M10 14q0 -8 10 -8h70q10 0 10 8v40q0 10 -10 10h-70q-10 0 -10 -10z" fill="#2f6fc8" stroke="#123"/><rect x="34" y="12" width="44" height="36" rx="2" fill="#111"/><rect x="38" y="16" width="36" height="28" fill="#9ec"/>${img(art, 38, 16, 36, 28)}
          <circle cx="20" cy="34" r="7" fill="#1b1c20"/><circle cx="90" cy="30" r="4" fill="#eee"/><circle cx="96" cy="40" r="4" fill="#eee"/></svg>`;
      case "trans":    // 강압기
        return `<svg viewBox="0 0 110 76"><rect x="10" y="16" width="80" height="54" rx="5" fill="#e9e3d2" stroke="#7a7262"/><rect x="18" y="26" width="64" height="20" rx="2" fill="#c8bfa8"/><text x="50" y="40" text-anchor="middle" font-family="Arial Black" font-size="9" fill="#444">220V→100V</text><rect x="62" y="52" width="16" height="10" rx="2" fill="#c22"/></svg>`;
    }
    return "";
  }

  window.NEOGEO_RENDER = {console: console_, pad: stick, prop, showcase};
})();
