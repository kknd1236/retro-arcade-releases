/* 내집 오락실 · 메가드라이브(보완이네) — 본체·패드·카트리지·소품을 실제 기계처럼 그리는 SVG (그림 파일 없이 코드로)
   MD_RENDER.console(kind) → {svg, cart:{x,y,w,h,mode:"top"}}  (좌표는 400×170 그림 기준, 1px = 1단위. 카트 아래 끝이 y)
   kind: md1(일본판 메가드라이브 1형 HAA-2510, 1988) · gamboy(삼성 슈퍼 겜보이 SPC-200R, 1990 — 1형 몸체) · aladdin(삼성 슈퍼 알라딘보이 II SPC-201N, 1993 — 2형 몸체)
   1형은 img/md/md-ja.jpg·md-original.jpg, 알라딘보이 II 는 img/md/kr-aladdinboy2.jpg(서울역사박물관 전시) 사진을 따라 그렸다.
   슈퍼 겜보이는 자유 사진을 찾지 못해 「1형 몸체 + MEGA DRIVE 글씨 그대로 + SAMSUNG·SUPER GAM*BOY」로 다시 그린 것이다. */
(() => {
  "use strict";
  let uid = 0;
  const f1 = n => (+n).toFixed(1);
  const lines = (x, y, n, len, gap, col, sw = 1.4) => Array.from({length: n}, (_, i) => `<path d="M${f1(x)} ${f1(y + i * gap)} h${f1(len)}" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>`).join("");
  const defs = id => `<defs>
      <linearGradient id="tp${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3b3f"/><stop offset=".55" stop-color="#1f2023"/><stop offset="1" stop-color="#161719"/></linearGradient>
      <linearGradient id="fr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#202124"/><stop offset="1" stop-color="#0b0b0c"/></linearGradient>
      <radialGradient id="dk${id}" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#4a4b50"/><stop offset=".6" stop-color="#18191b"/><stop offset="1" stop-color="#0a0a0b"/></radialGradient>
      <linearGradient id="gd${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2b0"/><stop offset=".45" stop-color="#e2b54a"/><stop offset="1" stop-color="#8a6516"/></linearGradient>
      <linearGradient id="sh${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".45" stop-color="#fff" stop-opacity=".16"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <filter id="bl${id}" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="5"/></filter></defs>`;

  /* ---------- 메가드라이브 1형: 검은 몸체, 뒤 왼쪽 통풍 홈, 오른쪽의 큰 원형 판(링 글씨 · 금박 16-BIT · 자홍 띠의 POWER 등), 왼쪽 볼륨 슬라이더·전원·파란 리셋 ---------- */
  function mk1(id, o){
    const X = 64, Y = 26, W = 272, D = 96, H = 30, k = 16;
    const samsung = o.samsung;
    let g = defs(id);
    g += `<ellipse cx="${X + W / 2}" cy="${Y + D + H + 6}" rx="${W / 2 + 18}" ry="12" fill="#000" opacity=".5" filter="url(#bl${id})"/>`;
    // 윗면(사다리꼴) + 앞면
    g += `<path d="M${X + k} ${Y} H${X + W - k} L${X + W} ${Y + D} H${X}Z" fill="url(#tp${id})"/>
      <path d="M${X} ${Y + D} H${X + W} V${Y + D + H - 6} Q${X + W} ${Y + D + H} ${X + W - 6} ${Y + D + H} H${X + 6} Q${X} ${Y + D + H} ${X} ${Y + D + H - 6}Z" fill="url(#fr${id})"/>
      <path d="M${X + 1} ${Y + D + .6} H${X + W - 1}" stroke="#55575d" stroke-width="1.2"/>
      <path d="M${X + k + 2} ${Y + .8} H${X + W - k - 2}" stroke="#56585e" stroke-width="1"/>`;
    // 뒤 왼쪽 통풍 홈
    g += `<path d="M${X + 22} ${Y + 6} H${X + 76} L${X + 74} ${Y + 34} H${X + 18}Z" fill="#141416"/>` + lines(X + 22, Y + 9, 8, 52, 3.2, "#2c2d31", 1.6);
    // 원형 판: 바깥 반짝이는 검은 링 → 링 글씨 → 안쪽 판
    const cx = X + W * .64, cy = Y + D * .5, rx = 78, ry = 40;
    g += `<ellipse cx="${cx}" cy="${cy + 4}" rx="${rx + 4}" ry="${ry + 4}" fill="#0a0a0b"/>
      <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#dk${id})" stroke="#2c2d31" stroke-width="1.2"/>
      <path id="ring${id}" d="M${cx - rx + 9} ${cy + 2} A${rx - 9} ${ry - 7} 0 0 0 ${cx + rx - 9} ${cy + 2}" fill="none"/>
      <text font-family="Arial" font-weight="700" font-size="4.3" letter-spacing=".4"><textPath href="#ring${id}" startOffset="3%" fill="#d6455a">AV INTELLIGENT TERMINAL</textPath></text>
      <text font-family="Arial" font-weight="700" font-size="4.3" letter-spacing=".4"><textPath href="#ring${id}" startOffset="58%" fill="#c9c9cc">HIGH GRADE MULTIPURPOSE USE</textPath></text>
      <ellipse cx="${cx}" cy="${cy - 2}" rx="${rx - 16}" ry="${ry - 10}" fill="#121214" stroke="#3a3b40" stroke-width=".8"/>`;
    // 카트리지 꽂는 틈(스프링 덮개 두 쪽) — 판 뒤쪽
    const sw = 80, sx = cx - sw / 2, sy = cy - 16;
    g += `<rect x="${sx - 4}" y="${sy - 5}" width="${sw + 8}" height="13" rx="3" fill="#26272b"/>
      <rect x="${sx}" y="${sy - 2}" width="${sw}" height="7" rx="1.5" fill="#050505"/>
      <path d="M${sx + 2} ${sy + 1.4} H${cx - 1}" stroke="#2f3034" stroke-width="2"/><path d="M${cx + 1} ${sy + 1.4} H${sx + sw - 2}" stroke="#2f3034" stroke-width="2"/>`;
    // 금박 「16-BIT」 판과 자홍 띠(POWER ● ON)
    g += `<path d="M${cx - 32} ${sy + 9} H${cx + 32} L${cx + 36} ${cy + 18} H${cx - 36}Z" fill="#1b1b1e" stroke="#3d3e43" stroke-width=".8"/>
      <text x="${cx}" y="${cy + 10}" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="17" fill="url(#gd${id})" stroke="#5a420c" stroke-width=".5" letter-spacing=".5">16-BIT</text>
      <path d="M${cx - 37} ${cy + 19} H${cx + 37} L${cx + 38} ${cy + 28} H${cx - 38}Z" fill="#b5175a"/>
      <text x="${cx - 12}" y="${cy + 25.5}" text-anchor="end" font-family="Arial" font-weight="700" font-size="4.4" fill="#ffd8e6">POWER</text>
      <circle class="mdLed" cx="${cx - 6}" cy="${cy + 23.6}" r="2.1" fill="#ff3b2f"/><circle cx="${cx - 6.6}" cy="${cy + 23}" r=".8" fill="#fff" opacity=".8"/>
      <text x="${cx}" y="${cy + 25.5}" font-family="Arial" font-weight="700" font-size="4.4" fill="#ffd8e6">— ON</text>`;
    // 왼쪽 조작부: PHONES VOL 슬라이더 · POWER(ON | OFF, CARTRIDGE LOCK) · 파란 RESET
    const px = X + 26, py = Y + 46;
    g += `<path d="M${px - 6} ${py - 4} H${px + 88} L${px + 92} ${py + 42} H${px - 12}Z" fill="#17181a" stroke="#34363b" stroke-width=".8"/>
      <rect x="${px}" y="${py}" width="10" height="30" rx="2" fill="#060607"/><rect x="${px - 3}" y="${py + 16}" width="16" height="9" rx="1.5" fill="#2c2d31" stroke="#55575d" stroke-width=".6"/>
      ${lines(px + 13, py + 2, 6, 4, 5, "#7a7c82", .8)}
      <text x="${px + 5}" y="${py + 38}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="3.6" fill="#b8bbc2">PHONES VOL.</text>
      <rect x="${px + 32}" y="${py + 2}" width="32" height="9" rx="1.5" fill="#060607"/><rect x="${px + 34}" y="${py + 3}" width="12" height="7" rx="1.2" fill="#3a3b40" stroke="#6a6c72" stroke-width=".5"/>
      <text x="${px + 34}" y="${py + 16}" font-family="Arial" font-weight="700" font-size="3.4" fill="#b8bbc2">ON  |  OFF</text>
      <text x="${px + 34}" y="${py + 20.5}" font-family="Arial" font-size="2.8" fill="#8d9097">CARTRIDGE LOCK</text>
      <text x="${px + 48}" y="${py + 25.5}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="3.4" fill="#b8bbc2">— POWER —</text>
      <rect x="${px + 30}" y="${py + 28}" width="34" height="9" rx="1.5" fill="#2a5fd6" stroke="#0e2b6e" stroke-width=".6"/><rect x="${px + 31}" y="${py + 28.6}" width="32" height="2.4" rx="1" fill="#7fa6ff" opacity=".7"/>
      <text x="${px + 47}" y="${py + 41.5}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="3.4" fill="#b8bbc2">— RESET —</text>`;
    // 앞면: 헤드폰 단자 · 패드 단자 둘(DE-9) · MEGA DRIVE + SEGA(삼성판은 SAMSUNG · SUPER GAM*BOY)
    const fy = Y + D;
    g += `<circle cx="${X + 26}" cy="${fy + 15}" r="3.4" fill="#050505" stroke="#5a5c62" stroke-width=".8"/>
      <text x="${X + 34}" y="${fy + 17}" font-family="Arial" font-size="3.2" fill="#6a6c72">PHONES</text>`;
    [X + W - 92, X + W - 50].forEach(cx2 => {
      g += `<path d="M${cx2 - 16} ${fy + 9} H${cx2 + 16} L${cx2 + 13} ${fy + 21} H${cx2 - 13}Z" fill="#050505" stroke="#4a4c52" stroke-width=".8"/>
        ${Array.from({length: 5}, (_, i) => `<circle cx="${f1(cx2 - 9 + i * 4.5)}" cy="${fy + 13}" r=".9" fill="#c8a24a"/>`).join("")}
        ${Array.from({length: 4}, (_, i) => `<circle cx="${f1(cx2 - 6.8 + i * 4.5)}" cy="${fy + 17}" r=".9" fill="#c8a24a"/>`).join("")}`;
    });
    g += `<text x="${X + W - 98}" y="${fy - 6}" text-anchor="end" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="7.6" fill="#f2f2f2" letter-spacing=".3">MEGA DRIVE</text>
      <text x="${X + W - 14}" y="${fy - 6}" text-anchor="end" font-family="Arial Black,Arial" font-weight="900" font-size="${samsung ? 7 : 9}" fill="#f2f2f2" letter-spacing="${samsung ? 1.2 : .4}">${samsung ? "SAMSUNG" : "SEGA"}</text>`;
    if (samsung) g += `<rect x="${X + 60}" y="${fy + 7}" width="78" height="15" rx="2" fill="#0d0d0f" stroke="#3a3b40" stroke-width=".6"/>
      <text x="${X + 99}" y="${fy + 17.6}" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="7.4" fill="#ffd23a" letter-spacing=".2">SUPER GAM<tspan fill="#e23b2f">*</tspan>BOY</text>`;
    g += `<rect x="${X}" y="${fy}" width="${W}" height="${H}" fill="url(#sh${id})" opacity=".5"/>`;
    return {g, cart: {x: sx + 4, y: sy + 3, w: sw - 8, h: 60, mode: "top"}};
  }

  /* ---------- 슈퍼 알라딘보이 II = 메가드라이브 2형(작고 둥근 몸체): 둥근 판 + 카트 덮개, 앞 판에 SAMSUNG, 회색 POWER·파란 RESET 미닫이,
     왼쪽 「MEGA DRIVE 16 BIT」, 오른쪽 한글 「슈퍼 알라딘보이 II」, 앞쪽 불룩한 확장 덮개에 다시 SAMSUNG ---------- */
  function mk2(id){
    const X = 92, Y = 30, W = 216, D = 92, H = 26, k = 22;
    let g = defs(id);
    g += `<ellipse cx="${X + W / 2}" cy="${Y + D + H + 10}" rx="${W / 2 + 16}" ry="12" fill="#000" opacity=".5" filter="url(#bl${id})"/>`;
    g += `<path d="M${X + k} ${Y} Q${X + W / 2} ${Y - 6} ${X + W - k} ${Y} L${X + W} ${Y + D - 10} Q${X + W} ${Y + D} ${X + W - 10} ${Y + D} H${X + 10} Q${X} ${Y + D} ${X} ${Y + D - 10}Z" fill="url(#tp${id})"/>
      <path d="M${X} ${Y + D - 4} Q${X} ${Y + D} ${X + 10} ${Y + D} H${X + W - 10} Q${X + W} ${Y + D} ${X + W} ${Y + D - 4} V${Y + D + H - 8} Q${X + W} ${Y + D + H} ${X + W - 12} ${Y + D + H} H${X + 12} Q${X} ${Y + D + H} ${X} ${Y + D + H - 8}Z" fill="url(#fr${id})"/>`;
    const cx = X + W / 2, cy = Y + 36, rx = 72, ry = 30;
    g += `<ellipse cx="${cx}" cy="${cy + 3}" rx="${rx + 3}" ry="${ry + 3}" fill="#0a0a0b"/>
      <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#dk${id})" stroke="#2c2d31"/>
      <ellipse cx="${cx}" cy="${cy - 3}" rx="${rx - 18}" ry="${ry - 10}" fill="#141416" stroke="#36373c" stroke-width=".8"/>`;
    const sw = 78, sx = cx - sw / 2, sy = cy - 8;
    g += `<rect x="${sx - 4}" y="${sy - 5}" width="${sw + 8}" height="13" rx="3" fill="#26272b"/>
      <rect x="${sx}" y="${sy - 2}" width="${sw}" height="7" rx="1.5" fill="#050505"/>
      <path d="M${sx + 2} ${sy + 1.4} H${cx - 1}" stroke="#2f3034" stroke-width="2"/><path d="M${cx + 1} ${sy + 1.4} H${sx + sw - 2}" stroke="#2f3034" stroke-width="2"/>`;
    // SAMSUNG 판(윗면 앞)
    g += `<rect x="${cx - 26}" y="${Y + 66}" width="52" height="9" rx="1.5" fill="#0c0c0d" stroke="#3a3b40" stroke-width=".5"/>
      <text x="${cx}" y="${Y + 72.6}" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="5.2" fill="#e8e8ea" letter-spacing="1">SAMSUNG</text>`;
    // 앞 판: 미닫이 레일 + 회색 POWER(왼쪽) + 파란 RESET(오른쪽)
    const ry2 = Y + D + 6;
    g += `<rect x="${cx - 50}" y="${ry2}" width="100" height="8" rx="4" fill="#08080a" stroke="#3a3b40" stroke-width=".6"/>
      <rect x="${cx - 48}" y="${ry2 + 1}" width="24" height="6" rx="3" fill="#c9cbd0"/><rect x="${cx + 24}" y="${ry2 + 1}" width="24" height="6" rx="3" fill="#5a7ff0"/>
      ${lines(cx - 4, ry2 + 2, 2, 8, 2.4, "#5a5c62", .8)}
      <text x="${cx - 46}" y="${ry2 + 13}" font-family="Arial" font-size="3" fill="#8d9097">ON ◀ POWER ▶ OFF</text>
      <text x="${cx + 48}" y="${ry2 + 13}" text-anchor="end" font-family="Arial" font-size="3" fill="#8d9097">RESET</text>
      <text x="${X + 12}" y="${ry2 + 4}" font-family="Arial" font-weight="700" font-style="italic" font-size="4" fill="#d6d6da">MEGA DRIVE</text>
      <text x="${X + 12}" y="${ry2 + 11}" font-family="Arial Black,Arial" font-weight="900" font-size="6.4" fill="#e8e8ea">16 BIT</text>
      <text x="${X + W - 34}" y="${ry2 + 3}" text-anchor="end" font-family="Noto Sans KR,Arial" font-weight="700" font-size="3.4" fill="#d6d6da">슈퍼</text>
      <text x="${X + W - 12}" y="${ry2 + 11}" text-anchor="end" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#e8e8ea">알라딘보이 Ⅱ</text>`;
    // 앞쪽 불룩한 확장 덮개 + SAMSUNG
    g += `<path d="M${cx - 34} ${Y + D + H - 2} H${cx + 34} Q${cx + 36} ${Y + D + H + 12} ${cx + 24} ${Y + D + H + 14} H${cx - 24} Q${cx - 36} ${Y + D + H + 12} ${cx - 34} ${Y + D + H - 2}Z" fill="#141416" stroke="#2e2f33" stroke-width=".8"/>
      <text x="${cx}" y="${Y + D + H + 8}" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="4" fill="#cfd0d4" letter-spacing=".8">SAMSUNG</text>`;
    // 패드 단자 둘(앞 왼쪽 아래 — 2형은 앞면에)
    [X + 26, X + 58].forEach(c2 => { g += `<path d="M${c2 - 12} ${Y + D + H - 9} H${c2 + 12} L${c2 + 10} ${Y + D + H - 2} H${c2 - 10}Z" fill="#050505" stroke="#4a4c52" stroke-width=".6"/>`; });
    g += `<circle class="mdLed" cx="${X + W - 20}" cy="${Y + 74}" r="1.8" fill="#ff3b2f"/>`;
    g += `<rect x="${X}" y="${Y + D}" width="${W}" height="${H}" fill="url(#sh${id})" opacity=".45"/>`;
    return {g, cart: {x: sx + 4, y: sy + 3, w: sw - 8, h: 58, mode: "top"}};
  }

  function consoleSvg(kind){
    const id = "c" + (++uid);
    const r = kind === "aladdin" ? mk2(id) : mk1(id, {samsung: kind === "gamboy"});
    return {svg: `<svg viewBox="0 0 400 170" width="400" height="170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${r.g}</svg>`, cart: r.cart};
  }

  /* ---------- 패드: 3버튼(초승달 모양, 원판 십자키, A·B·C, 파란 START) · 6버튼(X·Y·Z 줄 + MODE, 1993~) ---------- */
  function pad3(x, y, rot, six){
    const btn = (bx, by, r, t, c = "#2b2c30") => `<circle cx="${bx}" cy="${by}" r="${r + 1.2}" fill="#0a0a0b"/><circle cx="${bx}" cy="${by}" r="${r}" fill="${c}" stroke="#4a4c52" stroke-width=".5"/><circle cx="${bx - r * .3}" cy="${by - r * .3}" r="${r * .35}" fill="#fff" opacity=".12"/>
      <text x="${bx}" y="${by + r + 4.4}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="3.6" fill="#d6455a">${t}</text>`;
    return `<g transform="translate(${x} ${y}) rotate(${rot})">
      <path d="M6 18 Q8 2 30 3 H76 Q98 2 100 18 Q104 42 88 46 Q76 48 68 38 H38 Q30 48 18 46 Q2 42 6 18Z" fill="#1c1d20" stroke="#000" stroke-width=".8"/>
      <path d="M10 14 Q14 6 30 6 H76 Q92 6 96 14" stroke="#4a4c52" stroke-width="1" fill="none"/>
      <circle cx="26" cy="24" r="13" fill="#111214" stroke="#3a3b40"/><path d="M26 14 v20 M16 24 h20" stroke="#2c2d31" stroke-width="5.5" stroke-linecap="round"/><circle cx="26" cy="24" r="2" fill="#3a3b40"/>
      <text x="53" y="12" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="5" fill="#d8d9dd" letter-spacing=".5">SEGA</text>
      <rect x="${six ? 66 : 49}" y="${six ? 14 : 18}" width="9" height="4" rx="2" fill="${six ? "#2b2c30" : "#2a5fd6"}"/><text x="${six ? 70.5 : 53.5}" y="${six ? 22 : 26}" text-anchor="middle" font-family="Arial" font-size="2.8" fill="#8d9097">START</text>
      ${six ? `<rect x="46" y="14" width="9" height="4" rx="2" fill="#2b2c30"/><text x="50.5" y="22" text-anchor="middle" font-family="Arial" font-size="2.8" fill="#8d9097">MODE</text>
        ${btn(66, 26, 3.4, "X")}${btn(76, 23, 3.4, "Y")}${btn(86, 20, 3.4, "Z")}${btn(64, 36, 4.4, "A")}${btn(76, 33, 4.4, "B")}${btn(88, 30, 4.4, "C")}`
            : `${btn(66, 32, 5, "A")}${btn(78, 28, 5, "B")}${btn(90, 24, 5, "C")}`}
    </g>`;
  }
  function padSvg(kind){
    const six = kind === "aladdin";
    return `<svg viewBox="0 0 240 84" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style="overflow:visible;filter:drop-shadow(0 4px 3px #0007)">
      <path d="M58 6 C 40 -30, 10 -10, 2 -40" stroke="#111" stroke-width="2.2" fill="none"/><path d="M178 10 C 200 -20, 230 -6, 238 -40" stroke="#111" stroke-width="2.2" fill="none"/>
      ${pad3(4, 14, -6, six)}${pad3(128, 20, 5, false)}</svg>`;
  }

  /* ---------- 소품 ---------- */
  const SV = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
  function prop(k, art){
    const id = "p" + (++uid);
    const img = (x, y, w, h) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>` : `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#335"/>`;
    // 일본어 본체 설명서(메가드라이브 취급설명서)
    if (k === "manual") return SV(100, 70, `<rect x="4" y="5" width="96" height="65" fill="#000" opacity=".3"/><rect x="0" y="0" width="94" height="64" fill="#f4f1ea"/>
      <rect x="0" y="0" width="94" height="18" fill="#111"/><text x="6" y="12" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="9" fill="#fff">MEGA DRIVE</text>
      <text x="6" y="30" font-family="Noto Sans KR,Arial" font-weight="700" font-size="7" fill="#222">取扱説明書</text>
      <rect x="6" y="36" width="56" height="22" fill="#1a1a1c"/><text x="34" y="51" text-anchor="middle" font-family="Arial Black,Arial" font-style="italic" font-weight="900" font-size="8" fill="#e2b54a">16-BIT</text>
      <text x="88" y="60" text-anchor="end" font-family="Arial Black,Arial" font-weight="900" font-size="7" fill="#1d4fa8">SEGA</text>`);
    // 강압기(220V → 100V) — 일본판 어댑터용
    if (k === "trans") return SV(110, 76, `<ellipse cx="55" cy="72" rx="52" ry="5" fill="#000" opacity=".4"/>
      <path d="M8 16 L20 6 H100 V60 L88 70 H8Z" fill="#2e3136"/><path d="M20 6 H100 L88 16 H8Z" fill="#c9a24a"/><rect x="8" y="16" width="80" height="54" rx="2" fill="#8a6a2a"/>
      <rect x="14" y="22" width="68" height="20" rx="2" fill="#f4ecd4"/><text x="48" y="31" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="7" fill="#222">변압기</text>
      <text x="48" y="39" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5.4" fill="#a00">220V → 100V · 300W</text>
      <rect x="20" y="50" width="12" height="8" rx="1.5" fill="#222"/><circle cx="64" cy="54" r="4" fill="#e23b2f"/>
      <path d="M100 40 C 120 44, 104 70, 120 74" stroke="#111" stroke-width="2.4" fill="none"/>`);
    // 삼성 슈퍼 겜보이 상자
    if (k === "cbox") return SV(150, 100, `<path d="M8 22 L26 6 H148 L130 22Z" fill="#d8d8d8"/><path d="M130 22 L148 6 V82 L130 98Z" fill="#9a9a9a"/>
      <rect x="0" y="22" width="130" height="76" fill="#111"/><rect x="0" y="22" width="130" height="16" fill="#1d4fa8"/>
      <text x="6" y="34" font-family="Arial Black,Arial" font-weight="900" font-size="9" fill="#fff" letter-spacing="1">SAMSUNG</text>
      <text x="124" y="34" text-anchor="end" font-family="Noto Sans KR,Arial" font-weight="700" font-size="6" fill="#ffe14d">16비트 게임기</text>
      <text x="6" y="54" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="12" fill="#ffd23a">SUPER GAM<tspan fill="#e23b2f">*</tspan>BOY</text>
      <text x="6" y="66" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#fff">슈퍼 겜보이</text>
      <rect x="70" y="58" width="56" height="34" fill="#222" stroke="#444"/>${img(72, 60, 52, 30)}
      <text x="6" y="92" font-family="Arial" font-weight="700" font-size="5" fill="#bbb">SPC-200R · MEGA DRIVE</text>
      <text x="139" y="62" font-family="Arial" font-weight="900" font-size="7" fill="#1d4fa8" transform="rotate(-90 139 62)">SAMSUNG</text>`);
    // 한글 사용 설명서
    if (k === "manualk") return SV(100, 70, `<rect x="4" y="5" width="96" height="65" fill="#000" opacity=".3"/><rect x="0" y="0" width="94" height="64" fill="#fbfbf7"/>
      <rect x="0" y="0" width="94" height="14" fill="#1d4fa8"/><text x="5" y="10" font-family="Arial Black,Arial" font-weight="900" font-size="7" fill="#fff" letter-spacing=".8">SAMSUNG</text>
      <text x="6" y="26" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#111">사용 설명서</text>
      <text x="6" y="36" font-family="Noto Sans KR,Arial" font-size="5.4" fill="#444">슈퍼 겜보이 · 16비트</text>
      ${lines(6, 44, 4, 70, 4.4, "#bbb", 1.4)}`);
    // 카트리지 변환기(일본판·북미판 카트리지를 꽂는 「젠더」)
    if (k === "conv") return SV(110, 70, `<ellipse cx="55" cy="66" rx="48" ry="4" fill="#000" opacity=".4"/>
      <path d="M14 26 H96 V60 H14Z" fill="#1d1e21"/><path d="M14 26 L22 18 H88 L96 26Z" fill="#3a3b40"/><rect x="24" y="20" width="62" height="5" rx="1" fill="#050505"/>
      <rect x="28" y="60" width="54" height="6" fill="#c8a24a"/>${lines(30, 63, 1, 50, 1, "#7a5a1a", 1)}
      <rect x="20" y="34" width="70" height="16" rx="2" fill="#f2c41e"/><text x="55" y="45" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="7" fill="#222">카트리지 변환기</text>
      <text x="55" y="57" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.6" fill="#aaa">JAPAN · USA → KOREA</text>`);
    // 게임 잡지
    if (k === "mag") return SV(140, 100, `<rect x="4" y="5" width="134" height="95" fill="#000" opacity=".35"/>
      <rect x="0" y="0" width="134" height="95" fill="#fff"/>${img(0, 18, 134, 77)}
      <rect x="0" y="0" width="134" height="20" fill="#d6262f"/>
      <text x="6" y="15" font-family="Black Han Sans,Noto Sans KR" font-size="14" fill="#fff">게임챔프</text><text x="128" y="14" text-anchor="end" font-family="Arial" font-weight="700" font-size="6" fill="#ffe14d">별책부록</text>
      <rect x="4" y="24" width="86" height="12" fill="#ffe14d"/><text x="7" y="33" font-family="Noto Sans KR,Arial" font-weight="700" font-size="7.5" fill="#a00">메가드라이브 신작 공략</text>
      <rect x="4" y="74" width="96" height="16" fill="#000a"/><text x="7" y="85" font-family="Noto Sans KR,Arial" font-weight="700" font-size="7" fill="#fff">슈퍼 알라딘보이 게임 총정리</text>`);
    // 파워 베이스 컨버터(마스터 시스템 = 겜보이 게임을 꽂는 어댑터)
    if (k === "pbc") return SV(120, 80, `<ellipse cx="60" cy="74" rx="54" ry="5" fill="#000" opacity=".4"/>
      <path d="M10 70 L22 26 H98 L110 70Z" fill="#1a1b1e"/><path d="M22 26 H98 L94 16 H26Z" fill="#2c2d31"/><rect x="34" y="18" width="52" height="5" rx="1" fill="#050505"/>
      <rect x="40" y="44" width="40" height="10" rx="2" fill="#050505"/><rect x="18" y="58" width="12" height="6" rx="1" fill="#e23b2f"/>
      <text x="60" y="38" text-anchor="middle" font-family="Arial" font-weight="700" font-size="5.4" fill="#ddd">POWER BASE CONVERTER</text>
      <text x="60" y="66" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="5.4" fill="#ffd23a">겜보이 팩도 꽂는다</text>`);
    // 메가 CD(1형 — 본체를 위에 얹는 CD 드라이브)
    if (k === "megacd") return SV(170, 74, `<ellipse cx="85" cy="70" rx="80" ry="5" fill="#000" opacity=".45"/>
      <path d="M6 22 L18 10 H164 L156 22Z" fill="#2c2d31"/><rect x="6" y="22" width="150" height="46" rx="3" fill="#141416"/>
      <rect x="44" y="32" width="96" height="12" rx="2" fill="#050505" stroke="#3a3b40"/><rect x="48" y="35" width="40" height="6" rx="1" fill="#1d1e21"/>
      <text x="14" y="40" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="7" fill="#e8e8ea">MEGA-CD</text>
      <circle cx="148" cy="38" r="3" fill="#2a5fd6"/><circle cx="20" cy="56" r="2" fill="#ff3b2f"/>
      <text x="150" y="62" text-anchor="end" font-family="Arial Black,Arial" font-weight="900" font-size="6" fill="#ddd">SEGA</text>`);
    // 32X(카트리지 자리에 꽂는 버섯 모양 확장기)
    if (k === "x32") return SV(120, 80, `<ellipse cx="60" cy="74" rx="52" ry="5" fill="#000" opacity=".4"/>
      <path d="M14 46 Q14 14 60 12 Q106 14 106 46 Q106 58 92 60 H28 Q14 58 14 46Z" fill="#1c1d20" stroke="#000"/>
      <path d="M24 30 Q40 18 60 18 Q80 18 96 30" stroke="#4a4c52" stroke-width="1.4" fill="none"/>
      <rect x="40" y="22" width="40" height="6" rx="1.5" fill="#050505"/>
      <ellipse cx="60" cy="42" rx="22" ry="9" fill="#111"/><text x="60" y="46" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-style="italic" font-size="11" fill="#d6262f">32X</text>
      <rect x="36" y="60" width="48" height="12" fill="#2c2d31"/>`);
    // 소니 리모컨(RM 계열, 검정)
    if (k === "remote") return SV(64, 120, `<ellipse cx="34" cy="116" rx="26" ry="4" fill="#000" opacity=".4"/>
      <rect x="16" y="2" width="34" height="110" rx="7" fill="#1b1c1f" stroke="#000"/><rect x="18" y="4" width="30" height="4" rx="2" fill="#3a3b40"/>
      <circle cx="40" cy="14" r="3.4" fill="#d6262f"/><text x="24" y="16" font-family="Arial" font-size="3.4" fill="#aaa">POWER</text>
      ${Array.from({length: 12}, (_, i) => `<rect x="${21 + (i % 3) * 9}" y="${22 + Math.floor(i / 3) * 8}" width="7" height="5" rx="1.5" fill="#4a4c52"/><text x="${24.5 + (i % 3) * 9}" y="${26 + Math.floor(i / 3) * 8}" text-anchor="middle" font-family="Arial" font-size="3.2" fill="#eee">${i < 9 ? i + 1 : ["-", "0", "↵"][i - 9]}</text>`).join("")}
      <rect x="21" y="58" width="11" height="14" rx="2" fill="#2f3034"/><text x="26.5" y="63" text-anchor="middle" font-family="Arial" font-size="3" fill="#ddd">CH+</text><text x="26.5" y="70" text-anchor="middle" font-family="Arial" font-size="3" fill="#ddd">CH−</text>
      <rect x="34" y="58" width="11" height="14" rx="2" fill="#2f3034"/><text x="39.5" y="63" text-anchor="middle" font-family="Arial" font-size="3" fill="#ddd">VOL+</text><text x="39.5" y="70" text-anchor="middle" font-family="Arial" font-size="3" fill="#ddd">VOL−</text>
      <rect x="21" y="76" width="24" height="7" rx="2" fill="#1d4fa8"/><text x="33" y="81.4" text-anchor="middle" font-family="Arial" font-weight="700" font-size="3.6" fill="#fff">TV/VIDEO</text>
      <text x="33" y="104" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="6" fill="#e8e8ea" letter-spacing=".8">SONY</text>`);
    return "";
  }

  /* ---------- TV 옆 AV 선(노랑 영상 · 하양·빨강 소리) — 누르면 TV/VIDEO 입력 전환 ---------- */
  function avbox(){
    return SV(96, 140, `<defs><linearGradient id="avb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a2b2f"/><stop offset="1" stop-color="#121214"/></linearGradient></defs>
      ${[["#f2c41e", 14], ["#f4f4f0", 30], ["#d6262f", 46]].map(([c, x]) => `<path d="M${x} 0 C ${x + 4} 20, ${x - 6} 30, ${x} 46" stroke="#111" stroke-width="5" fill="none"/><path d="M${x} 0 C ${x + 4} 20, ${x - 6} 30, ${x} 46" stroke="${c}" stroke-width="3" fill="none"/>
        <rect x="${x - 4}" y="44" width="8" height="10" rx="1.5" fill="${c}" stroke="#555" stroke-width=".6"/><rect x="${x - 2}" y="54" width="4" height="4" fill="#c8a24a"/>`).join("")}
      <rect x="4" y="58" width="62" height="34" rx="4" fill="url(#avb)" stroke="#555" stroke-width=".8"/>
      <text x="35" y="70" text-anchor="middle" font-family="Arial" font-weight="700" font-size="6.4" fill="#ddd">INPUT</text>
      <rect x="10" y="74" width="50" height="11" rx="3" fill="#050505"/>
      <rect class="rfKnob" x="12" y="75.5" width="22" height="8" rx="2" fill="#2a5fd6"/>
      <text x="14" y="98" font-family="Arial" font-weight="700" font-size="5" fill="#999">TV</text><text x="58" y="98" text-anchor="end" font-family="Arial" font-weight="700" font-size="5" fill="#7cff4f">VIDEO</text>
      <path d="M30 92 C 30 112, 50 120, 40 140" stroke="#151515" stroke-width="3.4" fill="none" stroke-linecap="round"/>`);
  }

  window.MD_RENDER = {console: consoleSvg, pad: padSvg, prop, avbox};
})();
