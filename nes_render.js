/* 내집 오락실 · NES(패미컴) — 본체·패드·카트리지·소품을 실제 기계처럼 그리는 SVG (그림 파일 없이 코드로)
   NES_RENDER.console(kind) → {svg, cart:{x,y,w,h,mode}}  (좌표는 400×170 그림 기준, 1px = 1단위)
     mode "top"   = 위에서 세워 꽂는 패미컴식(카트 아래 끝이 y)
     mode "front" = 앞 뚜껑을 열고 눕혀 밀어 넣는 NES·컴보이식(x,y,w,h = 앞면 입구)
   kind: fc(패밀리 컴퓨터 HVC-001 1983) · comboy(현대 컴보이 = NES-001 1989) · avfc(AV 사양 패미컴 HVC-101 1993) · mini(클래식 미니 패미컴 2016) */
(() => {
  "use strict";
  let uid = 0;
  const f1 = n => (+n).toFixed(1);

  // 위에서 비스듬히 본 상자: 윗면(사다리꼴) + 앞면 + 그림자. c = {top1, top2, fr1, fr2, edge}
  function box(id, x, y, w, d, h, c, shadow = true){
    const k = Math.round(d * 0.3), r = Math.min(6, h / 4);
    return `
    ${shadow ? `<ellipse cx="${x + w / 2}" cy="${y + d + h + 5}" rx="${w / 2 + 16}" ry="11" fill="#000" opacity=".45" filter="url(#bl${id})"/>` : ""}
    <path d="M${x} ${y + d} H${x + w} V${y + d + h - r} Q${x + w} ${y + d + h} ${x + w - r} ${y + d + h} H${x + r} Q${x} ${y + d + h} ${x} ${y + d + h - r}Z" fill="url(#fr${id}${c.key || ""})"/>
    <path d="M${x + k} ${y} H${x + w - k} L${x + w} ${y + d} H${x}Z" fill="url(#tp${id}${c.key || ""})"/>
    <path d="M${x + 1} ${y + d + .6} H${x + w - 1}" stroke="${c.edge}" stroke-width="1.4" opacity=".9"/>
    <path d="M${x + r} ${y + d + h - .5} H${x + w - r}" stroke="#000" stroke-width="1" opacity=".3"/>`;
  }
  function grads(id, c){
    const key = c.key || "";
    return `<linearGradient id="tp${id}${key}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.top1}"/><stop offset="1" stop-color="${c.top2}"/></linearGradient>
      <linearGradient id="fr${id}${key}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.fr1}"/><stop offset="1" stop-color="${c.fr2}"/></linearGradient>`;
  }
  const defs = (id, ...cs) => `<defs>${cs.map(c => grads(id, c)).join("")}
      <linearGradient id="sh${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".45" stop-color="#fff" stop-opacity=".22"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <filter id="bl${id}" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="5"/></filter></defs>`;
  const lines = (x, y, n, len, gap, col, sw = 1.6) => Array.from({length: n}, (_, i) => `<path d="M${f1(x)} ${f1(y + i * gap)} h${f1(len)}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>`).join("");

  /* ---------- 패밀리 컴퓨터 HVC-001: 흰 몸체 + 팥색(えんじ) 양옆 패드 걸이·가운데 판, 위에서 꽂는 롬팩, 배출 레버 ---------- */
  const FC_W = {top1: "#fbf8f0", top2: "#e9e3d5", fr1: "#f1ebdd", fr2: "#cfc6b3", edge: "#fff"};
  const FC_R = {key: "r", top1: "#a53a35", top2: "#7d2420", fr1: "#8c2b27", fr2: "#5a1512", edge: "#c45a52"};
  function famicom(id, o){
    const s = o.s || 1, X = o.x, Y = o.y, W = 236 * s, D = 70 * s, H = 32 * s;
    const wg = 40 * s, k = Math.round(D * .3);
    let g = defs(id, FC_W, FC_R);
    g += `<ellipse cx="${X + W / 2}" cy="${Y + D + H + 6}" rx="${W / 2 + wg + 14}" ry="${12 * s}" fill="#000" opacity=".45" filter="url(#bl${id})"/>`;
    // 몸체
    g += box(id, X, Y, W, D, H, FC_W, false);
    // 윗면 뒤쪽: 통풍 홈(가로줄) — 롬팩 틈 양옆
    const slW = 96 * s, slX = X + W / 2 - slW / 2, slY = Y + 21 * s;
    g += lines(X + k * .5 + 10 * s, Y + 7 * s, 4, slX - X - k * .5 - 16 * s, 3.4 * s, "#d6cfbe", 1.4 * s);
    g += lines(slX + slW + 6 * s, Y + 7 * s, 4, X + W - k * .5 - 10 * s - slX - slW - 6 * s, 3.4 * s, "#d6cfbe", 1.4 * s);
    // 롬팩 틈(먼지 덮개 두 쪽)
    g += `<rect x="${slX - 4 * s}" y="${slY - 4 * s}" width="${slW + 8 * s}" height="${12 * s}" rx="${3 * s}" fill="#b9b19f" opacity=".6"/>
      <rect x="${slX}" y="${slY - 1.5 * s}" width="${slW}" height="${7 * s}" rx="${1.5 * s}" fill="#141210"/>
      <path d="M${slX + 2 * s} ${slY + 2 * s} h${slW - 4 * s}" stroke="#3a3530" stroke-width="${1.2 * s}"/>`;
    // 앞쪽 팥색 판: POWER · 배출 레버 · RESET
    const pX = X + 34 * s, pW = W - 68 * s, pY = Y + 34 * s, pD = 30 * s, pH = 6 * s;
    g += `<path d="M${pX + 6 * s} ${pY} H${pX + pW - 6 * s} L${pX + pW} ${pY + pD} H${pX}Z" fill="url(#tp${id}r)"/>
      <path d="M${pX} ${pY + pD} H${pX + pW} V${pY + pD + pH} H${pX}Z" fill="url(#fr${id}r)"/>
      <path d="M${pX + 6 * s} ${pY + .5} H${pX + pW - 6 * s}" stroke="#c45a52" stroke-width="${s}"/>`;
    // 배출 레버(가운데, 앞으로 당기면 롬팩이 튀어 오른다)
    const ex = X + W / 2;
    g += `<path d="M${ex - 15 * s} ${pY + 4 * s} H${ex + 15 * s} L${ex + 17 * s} ${pY + 24 * s} H${ex - 17 * s}Z" fill="#5e1714" stroke="#3a0c0a" stroke-width="${.8 * s}"/>
      <path d="M${ex - 12 * s} ${pY + 21 * s} H${ex + 12 * s}" stroke="#c45a52" stroke-width="${1.4 * s}"/>
      <text x="${ex}" y="${pY + 16 * s}" text-anchor="middle" font-family="Arial" font-size="${7 * s}" fill="#e7b6a8">▲</text>`;
    // POWER · RESET 미닫이 스위치
    [[pX + 26 * s, "POWER", 0], [pX + pW - 26 * s, "RESET", 1]].forEach(([cx, t, r]) => {
      g += `<rect x="${cx - 16 * s}" y="${pY + 9 * s}" width="${32 * s}" height="${8 * s}" rx="${2 * s}" fill="#3a0c0a"/>
        <rect class="${r ? "fcReset" : "fcPow"}" x="${cx - (r ? 15 : 15) * s}" y="${pY + 8 * s}" width="${14 * s}" height="${9 * s}" rx="${2 * s}" fill="#d9d2c2" stroke="#6a5f50" stroke-width="${.6 * s}"/>
        <text x="${cx}" y="${pY + 27 * s}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="${5.4 * s}" fill="#f0d8cc" letter-spacing="${.6 * s}">${t}</text>`;
    });
    // 전원 표시(실물엔 LED 가 없지만 켜진 TV 와 맞추어 POWER 스위치를 오른쪽으로)
    // 앞면: FAMILY COMPUTER 로고 · 15핀 확장 단자 · Nintendo
    const fy = Y + D;
    g += `<text x="${X + 12 * s}" y="${fy + 20 * s}" font-family="Arial Black,Arial" font-style="italic" font-weight="900" font-size="${10.5 * s}" fill="#9a2b25" letter-spacing="${.2 * s}">FAMILY COMPUTER</text>
      <path d="M${X + 12 * s} ${fy + 24 * s} h${92 * s}" stroke="#c8a24a" stroke-width="${1.2 * s}"/>
      <text x="${X + W - 12 * s}" y="${fy + 20 * s}" text-anchor="end" font-family="Arial" font-weight="700" font-size="${8 * s}" fill="#9a2b25">Nintendo</text>
      <rect x="${X + W / 2 + 22 * s}" y="${fy + 9 * s}" width="${30 * s}" height="${11 * s}" rx="${2 * s}" fill="#2a2420"/>
      ${Array.from({length: 8}, (_, i) => `<circle cx="${f1(X + W / 2 + 26 * s + i * 3.2 * s)}" cy="${f1(fy + 13 * s)}" r="${.8 * s}" fill="#c8a24a"/>`).join("")}
      ${Array.from({length: 7}, (_, i) => `<circle cx="${f1(X + W / 2 + 27.6 * s + i * 3.2 * s)}" cy="${f1(fy + 16.5 * s)}" r="${.8 * s}" fill="#c8a24a"/>`).join("")}`;
    g += `<path d="M${X} ${fy + H - 7 * s} H${X + W} V${fy + H - 5} Q${X + W} ${fy + H} ${X + W - 5} ${fy + H} H${X + 5} Q${X} ${fy + H} ${X} ${fy + H - 5}Z" fill="#7d2420"/>`;
    g += `<rect x="${X}" y="${fy}" width="${W}" height="${H}" fill="url(#sh${id})" opacity=".55"/>`;
    // 양옆 팥색 패드 걸이(본체보다 높이 솟음) + 패드 줄
    [X - wg + 4 * s, X + W - 4 * s].forEach((wx, i) => {
      g += box(id, wx, Y - 5 * s, wg, D + 5 * s, H + 2 * s, FC_R, false);
      // 걸이 홈: 패드를 세워 꽂아 두는 자리(지금은 패드를 꺼내 바닥에 놓았다)
      g += `<path d="M${wx + 12 * s} ${Y + 2 * s} H${wx + wg - 12 * s} L${wx + wg - 9 * s} ${Y + D - 10 * s} H${wx + 9 * s}Z" fill="#3a0a08" opacity=".8"/>
        <path d="M${wx + 13 * s} ${Y + 5 * s} V${Y + D - 13 * s}" stroke="#c45a52" stroke-width="${1.2 * s}" opacity=".6"/>
        <rect x="${wx + 6 * s}" y="${Y + D + 8 * s}" width="${wg - 12 * s}" height="${4 * s}" rx="${2 * s}" fill="#3a0a08" opacity=".6"/>`;
      // 걸이에 꽂혀 있던 패드에서 나온 줄
      const cx = wx + wg / 2;
      g += `<path d="M${cx} ${Y + D + H + 2 * s} q${i ? 18 : -18} ${16 * s} ${i ? 40 : -40} ${18 * s}" stroke="#2a0a08" stroke-width="${2.2 * s}" fill="none" stroke-linecap="round"/>`;
    });
    return {g, cart: {x: slX + 9 * s, y: slY + 4 * s, w: 78 * s, h: 58 * s, mode: "top"}};
  }

  /* ---------- 현대 컴보이 = NES-001: 회색 상자, 앞 뚜껑을 들어 올려 롬팩을 눕혀 넣고 눌러 내린다 ---------- */
  const NES_L = {top1: "#d9d9d5", top2: "#c3c3be", fr1: "#d2d2cd", fr2: "#b3b3ad", edge: "#eee"};
  function comboy(id){
    const X = 48, Y = 30, W = 304, D = 70, H = 50;
    let g = defs(id, NES_L) + box(id, X, Y, W, D, H, NES_L);
    // 윗면 뒤쪽 3분의 1: 진회색 띠(실물의 위 덮개 경계)
    g += `<path d="M${X + 21} ${Y} H${X + W - 21} L${X + W - 14} ${Y + 22} H${X + 14}Z" fill="#b0b0aa"/>`;
    // 윗면 앞쪽 왼편: 앞 뚜껑의 검은 골(잡는 자리)
    const dx = X + 10, dw = 196;
    g += `<g class="dShut">${Array.from({length: 7}, (_, i) => `<path d="M${dx + 6 + i * 0.4} ${Y + 30 + i * 5.4} H${dx + dw - 6 - i * 0.4}" stroke="#2b2b2b" stroke-width="2.4" stroke-linecap="round"/>`).join("")}</g>`;
    // 앞면 위쪽: 앞 뚜껑(닫힘) / 열면 검은 입구
    const fy = Y + D;
    g += `<g class="dShut"><rect x="${dx}" y="${fy + 2}" width="${dw}" height="22" rx="2" fill="#cfcfca" stroke="#9c9c96" stroke-width=".8"/>
        <path d="M${dx + 4} ${fy + 4} H${dx + dw - 4}" stroke="#f4f4f0" stroke-width="1"/></g>
      <g class="dOpen"><rect x="${dx + 4}" y="${fy + 2}" width="${dw - 8}" height="20" rx="1.5" fill="#0b0b0b"/>
        <path d="M${dx + 14} ${fy + 14} H${dx + dw - 14}" stroke="#2a2a2a" stroke-width="5"/>
        <path d="M${dx - 2} ${fy - 2} L${dx + 8} ${fy - 46} H${dx + dw - 8} L${dx + dw + 2} ${fy - 2}Z" fill="#c9c9c4" stroke="#8d8d88" stroke-width=".8"/>
        ${Array.from({length: 5}, (_, i) => `<path d="M${dx + 14} ${fy - 10 - i * 7.4} H${dx + dw - 14}" stroke="#2b2b2b" stroke-width="2.2" stroke-linecap="round"/>`).join("")}</g>`;
    // 앞면 오른쪽 위: HYUNDAI COMBOY 명판
    g += `<rect x="${X + 218}" y="${fy + 4}" width="${W - 228}" height="18" rx="2" fill="#151515"/>
      <text x="${X + 224}" y="${fy + 12}" font-family="Arial" font-weight="700" font-size="5.2" fill="#c9c9c9" letter-spacing="1.4">HYUNDAI</text>
      <text x="${X + 224}" y="${fy + 20}" font-family="Arial Black,Arial" font-style="italic" font-weight="900" font-size="8.4" fill="#e23b2f" letter-spacing=".4">COMBOY</text>`;
    // 앞면 아래: 진회색 띠 — POWER·RESET·빨간 불, 패드 단자 둘
    g += `<path d="M${X} ${fy + 27} H${X + W} V${fy + H - 6} Q${X + W} ${fy + H} ${X + W - 6} ${fy + H} H${X + 6} Q${X} ${fy + H} ${X} ${fy + H - 6}Z" fill="#3b3b3d"/>
      <path d="M${X} ${fy + 27} H${X + W}" stroke="#1a1a1a" stroke-width="1"/>`;
    [["POWER", X + 30], ["RESET", X + 66]].forEach(([t, bx]) => {
      g += `<rect x="${bx - 13}" y="${fy + 31}" width="26" height="9" rx="1.6" fill="#d9d9d4" stroke="#111" stroke-width=".8"/>
        <text x="${bx}" y="${fy + 46.5}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.6" fill="#c33">${t}</text>`;
    });
    g += `<rect class="led" x="${X + 12}" y="${fy + 33.5}" width="4" height="4" rx="1" fill="#ff2a1a"><animate attributeName="opacity" values="1;.7;1" dur="3s" repeatCount="indefinite"/></rect>`;
    [X + W - 76, X + W - 40].forEach((px, i) => {
      g += `<rect x="${px - 11}" y="${fy + 30}" width="22" height="12" rx="2" fill="#1a1a1a"/><rect x="${px - 7}" y="${fy + 33}" width="14" height="6" rx="1" fill="#000"/>
        ${Array.from({length: 4}, (_, j) => `<rect x="${px - 5.5 + j * 3}" y="${fy + 34.5}" width="1.2" height="3" fill="#c8a24a"/>`).join("")}
        <text x="${px}" y="${fy + 47}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.6" fill="#aaa">${i + 1}</text>`;
    });
    g += `<rect x="${X}" y="${fy}" width="${W}" height="${H}" fill="url(#sh${id})" opacity=".45"/>`;
    return {g, cart: {x: dx + 38, y: fy + 4, w: 120, h: 16, mode: "front"}};
  }

  /* ---------- AV 사양 패미컴 HVC-101(1993): 작은 회백색 몸체, 진회색 윗판, 위에서 꽂는 롬팩, 떼어 내는 패드 ---------- */
  const AV_L = {top1: "#f1f1ee", top2: "#d9d9d4", fr1: "#e6e6e2", fr2: "#bdbdb7", edge: "#fff"};
  function avfc(id){
    const X = 102, Y = 40, W = 196, D = 72, H = 30;
    let g = defs(id, AV_L) + box(id, X, Y, W, D, H, AV_L);
    const slW = 92, slX = X + W / 2 - slW / 2, slY = Y + 24;
    g += `<path d="M${X + 26} ${Y + 8} H${X + W - 26} L${X + W - 16} ${Y + 52} H${X + 16}Z" fill="#4a4b50"/>
      <path d="M${X + 26} ${Y + 8.5} H${X + W - 26}" stroke="#77787e" stroke-width="1"/>
      <rect x="${slX}" y="${slY - 1.5}" width="${slW}" height="7" rx="1.5" fill="#0a0a0a"/>
      <path d="M${slX + 2} ${slY + 2} h${slW - 4}" stroke="#333" stroke-width="1.2"/>
      <circle cx="${X + 46}" cy="${Y + 43}" r="5" fill="#c9302b" stroke="#2a2a2a"/><text x="${X + 46}" y="${Y + 57}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.4" fill="#ddd">POWER</text>
      <circle cx="${X + W - 46}" cy="${Y + 43}" r="5" fill="#d6d6d2" stroke="#2a2a2a"/><text x="${X + W - 46}" y="${Y + 57}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.4" fill="#ddd">RESET</text>
      <text x="${X + W / 2}" y="${Y + 45}" text-anchor="middle" font-family="Arial" font-style="italic" font-weight="900" font-size="8" fill="#e2463f">Family Computer</text>
      <text x="${X + 12}" y="${Y + D + 19}" font-family="Arial" font-weight="700" font-size="6" fill="#777">Nintendo</text>
      <text x="${X + W - 12}" y="${Y + D + 19}" text-anchor="end" font-family="Arial" font-weight="700" font-size="5" fill="#888">AV · VIDEO OUT</text>
      ${[X + W / 2 - 22, X + W / 2 + 22].map(px => `<rect x="${px - 9}" y="${Y + D + 9}" width="18" height="10" rx="2" fill="#2a2a2a"/>`).join("")}
      <rect x="${X}" y="${Y + D}" width="${W}" height="${H}" fill="url(#sh${id})" opacity=".5"/>`;
    return {g, cart: {x: slX + 7, y: slY + 4, w: 78, h: 58, mode: "top"}};
  }

  function consoleSvg(kind){
    const id = "c" + (++uid);
    let r;
    if (kind === "comboy") r = comboy(id);
    else if (kind === "avfc") r = avfc(id);
    else if (kind === "mini") r = famicom(id, {x: 147, y: 88, s: .45});
    else r = famicom(id, {x: 82, y: 38, s: 1});
    return {svg: `<svg viewBox="0 0 400 170" width="400" height="170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${r.g}</svg>`, cart: r.cart};
  }

  /* ---------- 패드 ---------- */
  const dpad = (x, y, s, c = "#1a1a1a") => `<path d="M${x - 3 * s} ${y - 9 * s}h${6 * s}v${6 * s}h${6 * s}v${6 * s}h${-6 * s}v${6 * s}h${-6 * s}v${-6 * s}h${-6 * s}v${-6 * s}h${6 * s}z" fill="${c}" stroke="#000" stroke-width=".6"/><circle cx="${x}" cy="${y}" r="${1.4 * s}" fill="#333"/>`;
  const ab = (x, y, r, lab) => `<circle cx="${x}" cy="${y}" r="${r + 1.6}" fill="#1a1a1a"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#pr)"/><text x="${x + r + 1}" y="${y + r + 5}" font-family="Arial" font-weight="700" font-size="4.6" fill="#9a2b25">${lab}</text>`;
  const PR = `<radialGradient id="pr" cx=".35" cy=".35"><stop offset="0" stop-color="#ff7a6a"/><stop offset="1" stop-color="#a50f0a"/></radialGradient>`;
  // 패미컴 패드: 팥색 몸체에 금색 판. 2P 는 START·SELECT 대신 마이크와 볼륨
  function fcPad(x, y, two, rot){
    return `<g transform="translate(${x} ${y}) rotate(${rot})">
      <rect x="0" y="0" width="100" height="44" rx="3" fill="#7d2420"/><rect x="1" y="1" width="98" height="3" rx="1.5" fill="#a53a35"/>
      <rect x="5" y="6" width="90" height="33" rx="2" fill="#d8b860"/><rect x="5" y="6" width="90" height="33" rx="2" fill="url(#gl)" opacity=".5"/>
      ${dpad(20, 23, 1.2)}
      ${two ? `<circle cx="50" cy="19" r="7" fill="#c9a44a" stroke="#7a5a1a" stroke-width=".8"/>${Array.from({length: 9}, (_, i) => `<circle cx="${50 + ((i % 3) - 1) * 3}" cy="${19 + (Math.floor(i / 3) - 1) * 3}" r=".9" fill="#5a3a0a"/>`).join("")}
        <text x="50" y="31.5" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4" fill="#7d2420">MIC</text>
        <rect x="41" y="33" width="18" height="3" rx="1.5" fill="#5a3a0a"/><rect x="47" y="32" width="4" height="5" rx="1" fill="#7d2420"/><text x="62" y="36" font-family="Arial" font-size="3.4" fill="#7d2420">VOL</text>`
           : `<rect x="40" y="25" width="9" height="4" rx="2" fill="#2a2a2a"/><rect x="53" y="25" width="9" height="4" rx="2" fill="#2a2a2a"/>
        <text x="44.5" y="34" text-anchor="middle" font-family="Arial" font-weight="700" font-size="3.6" fill="#7d2420">SELECT</text><text x="57.5" y="34" text-anchor="middle" font-family="Arial" font-weight="700" font-size="3.6" fill="#7d2420">START</text>
        <rect x="38" y="12" width="26" height="3" fill="#7d2420" opacity=".6"/>`}
      ${ab(72, 25, 5, "B")}${ab(86, 25, 5, "A")}
      <text x="8" y="13" font-family="Arial Black,Arial" font-weight="900" font-size="5.4" fill="#7d2420">${two ? "II" : "I"}</text>
    </g>`;
  }
  // NES·컴보이 패드: 회색 판, 검은 가운데 판, 빨간 A·B
  function nesPad(x, y, label, rot){
    return `<g transform="translate(${x} ${y}) rotate(${rot})">
      <rect x="0" y="0" width="112" height="46" rx="3" fill="#cfcfca"/><rect x="0" y="0" width="112" height="46" rx="3" fill="url(#gl)" opacity=".35"/>
      <rect x="5" y="5" width="102" height="36" rx="2" fill="#1b1b1c"/>
      ${dpad(22, 24, 1.25, "#2a2a2a")}
      <rect x="42" y="10" width="28" height="6" rx="1" fill="#9a9a96"/><rect x="42" y="19" width="28" height="4" rx="1" fill="#9a9a96"/><rect x="42" y="31" width="28" height="4" rx="1" fill="#9a9a96"/>
      <rect x="45" y="25" width="9" height="4" rx="2" fill="#3a3a3a" stroke="#777" stroke-width=".4"/><rect x="58" y="25" width="9" height="4" rx="2" fill="#3a3a3a" stroke="#777" stroke-width=".4"/>
      <text x="49.5" y="14.6" text-anchor="middle" font-family="Arial" font-weight="700" font-size="3.4" fill="#c22">SELECT</text><text x="62.5" y="14.6" text-anchor="middle" font-family="Arial" font-weight="700" font-size="3.4" fill="#c22">START</text>
      <rect x="76" y="14" width="27" height="22" rx="2" fill="#d6d6d1"/>
      <circle cx="83" cy="27" r="5" fill="url(#pr)" stroke="#111"/><circle cx="96" cy="27" r="5" fill="url(#pr)" stroke="#111"/>
      <text x="85" y="38.6" font-family="Arial" font-weight="700" font-size="3.8" fill="#c22">B</text><text x="98" y="38.6" font-family="Arial" font-weight="700" font-size="3.8" fill="#c22">A</text>
      <text x="103" y="11.4" text-anchor="end" font-family="Arial Black,Arial" font-style="italic" font-weight="900" font-size="5.2" fill="#e23b2f">${label}</text>
    </g>`;
  }
  function padSvg(kind){
    const d = `<defs>${PR}<linearGradient id="gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>`;
    let body;
    if (kind === "comboy") body = `<path d="M8 2 C 2 -14, -30 -10, -50 -30" stroke="#151515" stroke-width="2.4" fill="none"/>` + nesPad(4, 6, "COMBOY", -4) +
      `<path d="M150 14 C 160 -6, 190 -10, 210 -28" stroke="#151515" stroke-width="2.4" fill="none"/>` + nesPad(124, 18, "COMBOY", 6);
    else if (kind === "avfc") body = nesPad(10, 12, "Family Computer", -5) + nesPad(122, 22, "Family Computer", 5);
    else body = `<path d="M50 2 C 50 -20, 20 -30, 0 -40" stroke="#2a0a08" stroke-width="2.4" fill="none"/>` + fcPad(4, 8, false, -6) +
      `<path d="M178 18 C 186 -10, 210 -22, 236 -30" stroke="#2a0a08" stroke-width="2.4" fill="none"/>` + fcPad(128, 20, true, 7);
    return `<svg viewBox="0 0 240 84" width="240" height="84" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" overflow="visible">${d}
      <ellipse cx="120" cy="76" rx="116" ry="7" fill="#000" opacity=".35"/>${body}</svg>`;
  }

  /* ---------- 방 소품(바닥·벽에 놓이는 물건). art = 그해 게임 상자 그림 주소(잡지 표지·설명서·합팩에 씀) ---------- */
  const SV = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
  const contacts = (x, y, w, n, h = 6) => Array.from({length: n}, (_, i) => `<rect x="${f1(x + i * w / n)}" y="${y}" width="${f1(w / n * .6)}" height="${h}" fill="#d9b44a"/>`).join("");
  function prop(k, art){
    const id = "p" + (++uid);
    const img = (x, y, w, h) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>` : `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#335"/>`;
    if (k === "trans") return SV(110, 76, `<defs><linearGradient id="t${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d939b"/><stop offset="1" stop-color="#3c4046"/></linearGradient></defs>
      <ellipse cx="55" cy="72" rx="52" ry="5" fill="#000" opacity=".4"/>
      <path d="M8 14 L22 4 H104 L104 60 L90 70 H8Z" fill="#2e3136"/><path d="M22 4 H104 L90 14 H8Z" fill="#a9aeb6"/>
      <rect x="8" y="14" width="82" height="56" rx="2" fill="url(#t${id})"/>
      <rect x="14" y="19" width="70" height="17" rx="2" fill="#f3efe2"/>
      <text x="49" y="27" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="7" fill="#222">다운 트랜스</text>
      <text x="49" y="34" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5.6" fill="#c22">220V → 110V · 100W</text>
      <rect x="16" y="44" width="26" height="18" rx="3" fill="#e9e6dc" stroke="#555"/><rect x="22" y="49" width="3" height="8" fill="#222"/><rect x="33" y="49" width="3" height="8" fill="#222"/>
      <rect x="48" y="43" width="22" height="20" rx="2" fill="#1a1a1a"/><text x="59" y="52" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4" fill="#ddd">HVC-002</text><text x="59" y="58" text-anchor="middle" font-family="Arial" font-size="3.6" fill="#aaa">AC 100V</text>
      <circle cx="78" cy="53" r="3.2" fill="#ff5a3a"><animate attributeName="opacity" values="1;.6;1" dur="3s" repeatCount="indefinite"/></circle>
      <path d="M70 62 C80 70 96 70 108 74" stroke="#111" stroke-width="2.6" fill="none"/>`);
    if (k === "manual") return SV(100, 70, `<rect x="3" y="4" width="96" height="66" fill="#000" opacity=".3"/>
      <rect x="0" y="0" width="96" height="66" fill="#fbf8ef"/>${img(4, 4, 88, 40)}
      <rect x="4" y="44" width="88" height="2" fill="#9a2b25"/>
      <text x="48" y="56" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#222">取扱説明書</text>
      <text x="6" y="64" font-family="Arial" font-style="italic" font-weight="900" font-size="5" fill="#9a2b25">FAMILY COMPUTER</text><text x="90" y="64" text-anchor="end" font-family="Arial" font-weight="700" font-size="5" fill="#555">HVC</text>`);
    if (k === "manualk") return SV(100, 70, `<rect x="3" y="4" width="96" height="66" fill="#000" opacity=".3"/>
      <rect x="0" y="0" width="96" height="66" fill="#f4f6fa"/><rect x="0" y="0" width="96" height="16" fill="#1d4fa8"/>
      <text x="6" y="11" font-family="Arial Black,Arial" font-weight="900" font-size="7" fill="#fff">HYUNDAI</text><text x="90" y="11" text-anchor="end" font-family="Arial" font-weight="700" font-size="6" fill="#ffe14d">COMBOY</text>
      ${img(6, 20, 40, 34)}
      <text x="52" y="30" font-family="Noto Sans KR,Arial" font-weight="700" font-size="7.6" fill="#222">사용 설명서</text>
      <text x="52" y="40" font-family="Noto Sans KR,Arial" font-size="5" fill="#555">현대 컴보이</text><text x="52" y="47" font-family="Noto Sans KR,Arial" font-size="5" fill="#555">비디오 게임 시스템</text>
      <text x="48" y="63" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="5" fill="#1d4fa8">현대전자산업주식회사</text>`);
    if (k === "fds") return SV(150, 96, `<defs><linearGradient id="d${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8342e"/><stop offset="1" stop-color="#7d1a16"/></linearGradient></defs>
      <ellipse cx="75" cy="92" rx="70" ry="5" fill="#000" opacity=".4"/>
      <path d="M10 26 L26 8 H140 V70 L124 88 H10Z" fill="#5a1210"/><path d="M26 8 H140 L124 26 H10Z" fill="#d8524a"/>
      <rect x="10" y="26" width="114" height="62" rx="3" fill="url(#d${id})"/>
      <rect x="18" y="36" width="98" height="10" rx="2" fill="#111"/><rect x="22" y="40" width="90" height="2" fill="#333"/>
      <g class="fdsDisk"><rect x="40" y="18" width="54" height="24" rx="1.5" fill="#f2c41e" stroke="#9a7a10" stroke-width=".6"/><rect x="50" y="20" width="34" height="8" fill="#fff6c8"/><text x="67" y="26.6" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.6" fill="#9a2b25">Nintendo</text><text x="67" y="37" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5" fill="#7a5a00">DISK CARD</text></g>
      <text x="18" y="60" font-family="Arial Black,Arial" font-style="italic" font-weight="900" font-size="8" fill="#ffe1d8">FAMILY COMPUTER</text>
      <text x="18" y="70" font-family="Arial" font-weight="700" font-size="7" fill="#fff" letter-spacing="2">DISK SYSTEM</text>
      <rect x="100" y="66" width="18" height="10" rx="2" fill="#2a0a08"/><text x="109" y="73" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.6" fill="#f0d8cc">EJECT</text>
      <circle cx="94" cy="71" r="2.4" fill="#ff7a2a"><animate attributeName="opacity" values="1;.4;1" dur="1.2s" repeatCount="indefinite"/></circle>`);
    if (k === "zapper") return SV(130, 80, `<ellipse cx="64" cy="76" rx="58" ry="4" fill="#000" opacity=".35"/>
      <path d="M10 22 H96 Q104 22 104 30 V40 Q104 46 98 46 H58 L50 72 Q48 78 40 78 H30 Q22 78 24 70 L32 46 H16 Q8 46 8 38 V30 Q8 22 10 22Z" fill="#b9b9b4" stroke="#6a6a66" stroke-width="1"/>
      <path d="M10 22 H96 Q104 22 104 30 V32 H8 V30 Q8 22 10 22Z" fill="#dadad5"/>
      <rect x="100" y="25" width="10" height="18" rx="2" fill="#4a4a4a"/><circle cx="108" cy="34" r="3" fill="#111"/>
      <path d="M54 46 Q60 58 52 62" stroke="#2a2a2a" stroke-width="3" fill="none" stroke-linecap="round"/>
      <text x="16" y="41" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="7" fill="#c22">ZAPPER</text>
      <path d="M30 76 C 20 90, 60 96, 120 84" stroke="#2a2a2a" stroke-width="2" fill="none"/>`);
    if (k === "joycard") return SV(120, 66, `<ellipse cx="60" cy="62" rx="54" ry="4" fill="#000" opacity=".35"/>
      <rect x="4" y="6" width="112" height="50" rx="10" fill="#1d1d22"/><rect x="8" y="10" width="104" height="42" rx="8" fill="#2c6fd6"/>
      ${dpad(26, 31, 1.2)}
      <rect x="48" y="16" width="8" height="5" rx="1" fill="#111"/><rect x="48" y="16" width="4" height="5" fill="#eee"/><rect x="62" y="16" width="8" height="5" rx="1" fill="#111"/><rect x="66" y="16" width="4" height="5" fill="#eee"/>
      <text x="59" y="28" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.4" fill="#fff">TURBO</text>
      <circle cx="84" cy="36" r="6" fill="url(#pz${id})"/><circle cx="100" cy="32" r="6" fill="url(#pz${id})"/>
      <defs><radialGradient id="pz${id}" cx=".35" cy=".35"><stop offset="0" stop-color="#ffe36a"/><stop offset="1" stop-color="#c87a00"/></radialGradient></defs>
      <text x="59" y="47" text-anchor="middle" font-family="Arial Black,Arial" font-style="italic" font-weight="900" font-size="7" fill="#ffe14d">JOY CARD</text>
      <text x="59" y="53" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4" fill="#cfe">16 SHOTS / SEC</text>`);
    if (k === "cbox") return SV(150, 100, `<rect x="5" y="6" width="142" height="94" fill="#000" opacity=".35"/>
      <path d="M0 14 L14 0 H150 V82 L136 96 H0Z" fill="#0f2d6e"/><path d="M14 0 H150 L136 14 H0Z" fill="#2a5ab8"/>
      <rect x="0" y="14" width="136" height="82" fill="#f3f4f7"/><rect x="0" y="14" width="136" height="18" fill="#1d4fa8"/>
      <text x="6" y="27" font-family="Arial Black,Arial" font-weight="900" font-size="10" fill="#fff">HYUNDAI</text>
      <text x="130" y="27" text-anchor="end" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#ffe14d">현대 컴보이</text>
      <rect x="8" y="40" width="70" height="40" fill="#d9d9d5"/><rect x="8" y="58" width="70" height="22" fill="#3b3b3d"/><rect x="12" y="44" width="46" height="10" fill="#c2c2bd"/>
      ${lines(14, 45, 4, 42, 2.4, "#2b2b2b", 1)}<rect x="60" y="44" width="15" height="8" fill="#151515"/>
      <rect x="84" y="42" width="44" height="30" fill="#1b1b1c"/><circle cx="114" cy="60" r="4" fill="#d22"/><circle cx="124" cy="60" r="4" fill="#d22"/>${dpad(94, 58, .8, "#333")}
      <text x="6" y="90" font-family="Arial Black,Arial" font-style="italic" font-weight="900" font-size="11" fill="#e23b2f">COMBOY</text>
      <text x="130" y="90" text-anchor="end" font-family="Noto Sans KR,Arial" font-weight="700" font-size="5.6" fill="#333">비디오 게임 시스템</text>`);
    if (k === "adapter") return SV(110, 70, `<ellipse cx="55" cy="66" rx="50" ry="4" fill="#000" opacity=".35"/>
      <path d="M6 30 H104 V56 H6Z" fill="#1d6b36"/>${contacts(8, 56, 94, 18, 8)}
      <path d="M14 8 H96 L100 30 H10Z" fill="#141414"/><rect x="22" y="12" width="66" height="6" rx="1.5" fill="#000"/><path d="M24 15 h62" stroke="#444" stroke-width="1"/>
      <text x="55" y="27" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5" fill="#bbb">60 PIN → 72 PIN</text>
      <rect x="20" y="36" width="14" height="10" fill="#0c0c0c"/><rect x="40" y="38" width="10" height="7" fill="#0c0c0c"/>${lines(60, 38, 4, 30, 3, "#c8a24a", .8)}
      <text x="55" y="53" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.6" fill="#e9f5e9">변환 어댑터</text>`);
    if (k === "hapfak") return SV(84, 92, `<rect x="4" y="6" width="80" height="86" rx="4" fill="#000" opacity=".35"/>
      <path d="M2 4 Q2 0 6 0 H74 Q78 0 78 4 V86 H2Z" fill="#f07ab0"/><rect x="2" y="78" width="76" height="8" fill="#c94f8a"/>
      ${contacts(8, 86, 64, 15, 5)}
      <rect x="7" y="6" width="66" height="66" rx="2" fill="#fff8d0"/>
      <text x="40" y="24" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="15" fill="#d42020">110</text>
      <text x="40" y="35" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="8" fill="#1d4fa8">IN 1</text>
      ${art ? `<image href="${art}" x="12" y="38" width="56" height="26" preserveAspectRatio="xMidYMid slice"/>` : ""}
      <text x="40" y="70" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.6" fill="#7a2a50">SUPER GAME</text>`);
    if (k === "mag") return SV(140, 100, `<rect x="4" y="5" width="134" height="95" fill="#000" opacity=".35"/>
      <rect x="0" y="0" width="134" height="95" fill="#fff"/>${img(0, 18, 134, 77)}
      <rect x="0" y="0" width="134" height="20" fill="#1d4fa8"/>
      <text x="6" y="15" font-family="Black Han Sans,Noto Sans KR" font-size="14" fill="#fff">게임월드</text><text x="128" y="14" text-anchor="end" font-family="Arial" font-weight="700" font-size="6" fill="#ffe14d">6월호</text>
      <rect x="4" y="24" width="72" height="12" fill="#ffe14d"/><text x="7" y="33" font-family="Noto Sans KR,Arial" font-weight="700" font-size="7.5" fill="#a00">패미컴 신작 공략</text>
      <rect x="4" y="74" width="86" height="16" fill="#000a"/><text x="7" y="85" font-family="Noto Sans KR,Arial" font-weight="700" font-size="7" fill="#fff">컴보이 · 합팩 게임 총정리</text>
      ${Array.from({length: 12}, (_, i) => `<rect x="${104 + i * 2}" y="80" width="${i % 3 ? 1 : 1.6}" height="11" fill="#111"/>`).join("")}<rect x="102" y="78" width="28" height="15" fill="none" stroke="#fff"/>`);
    return "";
  }

  /* ---------- TV 뒤 RF 스위치(TV/GAME 절환 상자) — VHF 나사 단자에 물린 300Ω 납작선 + 게임기로 가는 동축선 ---------- */
  function rfbox(){
    return SV(96, 140, `<defs><linearGradient id="rfb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f2f2ee"/><stop offset="1" stop-color="#c9c9c2"/></linearGradient></defs>
      <path d="M10 0 C 14 20, 4 30, 14 44" stroke="#7a6a3a" stroke-width="5" fill="none"/><path d="M10 0 C 14 20, 4 30, 14 44" stroke="#c9b27a" stroke-width="2.6" fill="none"/>
      <path d="M22 0 C 26 20, 16 30, 24 44" stroke="#7a6a3a" stroke-width="5" fill="none"/><path d="M22 0 C 26 20, 16 30, 24 44" stroke="#c9b27a" stroke-width="2.6" fill="none"/>
      <circle cx="13" cy="44" r="4" fill="#d9b44a" stroke="#7a5a1a"/><circle cx="25" cy="44" r="4" fill="#d9b44a" stroke="#7a5a1a"/>
      <rect x="4" y="46" width="62" height="44" rx="4" fill="url(#rfb)" stroke="#777" stroke-width=".8"/>
      <text x="35" y="58" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#333">TV ⇄ GAME</text>
      <rect x="14" y="63" width="42" height="12" rx="3" fill="#2a2a2a"/>
      <rect class="rfKnob" x="16" y="64.5" width="18" height="9" rx="2" fill="#e23b2f"/>
      <text x="17" y="84" font-family="Arial" font-weight="700" font-size="5" fill="#555">TV</text><text x="53" y="84" text-anchor="end" font-family="Arial" font-weight="700" font-size="5" fill="#c22">GAME</text>
      <text x="35" y="96" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.6" fill="#ddd">300Ω · 75Ω · CH 3</text>
      <path d="M58 70 C 90 80, 70 120, 92 138" stroke="#151515" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <path d="M34 90 C 34 110, 50 120, 40 140" stroke="#151515" stroke-width="3" fill="none" stroke-linecap="round"/>`);
  }
  // TV 위 토끼 귀 안테나
  function antenna(){
    return SV(160, 120, `<ellipse cx="80" cy="114" rx="34" ry="6" fill="#000" opacity=".35"/>
      <path d="M52 112 Q52 92 80 92 Q108 92 108 112Z" fill="#2a2a2c"/><rect x="50" y="108" width="60" height="6" rx="3" fill="#1a1a1c"/>
      <circle cx="80" cy="96" r="5" fill="#a9adb4"/>
      <path d="M76 96 L18 6" stroke="#d9dce1" stroke-width="2.4" stroke-linecap="round"/><path d="M84 96 L148 14" stroke="#d9dce1" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="18" cy="6" r="2.6" fill="#eee"/><circle cx="148" cy="14" r="2.6" fill="#eee"/>
      <text x="80" y="108" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5" fill="#aaa">VHF·UHF</text>`);
  }

  // 롬팩(카트리지) 본체: 패미컴은 몸통 색이 회사마다 다르고, NES·컴보이는 회색 72핀, 디스크는 노란 카드
  const FC_COLORS = {"닌텐도": "#d9d4c4", "남코": "#262626", "허드슨": "#f2c41e", "코나미": "#c9a24a", "캡콤": "#3a3d48", "에닉스": "#f4f4f0", "스퀘어": "#f4f4f0",
    "타이토": "#2a5ab8", "테크모": "#e8e6df", "데이터 이스트": "#c22b25", "테크노스 재팬": "#d9d4c4", "선소프트": "#d9d4c4", "HAL 연구소": "#e8e6df", "나그자트": "#2a2a2a"};
  const cartColor = maker => { for (const k in FC_COLORS) if ((maker || "").startsWith(k)) return FC_COLORS[k]; return "#8a8f98"; };

  window.NES_RENDER = {console: consoleSvg, pad: padSvg, prop, rfbox, antenna, cartColor};
})();
