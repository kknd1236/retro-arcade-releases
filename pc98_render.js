/* 내집 오락실 · NEC PC-9801(PC-98) — 본체·키보드·소품을 실물처럼 그리는 SVG (그림 파일 없이 코드로)
   PC98_RENDER.console(kind) → {svg, slot:{x,y,w}}  (400×170 그림 = 방의 .machine. 모니터는 CSS 로 본체 위에 얹는다. slot = 디스크를 넣는 틈)
   PC98_RENDER.showcase(kind) → 400×170 진열장 그림(모니터를 얹은 본체 + 키보드)
   kind: f(PC-9801F 1983) · vm(PC-9801VM 1985, V30) · vx(PC-9801VX 1986, 286) · ra(PC-9801RA 1988, 386) · dx(PC-9801DX 1990)
         mate(PC-9821Ap 「98MATE」 1993, 3.5인치) · xa(PC-9821Xa 1995, CD-ROM)
   실물 모양: 납작하고 넓은 흰 상자 — 왼쪽 넓은 앞면에 NEC·모델 이름과 가로 홈줄, 오른쪽에 5.25인치 드라이브 두 대가 위아래로(1·2).
   98MATE 부터는 3.5인치 드라이브 두 대, Xa 는 그 위에 CD-ROM 트레이. 모니터는 그 위에. */
(() => {
  "use strict";
  let uid = 0;
  const IVORY = {a: "#efede6", b: "#dcd9cf", c: "#c4c0b4", d: "#9a968b"};   // 98 의 흰 몸통(살짝 누런 회색)
  const GRAY = {a: "#e4e5e2", b: "#cfd1cd", c: "#b5b7b3", d: "#8d8f8b"};    // 9821 은 좀 더 회색
  const MODEL = {f: "PC-9801F", vm: "PC-9801VM", vx: "PC-9801VX", ra: "PC-9801RA", dx: "PC-9801DX", mate: "PC-9821Ap", xa: "PC-9821Xa"};
  const CPU = {f: "8086 8MHz", vm: "V30 10MHz", vx: "80286 10MHz", ra: "80386 16MHz", dx: "80286 12MHz", mate: "i486DX2 66MHz", xa: "Pentium 90MHz"};

  // 5.25인치 드라이브(가로 틈 + 돌리는 손잡이) · 3.5인치(틈 + 꺼내기 단추) · CD-ROM(트레이)
  const d525 = (x, y, w, n, C) => `<rect x="${x}" y="${y}" width="${w}" height="36" rx="2" fill="${C.b}" stroke="${C.d}"/>
    <rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="28" rx="1.5" fill="${C.a}" stroke="${C.c}"/>
    <rect x="${x + 14}" y="${y + 15}" width="${w - 40}" height="5" rx="1" fill="#1a1712"/>
    <rect x="${x + w / 2 - 14}" y="${y + 12.5}" width="28" height="10" rx="2" fill="${C.c}" stroke="${C.d}" stroke-width=".6"/>
    <rect x="${x + w / 2 - 2}" y="${y + 9}" width="4" height="17" rx="1.5" fill="#6e6a60"/>
    <rect class="acc" x="${x + 10}" y="${y + 25}" width="6" height="2.6" fill="#3a2"/>
    <text x="${x + w - 12}" y="${y + 28}" font-family="Arial" font-weight="700" font-size="6" fill="#6d6a60">${n}</text>`;
  const d35 = (x, y, w, n, C) => `<rect x="${x}" y="${y}" width="${w}" height="24" rx="2" fill="${C.b}" stroke="${C.d}"/>
    <rect x="${x + 12}" y="${y + 8}" width="${w - 44}" height="4.5" rx="1" fill="#1a1712"/><rect x="${x + w - 26}" y="${y + 13}" width="14" height="5" rx="1.2" fill="${C.c}" stroke="${C.d}" stroke-width=".5"/>
    <rect class="acc" x="${x + 12}" y="${y + 16}" width="6" height="2.6" fill="#3a2"/><text x="${x + w - 8}" y="${y + 10}" font-family="Arial" font-weight="700" font-size="5" fill="#6d6a60">${n}</text>`;
  const dcd = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="20" rx="1.5" fill="#d8d9d5" stroke="#8d8f8b"/><rect x="${x + 8}" y="${y + 5}" width="${w - 40}" height="9" rx="1" fill="#c6c8c4"/>
    <text x="${x + 12}" y="${y + 12}" font-family="Arial" font-size="5" fill="#666">CD-ROM  4X</text><rect x="${x + w - 24}" y="${y + 7}" width="14" height="5" rx="1" fill="#9a9c98"/><circle cx="${x + w - 30}" cy="${y + 9.5}" r="1.2" fill="#3a2"/>`;

  function body(kind, id){
    const C = kind === "mate" || kind === "xa" ? GRAY : IVORY;
    const X = 12, Y = 50, W = 376, H = 96, T = 20;      // 앞면 · 윗면 깊이
    const DX0 = X + 224, DW = 144;                      // 오른쪽 드라이브 칸(위아래로 쌓인 두 대)
    let bays = "", slot;
    if (kind === "mate"){ bays = d35(DX0 + 6, Y + 10, DW - 12, "1", C) + d35(DX0 + 6, Y + 38, DW - 12, "2", C)
        + `<rect x="${DX0 + 6}" y="${Y + 66}" width="${DW - 12}" height="14" rx="2" fill="${C.b}" stroke="${C.d}" opacity=".8"/><text x="${DX0 + DW / 2}" y="${Y + 75}" text-anchor="middle" font-family="Arial" font-size="4.5" fill="${C.d}" letter-spacing="1.5">5.25 / CD-ROM BAY</text>`;
      slot = {x: DX0 + 18, y: Y + 18, w: 64}; }
    else if (kind === "xa"){ bays = dcd(DX0 + 6, Y + 8, DW - 12) + d35(DX0 + 6, Y + 32, DW - 12, "1", C) + d35(DX0 + 6, Y + 58, DW - 12, "2", C);
      slot = {x: DX0 + 18, y: Y + 40, w: 64}; }
    else { bays = d525(DX0 + 4, Y + 6, DW - 8, "1", C) + d525(DX0 + 4, Y + 46, DW - 8, "2", C); slot = {x: DX0 + 18, y: Y + 21, w: 88}; }
    const is21 = kind === "mate" || kind === "xa";
    const name = MODEL[kind], sub = name.match(/[A-Za-z]+$/)[0];
    return {slot, svg: `
    <defs>
      <linearGradient id="tp${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f5f0"/><stop offset="1" stop-color="${C.b}"/></linearGradient>
      <linearGradient id="fr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.a}"/><stop offset=".85" stop-color="${C.b}"/><stop offset="1" stop-color="${C.c}"/></linearGradient>
      <filter id="bl${id}" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>
    </defs>
    <ellipse cx="200" cy="${Y + H + 4}" rx="196" ry="9" fill="#000" opacity=".45" filter="url(#bl${id})"/>
    <path d="M${X + 12} ${Y - T}h${W - 24}l12 ${T}h${-W}z" fill="url(#tp${id})" stroke="${C.d}"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${X + 40 + i * 12}" y="${Y - T + 6}" width="8" height="${T - 10}" rx="1" fill="${C.c}" opacity=".5"/>`).join("")}
    <rect x="${X}" y="${Y}" width="${W}" height="${H - 6}" rx="3" fill="url(#fr${id})" stroke="${C.d}"/>
    <rect x="${X + 2}" y="${Y + H - 6}" width="${W - 4}" height="6" rx="2" fill="${C.c}" stroke="${C.d}"/>
    <rect x="${X}" y="${Y}" width="${W}" height="2" fill="#fff" opacity=".7"/>
    <!-- 왼쪽 넓은 앞면: 위에 NEC · 모델 이름, 가운데 가로 홈줄(98 앞면의 줄무늬), 아래 불빛 · 리셋 -->
    <text x="${X + 12}" y="${Y + 17}" font-family="Arial Black,Arial" font-weight="900" font-size="8" fill="#1c3f94" letter-spacing="1">NEC</text>
    <text x="${X + 38}" y="${Y + 17}" font-family="Arial,Helvetica" font-weight="700" font-size="8.5" fill="#55575c" letter-spacing=".3">${name.replace(/[A-Za-z]+$/, "")}<tspan font-family="Arial Black,Arial" font-weight="900" font-size="10" fill="${is21 ? "#b8860b" : "#3a3d44"}">${sub}</tspan></text>
    ${is21 ? `<text x="${X + 140}" y="${Y + 17}" font-family="Arial Black,Arial" font-weight="900" font-size="6" fill="#b8860b" letter-spacing="1">98MATE</text>` + [0, 1, 2, 3].map(i => `<rect x="${X + 182 + i * 5}" y="${Y + 11}" width="4" height="4" fill="${["#e33", "#ec3", "#3b5", "#36e"][i]}"/>`).join("") : ""}
    ${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${X + 10} ${Y + 30 + i * 6}h${DX0 - X - 22}" stroke="${C.c}" stroke-width="1.6"/><path d="M${X + 10} ${Y + 31.2 + i * 6}h${DX0 - X - 22}" stroke="#fff" stroke-opacity=".6" stroke-width=".6"/>`).join("")}
    <text x="${X + 12}" y="${Y + 76}" font-family="Arial" font-size="4" fill="#6d6a60">${CPU[kind]}</text>
    <circle cx="${X + 78}" cy="${Y + 74.5}" r="1.8" fill="#3f3"/><text x="${X + 82}" y="${Y + 76}" font-family="Arial" font-size="4" fill="#6d6a60">POWER</text>
    <circle class="hdd" cx="${X + 112}" cy="${Y + 74.5}" r="1.8" fill="#530"/><text x="${X + 116}" y="${Y + 76}" font-family="Arial" font-size="4" fill="#6d6a60">${kind === "f" || kind === "vm" ? "FDD" : "HD"}</text>
    <rect x="${X + 146}" y="${Y + 71}" width="14" height="7" rx="1.5" fill="${C.c}" stroke="${C.d}"/><text x="${X + 164}" y="${Y + 76}" font-family="Arial" font-size="4" fill="#6d6a60">RESET</text>
    <circle cx="${X + 196}" cy="${Y + 74.5}" r="4" fill="${C.c}" stroke="${C.d}"/><text x="${X + 186}" y="${Y + 87}" font-family="Arial" font-size="3.8" fill="#6d6a60">VOLUME</text>
    <!-- 오른쪽 드라이브 칸 -->
    <rect x="${DX0}" y="${Y + 4}" width="${DW}" height="${H - 14}" rx="2" fill="${C.a}" stroke="${C.c}"/>
    ${bays}
    <!-- 전원 스위치(오른쪽 옆) -->
    <rect x="${X + W - 4}" y="${Y + 20}" width="5" height="16" rx="1" fill="${C.c}" stroke="${C.d}"/>`};
  }

  function console_(kind){
    const id = ++uid, b = body(kind, id);
    return {svg: `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${b.svg}</svg>`, slot: b.slot};
  }

  // 98 의 흰 모니터(PC-KD854 같은 14인치): 진열장 그림용
  function monitor(x, y, s, kind){
    const g = kind === "mate" || kind === "xa";
    return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="40" y="96" width="64" height="8" fill="${IVORY.c}" stroke="${IVORY.d}"/>
      <rect x="0" y="0" width="144" height="98" rx="6" fill="${g ? GRAY.a : IVORY.a}" stroke="${IVORY.d}"/><rect x="9" y="7" width="126" height="72" rx="4" fill="#26272b"/>
      <rect x="14" y="11" width="116" height="64" rx="8" fill="#000"/>
      <text x="20" y="26" font-family="'MS Gothic','Courier New',monospace" font-size="8.5" fill="#e8e8e8">A&gt;GAME</text>
      <rect x="20" y="34" width="44" height="22" fill="#2b5bd6"/><rect x="66" y="34" width="44" height="22" fill="#d6342b"/><rect x="20" y="58" width="90" height="6" fill="#3b5"/>
      <text x="12" y="90" font-family="Arial Black,Arial" font-weight="900" font-size="6.5" fill="#1c3f94" letter-spacing="1">NEC</text>
      <text x="134" y="90" text-anchor="end" font-family="Arial" font-weight="700" font-size="5" fill="#55575c">PC-KD854N</text><circle cx="120" cy="86" r="1.3" fill="#4f6"/></g>`;
  }
  function showcase(kind){
    const id = ++uid, k = kind || "vm", b = body(k, id);
    return `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g transform="translate(70 66) scale(.65)">${b.svg}</g>
      ${monitor(146, 0, .76, k)}
      <g transform="translate(24 136) scale(.36 .3)">${keyboard(k).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g></svg>`;
  }

  // PC-98 키보드 — 맨 윗줄 STOP·COPY 와 f·1~f·10 넓은 판, 오른쪽 ROLL UP/DOWN·INS·DEL·HOME CLR·HELP, 아래 XFER·NFER·GRPH·カナ — 400×110
  function keyboard(kind){
    const id = ++uid, U = 19.4, V = 13.6, X0 = 10, Y0 = 8;
    let k = "";
    const key = (x, y, w, c, t, h) => {
      const px = X0 + x * U, py = Y0 + y * V, pw = w * U - 2, ph = (h || 1) * V - 2;
      k += `<rect x="${px + 1}" y="${py + 1}" width="${pw}" height="${ph}" rx="2" fill="url(#k${c}${id})" stroke="#99958a" stroke-width=".5"/>`
        + `<rect x="${px + 3}" y="${py + 2}" width="${pw - 4}" height="${ph - 5}" rx="1.5" fill="#fff" opacity="${c === "w" ? .5 : .22}"/>`;
      if (t) k += `<text x="${px + 3.5}" y="${py + 7.5}" font-family="Arial" font-weight="700" font-size="${t.length > 3 ? 3.8 : 4.8}" fill="#55575c">${t}</text>`;
    };
    // 맨 윗줄: STOP COPY · f·1~f·5 · f·6~f·10 (가로로 넓고 납작한 판)
    key(0, 0, 1, "g", "STOP"); key(1, 0, 1, "g", "COPY");
    for (let i = 0; i < 10; i++) key(2.4 + i * 1.3 + (i > 4 ? .3 : 0), 0, 1.25, "g", "f·" + (i + 1));
    key(16, 0, 1, "g", "ROLL"); key(17, 0, 1, "g", "ROLL");
    const L = s => [...s].map(c => [1, "w", c]);
    const row = (y, x, list) => { for (const [w, c, t] of list){ key(x, y, w, c, t); x += w; } };
    row(1.3, 0, [[1, "g", "ESC"], ...L("1234567890-^¥"), [1.2, "g", "BS"]]);
    row(2.3, 0, [[1.5, "g", "TAB"], ...L("QWERTYUIOP@["), [1.7, "g", "RETURN"]]);
    row(3.3, 0, [[1.8, "g", "CTRL"], [1, "g", "CAPS"], ...L("ASDFGHJKL;:]")]);
    row(4.3, 0, [[2.3, "g", "SHIFT"], ...L("ZXCVBNM,./"), [1, "w", "_"], [1.9, "g", "SHIFT"]]);
    row(5.3, 1.2, [[1, "g", "カナ"], [1, "g", "GRPH"], [1.3, "g", "NFER"], [5.6, "w", ""], [1.3, "g", "XFER"]]);
    // 오른쪽: INS DEL · HOME CLR HELP · 방향키 · 숫자판
    key(15.6, 1.3, 1, "g", "INS"); key(16.6, 1.3, 1, "g", "DEL");
    key(15.6, 2.3, 1, "g", "HOME"); key(16.6, 2.3, 1, "g", "HELP");
    key(16.1, 3.3, 1, "g", "↑"); key(15.6, 4.3, 1, "g", "←"); key(16.6, 4.3, 1, "g", "→"); key(16.1, 5.3, 1, "g", "↓");
    const R = X0 + 18 * U;
    return `<svg viewBox="0 0 400 110" xmlns="http://www.w3.org/2000/svg"><defs>
      <linearGradient id="kw${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#faf9f5"/><stop offset="1" stop-color="#d9d6cd"/></linearGradient>
      <linearGradient id="kg${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfcdc6"/><stop offset="1" stop-color="#a5a29a"/></linearGradient>
      <linearGradient id="kc${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${kind === "mate" || kind === "xa" ? "#e6e7e3" : "#f0eee7"}"/><stop offset="1" stop-color="#c9c5b9"/></linearGradient></defs>
      <path d="M8 2h${R}q6 0 7 6l2 ${V * 6.3 + 4}q0 6 -6 6h${-R - 6}q-6 0 -6 -6l2 ${-(V * 6.3 + 4)}q1 -6 7 -6z" fill="url(#kc${id})" stroke="#99958a"/>${k}
      <text x="${R - 4}" y="${Y0 + V * 6.3 + 9}" text-anchor="end" font-family="Arial Black,Arial" font-weight="900" font-size="5" fill="#1c3f94">NEC</text></svg>`;
  }

  /* ---- 소품 (각 .item 칸 크기에 맞춘 viewBox) ---- */
  const img = (art, x, y, w, h, extra) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" ${extra || ""}/>` : "";
  function prop(k, art){
    const id = ++uid;
    switch (k){
      case "disks":   // 5.25인치 2HD 디스크 통 + 앞에 놓인 디스크 한 장(라벨 = 그해 상자 그림)
        return `<svg viewBox="0 0 130 100"><defs><clipPath id="d${id}"><rect x="58" y="44" width="38" height="20"/></clipPath></defs>
          <path d="M8 30h86l10 -10v58l-10 10h-86z" fill="#d8d2c2" stroke="#8f8770"/>
          ${[0, 1, 2, 3, 4].map(i => `<rect x="${14 + i * 6}" y="${14 + i}" width="70" height="56" rx="1" fill="#141416" stroke="#333" transform="rotate(${-6 + i * 2} 50 60)"/>`).join("")}
          <rect x="8" y="48" width="86" height="40" fill="#4a463c" stroke="#222"/><text x="51" y="72" text-anchor="middle" font-family="Arial Black" font-size="8" fill="#e9e2cf">2HD 5"</text>
          <g transform="translate(18 0) rotate(8 80 70)"><rect x="50" y="40" width="58" height="58" rx="1.5" fill="#111" stroke="#444"/><circle cx="79" cy="74" r="7" fill="#2a2a2d"/><circle cx="79" cy="74" r="3" fill="#000"/><rect x="76" y="83" width="6" height="13" rx="2" fill="#000"/>
          <rect x="58" y="44" width="38" height="20" fill="#fff"/>${img(art, 58, 44, 38, 20, `clip-path="url(#d${id})"`)}</g></svg>`;
      case "d35":     // 3.5인치 디스크 상자 + 한 장
        return `<svg viewBox="0 0 130 100"><defs><clipPath id="c${id}"><rect x="66" y="62" width="40" height="30"/></clipPath></defs>
          <rect x="6" y="16" width="70" height="80" fill="#e8e4d8" stroke="#8f8770"/><rect x="6" y="16" width="70" height="20" fill="#c4161c"/><text x="41" y="31" text-anchor="middle" font-family="Arial Black" font-size="11" fill="#fff">2HD</text>
          <text x="41" y="56" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#444">3.5" 10枚</text><text x="41" y="70" text-anchor="middle" font-family="Arial" font-size="6" fill="#666">1.25MB / 1.44MB</text>
          <g transform="rotate(8 86 70)"><rect x="60" y="44" width="52" height="54" rx="2" fill="#2a2b2f" stroke="#000"/><rect x="72" y="44" width="28" height="16" fill="#b9bcc2"/><rect x="88" y="47" width="6" height="10" fill="#2a2b2f"/>
          <rect x="66" y="62" width="40" height="30" fill="#fff"/>${img(art, 66, 62, 40, 30, `clip-path="url(#c${id})"`)}</g></svg>`;
      case "login":   // 일본 PC 게임 잡지 — 표지 그림 자리에 그해 상자 그림
        return `<svg viewBox="0 0 110 140"><rect x="6" y="6" width="96" height="128" fill="#f4f1ea" stroke="#999"/>${img(art, 12, 34, 84, 76)}
          <rect x="6" y="6" width="96" height="28" fill="#1c3f94"/><text x="54" y="27" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="19" fill="#fff" font-style="italic">LOGiN</text>
          <text x="54" y="124" text-anchor="middle" font-family="Arial" font-weight="700" font-size="7" fill="#222">PC-98 新作ゲーム特集</text></svg>`;
      case "trans":   // 강압기(220V → 100V)
        return `<svg viewBox="0 0 110 76"><rect x="10" y="16" width="80" height="54" rx="5" fill="#e9e3d2" stroke="#7a7262"/><rect x="18" y="26" width="64" height="20" rx="2" fill="#c8bfa8"/><text x="50" y="40" text-anchor="middle" font-family="Arial Black" font-size="9" fill="#444">220V→100V</text>
          <circle cx="30" cy="58" r="4" fill="#333"/><circle cx="46" cy="58" r="4" fill="#333"/><rect x="62" y="52" width="16" height="10" rx="2" fill="#c22"/><path d="M90 40q16 0 16 20" stroke="#222" stroke-width="3" fill="none"/></svg>`;
      case "mouse":   // 98 버스 마우스 — 두 단추, 네모난 몸
        return `<svg viewBox="0 0 120 80"><path d="M60 8q-4 -6 -20 -6" stroke="#bbb" stroke-width="2.4" fill="none"/><g transform="rotate(-14 60 44)">
          <rect x="40" y="10" width="42" height="62" rx="12" fill="#ecebe4" stroke="#9a968b"/><path d="M41 32h40M61 11v21" stroke="#9a968b"/><text x="61" y="58" text-anchor="middle" font-family="Arial Black" font-size="6" fill="#1c3f94">NEC</text></g></svg>`;
      case "fm":      // FM 음원 보드 PC-9801-26K — 초록 기판에 YM2203
        return `<svg viewBox="0 0 150 70"><rect x="6" y="8" width="138" height="50" rx="2" fill="#1d6a3a" stroke="#0c3a1d"/><rect x="6" y="58" width="100" height="6" fill="#d8b24a"/>
          ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => `<rect x="${10 + i * 8}" y="58" width="5" height="6" fill="#f0d27a"/>`).join("")}
          <rect x="30" y="20" width="44" height="18" rx="1" fill="#111"/><text x="52" y="32" text-anchor="middle" font-family="Arial" font-weight="700" font-size="6" fill="#ddd">YM2203</text>
          <rect x="84" y="22" width="22" height="12" fill="#111"/><rect x="114" y="18" width="20" height="20" rx="2" fill="#bbb"/><text x="75" y="52" text-anchor="middle" font-family="Arial" font-size="6" fill="#cfe">PC-9801-26K  FM SOUND</text></svg>`;
      case "manual":  // 일본어 MS-DOS 설명서 + 시스템 디스크
        return `<svg viewBox="0 0 110 80"><rect x="6" y="10" width="70" height="62" fill="#f6f2e8" stroke="#888" transform="rotate(-6 40 40)"/><rect x="6" y="10" width="70" height="14" fill="#1c3f94" transform="rotate(-6 40 40)"/>
          <text x="40" y="42" text-anchor="middle" font-family="Arial Black" font-size="9" fill="#222" transform="rotate(-6 40 40)">MS-DOS 3.3</text>
          <text x="40" y="54" text-anchor="middle" font-family="Arial" font-size="6" fill="#555" transform="rotate(-6 40 40)">ユーザーズガイド</text>
          <rect x="56" y="24" width="50" height="50" rx="1" fill="#141416" stroke="#444" transform="rotate(10 80 50)"/><rect x="62" y="28" width="36" height="14" fill="#e8e8e8" transform="rotate(10 80 50)"/><text x="80" y="38" text-anchor="middle" font-family="Arial" font-size="5" fill="#222" transform="rotate(10 80 50)">SYSTEM</text></svg>`;
      case "cdrom":   // CD-ROM 쥬얼 케이스
        return `<svg viewBox="0 0 110 100"><rect x="6" y="10" width="86" height="80" rx="2" fill="#111" opacity=".85"/>${img(art, 12, 14, 76, 72)}<rect x="6" y="10" width="86" height="80" rx="2" fill="#fff" opacity=".12" stroke="#ccc"/>
          <circle cx="92" cy="74" r="20" fill="#e8e8ea" stroke="#bbb"/><circle cx="92" cy="74" r="20" fill="url(#rb${id})" opacity=".6"/><circle cx="92" cy="74" r="5" fill="#fff" stroke="#aaa"/>
          <defs><linearGradient id="rb${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6c"/><stop offset=".5" stop-color="#6cf"/><stop offset="1" stop-color="#fe6"/></linearGradient></defs></svg>`;
      case "pricetag":   // 용산 수입상 유리장의 가격표
        return `<svg viewBox="0 0 120 80"><path d="M60 2v10" stroke="#888"/><rect x="8" y="12" width="104" height="62" rx="3" fill="#fffbe6" stroke="#b9a66a" transform="rotate(-4 60 40)"/>
          <g transform="rotate(-4 60 40)"><rect x="8" y="12" width="104" height="14" fill="#c4161c"/><text x="60" y="23" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8.5" fill="#fff">일본 직수입 · 정품</text>
          <text x="60" y="42" text-anchor="middle" font-family="Arial Black,Arial" font-size="10" fill="#1c3f94">NEC PC-98</text>
          <text x="60" y="58" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#222">가격 문의 · 상담 환영</text>
          <text x="60" y="69" text-anchor="middle" font-family="Noto Sans KR,Arial" font-size="6" fill="#666">100V 강압기 별매</text></g></svg>`;
    }
    return "";
  }

  window.PC98_RENDER = {console: console_, pad: keyboard, prop, showcase};
})();
