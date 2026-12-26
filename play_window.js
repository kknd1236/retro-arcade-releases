/* 오락실 공용 「게임 창」과 「게임 찾기」 — 모든 방이 같이 쓴다.

   예전: 「게임 실행하기」가 archive.org 새 탭을 열고, 그 페이지에서 다시 실행 단추를 찾아야 했다. 실행판이 없는 게임은 단추가 꺼져 있었다.
   지금: ① 방을 떠나지 않고 화면 위 게임 창(archive.org 퍼가기·WebX68k·vizzed 롬 + 우리 ejs.html)에서 바로 한다.
           화면은 늘 4:3, CRT 필터(주사선·가장자리 어둡게)를 얹는다(「CRT」 단추로 끄고 켬).
         ② 판이 여럿이면 위 탭으로 고른다 — 아케이드 원판이 없으면 X68000판·가정용 이식판(play_more.js)으로.
         ③ 안 되면 「이 판 안 돼요」로 다음 판, 「새 창」, 도움말. 잘 된 판을 기억해 다음엔 그 판부터.
         ④ 「게임 찾기」(Ctrl+K · /): 모든 방의 게임을 한 번에 찾고, 바로 되는 것만 골라 본다. 최근 한 게임.

   방 페이지는 실행 단추에 PlayWin.decorate(단추, 방, 게임, 해) 를 부르면 된다(단추 클릭·G 키를 이 창이 받는다).
   방 키: arcade(역전 전자 오락실) msx nes sms sfc md pce gb gbc gba gnw dos x68k neogeo ps1 ps2 dc n64
          pc98 fmt 3do saturn ngcd gc xbox nds psp x360 ps3 wii vita n3ds(2026-11-23 — 내집 오락실 서른한 곳 모두) · apple2(2026-12-08) */
(() => {
  "use strict";
  if (window.PlayWin) return;
  // archive.org 판의 화면 크기표(tools/find_ia_res.js) — 방 페이지마다 넣지 않고 여기서 불러온다
  if (!window.IA_RES && document.currentScript && document.currentScript.src){
    const s = document.createElement("script"); s.src = document.currentScript.src.replace(/play_window\.js(\?.*)?$/, "play_ia_res.js"); document.head.appendChild(s);
  }
  const ROOMS = {
    arcade: {name: "역전 전자 오락실", short: "오락실", file: "games.js", v: "ARCADE_YEARS", page: "index.html", own: "아케이드 원판"},
    neogeo: {name: "네오지오", short: "네오지오", file: "neogeo.js", v: "NEOGEO_YEARS", page: "neogeo.html", own: "네오지오 원판"},
    msx: {name: "MSX · 우리 집", short: "MSX", file: "msx.js", v: "MSX_YEARS", page: "home.html", own: "MSX 원판"},
    nes: {name: "패미컴 · 동명이네", short: "패미컴", file: "nes.js", v: "NES_YEARS", page: "nes.html", own: "패미컴 원판"},
    sms: {name: "마스터 시스템 · 겜보이", short: "마스터 시스템", file: "sms.js", v: "SMS_YEARS", page: "sms.html", own: "마스터 시스템 원판"},
    md: {name: "메가드라이브 · 보완이네", short: "메가드라이브", file: "md.js", v: "MD_YEARS", page: "md.html", own: "메가드라이브 원판"},
    pce: {name: "PC엔진", short: "PC엔진", file: "pce.js", v: "PCE_YEARS", page: "pce.html", own: "PC엔진 원판"},
    sfc: {name: "슈퍼 패미컴", short: "슈퍼 패미컴", file: "sfc.js", v: "SFC_YEARS", page: "sfc.html", own: "슈퍼 패미컴 원판"},
    n64: {name: "닌텐도 64 · 컴보이 64", short: "N64", file: "n64.js", v: "N64_YEARS", page: "n64.html", own: "N64 원판"},
    gb: {name: "게임보이", short: "게임보이", file: "gb.js", v: "GB_YEARS", page: "gb.html", own: "게임보이 원판"},
    gbc: {name: "게임보이 컬러", short: "GBC", file: "gbc.js", v: "GBC_YEARS", page: "gbc.html", own: "게임보이 컬러 원판"},
    gba: {name: "게임보이 어드밴스", short: "GBA", file: "gba.js", v: "GBA_YEARS", page: "gba.html", own: "GBA 원판"},
    dc: {name: "드림캐스트", short: "드림캐스트", file: "dc.js", v: "DC_YEARS", page: "dc.html", own: "드림캐스트 원판"},   // 게임 창 없음(영상만)
    gnw: {name: "게임 & 워치", short: "게임&워치", file: "gnw.js", v: "GNW_YEARS", page: "gnw.html", own: "원판"},
    dos: {name: "DOS PC", short: "DOS", file: "dos.js", v: "DOS_YEARS", page: "dos.html", own: "DOS 원판"},
    x68k: {name: "X68000", short: "X68000", file: "x68k.js", v: "X68K_YEARS", page: "x68k.html", own: "X68000 원판"},
    ps1: {name: "플레이스테이션", short: "PS1", file: "ps1.js", v: "PS1_YEARS", page: "ps1.html", own: "PS1 원판"},
    ps2: {name: "플레이스테이션 2", short: "PS2", file: "ps2.js", v: "PS2_YEARS", page: "ps2.html", own: "PS2 원판"},
    // 2026-11-23: 찾기에 빠져 있던 방들(대부분 영상만 — 고르면 게임 창이 그 시절 영상을 틀고, 「그 방으로」 단추로 방에 간다)
    pc98: {name: "PC-98", short: "PC-98", file: "pc98.js", v: "PC98_YEARS", page: "pc98.html", own: "PC-98 원판"},
    apple2: {name: "애플 II", short: "애플 II", file: "apple2.js", v: "APPLE2_YEARS", page: "apple2.html", own: "애플 II 원판"},   // 2026-12-08
    fmt: {name: "FM TOWNS", short: "FM TOWNS", file: "fmt.js", v: "FMT_YEARS", page: "fmt.html", own: "FM TOWNS 원판"},
    "3do": {name: "3DO · 금성 얼라이브", short: "3DO", file: "3do.js", v: "TDO_YEARS", page: "3do.html", own: "3DO 원판"},
    saturn: {name: "세가 새턴", short: "새턴", file: "saturn.js", v: "SATURN_YEARS", page: "saturn.html", own: "새턴 원판"},
    ngcd: {name: "네오지오 CD", short: "네오지오 CD", file: "ngcd.js", v: "NGCD_YEARS", page: "ngcd.html", own: "네오지오 CD 원판"},
    gc: {name: "게임큐브", short: "게임큐브", file: "gc.js", v: "GC_YEARS", page: "gc.html", own: "게임큐브 원판"},
    xbox: {name: "엑스박스", short: "엑스박스", file: "xbox.js", v: "XBOX_YEARS", page: "xbox.html", own: "엑스박스 원판"},
    nds: {name: "닌텐도 DS", short: "DS", file: "nds.js", v: "NDS_YEARS", page: "nds.html", own: "DS 원판"},
    psp: {name: "PSP", short: "PSP", file: "psp.js", v: "PSP_YEARS", page: "psp.html", own: "PSP 원판"},
    x360: {name: "Xbox 360", short: "Xbox 360", file: "x360.js", v: "X360_YEARS", page: "x360.html", own: "Xbox 360 원판"},
    ps3: {name: "플레이스테이션 3", short: "PS3", file: "ps3.js", v: "PS3_YEARS", page: "ps3.html", own: "PS3 원판"},
    wii: {name: "Wii", short: "Wii", file: "wii.js", v: "WII_YEARS", page: "wii.html", own: "Wii 원판"},
    garou: {name: "아랑전설", short: "아랑전설", file: "garou.js", v: "GAROU_YEARS", page: "garou.html", own: "네오지오 원판"},   // 시리즈 방(2026-11-25)
    vita: {name: "PS Vita", short: "비타", file: "vita.js", v: "VITA_YEARS", page: "vita.html", own: "비타 원판"},
    n3ds: {name: "닌텐도 3DS", short: "3DS", file: "n3ds.js", v: "N3DS_YEARS", page: "n3ds.html", own: "3DS 원판"},
    sf: {name: "스트리트 파이터", short: "스트리트 파이터", file: "sf.js", v: "SF_YEARS", page: "sf.html", own: "아케이드 원판"},   // 시리즈 방(2026-11-25)
    tekken: {name: "철권 시리즈", short: "철권", file: "tekken.js", v: "TEKKEN_YEARS", page: "tekken.html", own: "철권 원판"},
    kof: {name: "킹 오브 파이터즈", short: "킹 오브 파이터즈", file: "kof.js", v: "KOF_YEARS", page: "kof.html", own: "아케이드 원판"},   // 시리즈 방(2026-11-25)
    samsho: {name: "사무라이 쇼다운", short: "사무라이 쇼다운", file: "samsho.js", v: "SAMSHO_YEARS", page: "samsho.html", own: "아케이드 원판"},   // 시리즈 방(2026-11-25)
    vf: {name: "버추어 파이터", short: "버추어 파이터", file: "vf.js", v: "VF_YEARS", page: "vf.html", own: "원판"},   // 시리즈 방(2026-11-25)
    ultima: {name: "울티마 시리즈", short: "울티마", file: "ultima.js", v: "ULTIMA_YEARS", page: "ultima.html", own: "원판"},   // 시리즈 방(2026-12-09, 대전 코너 아님)
  };
  // 칩 차례: 오락실, 그다음 내집 오락실을 입구 진열장처럼 나온 해 차례로
  const ORDER = ["arcade", "apple2", "gnw", "pc98", "msx", "dos", "nes", "sms", "pce", "x68k", "md", "gb", "fmt", "neogeo", "sfc", "3do", "ps1", "saturn", "ngcd", "n64", "gbc", "dc",
    "ps2", "gba", "gc", "xbox", "nds", "psp", "x360", "ps3", "wii", "vita", "n3ds", "tekken"];
  ORDER.push("kof");   // 킹 오브 파이터즈 방
  const LS = {
    get(k, d){ try { const v = localStorage.getItem("arcade.play." + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v){ try { localStorage.setItem("arcade.play." + k, JSON.stringify(v)); } catch (e) {} }
  };
  // 「…으로/로」 — 받침이 없거나 ㄹ 받침이면 「로」
  const ro = w => { const e = (w || "").trim().slice(-1); if (/\d/.test(e)) return w + (/[036]/.test(e) ? "으로" : "로"); const c = e.charCodeAt(0) - 0xAC00; const j = c >= 0 && c < 11172 ? c % 28 : 0; return w + (j === 0 || j === 8 ? "로" : "으로"); };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));


  // 다른 세션이 ORDER.push(…) 로 방을 덧붙인 것과 합쳐져도 칩·목록이 두 번 나오지 않게(같은 방은 처음 자리만 남김)
  ORDER.push("sf");   // 스트리트 파이터 방
  ORDER.push("samsho");   // 사무라이 쇼다운 방
  ORDER.push("vf");   // 버추어 파이터 방
  ORDER.push("garou");   // 아랑전설 방
  ORDER.push("ultima");   // 울티마 시리즈 방
  { const u = [...new Set(ORDER)].filter(k => ROOMS[k]); ORDER.length = 0; ORDER.push(...u); }

  /* ================= 판(실행 방법) 고르기 ================= */
  // 판 하나 = {k: "ia"|"x68k"|"cg"|"vz", id, fd?, rom?, core?, lab, sys, note?}
  // vz = vizzed.com 의 롬을 우리 ejs.html(EmulatorJS, vizzed 와 같은 설정)로 — ⏻ 단추 없이 바로 켜진다
  function options(room, g, st){
    if (!g) return [];
    const out = [];
    if (room === "arcade"){ const ia = (window.ARCADE_PLAY || {})[g.en]; if (ia) out.push({k: "ia", id: ia, lab: "아케이드 원판", sys: "arcade"}); }
    else if (room === "msx"){ if (g.cg) out.push({k: "cg", id: g.cg, lab: "MSX 원판", sys: "msx", note: "classicgame.com — 이 사이트는 창 안에 넣을 수 없어 새 창으로 엽니다"}); }
    else if (g.ia) out.push({k: "ia", id: g.ia, lab: ROOMS[room] ? ROOMS[room].own : "원판", sys: room === "neogeo" || room === "sf" || /^arcade_/.test(g.ia) ? "arcade" : room});
    else if (g.ia) out.push({k: "ia", id: g.ia, lab: ROOMS[room] ? ROOMS[room].own : "원판", sys: room === "neogeo" ? "arcade" : room});
    if (room === "apple2" && g.machine === "gs") for (const o of out) if (o.k === "ia" && o.id === g.ia){ o.lab = "애플 IIgs 원판"; o.sys = "apple2gs"; }   // 애플 II 방의 IIgs 디스크(2026-12-09)
    if (room === "vf") for (const o of out) if (o.k === "ia") o.sys = /^arcade_/.test(o.id) ? "arcade" : "vf";   // 버추어 파이터 방: 오락실 판만 MAME 키 안내
    // vizzed 판(play_vz.js): 방 원판이면 다른 판들보다 앞에, 이식판이면 맨 뒤에
    for (const o of g.more || []) if (!out.some(x => x.id === o.id)) out.push(o);   // 게임 자신이 가진 판(시리즈 방 kof.js 의 more — 오락실 원판 롬·휴대용)
    const vz = ((window.PLAY_VZ || {})[room] || {})[g.en] || [];
    for (const o of vz) if (ORIG.test(o.lab)) out.push(o);
    const more = ((window.PLAY_MORE || {})[room] || {})[g.en] || [];
    for (const o of more) if (!out.some(x => x.id === o.id)) out.push(o);
    for (const o of g.more || []) if (!out.some(x => x.id === o.id)) out.push(o);   // 게임 자신이 가진 판(스트리트 파이터 방 sf.js 의 more — 오락실 원판 롬·가정용 이식판)
    for (const o of vz) if (!ORIG.test(o.lab)) out.push(o);
    if (room === "garou") for (const o of out) if (o.k === "ia" && /^arcade_/.test(o.id)) o.sys = "arcade";   // 아랑전설 방: Internet Arcade 의 네오지오 롬은 MAME 키
    // st = 미리 읽어 둔 {bad, good} — 게임 찾기 목록을 만들 때 2천 편마다 localStorage 를 다시 읽지 않게
    const bad = st ? st.bad : LS.get("bad", {}), key = room + "|" + g.en, b = bad[key] || [];
    const good = (st ? st.good : LS.get("good", {}))[key];
    // 잘 됐던 판을 앞으로, 「안 돼요」 표시한 판은 뒤로(지우지는 않음)
    return out.map((o, i) => ({...o, bad: b.includes(o.id), _i: o.id === good ? -1 : i})).sort((a, b2) => (a.bad - b2.bad) || (needsPad(a) - needsPad(b2)) || (a._i - b2._i));   // 손가락 화면에서는 화면 패드가 있는 판을 앞으로
  }
  const ORIG = /원판$/;
  // 손가락 화면(폰·태블릿)에서 조작할 수단: vizzed(EmulatorJS, ejs.html)는 화면 패드가 뜬다. archive.org·WebX68k 는 남의 사이트 iframe 이라
  // 우리가 키를 넣어 줄 수 없고 화면 패드도 없다 — 키보드·블루투스 게임패드가 있어야 한다(QA P1-2, 2026-12-12).
  const needsPad = o => !!(window.TOUCH_UI && o && (o.k === "ia" || o.k === "x68k"));
  const hasPad = o => !!(window.TOUCH_UI && o && o.k === "vz");
  function kindOf(opts){ if (!opts.length) return "none"; return ORIG.test(opts[0].lab) || opts.some(o => ORIG.test(o.lab)) ? "orig" : "port"; }
  function urlOf(o, embed){
    if (o.k === "ia") return (embed ? "https://archive.org/embed/" : "https://archive.org/details/") + o.id;
    if (o.k === "x68k"){
      const q = new URLSearchParams(); (o.fd || []).slice(0, 2).forEach((u, i) => q.set("fd" + (i + 1), u));
      q.set("run", "1"); q.set("lang", "ja");
      return (window.WEBX68K || "https://uraraworks.github.io/WebX68k/") + "?" + q.toString();
    }
    if (o.k === "cg") return (window.MSX_PLAY || "https://www.classicgame.com/game/MSX") + "#" + o.id;
    if (o.k === "vz"){
      const q = new URLSearchParams({core: o.core, rom: o.rom, name: o.t || "", id: o.id});
      if (o.par) q.set("par", o.par);     // 부모 세트(지역판 롬이 부모 롬을 같이 쓸 때)
      if (o.bios) q.set("bios", o.bios);  // 네오지오 등 바이오스
      return "ejs.html?" + q.toString();
    }
    return "#";
  }
  const canEmbed = o => o.k === "ia" || o.k === "x68k" || o.k === "vz";
  const VIA = o => o.k === "x68k" ? "WebX68k" : o.k === "cg" ? "classicgame · 새 창" : o.k === "vz" ? "vizzed" : "archive.org";

  /* 판마다 조작 안내 — archive.org 아케이드(MAME)는 MAME 기본 키, 나머지는 에뮬레이터마다 다르다 */
  function keysOf(o){
    // vizzed 판도 ejs.html 이 같은 기본 키보드로 맞춰 둔다
    if (o.k === "vz" && o.sys === "arcade") return [["5", "동전 넣기"], ["1", "1P 시작"], ["방향키", "이동"], ["Ctrl · Alt · Space", "버튼 1 · 2 · 3"], ["Shift · Z · X", "버튼 4 · 5 · 6"], ["6 · 2 · RDFG", "2P 동전 · 시작 · 이동"], ["A · S · Q · W", "2P 버튼 1~4"]];
    if (o.k === "vz" && o.sys === "n64") return [["Enter", "START"], ["방향키", "3D 스틱"], ["X · Z", "A · B 버튼"], ["A", "Z 버튼(뒤)"], ["Q · W", "L · R"], ["I · J · K · L", "C 버튼 넷"], ["T · F · G · H", "십자 버튼"]];
    if (o.k === "vz") return [["Enter", "START"], ["Shift", "SELECT"], ["방향키", "이동"], ["Z · X", "B · A 버튼"], ["A · S · Q · W", "Y · X · L · R"]];
    if (o.k === "x68k") return [["화면 클릭", "키보드·조이스틱 잡기"], ["방향키", "이동"], ["Z · X", "버튼 A · B"], ["디스크 2", "자동으로 FDD1 에 넣음"], ["데스크톱이 뜨면", "게임 아이콘 두 번 클릭"]];
    if (o.sys === "arcade") return [["5", "동전 넣기"], ["1", "1P 시작"], ["방향키", "이동"], ["Ctrl · Alt · Space", "버튼 1 · 2 · 3"], ["Shift · Z · X", "버튼 4 · 5 · 6"]];
    if (o.sys === "ruffle-swf") return [["화면 클릭", "시작"], ["방향키 · 마우스", "조작은 게임마다"]];
    if (o.sys === "apple2") return [["화면 클릭", "키보드 잡기"], ["키보드", "애플 II 자판 그대로"], ["방향키", "← → (IIe 부터 ↑ ↓ 도)"], ["조이스틱 게임", "게임패드를 이어 주세요"], ["디스크 바꾸기", "디스크가 여러 장인 게임은 첫 장까지만 될 수 있음"]];
    if (o.sys === "apple2gs") return [["화면 클릭", "키보드·마우스 잡기"], ["마우스", "IIgs 마우스(단추 하나)"], ["키보드", "IIgs 자판 그대로"], ["디스크 바꾸기", "디스크가 여러 장인 게임은 첫 장까지만 될 수 있음"], ["바탕화면이 뜨면", "게임 아이콘 두 번 클릭"]];
    if (o.sys === "dos" || /^dosbox/.test(o.sys || "")) return [["화면 클릭", "마우스·키보드 잡기"], ["키보드", "원래 DOS 키 그대로"]];
    if (o.k === "cg") return [["새 창", "classicgame.com 에서 ▶"], ["방향키 · Space", "대부분의 MSX 게임"]];
    return [["Enter", "START"], ["Shift", "SELECT"], ["방향키", "이동"], ["Z · X", "버튼 (기종마다 다름)"], ["⌨ 아이콘", "화면 아래에서 키 바꾸기"]];
  }

  /* ================= 스타일 ================= */
  const css = `
#pw,#pf{position:fixed;inset:0;z-index:2147483000;display:none;font-family:"Malgun Gothic","Apple SD Gothic Neo",sans-serif;color:#f3ead7}
#pw.show,#pf.show{display:flex}
#pw{align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 40%,#1e1228,#050308)}
/* 게임 창이 떠 있는 동안 뒤의 방은 그리지 않는다 — 홀의 유튜브 화면 10개·움직이는 장식을 그리느라
   앱 전체가 30fps 로 묶였다(내장 그래픽 노트북, 2026-11-15 측정: 28.9 → 59.6fps). 흐림(backdrop-filter)도 같은 이유로 뺌 */
html.pw-on body>*:not(#pw):not(#pf){visibility:hidden!important}
html.pw-on body>*:not(#pw):not(#pf) *{animation-play-state:paused!important}
#pw .pwBox{width:min(1180px,96vw);height:min(860px,94vh);display:grid;grid-template-rows:auto 1fr auto;gap:10px}
#pw .pwTop{display:flex;align-items:center;gap:12px;min-width:0}
#pw .pwMq{flex:1;min-width:0;display:flex;align-items:baseline;gap:10px;padding:8px 16px;border-radius:10px;background:linear-gradient(#2a0f0f,#160707);border:2px solid #ff5a3c;box-shadow:0 0 18px rgba(255,90,60,.45),inset 0 0 14px rgba(255,90,60,.25)}
#pw .pwMq b{font-size:22px;letter-spacing:1px;color:#fff3c4;text-shadow:0 0 8px #ff7a3c;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#pw .pwMq small{font-size:12px;color:#ffb99c;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#pw .pwBtn{appearance:none;border:1px solid #6d5a7c;background:#241a2e;color:#f3ead7;border-radius:9px;padding:8px 12px;font:600 13px inherit;font-family:inherit;cursor:pointer;white-space:nowrap}
#pw .pwBtn:hover{background:#35264a;border-color:#a98fd1}
#pw .pwBtn.x{font-size:16px;padding:6px 12px}
#pw .pwMid{display:grid;grid-template-columns:1fr 250px;gap:12px;min-height:0}
#pw .pwCrt{position:relative;border-radius:22px;padding:18px;background:linear-gradient(145deg,#2b2b30,#121215);box-shadow:inset 0 2px 0 rgba(255,255,255,.08),0 20px 50px rgba(0,0,0,.6);min-height:0;display:flex;align-items:center;justify-content:center}
/* 화면은 늘 4:3 — 남는 자리는 브라운관 테두리(검은 틀)로 */
#pw .pwFit{flex:1;align-self:stretch;min-width:0;min-height:0;display:flex;align-items:center;justify-content:center;container-type:size}
#pw .pwScr{position:relative;flex:none;width:min(100cqw,calc(100cqh * 4 / 3));height:min(100cqh,calc(100cqw * 3 / 4));border-radius:16px/22px;overflow:hidden;background:#000;box-shadow:inset 0 0 40px rgba(0,0,0,.9),0 0 0 3px #050506,0 0 26px rgba(120,170,255,.08)}
/* CRT 필터 — 주사선·RGB 격자·가장자리 어둡게·살짝 깜빡임(화면 위에 얹기만 해서 어느 에뮬레이터든 같다, 클릭은 그대로 통과) */
#pw .pwFx{position:absolute;inset:0;z-index:3;pointer-events:none;border-radius:inherit;display:none}
#pw.crt .pwFx{display:block}
#pw .pwFx:before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.28) 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,rgba(255,40,40,.05) 0 1px,rgba(40,255,90,.04) 1px 2px,rgba(50,90,255,.05) 2px 3px);mix-blend-mode:multiply}
#pw .pwFx:after{content:"";position:absolute;inset:0;border-radius:inherit;background:radial-gradient(ellipse at 50% 50%,rgba(255,255,255,.05) 0,transparent 55%,rgba(0,0,0,.45) 100%);box-shadow:inset 0 0 70px rgba(0,0,0,.75),inset 0 0 8px rgba(0,0,0,.9);animation:pwFlk 6s steps(60) infinite}
@keyframes pwFlk{0%,100%{opacity:1}50%{opacity:.94}}
#pw .pwBtn.on{border-color:#7cf7ff;color:#bff9ff}
#pw .pwScr iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#000}
/* archive.org 판 — 퍼가기는 에뮬레이터 화면을 고정 크기(예: 640×448)로 왼쪽 가운데에 그려서 창이 커도 작게 보였다.
   iframe 을 딱 그 화면 크기로 만들고(아래 5px 은 글줄 여백) 게임 화면 크기에 맞춰 늘린다(fitIa) */
#pw .pwIa{position:absolute;left:0;top:0;overflow:hidden;transform-origin:0 0}
#pw .pwIa iframe{inset:auto;left:0;top:0}
#pw .pwHint{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);max-width:92%;padding:8px 14px;border-radius:999px;background:rgba(10,6,16,.86);border:1px solid #ffc14d;color:#ffe9b3;font-size:13px;pointer-events:none;transition:opacity .8s;z-index:4;text-align:center}
#pw .pwHint.gone{opacity:0}
#pw .pwScr:after{content:"";position:absolute;inset:0;pointer-events:none;border-radius:inherit;box-shadow:inset 0 0 60px rgba(0,0,0,.55)}
#pw .pwCover{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;text-align:center;padding:20px;background:repeating-linear-gradient(0deg,rgba(255,255,255,.03) 0 1px,transparent 1px 3px),radial-gradient(circle at 50% 45%,#1c1430,#050308)}
#pw .pwCover h2{margin:0;font-size:clamp(22px,3.4vw,40px);color:#fff6cf;text-shadow:0 0 14px #ff8a3c,0 0 2px #fff}
#pw .pwCover p{margin:0;max-width:560px;font-size:14px;line-height:1.6;color:#d9cbe8}
#pw .pw-coin{display:flex;align-items:center;gap:12px;padding:16px 30px;border-radius:14px;border:0;cursor:pointer;font:900 22px inherit;font-family:inherit;color:#2a1600;background:linear-gradient(#ffe27a,#ffb13b);box-shadow:0 6px 0 #a35f00,0 0 30px rgba(255,190,60,.55);animation:pwPulse 1.4s ease-in-out infinite}
#pw .pwOff{position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:14px;text-align:center;background:#0b0712f2;color:#ffe9b8;font-size:14px;line-height:1.55}
#pw .pwOff b{font-size:18px;color:#ffd66b}#pw .pwOff span{max-width:440px}#pw .pwOffBtns{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}#pw .pwOffBtns .pwBtn{min-height:44px}
#pw .pwCover{overflow:auto}
@media (max-width:700px),(max-height:520px){#pw .pwCover.np{gap:8px;padding:8px 10px;justify-content:flex-start}#pw .pwCover.np h2{font-size:18px}#pw .pwCover.np p{font-size:12px;line-height:1.4}#pw .pwCover.np .pw-coin{padding:10px 18px;font-size:16px}#pw .pw-nopad{font-size:12px;padding:8px 10px}}
#pw .pw-nopad{max-width:520px;padding:10px 14px;border-radius:12px;border:1px solid #ffd66b88;background:#2a1a0a;color:#ffe9b8;font-size:14px;line-height:1.6}
#pw .pw-nopad b{color:#ffd66b}#pw .pw-nopadBtns{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:8px}#pw .pw-nopadBtns .pwBtn{min-height:44px}
#pw .pw-coin:active{transform:translateY(4px);box-shadow:0 2px 0 #a35f00}
#pw .pw-coin i{width:26px;height:26px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff7c2,#d99a1f);box-shadow:inset 0 0 0 3px #b47a10}
@keyframes pwPulse{50%{box-shadow:0 6px 0 #a35f00,0 0 52px rgba(255,190,60,.9)}}
#pw .pw-blink{font:700 13px monospace;letter-spacing:3px;color:#7cf7ff;animation:pwBl 1s steps(1) infinite}
@keyframes pwBl{50%{opacity:0}}
#pw .pwSide{display:flex;flex-direction:column;gap:10px;min-height:0;overflow:auto}
#pw .pw-card{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);border-radius:12px;padding:12px}
#pw .pw-card h4{margin:0 0 8px;font-size:12px;letter-spacing:2px;color:#b9a6d6}
#pw .pw-kv{display:grid;grid-template-columns:auto 1fr;gap:6px 10px;font-size:13px;align-items:center}
#pw .pw-kv kbd{font:700 12px monospace;background:#f3ead7;color:#1d1426;border-radius:5px;padding:2px 7px;box-shadow:0 2px 0 #8e8173;white-space:nowrap;justify-self:start}
#pw .pw-opts{display:flex;flex-direction:column;gap:6px}
#pw .pw-opt{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;border:1px solid rgba(255,255,255,.14);background:rgba(0,0,0,.25);color:inherit;border-radius:10px;padding:8px 10px;cursor:pointer;font-family:inherit}
#pw .pw-opt b{font-size:14px}#pw .pw-opt small{font-size:11px;color:#bfb1cf;line-height:1.4}
#pw .pw-opt.cur{border-color:#ffc14d;background:rgba(255,193,77,.12);box-shadow:0 0 0 1px #ffc14d inset}
#pw .pw-opt.bad b:after{content:" · 안 됐던 판";color:#ff8f8f;font-weight:400;font-size:11px}
#pw .pw-opt .pw-tg{font-size:10px;padding:1px 6px;border-radius:6px;background:#3a2c4c;color:#e7dcff}
#pw .pw-opt .pw-tg.o{background:#5a1d14;color:#ffd2c4}
#pw .pwBot{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:12px;color:#b9a6d6}
#pw .pwBot .pw-sp{flex:1}
#pw .pw-tips{display:none;font-size:13px;line-height:1.6}#pw .pw-tips.show{display:block}
#pw .pw-tips ol{margin:4px 0 0;padding-left:18px}
#pw .pw-none{font-size:14px;line-height:1.7;color:#d9cbe8}
@media (max-width:820px){#pw .pwMid{grid-template-columns:1fr;grid-template-rows:1fr auto}#pw .pwSide{max-height:34vh}#pw .pwMq b{font-size:17px}#pw .pwMq small{display:none}#pw .pwBox{height:96vh}#pw .pwCrt{padding:10px}}
/* 게임 찾기 */
/* 게임 찾기도 같은 이유로 흐림을 빼고, 열려 있는 동안 뒤의 방 화면을 그리지 않는다(html.pf-on) — 홀의 유튜브 10개 위에 흐림을 얹으면
   글자를 칠 때마다 멈칫했다 */
html.pf-on body>*:not(#pw):not(#pf){visibility:hidden!important}
html.pf-on body>*:not(#pw):not(#pf) *{animation-play-state:paused!important}
#pf{align-items:flex-start;justify-content:center;background:#0b0710;padding-top:5vh}
#pf .pfList{contain:content}
#pf.show{animation:pfFade .16s ease-out}#pf.show .pfBox{animation:pfRise .22s cubic-bezier(.2,.9,.25,1)}
@keyframes pfFade{from{opacity:0}}@keyframes pfRise{from{opacity:0;transform:translateY(12px) scale(.985)}}
@media (prefers-reduced-motion:reduce){#pf.show,#pf.show .pfBox{animation:none}}
#pf .pfBox{width:min(900px,94vw);max-height:88vh;display:flex;flex-direction:column;background:#17111f;border:1px solid #4b3b5e;border-radius:16px;box-shadow:0 30px 80px rgba(0,0,0,.6);overflow:hidden}
#pf .pfHead{padding:16px 16px 10px;display:flex;flex-direction:column;gap:10px;border-bottom:1px solid #2d2238}
#pf .pfQ{display:flex;align-items:center;gap:10px;background:#0d0912;border:2px solid #6b4f8f;border-radius:12px;padding:4px 12px}
#pf .pfQ input{flex:1;min-width:0;background:transparent;border:0;outline:0;color:#fff;font:600 18px inherit;font-family:inherit;padding:8px 0}
#pf .pfQ kbd{font:11px monospace;color:#9c8bb3;border:1px solid #4b3b5e;border-radius:4px;padding:1px 5px}
#pf .pw-chips{display:flex;gap:6px;flex-wrap:wrap}
#pf .pw-chip{border:1px solid #4b3b5e;background:#211830;color:#d9cbe8;border-radius:999px;padding:5px 11px;font:600 12px inherit;font-family:inherit;cursor:pointer}
#pf .pw-chip.on{background:#ffc14d;color:#2a1600;border-color:#ffc14d}
#pf .pw-chip.go.on{background:#4ce38a;border-color:#4ce38a;color:#062612}
#pf .pfList{overflow:auto;padding:6px 8px 12px}
#pf .pfSec{font-size:11px;letter-spacing:2px;color:#9c8bb3;padding:10px 8px 4px}
#pf .pw-row{display:grid;grid-template-columns:118px 1fr auto;gap:12px;align-items:center;padding:8px;border-radius:10px;cursor:pointer}
#pf .pw-row:hover,#pf .pw-row.sel{background:#2a1f39}
#pf .pw-row .pw-rm{font-size:11px;color:#c9b8e6;background:#2b2140;border-radius:6px;padding:3px 6px;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#pf .pw-row .pw-nm{min-width:0}#pf .pw-row .pw-nm b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#pf .pw-row .pw-nm small{display:block;font-size:11px;color:#9c8bb3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#pf .pw-st{font-size:11px;font-weight:700;border-radius:7px;padding:4px 8px;white-space:nowrap}
#pf .pw-st.orig{background:#123d22;color:#7ff0a6}#pf .pw-st.port{background:#3e2c08;color:#ffd27a}#pf .pw-st.none{background:#2a2430;color:#8e8299}
#pf .pfFoot{padding:8px 16px;border-top:1px solid #2d2238;font-size:12px;color:#9c8bb3;display:flex;gap:14px;flex-wrap:wrap}
#pf .pw-stat b{color:#7ff0a6}
#pf .pfFix{margin-left:auto;color:#ffc98a;text-decoration:none;border:1px solid #6b4a2a;border-radius:999px;padding:1px 10px}
#pf .pfFix:hover{background:#3a2616;color:#ffe2b8}
#pfab{position:fixed;right:14px;bottom:62px;z-index:2147482000;display:flex;align-items:center;gap:8px;padding:10px 14px 10px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.25);background:linear-gradient(#ffcf5a,#ff9d2b);color:#2a1600;font:800 14px "Malgun Gothic",sans-serif;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.45);transition:transform .15s}
#pfab:hover{transform:translateY(-2px)}#pfab kbd{font:700 10px monospace;background:rgba(0,0,0,.18);border-radius:4px;padding:1px 4px}
#pfab svg{width:18px;height:18px}
@media (max-width:700px){#pf .pw-chips{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;padding-bottom:2px}#pf .pw-chips::-webkit-scrollbar{display:none}#pf .pw-chip{flex:none}}
#pw .pwGo{text-decoration:none}
@media (max-width:600px){#pfab .t{display:none}#pfab{padding:12px}#pf .pw-row{grid-template-columns:70px 1fr auto;gap:8px}}
.pwRunAlt .tx small:before{content:""}
/* 태블릿·휴대폰(손가락): 닫기 단추를 손가락 크기로, 키보드 안내 대신 손가락 안내 */
@media (pointer:coarse){#pw .pwBtn{padding:11px 14px;font-size:14px}#pw .pwBtn.x{font-size:22px;padding:8px 18px;min-width:56px}
#pw .pwBot .pw-keyhint,#pfab kbd,#pf .pfQ kbd{display:none}#pw .pwBot .pw-touchhint{display:inline}}
#pw .pwBot .pw-touchhint{display:none}
#pw .pw-touch{display:none;margin-top:8px;font-size:12px;line-height:1.55;color:#ffd9a0}
@media (pointer:coarse){#pw .pw-touch{display:block}}
/* touch_ui.js 의 html.touch(태블릿·안드로이드 앱 — S 펜이 붙어 pointer 가 fine 이어도) 에도 똑같이, 키 표는 아예 감춤 */
html.touch #pw .pwBtn{padding:11px 14px;font-size:14px}html.touch #pw .pwBtn.x{font-size:22px;padding:8px 18px;min-width:56px}
html.touch #pw .pwBot .pw-keyhint,html.touch #pfab kbd,html.touch #pf .pfQ kbd,html.touch #pwKeys{display:none}
html.touch #pw .pwBot .pw-touchhint,html.touch #pw .pw-touch{display:block}html.touch #pw .pwBot .pw-touchhint{display:inline}
#pf .pfX{display:none;flex:none;min-width:48px;min-height:44px;border:2px solid #ffd66b;border-radius:10px;background:#1a1222;color:#fff3cf;font:800 20px "Noto Sans KR",sans-serif;cursor:pointer}
html.touch #pf .pfX{display:block}
`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  /* ================= 게임 창 ================= */
  let pw, cur = null;   // cur = {room, g, year, opts, i, started}
  function build(){
    if (pw) return;
    pw = document.createElement("div"); pw.id = "pw"; pw.setAttribute("role", "dialog"); pw.setAttribute("aria-modal", "true");
    pw.innerHTML = `<div class="pwBox">
  <div class="pwTop"><div class="pwMq"><b id="pwT"></b><small id="pwS"></small></div>
    <button class="pwBtn" id="pwCrtB" title="브라운관 주사선 필터 켜기·끄기">CRT</button><a class="pwBtn pwGo" id="pwRoom" title="이 게임이 있는 방(그해)으로 가기"></a><button class="pwBtn" id="pwNew" title="이 판을 새 창으로">↗ 새 창</button><button class="pwBtn x" id="pwX" title="닫기 (Esc)">✕</button></div>
  <div class="pwMid">
    <div class="pwCrt"><div class="pwFit"><div class="pwScr"><div id="pwScr" style="position:absolute;inset:0"></div><div class="pwFx"></div></div></div></div>
    <div class="pwSide">
      <div class="pw-card"><h4>어느 판으로 할까</h4><div class="pw-opts" id="pwOpts"></div></div>
      <div class="pw-card"><h4>조작</h4><div class="pw-kv" id="pwKeys"></div><div class="pw-touch" id="pwTouchTxt"></div></div>
      <div class="pw-card"><h4>안 될 때</h4>
        <div style="display:flex;gap:6px;flex-wrap:wrap"><button class="pwBtn" id="pwBad">이 판 안 돼요 → 다음 판</button><button class="pwBtn" id="pwTip">도움말</button></div>
        <div class="pw-tips" id="pwTips"><ol>
          <li>처음엔 에뮬레이터와 롬을 내려받느라 <b>10~40초</b> 걸립니다. 화면 가운데 ⏻ 단추가 보이면 눌러 주세요.</li>
          <li class="kbd-only">아케이드는 <b>5</b>(동전) 다음 <b>1</b>(시작) — vizzed 판도 같음. 키가 안 먹으면 게임 화면을 한 번 클릭하세요.</li><li class="touch-only">조작은 블루투스 게임패드로 — 패드가 안 먹으면 게임 화면을 한 번 눌러 주세요.</li>
          <li>까만 화면에서 멈추면 「새 창」으로 열어 보세요. 광고 차단기가 archive.org 를 막는 경우가 있습니다.</li>
          <li>그래도 안 되면 「이 판 안 돼요」 — 다른 판(X68000·가정용 이식판)으로 넘어가고, 다음부터는 뒤로 밀립니다.</li>
          <li>X68000판: 데스크톱(SX-Window)이 뜨면 게임 아이콘을 두 번 <span class="kbd-only">클릭</span><span class="touch-only">톡톡 누르기</span>. 디스크 2 는 FDD1 에 미리 넣어 둡니다.</li>
        </ol></div></div>
    </div>
  </div>
  <div class="pwBot"><span id="pwSrc"></span><span class="pw-sp"></span><span class="pw-keyhint">Esc 닫기 <small style="opacity:.75">(게임 화면을 누른 뒤엔 게임이 키를 가져가요 — 위 ✕ 로)</small> · Tab 다음 판</span><span class="pw-touchhint">✕ 또는 뒤로 = 방으로 돌아가기</span></div>
</div>`;
    document.body.appendChild(pw);
    pw.querySelector("#pwX").onclick = close;
    const crt = on => { pw.classList.toggle("crt", on); const b = pw.querySelector("#pwCrtB"); b.classList.toggle("on", on); b.textContent = on ? "CRT 켬" : "CRT 끔"; LS.set("crt", on); };
    crt(LS.get("crt", true));
    pw.querySelector("#pwCrtB").onclick = () => crt(!pw.classList.contains("crt"));
    pw.querySelector("#pwNew").onclick = () => { const o = cur && cur.opts[cur.i]; if (o){ window.open(urlOf(o, false), "_blank", "noopener"); markGood(); } };
    pw.querySelector("#pwBad").onclick = () => { markBad(); if (cur.opts.length > 1) choose((cur.i + 1) % cur.opts.length, true); };
    pw.querySelector("#pwTip").onclick = () => pw.querySelector("#pwTips").classList.toggle("show");
    pw.querySelector("#pwOpts").onclick = e => { const b = e.target.closest("[data-i]"); if (b) choose(+b.dataset.i, true); };
    pw.addEventListener("click", e => { if (e.target === pw) close(); });
    if (window.ResizeObserver) new ResizeObserver(fitIa).observe(pw.querySelector("#pwScr"));
    else addEventListener("resize", fitIa);
  }
  function markBad(){
    const o = cur.opts[cur.i], key = cur.room + "|" + cur.g.en, bad = LS.get("bad", {});
    bad[key] = [...new Set([...(bad[key] || []), o.id])]; LS.set("bad", bad); o.bad = true;
    const good = LS.get("good", {}); if (good[key] === o.id){ delete good[key]; LS.set("good", good); }
  }
  function markGood(){
    const o = cur.opts[cur.i], key = cur.room + "|" + cur.g.en, good = LS.get("good", {});
    good[key] = o.id; LS.set("good", good);
    const log = LS.get("log", []).filter(x => !(x.room === cur.room && x.en === cur.g.en));
    log.unshift({room: cur.room, en: cur.g.en, ko: cur.g.ko, y: cur.year, t: Date.now()}); LS.set("log", log.slice(0, 12));
  }
  function renderOpts(){
    pw.querySelector("#pwOpts").innerHTML = cur.opts.map((o, i) => `<button class="pw-opt${i === cur.i ? " cur" : ""}${o.bad ? " bad" : ""}" data-i="${i}">
      <b>${esc(o.lab)}</b><span class="pw-tg${ORIG.test(o.lab) ? " o" : ""}">${VIA(o)}</span>${o.note ? `<small>${esc(o.note)}</small>` : ""}</button>`).join("")
      || `<div class="pw-none">브라우저에서 돌릴 수 있는 판을 찾지 못했어요.</div>`;
  }
  function cover(o){
    const g = cur.g, scr = pw.querySelector("#pwScr");
    const nOrig = ORIG.test(o.lab), nopad = needsPad(o), alt = nopad ? cur.opts.findIndex(x => hasPad(x) && !x.bad) : -1;
    scr.innerHTML = `<div class="pwCover${nopad ? " np" : ""}">
      <span class="pw-blink">${nOrig ? "INSERT COIN" : "PRESS START"}</span>
      <h2>${esc(g.ko)}</h2>
      <p>${esc(o.lab)}${o.note ? " — " + esc(o.note) : ""}${!nOrig && cur.room === "arcade" ? "<br>아케이드 원판은 브라우저 실행판이 없어, 가장 가까운 판으로 준비했어요." : ""}</p>
      ${nopad ? `<div class="pw-nopad"><b>🎮 이 판은 화면 패드가 없어요</b> — 키보드나 블루투스 게임패드가 있어야 조작돼요.<div class="pw-nopadBtns">${alt >= 0 ? `<button class="pwBtn pwAlt" id="pwAlt">🕹 화면 패드가 있는 판으로 — ${esc(cur.opts[alt].lab)}</button>` : ""}${g.video ? `<button class="pwBtn" id="pwVid2">▶ 그 시절 영상으로 보기</button>` : ""}</div></div>` : ""}
      <button class="pw-coin" id="pwGo"><i></i>${canEmbed(o) ? (nopad ? "게임패드·키보드 있어요 — 시작" : nOrig ? "동전 넣고 시작" : "이 판으로 시작") : "새 창에서 시작"} <small class="kbd-only" style="font-size:12px;opacity:.7">Enter</small></button>
    </div>`;
    scr.querySelector("#pwGo").onclick = start;
    const ba = scr.querySelector("#pwAlt"); if (ba) ba.onclick = () => choose(alt, true);
    const bv = scr.querySelector("#pwVid2"); if (bv) bv.onclick = () => playVideo(g.video);
  }
  function start(){
    const o = cur.opts[cur.i]; if (!o) return;
    if (!canEmbed(o)){ window.open(urlOf(o, false), "_blank", "noopener"); markGood(); return; }
    const scr = pw.querySelector("#pwScr");
    // 휴대폰(2026-12-03): 에뮬레이터가 제 안에서 전체 화면이 되면 그 위에 「✕」를 띄울 수 없어(남의 iframe) 손가락으로 못 나왔다 →
    // 휴대폰에서는 에뮬레이터의 전체 화면을 막는다(게임 창이 이미 화면을 꽉 채운다, 위 ✕ 로 언제든 방으로)
    const fsOk = !(window.TOUCH_UI && (innerWidth <= 699 || innerHeight <= 500));
    const fr = sz => `<iframe src="${esc(urlOf(o, true))}"${sz} allow="autoplay;${fsOk ? " fullscreen;" : ""} gamepad; clipboard-write"${fsOk ? " allowfullscreen" : ""} referrerpolicy="no-referrer-when-downgrade"></iframe>`;
    const r = o.k === "ia" && (window.IA_RES || {})[o.id];
    scr.innerHTML = r ? `<div class="pwIa" data-w="${r[0]}" data-h="${r[1]}" data-s="${r[2]}" style="width:${r[0]}px;height:${r[1]}px">${fr(` style="width:${r[0]}px;height:${r[1] + 5}px"`)}</div>` : fr("");
    fitIa();
    const T = window.TOUCH_UI;   // 손가락 화면엔 키 이름 대신 패드·누르기 안내
    const hint = o.k === "vz" ? (T ? "롬을 받는 중 — 곧 바로 켜집니다 · 블루투스 게임패드로 조작" : o.sys === "arcade" ? "롬을 받는 중 — 곧 바로 켜집니다 · 5(동전) → 1(시작)" : "롬을 받는 중 — 곧 바로 켜집니다 · Enter(START)")
      : o.k === "x68k" ? (T ? "디스크를 읽는 중 — 20~30초 뒤 게임이 뜹니다 · 화면을 한 번 누른 뒤 블루투스 게임패드로" : "디스크를 읽는 중 — 20~30초 뒤 게임이 뜹니다 · 화면을 한 번 클릭하면 키보드가 먹어요")
      : o.sys === "arcade" ? (T ? "가운데 ⏻ 단추를 누르면 켜집니다 · 조작은 블루투스 게임패드로" : "가운데 ⏻ 단추를 누르면 켜집니다 · 켜지면 5(동전) → 1(시작)") : "가운데 ⏻ 단추를 누르면 켜집니다 · 처음엔 10~40초 걸려요";
    scr.insertAdjacentHTML("beforeend", `<div class="pwHint">${esc(hint)}</div>`);
    setTimeout(() => { const h = scr.querySelector(".pwHint"); if (h) h.classList.add("gone"); }, 12000);
    cur.started = true; markGood();
    // 디스크·테이프 판(애플 II·DOS 등)은 처음 읽는 데 1분 넘게 걸리기도 해 검은 화면이 멈춘 것처럼 보였다(QA P3-19) — 20초 뒤 한 번 안내
    if (o.k === "ia" && o.sys !== "arcade"){
      const m2 = cur;
      setTimeout(() => { if (cur !== m2 || !pw.classList.contains("show") || !scr.querySelector("iframe") || scr.querySelector(".pwOff")) return;
        const old = scr.querySelector(".pwHint"); if (old) old.remove();
        scr.insertAdjacentHTML("beforeend", `<div class="pwHint">디스크 게임은 처음 읽는 데 1분 넘게 걸리기도 해요 — 화면이 까매도 잠시만 기다려 주세요</div>`);
        setTimeout(() => { const h = scr.querySelector(".pwHint"); if (h) h.classList.add("gone"); }, 14000); }, 20000);
    }
    setTimeout(() => { const f = scr.querySelector("iframe"); if (f) try { f.focus(); } catch (e) {} }, 400);
    // 인터넷이 끊겨 있으면 iframe 이 브라우저 오류(공룡) 화면이나 검은 틀만 보여 주고 안내가 없었다(QA P2-3) — 알아채서 안내를 얹는다
    const mine = cur;
    if (navigator.onLine === false) offlineNote(o);
    else netProbe(o).then(up => { if (!up && cur === mine && pw.classList.contains("show") && mine.started) offlineNote(cur.opts[cur.i]); });
  }
  // 그 판의 서버에 닿는지(9초) — 안 닿으면 끊겼거나 너무 느린 것. vizzed 판(우리 ejs.html)은 onLine 만 본다
  function netProbe(o){
    const url = o.k === "x68k" ? "https://uraraworks.github.io/favicon.ico" : o.k === "ia" ? "https://archive.org/favicon.ico" : "";
    if (!url || !window.fetch) return Promise.resolve(true);
    const ac = window.AbortController ? new AbortController() : null, t = setTimeout(() => { if (ac) ac.abort(); }, 9000);
    return fetch(url, {mode: "no-cors", cache: "no-store", signal: ac ? ac.signal : undefined}).then(() => true, () => false).then(r => { clearTimeout(t); return r; });
  }
  function offlineNote(o){
    if (!pw || !cur || !cur.started) return;
    const scr = pw.querySelector("#pwScr"); if (scr.querySelector(".pwOff")) return;
    const h = scr.querySelector(".pwHint"); if (h) h.remove();
    const g = cur.g;
    const d = document.createElement("div"); d.className = "pwOff";
    d.innerHTML = `<b>📡 인터넷에 연결되어야 해요</b><span>게임은 인터넷에서 받아 와요 — 연결을 확인한 뒤 「다시 시도」를 눌러 주세요. (연결이 너무 느려도 이렇게 보여요)</span>
      <div class="pwOffBtns"><button class="pwBtn" id="pwRetry">↻ 다시 시도</button>${g.video ? `<button class="pwBtn" id="pwOffVid">▶ 영상으로 보기</button>` : ""}</div>`;
    scr.appendChild(d);
    d.querySelector("#pwRetry").onclick = () => { if (navigator.onLine === false){ const s = d.querySelector("span"); s.textContent = "아직 인터넷에 연결되지 않았어요 — 와이파이·데이터를 켠 뒤 다시 눌러 주세요."; return; } d.remove(); start(); };
    const v = d.querySelector("#pwOffVid"); if (v) v.onclick = () => playVideo(g.video);
  }
  addEventListener("offline", () => { if (pw && pw.classList.contains("show") && cur && cur.started) offlineNote(cur.opts[cur.i]); });
  /* archive.org 화면 늘리기 — 가로 화면은 4:3 게임 화면을 꽉, 세로 화면 아케이드는 3:4, 휴대용은 원래 비율로 가운데.
     퍼가기의 에뮬레이터 화면은 왼쪽에 붙고 세로 가운데라, 화면 모드가 바뀌어도(DOS) 가운데 기준으로 맞는다 */
  function fitIa(){
    const box = pw && pw.querySelector(".pwIa"); if (!box) return;
    const scr = pw.querySelector("#pwScr"), W = scr.clientWidth, H = scr.clientHeight;
    const w = +box.dataset.w, h = +box.dataset.h, s = box.dataset.s;
    if (!W || !H || !w || !h) return;
    let dw = W, dh = H;
    if (s === "p"){ dw = Math.min(W, H * 3 / 4); dh = Math.min(H, dw * 4 / 3); }
    else if (s === "k"){ const k = Math.min(W / w, H / h); dw = w * k; dh = h * k; }
    box.style.left = (W - dw) / 2 + "px"; box.style.top = (H - dh) / 2 + "px";
    box.style.transform = `scale(${dw / w},${dh / h})`;
  }
  // 손가락 화면의 「조작」 카드 글 — 그 판에 맞게(예전에는 모든 판에 「X68000 판은 …」 한 가지만 나왔다, QA P3-10)
  function touchTxt(o){
    const tail = " 「↗ 새 창」은 앱 위에 열리고, 위쪽 ✕ 나 뒤로로 이 방에 돌아옵니다.";
    if (o.k === "x68k") return "X68000 판(WebX68k)은 <b>화면 패드가 없어요</b> — 화면을 한 번 누른 뒤 키보드나 블루투스 게임패드로 조작해요. 없으면 그 시절 영상으로 보세요." + tail;
    if (o.k === "ia") return `archive.org 판은 <b>화면 패드가 없어요</b> — 키보드나 블루투스 게임패드를 이어 주세요. 없으면 ${cur && cur.opts.some(hasPad) ? "화면 패드가 있는 다른 판(위 「어느 판으로 할까」)이나 " : ""}그 시절 영상으로 보세요.` + tail;
    if (o.k === "vz") return "이 판은 <b>화면 패드로 조작</b>해요 — 화면에 뜬 십자·버튼을 누르세요. 블루투스 게임패드도 돼요." + tail;
    return "새 창(남의 사이트)에서 열려요 — 그쪽 안내를 따라 주세요." + tail;
  }
  function choose(i, user){
    cur.i = i; cur.started = false;
    const o = cur.opts[i];
    renderOpts();
    pw.querySelector("#pwTouchTxt").innerHTML = o ? touchTxt(o) : "";
    pw.querySelector("#pwKeys").innerHTML = o ? keysOf(o).map(([k, v]) => `<kbd>${esc(k)}</kbd><span>${esc(v)}</span>`).join("") : "";
    pw.querySelector("#pwNew").style.visibility = o ? "" : "hidden";
    pw.querySelector("#pwSrc").textContent = o ? (o.k === "x68k" ? "WebX68k(px68k-libretro, GPLv2) + 인터넷 아카이브 X68000 소프트웨어 라이브러리 디스크" : o.k === "cg" ? "classicgame.com" : o.k === "vz" ? "vizzed.com(Retro Game Room) 롬 · EmulatorJS — " + (o.t || "") + " · vizzed.com/play/…-" + o.id : "인터넷 아카이브 에뮬레이터 · archive.org/details/" + o.id) : "";
    if (o) cover(o); else noneScreen();
    if (user && o && canEmbed(o) && !needsPad(o)) start();   // 화면 패드 없는 판은 안내(cover)를 먼저 보여 준다
  }
  // 다른 방의 게임이면 그 방(그해)으로 가는 주소 — 지금 보고 있는 페이지면 없음
  const roomHref = () => { const R = ROOMS[cur.room]; if (!R || !R.page) return ""; const here = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    return R.page === here ? "" : R.page + (cur.room !== "arcade" && cur.year > 0 && cur.year < 2100 ? "#" + cur.year : ""); };
  function playVideo(v){ pw.querySelector("#pwScr").innerHTML = `<iframe src="https://www.youtube.com/embed/${encodeURIComponent(v.id)}?autoplay=1&rel=0" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>`; }
  function noneScreen(){
    const g = cur.g, v = g.video, arc = cur.room === "arcade", go = roomHref();
    pw.querySelector("#pwScr").innerHTML = `<div class="pwCover"><span class="pw-blink" style="color:#ff9a9a">${arc ? "OUT OF ORDER" : "VIDEO ONLY"}</span><h2>${esc(g.ko)}</h2>
      <p>${arc ? `이 기판은 아직 브라우저로 돌릴 방법이 없어요(${cur.year && cur.year >= 2001 ? "2000년대 3D 기판은 웹 에뮬레이터가 없습니다" : "아카이브에 실행판·이식판이 없습니다"})` : "이 게임은 아직 브라우저로 돌릴 판이 없어요"}.<br>대신 그 시절 플레이 영상을 틀어 드릴게요.</p>
      ${v ? `<button class="pw-coin" id="pwVid"><i></i>영상으로 보기</button>` : ""}${go ? ` <a class="pw-coin pwGo" href="${esc(go)}"><i></i>${esc(ROOMS[cur.room].short)} 방으로 ▶</a>` : ""}</div>`;
    const b = pw.querySelector("#pwVid");
    if (b) b.onclick = () => playVideo(v);
  }
  function open(room, g, year, opts){
    build();
    opts = opts || options(room, g);
    cur = {room, g, year, opts, i: 0, started: false};
    pw.querySelector("#pwT").textContent = g.ko || g.en;
    pw.querySelector("#pwS").textContent = [g.en, g.maker, year ? year + "년" : "", ROOMS[room] ? ROOMS[room].name : ""].filter(Boolean).join(" · ");
    pw.querySelector("#pwTips").classList.remove("show");
    const go = roomHref(), rb = pw.querySelector("#pwRoom");   // 찾기에서 다른 방 게임을 골랐으면 그 방으로 가는 단추
    rb.style.display = go ? "" : "none"; if (go){ rb.href = go; rb.textContent = "🏠 " + ROOMS[room].short + " 방으로"; }
    choose(0, false);
    pw.classList.add("show");
    quiet(true);
    if (window.msxGameOpen) try { window.msxGameOpen(true); } catch (e) {}   // 방 TV·음악 멈춤
    setTimeout(() => { const b = pw.querySelector("#pwGo"); if (b) b.focus(); }, 50);
  }
  function close(){
    if (!pw || !pw.classList.contains("show")) return;
    pw.classList.remove("show");
    pw.querySelector("#pwScr").innerHTML = "";   // 에뮬레이터·소리 끄기
    quiet(false);
    if (window.msxGameOpen) try { window.msxGameOpen(false); } catch (e) {}
    if (backToFinder){ backToFinder = false; if (pf && INDEX) reopenFinder(); }
  }
  /* 게임하는 동안 방을 조용히: 방의 영상(유튜브 퍼가기)은 비우고, 재생 중인 소리·영상은 멈췄다가 닫으면 되살린다.
     방 화면은 위 CSS(html.pw-on)로 그리지 않는다 → 에뮬레이터가 60fps 를 다 쓴다 */
  const hushed = [];
  const ytCmd = (f, func) => { try { f.contentWindow.postMessage(JSON.stringify({event: "command", func, args: []}), "*"); } catch (e) {} };
  function quiet(on){
    document.documentElement.classList.toggle("pw-on", on);
    if (on){
      if (hushed.length) return;
      for (const f of document.querySelectorAll("iframe")){
        if (f.closest("#pw, #pf")) continue;
        const src = f.getAttribute("src");
        if (!src || src === "about:blank") continue;
        // 유튜브 IFrame API 플레이어(방 TV 등)는 비우면 API 와 연결이 끊겨, 닫은 뒤 첫 영상으로 돌아가고 「재생 시작」 알림도 안 온다
        // (네오지오 방: 게임 창을 닫고 롬팩을 바꾸면 「MAX 330 MEGA」 부팅 화면만 남던 것) → 비우지 말고 멈춤·재생 명령만
        if (/youtube(-nocookie)?\.com\/embed\/.*enablejsapi=1/.test(src)){ hushed.push({yt: f}); ytCmd(f, "pauseVideo"); continue; }
        hushed.push({f, src}); f.setAttribute("src", "about:blank");
      }
      for (const m of document.querySelectorAll("video, audio")){
        if (!m.closest("#pw") && !m.paused){ hushed.push({m}); try { m.pause(); } catch (e) {} }
      }
    } else {
      for (const h of hushed.splice(0)){
        if (h.yt){ if (h.yt.isConnected) ytCmd(h.yt, "playVideo"); }
        else if (h.f && h.f.isConnected) h.f.setAttribute("src", h.src);
        else if (h.m) try { const p = h.m.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
      }
    }
  }

  /* ================= 방의 실행 단추 ================= */
  // 단추를 이 창에 연결한다. 방 자체 실행판이 없어도 다른 판이 있으면 단추를 켜고 글을 바꾼다.
  function decorate(btn, room, g, year, render){
    if (!btn || !g) return [];
    const opts = options(room, g);
    if (!opts.length && room !== "arcade"){   // 방의 「목록에서 찾기」는 원래대로(새 탭)
      delete btn.dataset.playRoom; btn.setAttribute("target", "_blank"); btn.classList.remove("pwRunAlt"); return opts;
    }
    btn.dataset.playRoom = room; btn.dataset.playEn = g.en; btn.dataset.playY = year || "";
    btn.removeAttribute("target");   // 새 탭 대신 게임 창(앱의 「새 탭 → 게임 창」 처리도 타지 않게)
    if (opts.length) btn.href = urlOf(opts[0], false);
    btn.classList.toggle("off", !opts.length);
    const own = room === "arcade" ? !!(window.ARCADE_PLAY || {})[g.en] : room === "msx" ? !!g.cg : !!g.ia;
    if (render !== false && opts.length && !own){   // 방 자체 실행판이 없던 게임 — 단추 글을 새 판으로
      const o = opts[0], orig = ORIG.test(o.lab), via = VIA(o);
      btn.classList.add("pwRunAlt");
      btn.innerHTML = `<span class="ic"><svg viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg></span><span class="tx"><b>${orig ? "게임 실행하기" : esc(ro(o.lab)) + " 하기"}</b><small><i>●</i> ${orig ? via + " 바로" : "원판 대신"}${opts.length > 1 ? ` · ${opts.length}가지 판` : ""}</small></span><span class="key">G</span>`;
    } else btn.classList.remove("pwRunAlt");
    btn.title = opts.length ? `${opts.map(o => o.lab).join(" · ")} — 방을 떠나지 않고 게임 창에서` : "브라우저 실행판 없음 — 게임 창에서 영상으로";
    return opts;
  }
  const gameOf = (room, en) => { for (const Y of (window[(ROOMS[room] || {}).v] || [])) for (const g of Y.games) if (g.en === en) return [g, Y.year]; return [null, 0]; };
  // 잡는 단계에서 받아 방 페이지의 새 탭 열기·앱의 새 창 처리를 막는다
  document.addEventListener("click", e => {
    const a = e.target.closest && e.target.closest("[data-play-room]");
    if (!a || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const room = a.dataset.playRoom, [g, y] = gameOf(room, a.dataset.playEn);
    if (!g) return;
    e.preventDefault(); e.stopPropagation();
    open(room, g, +a.dataset.playY || y);
  }, true);

  /* ================= 게임 찾기 ================= */
  // 지금 보고 있는 방 페이지의 플랫폼 — 게임 찾기를 열면 그 칩이 켜진 채로 시작한다(오락실·그 밖의 페이지는 전체). 칩은 얼마든지 바꿀 수 있다
  const HERE = (() => { const f = (location.pathname.split("/").pop() || "index.html").toLowerCase(); return ORDER.find(k => k !== "arcade" && ROOMS[k].page === f) || "all"; })();
  let pf, filt = {room: HERE, only: false}, sel = 0, rows = [];
  const loaded = {};
  function need(file){
    if (loaded[file]) return loaded[file];
    return loaded[file] = new Promise(res => { const s = document.createElement("script"); s.src = file; s.onload = s.onerror = () => res(); document.head.appendChild(s); });
  }
  async function ensureData(){
    const want = [];
    if (!window.ARCADE_PLAY) want.push(need("playable.js"));
    if (!window.PLAY_MORE) want.push(need("play_more.js"));
    if (!window.PLAY_VZ) want.push(need("play_vz.js"));
    for (const k of ORDER) if (!window[ROOMS[k].v]) want.push(need(ROOMS[k].file));
    if (!window.BrokenList) want.push(need("broken.js"));
    await Promise.all(want);
    // 고장 게임(broken.js)은 찾기 목록에서 빼고 「수리 중 코너」로
    if (window.BrokenList) for (const k of ORDER) window.BrokenList.apply(k);
  }
  let INDEX = null;
  // 초성 검색: 「ㅅㅌㄹㅌ」 → 스트리트 파이터 … (한글 음절은 첫소리로, 나머지 글자는 그대로 · 띄어쓰기 없앰)
  const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
  const cho = t => [...String(t || "").toLowerCase()].map(ch => { const k = ch.charCodeAt(0) - 0xAC00; return k >= 0 && k < 11172 ? CHO[Math.floor(k / 588)] : /\s/.test(ch) ? "" : ch; }).join("");
  const isCho = q => /^[ㄱ-ㅎ0-9a-z]*[ㄱ-ㅎ][ㄱ-ㅎ0-9a-z]*$/.test(q);   // 첫소리 글자가 하나라도 섞이고 완성 음절은 없음
  const isYear = q => /^(19[789]\d|20[0-2]\d)$/.test(q);              // 「1991」 → 그해 게임
  const hit = (r, q) => isCho(q) ? r.c.includes(q) : r.s.includes(q) || (isYear(q) && r.y === +q);
  function buildIndex(){
    const out = [], st = {bad: LS.get("bad", {}), good: LS.get("good", {})};
    for (const room of ORDER){
      const seen = new Set();
      for (const Y of (window[ROOMS[room].v] || [])) for (const g of Y.games){
        if (seen.has(g.en) || g.broken) continue; seen.add(g.en);   // g.broken = 홀 자리를 채우려 남긴 고장 기계
        const opts = options(room, g, st);
        out.push({room, g, y: Y.year, opts, kind: kindOf(opts), s: (g.ko + " " + g.en + " " + (g.maker || "")).toLowerCase().replace(/\s+/g, ""), c: cho(g.ko)});
      }
    }
    return out;
  }
  function buildFinder(){
    if (pf) return;
    pf = document.createElement("div"); pf.id = "pf"; pf.setAttribute("role", "dialog");
    pf.innerHTML = `<div class="pfBox">
  <div class="pfHead"><div class="pfQ"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#b9a6d6" stroke-width="2.4"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>
    <input id="pfIn" placeholder="게임 이름 — 한글·영어·초성·해 (예: 파이널 파이트, kof, ㅅㅌㄹㅌ, 1991)" autocomplete="off" enterkeyhint="search"><kbd class="kbd-only">Esc</kbd><button type="button" class="pfX" id="pfX" aria-label="게임 찾기 닫기">✕</button></div>
    <div class="pw-chips" id="pfChips"></div></div>
  <div class="pfList" id="pfList"></div>
  <div class="pfFoot"><span class="pw-stat" id="pfStat"></span><span class="kbd-only">↑↓ 고르기 · Enter 하기 · Ctrl+K 또는 / 로 열기</span><span class="touch-only">게임을 누르면 바로 해요 · ✕ 나 바깥을 누르면 닫혀요</span><a class="pfFix" id="pfFix" href="repair.html" title="실행이 안 되는 게임은 여기 모아 둠">🔧 수리 중 코너</a></div></div>`;
    document.body.appendChild(pf);
    pf.addEventListener("click", e => { if (e.target === pf) closeFinder(); });
    pf.querySelector("#pfX").onclick = () => closeFinder();
    const inp = pf.querySelector("#pfIn");
    inp.addEventListener("input", () => { sel = 0; soon(); });
    pf.querySelector("#pfChips").onclick = e => {
      const c = e.target.closest(".pw-chip"); if (!c) return;
      if (c.dataset.only) filt.only = !filt.only; else filt.room = c.dataset.room;
      sel = 0; renderChips(); renderList(); inp.focus();
    };
    pf.querySelector("#pfList").onclick = e => { const r = e.target.closest("[data-n]"); if (r) pickRow(rows[+r.dataset.n]); };
  }
  function renderChips(){
    pf.querySelector("#pfChips").innerHTML = `<button class="pw-chip go${filt.only ? " on" : ""}" data-only="1">▶ 바로 되는 것만</button>`
      + [["all", "전체"], ...ORDER.map(k => [k, ROOMS[k].short])].map(([k, n]) => `<button class="pw-chip${filt.room === k ? " on" : ""}" data-room="${k}" title="${k === "all" ? "모든 방" : esc(ROOMS[k].name)}">${n}</button>`).join("");
    const on = pf.querySelector("#pfChips .pw-chip.on:not(.go)"), bar = pf.querySelector("#pfChips");
    if (on && bar.scrollWidth > bar.clientWidth) bar.scrollLeft = on.offsetLeft - bar.clientWidth / 2 + on.offsetWidth / 2;
  }
  const ST = {orig: "▶ 원판", port: "▶ 이식판", none: "영상만"};
  function rowHtml(r, n){
    const lab = r.kind === "none" ? ST.none : r.kind === "orig" ? ST.orig : "▶ " + r.opts[0].lab;
    return `<div class="pw-row" data-n="${n}"><span class="pw-rm">${esc(ROOMS[r.room].short)} ${r.y > 0 && r.y < 2100 ? r.y : ""}</span>
      <span class="pw-nm"><b>${esc(r.g.ko)}</b><small>${esc(r.g.en)}${r.g.maker ? " · " + esc(r.g.maker) : ""}${r.opts.length > 1 ? ` · ${r.opts.length}가지 판` : ""}</small></span>
      <span class="pw-st ${r.kind}">${esc(lab)}</span></div>`;
  }
  // 한글은 자모 하나마다 input 이 와서, 한 화면 그림(rAF)에 한 번만 목록을 다시 그린다
  let pending = 0;
  function soon(){ if (!pending) pending = requestAnimationFrame(() => { pending = 0; renderList(); }); }
  const statCache = {};
  let lastQ = null, lastList = null, lastKey = "";
  function renderList(){
    if (!INDEX) return;
    const q = pf.querySelector("#pfIn").value.toLowerCase().replace(/\s+/g, "");
    const key = filt.room + "|" + filt.only;
    // 앞 글자를 이어 치는 중이면 지난 결과 안에서만 거른다
    const base = lastList && key === lastKey && lastQ && q.startsWith(lastQ) && !isYear(q) && isCho(q) === isCho(lastQ) ? lastList : INDEX;
    let list = base.filter(r => (filt.room === "all" || r.room === filt.room) && (!filt.only || r.kind !== "none") && (!q || hit(r, q)));
    lastQ = q; lastList = list; lastKey = key;
    if (q){ const f = isCho(q) ? "c" : "s"; list = list.slice(); list.sort((a, b) => (b[f].startsWith(q) - a[f].startsWith(q)) || ((a.kind === "none") - (b.kind === "none"))); }
    const box = pf.querySelector("#pfList");
    let html = "";
    rows = [];
    if (!q){
      const log = LS.get("log", []).slice(0, 20).map(x => INDEX.find(r => r.room === x.room && r.g.en === x.en)).filter(r => r && (filt.room === "all" || r.room === filt.room) && (!filt.only || r.kind !== "none")).slice(0, 5);
      if (log.length){ html += `<div class="pfSec">최근에 한 게임</div>` + log.map(r => (rows.push(r), rowHtml(r, rows.length - 1))).join(""); }
      if (filt.room !== "all" && log.length) html += `<div class="pfSec">${esc(ROOMS[filt.room].name)} 전체</div>`;
    }
    if (!q && filt.room === "all"){
      const star = ["Final Fight", "Double Dragon", "Double Dragon II: The Revenge", "Street Fighter II' Champion Edition", "Gradius", "Bubble Bobble"]
        .map(en => INDEX.find(r => r.room === "arcade" && r.g.en === en && r.kind !== "none") || INDEX.find(r => r.g.en === en && r.kind !== "none")).filter(Boolean);
      if (star.length){ html += `<div class="pfSec">오늘 다시 살아난 기계</div>` + star.map(r => (rows.push(r), rowHtml(r, rows.length - 1))).join(""); }
      html += `<div class="pfSec">전체</div>`;
    }
    const cap = list.slice(0, 150);
    html += cap.map(r => (rows.push(r), rowHtml(r, rows.length - 1))).join("");
    if (list.length > cap.length) html += `<div class="pfSec">… ${list.length - cap.length}편 더 — 이름을 더 적어 보세요</div>`;
    if (!rows.length) html = `<div class="pfSec">찾는 게임이 없어요</div>`;
    box.innerHTML = html; box.scrollTop = 0; selEl = null;
    hilite();
    // 방별 편수는 방을 바꿀 때만 바뀐다
    const sk = filt.room;
    if (!statCache[sk]){
      let n = 0, o = 0, p = 0;
      for (const r of INDEX) if (sk === "all" || r.room === sk){ n++; if (r.kind === "orig") o++; else if (r.kind === "port") p++; }
      statCache[sk] = `${sk === "all" ? "모든 방" : ROOMS[sk].name} ${n}편 중 <b>${o + p}편</b> 바로 실행 (원판 ${o} · 이식판 ${p})`;
    }
    pf.querySelector("#pfStat").innerHTML = statCache[sk];
    const nb = window.BrokenList ? window.BrokenList.count() : 0, fx = pf.querySelector("#pfFix");
    if (fx) fx.textContent = "🔧 수리 중 코너" + (nb ? ` ${nb}편` : "");
  }
  let selEl = null;
  function hilite(){
    if (selEl) selEl.classList.remove("sel");
    selEl = pf.querySelector(`.pw-row[data-n="${sel}"]`);
    if (selEl){ selEl.classList.add("sel"); selEl.scrollIntoView({block: "nearest"}); }
  }
  // 찾기에서 고른 게임이면, 게임 창을 닫을 때(ESC) 방 화면이 아니라 검색어·목록 그대로의 찾기 창으로 돌아온다
  let backToFinder = false, savedScroll = 0;
  function pickRow(r){
    const box = pf && pf.querySelector("#pfList"); savedScroll = box ? box.scrollTop : 0;
    closeFinder(); backToFinder = true; open(r.room, r.g, r.y, r.opts);
  }
  function reopenFinder(){
    pf.classList.add("show"); document.documentElement.classList.add("pf-on");
    const box = pf.querySelector("#pfList"); box.scrollTop = savedScroll;
    const inp = pf.querySelector("#pfIn"); inp.focus();
  }
  let warming = null;
  function warm(){   // 데이터 받기·목록 만들기를 미리(한가할 때) — 처음 열 때 멈칫하지 않게
    if (!warming) warming = ensureData().then(() => { if (!INDEX) INDEX = buildIndex(); });
    return warming;
  }
  async function openFinder(q){
    buildFinder(); renderChips();
    pf.classList.add("show");
    document.documentElement.classList.add("pf-on");
    const inp = pf.querySelector("#pfIn"); if (q != null) inp.value = q; inp.focus();
    lastList = null;
    if (!INDEX){ pf.querySelector("#pfList").innerHTML = `<div class="pfSec">모든 방의 게임 목록을 펼치는 중…</div>`; await warm(); }
    renderList();
  }
  function closeFinder(){ if (pf) pf.classList.remove("show"); document.documentElement.classList.remove("pf-on"); }

  addEventListener("keydown", e => {
    const t = e.target, typing = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
    if (pw && pw.classList.contains("show")){
      if (e.key === "Escape"){ e.preventDefault(); e.stopPropagation(); close(); }
      else if (e.key === "Enter" && !cur.started && !typing){ e.preventDefault(); e.stopPropagation(); start(); }
      else if (e.key === "Tab" && cur.opts.length > 1){ e.preventDefault(); e.stopPropagation(); choose((cur.i + 1) % cur.opts.length, false); }
      else e.stopPropagation();   // 방 페이지의 단축키(G·화살표 등)가 뒤에서 돌지 않게
      return;
    }
    // 찾기 창의 ↑↓·Enter 도 여기서 받는다 — 잡는 단계에서 막으니 입력칸 자체의 keydown 까지는 오지 않는다
    if (pf && pf.classList.contains("show")){
      if (e.key === "Escape") closeFinder();
      else if (e.key === "ArrowDown"){ e.preventDefault(); sel = Math.min(sel + 1, rows.length - 1); hilite(); }
      else if (e.key === "ArrowUp"){ e.preventDefault(); sel = Math.max(sel - 1, 0); hilite(); }
      else if (e.key === "PageDown"){ e.preventDefault(); sel = Math.min(sel + 8, rows.length - 1); hilite(); }
      else if (e.key === "PageUp"){ e.preventDefault(); sel = Math.max(sel - 8, 0); hilite(); }
      else if (e.key === "Enter" && !e.isComposing){
        if (pending){ cancelAnimationFrame(pending); pending = 0; renderList(); }   // 막 친 글자까지 반영한 목록에서
        if (rows[sel]){ e.preventDefault(); pickRow(rows[sel]); }
      }
      e.stopPropagation(); return;
    }
    if (((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K")) || (e.key === "/" && !typing)){ e.preventDefault(); e.stopPropagation(); openFinder(); }
  }, true);

  // 방 페이지는 「새 탭에서 돌아오면(창 focus) TV 다시 켜기」를 한다 — 게임 창 iframe 을 눌렀다 바깥을 눌러도 focus 가 와서
  // 게임 소리 뒤로 TV 가 다시 켜지므로, 게임 창이 열려 있는 동안엔 그 처리까지 가지 않게 막는다(이 파일이 먼저 불려 먼저 듣는다)
  addEventListener("focus", e => { if (pw && pw.classList.contains("show")) e.stopImmediatePropagation(); });

  function fab(){
    if (window.PLAY_FAB === false || document.getElementById("pfab")) return;
    const b = document.createElement("button"); b.id = "pfab"; b.type = "button"; b.title = "모든 방의 게임 찾기 · 바로 하기 (Ctrl+K)";
    b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><span class="t">게임 찾기</span><kbd class="kbd-only">Ctrl K</kbd>`;
    b.onclick = () => openFinder();
    b.addEventListener("pointerenter", warm, {once: true});
    document.body.appendChild(b);
    b.addEventListener("pointerdown", warm, {once: true});   // 손가락은 pointerenter 가 없으니 누르는 순간 받기 시작
    // 페이지가 다 뜨고 한가해지면 미리 펼쳐 둔다 — 단, 태블릿·휴대폰·약한 기기·데이터 절약이면 하지 않는다.
    // 모든 방의 데이터(약 1.6MB)를 받아 목록을 만드는 일이라, 태블릿에선 방을 보고 있는 도중에 화면이 멈칫했다.
    let lightDev = false;
    try{
      lightDev = (matchMedia("(pointer:coarse)").matches && !matchMedia("(pointer:fine)").matches)
        || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4
        || !!(navigator.connection && navigator.connection.saveData);
    }catch(e){}
    if (lightDev) return;
    const idle = window.requestIdleCallback || (f => setTimeout(f, 1));
    setTimeout(() => idle(() => warm(), {timeout: 10000}), 6000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fab); else fab();

  window.PlayWin = {open, close, options, decorate, finder: openFinder, kindOf, ro, rooms: ROOMS};
})();
