/* 전체 게임 찾기 — 오락실 본관과 내집 오락실 방 32곳의 게임을 한 창에서 찾아 그 방·그해·그 게임으로 간다(2026-11-24)
   · 어느 페이지에서든: <script src="game_search.js" defer></script> 를 넣고 GameSearch.open() 을 부르거나
     [data-game-search] 요소(data-year·data-room 이 있으면 그 값으로)를 누르면 열린다. 넣기만 해서는 아무것도 그리지 않는다.
   · GameSearch.open({year, room, q}) — year 숫자, room 은 방 파일 이름("nes.html")·본관("index.html"), q 검색어.
     GameSearch.close() · GameSearch.isOpen()
   · 찾기 목록은 미리 만든 search_index.js(tools/build_search_index.js 가 방 데이터에서 그대로 뽑음) 하나를 처음 열 때 읽는다.
     방 데이터를 고치면: node docs/arcade/tools/build_search_index.js
   · 결과를 고르면 — 지금 페이지의 게임이고 window.ArcadeGoto 가 있으면 ArcadeGoto({year, en}).
     아니면 sessionStorage["arcade.goto"] = {page, year, en} 를 적고 page#year 로 옮긴다(받는 쪽이 그해·그 게임을 고른다).
     방에서 빠진 수리 중 게임은 수리 중 코너(repair.html)로.
   · 결과 줄: 작은 그림(방의 상자 그림 <방>_covers.js · 본관은 마키 marquees.js 를 그 방 줄이 처음 그려질 때 읽음, 없거나 못 읽으면 기종 그림) +
     해·기종·제목·상태 배지. 줄을 누르면 「자세히」(넓은 화면은 오른쪽 칸, 좁은 화면은 아래에서 올라오는 판) — 큰 단추 하나(실행하러 가기,
     실행이 안 되는 게임은 꺼진 단추 + 까닭)와 작은 단추(영상·정보·박물관). Enter·두 번 누르기는 바로 간다.
     박물관으로 갈 때는 sessionStorage["arcade.museum"] = 방 파일 이름 을 적고 옮긴다(room_nav.js 가 읽고 박물관을 연다).
   · 창은 body 바로 아래 position:fixed — 방 페이지의 1600×900 무대(줄여 그림) 밖이라 같이 줄지 않는다. */
(() => {
  "use strict";
  if (window.GameSearch) return;
  const SRC = (document.currentScript && document.currentScript.src) || "";
  const BASE = SRC ? SRC.replace(/[^/]*([?#].*)?$/, "") : "";
  const KEY = "arcade.goto";
  const PAGE_N = 60;   // 한 번에 그리는 줄 수
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
  const here = () => (location.pathname.split("/").pop() || "index.html").toLowerCase();
  const fmt = n => n.toLocaleString("ko-KR");

  /* ================= 찾기 글자 다듬기 ================= */
  // 띄어쓰기·문장부호·대소문자·라틴 악센트(Pokémon) 무시. 한글 음절·자모·가나·한자·영숫자만 남긴다
  const norm = s => String(s || "").toLowerCase()
    .replace(/[À-ɏ]/g, c => c.normalize("NFD").replace(/[̀-ͯ]/g, ""))
    .replace(/[^0-9a-zㄱ-ㆎ가-힣぀-ヿ一-鿿]/g, "");
  const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
  const cho = s => { let o = ""; for (const ch of s){ const n = ch.charCodeAt(0) - 0xAC00; o += n >= 0 && n < 11172 ? CHO[Math.floor(n / 588)] : ch; } return o; };
  const isJamoQ = q => /[ㄱ-ㅎ]/.test(q) && !/[가-힣]/.test(q);   // 첫소리가 섞이고 완성 음절은 없음 → 초성 찾기

  /* ================= 데이터 ================= */
  let IDX = null, loadP = null, loadErr = "";
  // e = {i, room, ko, en, mk, ys:[해], st, fl, kinds, rank:[], nk, ne, nm, ck, cm}
  function prep(raw){
    const rooms = raw.rooms.map((r, i) => ({...r, i, cnt: 0}));
    const games = raw.games.map((g, i) => {
      const ys = Array.isArray(g[4]) ? g[4] : [g[4]];
      const rank = g[8] == null ? [] : Array.isArray(g[8]) ? g[8] : [g[8]];
      const nk = norm(g[1]), mk = norm(g[3]);
      rooms[g[0]] && rooms[g[0]].cnt++;
      return {i, room: rooms[g[0]], ko: g[1], en: g[2], mk: g[3], ys, st: g[5], fl: g[6] || "", kinds: g[7] || "", rank,
        nk, ne: norm(g[2]), nm: mk, ck: cho(nk), cm: cho(mk)};
    }).filter(e => e.room);
    const years = new Set(); for (const e of games) for (const y of e.ys) years.add(y);
    const stCnt = [0, 0, 0, 0, 0]; let kr = 0;
    for (const e of games){ stCnt[e.st]++; if (e.fl.includes("k")) kr++; }
    return {rooms, games, years: [...years].sort((a, b) => a - b), stCnt, kr};
  }
  function load(force){
    if (IDX) return Promise.resolve(IDX);
    if (loadP && !force) return loadP;
    loadErr = "";
    loadP = new Promise((res, rej) => {
      if (window.SEARCH_INDEX && !force) return res();
      const old = document.getElementById("gsIndexJs"); if (old) old.remove();
      const s = document.createElement("script");
      s.id = "gsIndexJs";
      s.src = BASE + "search_index.js" + (force ? "?r=" + Date.now() : "");
      const t = setTimeout(() => rej("time"), 20000);
      s.onload = () => { clearTimeout(t); res(); };
      s.onerror = () => { clearTimeout(t); rej("net"); };
      (document.head || document.documentElement).appendChild(s);
    }).then(() => {
      const raw = window.SEARCH_INDEX;
      if (!raw || !Array.isArray(raw.rooms) || !Array.isArray(raw.games) || !raw.games.length) throw "bad";
      IDX = prep(raw);
      return IDX;
    }).catch(err => { loadP = null; loadErr = String(err); throw err; });
    return loadP;
  }

  /* ================= 거르기 ================= */
  const ST = [
    {k: "run", t: "▶ 바로 실행", cls: "run", d: "브라우저에서 원판으로 바로 할 수 있어요"},
    {k: "port", t: "▶ 이식판 실행", cls: "port", d: "원판 대신 다른 판(이식판·다른 기종)으로 바로 할 수 있어요"},
    {k: "vid", t: "영상", cls: "vid", d: "실행판은 없고 그 시절 플레이 영상을 볼 수 있어요"},
    {k: "info", t: "정보만", cls: "info", d: "실행판도 영상도 없어요 — 소개 글만"},
    {k: "fix", t: "수리 중 · 실행 불가", cls: "fix", d: "지금은 실행이 안 돼 수리 중 코너에 있어요"},
  ];
  const ST_FILTER = [
    ["", "모든 상태"], ["play", "▶ 바로 실행되는 것(원판·이식판)", s => s <= 1], ["0", "▶ 원판으로 실행", s => s === 0], ["1", "▶ 이식판으로 실행", s => s === 1],
    ["2", "영상만(실행판 없음)", s => s === 2], ["3", "정보만", s => s === 3], ["4", "수리 중(실행 불가)", s => s === 4],
  ];
  const KIND = {A: "그해 TOP 10", C: "지난해 단골", B: "TOP 10 밖"};
  const DECADES = [[1980, "1980년대"], [1990, "1990년대"], [2000, "2000년대"], [2010, "2010년대"]];
  const blank = () => ({year: "", room: "", st: "", kr: false, kind: ""});
  let F = blank();

  const yearOk = (y, fy) => !fy ? true : fy[0] === "d" ? y >= +fy.slice(1) && y < +fy.slice(1) + 10 : y === +fy;
  // 거르기를 지나면 보여 줄 해의 자리(ys 안의 번호), 못 지나면 -1
  function pass(e, f){
    if (f.room !== "" && e.room.i !== +f.room) return -1;
    if (f.st){ const t = ST_FILTER.find(x => x[0] === f.st); if (t && t[2] && !t[2](e.st)) return -1; }
    if (f.kr && !e.fl.includes("k")) return -1;
    if (f.kind && e.room.k !== "arcade") return -1;
    for (let j = 0; j < e.ys.length; j++){
      if (!yearOk(e.ys[j], f.year)) continue;
      if (f.kind && e.kinds[j] !== f.kind) continue;
      return j;
    }
    return -1;
  }
  // 낮을수록 위. -1 = 안 맞음
  function score(e, q, jamo, qYear){
    if (!q) return 0;
    if (jamo){
      if (e.ck.startsWith(q)) return 0;
      if (e.ck.includes(q)) return 2;
      if (e.cm.includes(q)) return 5;
      return -1;
    }
    if (e.nk.startsWith(q)) return 0;
    if (e.ne.startsWith(q)) return 1;
    if (e.nk.includes(q)) return 2;
    if (e.ne.includes(q)) return 3;
    if (e.nm.includes(q)) return 5;
    if (qYear && e.ys.includes(qYear)) return 6;
    return -1;
  }
  function search(qRaw, f){
    const q = norm(qRaw), jamo = isJamoQ(q), qYear = /^(19[789]\d|20[0-3]\d)$/.test(q) ? +q : 0;
    const out = [];
    for (const e of IDX.games){
      const j = pass(e, f); if (j < 0) continue;
      const s = score(e, q, jamo, qYear); if (s < 0) continue;
      // 해를 따로 고르지 않고 「1991」 로 찾았으면 그해를 보여 준다
      const jj = qYear && !f.year && e.ys.includes(qYear) && s === 6 ? e.ys.indexOf(qYear) : j;
      out.push({e, j: jj, s});
    }
    out.sort((a, b) => a.s - b.s || a.e.ys[a.j] - b.e.ys[b.j] || a.e.room.i - b.e.room.i || (a.e.rank[a.j] || 99) - (b.e.rank[b.j] || 99) || a.e.i - b.e.i);
    return out;
  }
  const active = f => !!(f.year || f.room !== "" || f.st || f.kr || f.kind);

  /* ================= 스타일 ================= */
  const css = `
#gs{position:fixed;left:0;right:0;top:var(--gsVT,0px);height:var(--gsVH,100%);z-index:2147483100;display:none;align-items:flex-start;justify-content:center;
  padding:min(5vh,40px) 16px 16px;box-sizing:border-box;background:#07050be6;font-family:"Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo",system-ui,sans-serif;color:#f7efe0;
  font-size:15px;line-height:1.45;-webkit-text-size-adjust:100%;text-size-adjust:100%}
#gs.show{display:flex;padding-bottom:max(16px,var(--gsGap,0px))}
#gs [hidden]{display:none!important}
#gs *,#gs *::before,#gs *::after{box-sizing:border-box}
#gs .gsBox{position:relative;width:min(1180px,100%);height:100%;max-height:880px;display:flex;flex-direction:column;border-radius:14px;border:2px solid #3a2a1c;
  background:linear-gradient(#1b1520,#0d0a12);box-shadow:0 20px 60px #000c;overflow:hidden}
#gs .gsHead{padding:14px 16px 10px;border-bottom:1px solid #ffffff14;display:flex;flex-direction:column;gap:10px;flex:none}
#gs .gsTop{display:flex;align-items:center;gap:10px}
#gs h2{margin:0;font:400 24px/1 "Black Han Sans","Noto Sans KR",sans-serif;color:#fff;text-shadow:0 0 6px #ff4fa0,0 0 16px #ff4fa088;white-space:nowrap}
#gs h2 small{margin-left:8px;font:600 15px "Noto Sans KR",sans-serif;color:#c9b8a6;text-shadow:none}
#gs .gsQ{flex:1;min-width:0;display:flex;align-items:center;gap:8px;min-height:48px;padding:0 6px 0 12px;border-radius:10px;border:2px solid #6b4a2c;background:#120d16}
#gs .gsQ:focus-within{border-color:#ffd34d;box-shadow:0 0 0 3px #ffd34d33}
#gs .gsQ svg{flex:none;width:20px;height:20px;color:#c9b8a6}
#gs .gsQ input{flex:1;min-width:0;height:44px;border:0;outline:0;background:transparent;color:#fff;font:600 17px "Noto Sans KR",sans-serif;padding:0;-webkit-appearance:none;appearance:none}
#gs .gsQ input::-webkit-search-cancel-button{display:none}
#gs .gsQ input::placeholder{color:#a8977f;font-weight:500}
#gs button,#gs select{font-family:inherit}
#gs .gsClr{flex:none;min-width:48px;height:44px;border:0;border-radius:8px;background:transparent;color:#c9b8a6;font:700 15px "Noto Sans KR",sans-serif;cursor:pointer}
#gs .gsClr:hover{background:#ffffff12;color:#fff}
#gs .gsX{flex:none;min-width:48px;min-height:48px;border:1px solid #6b4a2c;background:#2a1a0e;color:#f7efe0;border-radius:10px;font:700 20px "Noto Sans KR",sans-serif;cursor:pointer}
#gs .gsX:hover{background:#4a2e16}
#gs .gsF{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
#gs .gsSel{position:relative;display:inline-flex;align-items:center;min-height:44px;border-radius:999px;border:1px solid #5a4636;background:#1d1520;color:#e9dcc8}
#gs .gsSel span{padding-left:14px;font-weight:700;font-size:15px;color:#c9b8a6;white-space:nowrap;pointer-events:none}
#gs .gsSel select{appearance:none;-webkit-appearance:none;min-height:42px;border:0;background:transparent;color:#fff;font:600 15px "Noto Sans KR",sans-serif;padding:0 32px 0 8px;cursor:pointer;max-width:min(300px,62vw);text-overflow:ellipsis}
#gs .gsSel::after{content:"";position:absolute;right:14px;top:50%;width:7px;height:7px;margin-top:-6px;border:solid #c9b8a6;border-width:0 2px 2px 0;transform:rotate(45deg);pointer-events:none}
#gs .gsSel select option,#gs .gsSel select optgroup{background:#1b1520;color:#f7efe0}
#gs .gsSel.on{border-color:#ffd34d;background:#2e2410;box-shadow:0 0 0 1px #ffd34d,0 0 12px #ffd34d44}
#gs .gsSel.on span{color:#ffd34d}
#gs .gsTog{min-height:44px;padding:0 16px;border-radius:999px;border:1px solid #5a4636;background:#1d1520;color:#e9dcc8;font:700 15px "Noto Sans KR",sans-serif;cursor:pointer;white-space:nowrap}
#gs .gsTog[aria-pressed=true]{border-color:#ffd34d;background:#2e2410;color:#ffd34d;box-shadow:0 0 0 1px #ffd34d,0 0 12px #ffd34d44}
#gs .gsTog[aria-pressed=true]::before{content:"✓ "}
#gs .gsSum{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-height:44px}
#gs .gsCount{font-weight:700;color:#fff;white-space:nowrap}
#gs .gsCount b{color:#ffd34d}
#gs .gsPick{display:flex;gap:6px;flex-wrap:wrap;min-width:0}
#gs .gsPick button{min-height:44px;padding:0 12px;border-radius:999px;border:1px solid #ffd34d88;background:#ffd34d14;color:#ffe9a8;font:600 15px "Noto Sans KR",sans-serif;cursor:pointer;white-space:nowrap}
#gs .gsPick button::after{content:" ✕";color:#ffd34d}
#gs .gsReset{margin-left:auto;min-height:44px;padding:0 14px;border-radius:999px;border:1px solid #6b4a2c;background:#2a1a0e;color:#f7efe0;font:700 15px "Noto Sans KR",sans-serif;cursor:pointer;white-space:nowrap}
#gs .gsReset[hidden]{display:none}
#gs .gsCols{flex:1;min-height:0;display:flex}
#gs .gsBody{flex:1;min-width:0;min-height:0;overflow:auto;overscroll-behavior:contain;padding:6px 10px 14px;-webkit-overflow-scrolling:touch}
#gs .gsList{list-style:none;margin:0;padding:0;contain:content}
#gs .gsRow{position:relative;display:grid;grid-template-columns:56px 128px minmax(0,1fr) auto;align-items:center;gap:4px 14px;min-height:72px;padding:8px 12px 8px 18px;
  border-radius:10px;border:1px solid transparent;cursor:pointer}
#gs .gsRow+.gsRow{margin-top:2px}
#gs .gsRow::before{content:"";position:absolute;left:4px;top:10px;bottom:10px;width:5px;border-radius:3px;background:var(--c,#ffd34d)}
#gs .gsRow:hover{background:#ffffff0a;border-color:#ffffff1a}
#gs .gsRow:active{background:#ffffff14}
#gs .gsTh{position:relative;display:grid;place-items:center;width:56px;height:56px;border-radius:8px;border:1px solid #ffffff1f;background:#0f0b14;overflow:hidden;color:var(--c,#ffd34d)}
#gs .gsTh svg{width:32px;height:32px;opacity:.9}
#gs .gsTh img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#0f0b14}
#gs .gsDet{flex:none;width:330px;display:flex;flex-direction:column;gap:12px;padding:16px;overflow:auto;overscroll-behavior:contain;border-left:1px solid #ffffff14;background:#120d18;color:#f3f4f6}
#gs .gsDet[hidden]{display:none}
#gs .gsDTh{position:relative;flex:none;display:grid;place-items:center;height:176px;border-radius:10px;border:1px solid #ffffff1f;background:#0b0810;overflow:hidden;color:var(--c,#ffd34d)}
#gs .gsDTh svg{width:84px;height:84px;opacity:.9}
#gs .gsDTh img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#0b0810}
#gs .gsDHd{display:flex;align-items:flex-start;gap:8px}
#gs .gsDHd>div{flex:1;min-width:0}
#gs .gsDet h3{margin:0;font-size:20px;line-height:1.3;font-weight:700;color:#fff;word-break:keep-all;overflow-wrap:anywhere}
#gs .gsDEn{margin:2px 0 0;font-size:15px;color:#d5c8b4;overflow-wrap:anywhere}
#gs .gsDX{display:none;flex:none;min-width:48px;min-height:48px;border:1px solid #6b4a2c;background:#2a1a0e;color:#f7efe0;border-radius:10px;font:700 18px "Noto Sans KR",sans-serif;cursor:pointer}
#gs .gsDl{margin:0;display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px 12px;font-size:15px;align-items:baseline}
#gs .gsDl dt{font-size:14px;font-weight:700;color:#b9a98f;white-space:nowrap}
#gs .gsDl dd{margin:0;color:#f3f4f6;min-width:0;overflow-wrap:anywhere}
#gs .gsDl dd small{font-size:14px;color:#b9a98f}
#gs .gsYrs{display:flex;flex-wrap:wrap;gap:6px}
#gs .gsYrs button{min-height:44px;min-width:60px;padding:0 10px;border-radius:8px;border:1px solid #5a4636;background:#1d1520;color:#f3f4f6;font:700 15px "Noto Sans KR",sans-serif;cursor:pointer}
#gs .gsYrs button:hover{border-color:#ffd34d88}
#gs .gsYrs button[aria-pressed=true]{border-color:#ffd34d;background:#2e2410;color:#ffd34d}
#gs .gsYrs button small{margin-left:4px;font-weight:600;color:inherit;opacity:.85}
#gs .gsDTags{display:flex;flex-wrap:wrap;gap:6px}
#gs .gsCta{display:flex;flex-direction:column;gap:8px;margin-top:2px}
#gs .gsGo{min-height:52px;padding:0 16px;border-radius:12px;border:0;background:linear-gradient(#ffe27a,#ffb13b);color:#2a1600;font:800 17px "Noto Sans KR",sans-serif;cursor:pointer;box-shadow:0 0 16px #ffc14d66;transition:filter .15s,transform .15s}
#gs .gsGo:hover{filter:brightness(1.08)}
#gs .gsGo:active{transform:translateY(1px)}
#gs .gsGo[aria-disabled=true]{background:#231d2a;color:#a99f92;border:1px dashed #6b6072;box-shadow:none;cursor:not-allowed;filter:none;transform:none}
#gs .gsWhy{margin:0;padding:8px 12px;border-radius:8px;background:#3a2a1466;border-left:4px solid #c9952e;font-size:15px;color:#f3e3c4}
#gs .gsGo2{min-height:48px;padding:0 16px;border-radius:12px;border:1px solid #8a6a3c;background:#2a1a0e;color:#f7efe0;font:700 16px "Noto Sans KR",sans-serif;cursor:pointer;transition:background .15s}
#gs .gsGo2:hover{background:#4a2e16}
#gs .gsGo2:active{background:#5a3a1c}
#gs .gsDNote{margin:0;font-size:14px;line-height:1.5;color:#b9a98f}
#gs .gsShade{display:none}
#gs .gsRow.on{background:color-mix(in srgb,#ff4fa0 12%,#120d16);border-color:#ff4fa0;box-shadow:0 0 0 1px #ff4fa0,0 0 16px #ff4fa055}
#gs .gsMeta{display:flex;flex-direction:column;min-width:0}
#gs .gsYr{font-weight:800;font-size:16px;color:#ffd34d;letter-spacing:.5px;white-space:nowrap}
#gs .gsYr small{font-weight:600;font-size:15px;color:#a8977f;margin-left:4px}
#gs .gsRm{font-size:15px;color:#d9c8b2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#gs .gsNm{min-width:0}
#gs .gsNm b{display:block;font-size:17px;font-weight:700;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#gs .gsNm small{display:block;font-size:15px;color:#bfae98;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#gs mark{background:none;color:#ffd34d;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:3px}
#gs .gsTags{display:flex;align-items:center;gap:6px;justify-content:flex-end;flex-wrap:wrap;max-width:260px}
#gs .gsSt,#gs .gsTg{display:inline-block;font-style:normal;font-weight:700;font-size:15px;line-height:1;padding:7px 10px;border-radius:8px;white-space:nowrap}
#gs .gsSt.run{background:#16492a;color:#9dffc0;border:1px solid #3fcf7a}
#gs .gsSt.port{background:#3e2c08;color:#ffd98a;border:1px solid #c9952e}
#gs .gsSt.run,#gs .gsSt.port{cursor:pointer}
#gs .gsSt.run:hover{background:#1f6a3b;color:#fff}
#gs .gsSt.port:hover{background:#5a400c;color:#fff}
#gs .gsSt.vid{background:transparent;color:#bcd6ff;border:1px solid #5a7fc4}
#gs .gsSt.info{background:transparent;color:#cfc3b3;border:1px dashed #8d7c6a}
#gs .gsSt.fix{background:repeating-linear-gradient(135deg,#3a1414 0 8px,#2a0f0f 8px 16px);color:#ffb0a0;border:1px solid #c45a4a}
#gs .gsTg{font-weight:600;padding:6px 8px;background:#ffffff10;color:#e9dcc8;border:1px solid #ffffff24}
#gs .gsMsg{padding:22px 10px;color:#e0d2bf}
#gs .gsMsg h3{margin:0 0 6px;font-size:18px;color:#fff}
#gs .gsMsg p{margin:0 0 12px}
#gs .gsSec{margin:16px 0 8px;font-weight:700;color:#e9cf8a;font-size:15px;letter-spacing:.5px}
#gs .gsChips{display:flex;gap:8px;flex-wrap:wrap}
#gs .gsChip{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 14px;border-radius:999px;border:1px solid #5a4636;background:#1d1520;color:#f7efe0;font:600 15px "Noto Sans KR",sans-serif;cursor:pointer;white-space:nowrap}
#gs .gsChip:hover{border-color:var(--c,#ffd34d);background:color-mix(in srgb,var(--c,#ffd34d) 14%,#1d1520)}
#gs .gsChip i{width:10px;height:10px;border-radius:50%;background:var(--c,#ffd34d);flex:none}
#gs .gsChip small{color:#a8977f;font-size:15px}
#gs .gsBtn{min-height:44px;padding:0 18px;border-radius:999px;border:0;background:linear-gradient(#ffe27a,#ffb13b);color:#2a1600;font:800 15px "Noto Sans KR",sans-serif;cursor:pointer;box-shadow:0 0 14px #ffc14d66}
#gs .gsMore{padding:12px 4px;text-align:center}
#gs .gsMore button{min-height:44px;padding:0 18px;border-radius:999px;border:1px solid #6b4a2c;background:#2a1a0e;color:#f7efe0;font:700 15px "Noto Sans KR",sans-serif;cursor:pointer}
#gs .gsFoot{flex:none;display:flex;gap:14px;flex-wrap:wrap;align-items:center;padding:10px 16px;border-top:1px solid #ffffff14;color:#bfae98;font-size:15px}
#gs .gsFoot kbd{display:inline-block;min-width:22px;padding:2px 6px;border-radius:6px;border:1px solid #6b4a2c;border-bottom-width:3px;background:#2a1a0e;color:#ffd34d;font:700 14px "Noto Sans KR",sans-serif;text-align:center}
#gs .gsSpin{display:inline-block;width:18px;height:18px;margin-right:8px;vertical-align:-3px;border-radius:50%;border:3px solid #ffd34d44;border-top-color:#ffd34d;animation:gsSpin .8s linear infinite}
@keyframes gsSpin{to{transform:rotate(360deg)}}
#gs .gsSr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
#gs :focus{outline:none}
#gs :focus-visible{outline:3px solid #ffd34d;outline-offset:2px}
#gs .gsQ input:focus-visible{outline:none}
#gs .gsSel:focus-within{outline:3px solid #ffd34d;outline-offset:2px}
#gs .gsSel select:focus-visible{outline:none}
html.touch #gs .kbd-only{display:none}
/* --gsVH 가 이미 키보드만큼 줄었으면 그만큼은 빼고 남은 것만 비운다 — 두 번 빼서 태블릿 앱의 상자가 3px 로 사라졌다(QA 24회차 P1). 보이는 창(visualViewport)이 안 줄어드는 웹뷰에서는 전부 비운다 */
html.kb-on #gs{padding-bottom:calc(max(0px,var(--kb,0px) - 100vh + var(--gsVH,100vh)) + 8px)}
@media (max-width:900px){
  #gs .gsDet{position:absolute;left:0;right:0;bottom:0;z-index:3;width:auto;max-height:88%;border-left:0;border-top:2px solid #6b4a2c;border-radius:16px 16px 0 0;
    padding:14px 16px calc(16px + env(safe-area-inset-bottom,0px));box-shadow:0 -12px 40px #000c}
  #gs .gsDet:not(.open){display:none}
  #gs .gsDet.open{animation:gsUp .2s ease-out}
  #gs .gsDX{display:block}
  #gs .gsDTh{height:132px}
  #gs .gsShade.open{display:block;position:absolute;inset:0;z-index:2;background:#000a}
}
@keyframes gsUp{from{transform:translateY(24px);opacity:0}}
@media (max-width:768px){
  #gs,#gs.show{padding:0 0 var(--gsGap,0px)}
  #gs .gsBox{max-height:none;border-radius:0;border:0}
  #gs .gsHead{padding:10px 12px 8px;gap:8px}
  #gs h2{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
  #gs .gsF{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:0 -12px;padding:2px 12px 4px;-webkit-overflow-scrolling:touch;scroll-padding:0 12px}
  #gs .gsF::-webkit-scrollbar{display:none}
  #gs .gsF>*{flex:none}
  #gs .gsSel select{max-width:56vw}
  #gs .gsSum{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}
  #gs .gsSum::-webkit-scrollbar{display:none}
  #gs .gsPick{flex-wrap:nowrap}
  #gs .gsBody{padding:4px 6px 12px}
  #gs .gsRow{grid-template-columns:56px minmax(0,1fr) auto;grid-template-areas:"th nm nm" "th meta tags";gap:4px 10px;padding:8px 10px 8px 16px}
  #gs .gsTh{grid-area:th}
  #gs .gsNm{grid-area:nm}#gs .gsMeta{grid-area:meta;flex-direction:row;gap:8px;align-items:baseline}#gs .gsTags{grid-area:tags;max-width:none}
  #gs .gsRm{min-width:0}
  #gs .gsFoot{display:none}
}
/* 상자가 낮을 때(QA P3-33: 화면 키보드가 올라온 태블릿 · 가로로 든 휴대폰) — 머리가 창을 다 차지해 결과가 한 줄도 안 보이던 것.
   제목은 화면 읽기에만 남기고, 편수와 좁혀 찾기를 한 줄로(옆으로 밀기), 결과 줄을 낮게. 고른 필터는 고르기 칸이 노랗게 보이므로 따로 안 적는다. 붙이고 떼는 것은 lowFit() */
#gs.gsLow{padding-top:6px}
#gs.gsLow .gsHead{flex-flow:row wrap;align-items:center;padding:6px 10px;gap:6px 10px}
#gs.gsLow .gsTop{flex:0 0 100%}
#gs.gsLow h2{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
#gs.gsLow .gsSum{flex:none;flex-wrap:nowrap}
#gs.gsLow .gsPick,#gs.gsLow .gsFoot{display:none}
#gs.gsLow .gsF{order:1;flex:1 1 0;min-width:0;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:0;padding:2px;-webkit-overflow-scrolling:touch}
#gs.gsLow .gsF::-webkit-scrollbar{display:none}
#gs.gsLow .gsF>*{flex:none}
#gs.gsLow .gsBody{padding:4px 8px 8px}
#gs.gsLow .gsRow{min-height:56px;padding-top:4px;padding-bottom:4px}
#gs.gsLow .gsTh{width:46px;height:46px}
/* 더 낮으면(가로 휴대폰 + 키보드) 글자를 치는 동안은 찾기 칸과 결과만 */
#gs.gsTiny .gsTop:focus-within~*{display:none}
@media (max-width:768px){#gs.gsLow{padding-top:0}}
#gs.show{animation:gsFade .16s ease-out}
#gs.show .gsBox{animation:gsRise .22s cubic-bezier(.2,.9,.25,1)}
@keyframes gsFade{from{opacity:0}}
@keyframes gsRise{from{opacity:0;transform:translateY(12px) scale(.985)}}
@media (prefers-reduced-motion:reduce){#gs.show,#gs.show .gsBox,#gs .gsDet.open{animation:none}#gs .gsGo,#gs .gsGo2{transition:none}#gs .gsSpin{animation:none;border-top-color:#ffd34d88}}
@media (forced-colors:active){#gs .gsRow.on{outline:3px solid Highlight}#gs .gsSel.on,#gs .gsTog[aria-pressed=true]{outline:2px solid Highlight}}`;

  /* ================= 작은 그림 ================= */
  // 그림이 없거나 못 읽을 때 대신 보이는 기종 그림(방 색으로) — 오락실 기계·롬팩 게임기·디스크 게임기·들고 다니는 게임기·컴퓨터
  const svg = d => `<svg viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="${d}"/></svg>`;
  const ICON = {
    arcade: svg("M6 2h12v4h-1v9h2v3h-2v4H7v-4H5v-3h2V6H6zM9 8v5h6V8zM8 16v1h2v-1zM13 16v1h1v-1zM15 16v1h1v-1z"),
    cart: svg("M7 4h10v7H7zM9 6v2h6V6zM2 12h20v8H2zM5 15v2h3v-2zM15 15v2h2v-2zM18 15v2h1v-2z"),
    disc: svg("M12 3a9 9 0 100 18 9 9 0 000-18zM12 9a3 3 0 110 6 3 3 0 010-6zM12 11a1 1 0 100 2 1 1 0 000-2z"),
    hand: svg("M6 2h12v20H6zM8 4v8h8V4zM9 14v2H8v2h1v2h2v-2h1v-2h-1v-2zM14 15v2h2v-2z"),
    pc: svg("M3 3h18v12H3zM5 5v8h14V5zM9 16h6v2H9zM2 19h20v3H2zM4 20v1h12v-1zM18 20v1h2v-1z"),
  };
  const CAT = {arcade: "arcade", kof: "arcade", tekken: "arcade", gnw: "hand", gb: "hand", gbc: "hand", gba: "hand", nds: "hand", psp: "hand", vita: "hand", n3ds: "hand",
    pc98: "pc", apple2: "pc", msx: "pc", dos: "pc", x68k: "pc", fmt: "pc", nes: "cart", sms: "cart", pce: "cart", md: "cart", neogeo: "cart", sfc: "cart", n64: "cart"};
  CAT.sf = "arcade";   // 스트리트 파이터 방(시리즈 방)
  CAT.vf = "arcade";   // 버추어 파이터 방(시리즈 방)
  CAT.garou = "arcade";   // 아랑전설 방(시리즈 방)
  CAT.ultima = "pc";   // 울티마 시리즈 방(컴퓨터 롤플레잉 — 진열장 밖 시리즈 방)
  const iconOf = room => ICON[CAT[room.k] || "disc"];
  CAT.samsho = "arcade";   // 사무라이 쇼다운 방(시리즈 방)
  // 방 키 → 그림 표(원제 → 주소). 0 = 읽는 중, null = 없음. 그 방 줄이 처음 그려질 때 한 번 읽는다(방 페이지 안이면 이미 읽힌 표를 그대로)
  const cv = {};
  function covers(room){
    const k = room.k;
    if (k in cv) return cv[k];
    const arc = k === "arcade", name = arc ? "ARCADE_MARQUEES" : (k === "3do" ? "TDO" : k.toUpperCase()) + "_COVERS";
    if (window[name]) return cv[k] = window[name];
    cv[k] = 0;
    const s = document.createElement("script");
    s.src = BASE + (arc ? "marquees.js" : k + "_covers.js");
    s.onload = () => { cv[k] = window[name] || null; if (cv[k] && isOpen()) fillThumbs(k); };
    s.onerror = () => { cv[k] = null; };
    (document.head || document.documentElement).appendChild(s);
    return 0;
  }
  function thumbUrl(e){
    const t = covers(e.room); if (!t) return "";
    let u = "";
    if (e.room.k === "arcade"){   // 본관: 저장소 안에 담아 둔 마키 그림(index.html mqOf 와 같은 자리)
      const rom = t[e.en], lb = (window.ARCADE_MARQUEES_LB || {})[e.en];
      u = rom ? `img/marquee/mame/${rom}.webp` : lb ? `img/marquee/lb/${String(lb[1]).replace(/\.[^.]+$/, "")}.webp` : "";
    } else { const v = t[e.en]; u = typeof v === "string" ? v : (v && (v.front || v.media)) || ""; }
    return u && !(window.COVER_BAD && window.COVER_BAD.has(u)) ? u : "";
  }
  const imgHtml = u => u ? `<img src="${esc(u)}" alt="" loading="lazy" decoding="async">` : "";
  function fillThumbs(k){
    if (!root) return;
    list.querySelectorAll(`.gsRow[data-rk="${k}"]`).forEach(row => {
      const r = results[+row.dataset.n], th = row.querySelector(".gsTh");
      if (!r || !th || th.querySelector("img")) return;
      th.insertAdjacentHTML("beforeend", imgHtml(thumbUrl(r.e)));
    });
    const r = results[sel]; if (r && r.e.room.k === k) showDetail();
  }

  /* ================= 창 ================= */
  let root = null, box, inp, list, body, msg, more, cnt, pick, reset, det, shade, detBack = null, results = [], shown = 0, sel = -1, lastFocus = null, timer = 0, io = null, downOnBack = false, htmlOverflow = "";
  const $ = s => root.querySelector(s);
  function build(){
    if (root) return;
    if (!document.getElementById("gameSearchCss")){
      const st = document.createElement("style"); st.id = "gameSearchCss"; st.textContent = css; (document.head || document.documentElement).appendChild(st);
    }
    root = document.createElement("div");
    root.id = "gs"; root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-labelledby", "gsTitle");
    root.innerHTML = `<div class="gsBox">
  <div class="gsHead">
    <div class="gsTop"><h2 id="gsTitle">전체 게임 찾기<small>오락실 본관 + 내집 오락실</small></h2>
      <div class="gsQ"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>
        <input id="gsIn" type="search" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="gsList" aria-describedby="gsHelp"
          placeholder="제목·원제·제작사·초성 (ㅅㅍㅁㄹㅇ)" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
        <button type="button" class="gsClr" hidden aria-label="검색어 지우기">지움</button></div>
      <button type="button" class="gsX" aria-label="찾기 창 닫기 (Esc)">✕</button></div>
    <div class="gsF" role="group" aria-label="좁혀 찾기">
      <label class="gsSel" data-k="year"><span>연도</span><select data-f="year" aria-label="연도"></select></label>
      <label class="gsSel" data-k="room"><span>기종</span><select data-f="room" aria-label="기종(방)"></select></label>
      <label class="gsSel" data-k="st"><span>상태</span><select data-f="st" aria-label="실행 상태"></select></label>
      <button type="button" class="gsTog" data-f="kr" aria-pressed="false" title="방 데이터에 한국판·한글판·국산으로 적힌 게임만">한국판·한글판</button>
      <label class="gsSel" data-k="kind" hidden><span>본관</span><select data-f="kind" aria-label="본관 기계 구분"></select></label>
    </div>
    <div class="gsSum"><span class="gsCount" aria-live="polite" aria-atomic="true"></span><span class="gsPick" aria-label="고른 필터"></span><button type="button" class="gsReset" hidden>필터 초기화</button></div>
  </div>
  <div class="gsCols"><div class="gsBody"><div class="gsMsg" hidden></div><ul class="gsList" id="gsList" role="listbox" aria-label="찾은 게임"></ul><div class="gsMore" hidden></div></div>
    <div class="gsShade"></div><aside class="gsDet" id="gsDet" aria-label="고른 게임 자세히" hidden></aside></div>
  <div class="gsFoot kbd-only" id="gsHelp"><span><kbd>↑</kbd> <kbd>↓</kbd> 고르기</span><span><kbd>Enter</kbd> 그 방·그해로 가기</span><span><kbd>Esc</kbd> 닫기</span><span><kbd>Tab</kbd> 필터로</span><span class="gsTip">줄을 누르면 자세히 · 두 번 누르면 바로 가요</span></div>
</div>`;
    document.body.appendChild(root);
    if (typeof ResizeObserver === "function") new ResizeObserver(lowFit).observe($(".gsBox"));   // 앱은 키보드가 떠도 창 크기가 그대로고 --kb 로 상자만 줄어든다(app_back.js) → 상자를 본다
    box = $(".gsBox"); inp = $("#gsIn"); list = $(".gsList"); body = $(".gsBody"); msg = $(".gsMsg"); more = $(".gsMore"); cnt = $(".gsCount"); pick = $(".gsPick"); reset = $(".gsReset"); det = $(".gsDet"); shade = $(".gsShade");
    // 그림을 못 읽으면 지운다 → 밑에 깔린 기종 그림이 보인다
    root.addEventListener("error", e => { const im = e.target; if (im && im.tagName === "IMG" && im.closest(".gsTh,.gsDTh")) im.remove(); }, true);
    root.addEventListener("dblclick", e => { const row = e.target.closest(".gsRow"); if (row) go(results[+row.dataset.n]); });

    inp.addEventListener("input", () => { $(".gsClr").hidden = !inp.value; clearTimeout(timer); timer = setTimeout(run, 140); });
    root.addEventListener("change", e => {
      const s = e.target.closest("select[data-f]"); if (!s) return;
      F[s.dataset.f] = s.value;
      if (s.dataset.f === "room" && !isArcadeRoom()) F.kind = "";
      run();
    });
    root.addEventListener("mousedown", e => { downOnBack = e.target === root; });
    root.addEventListener("click", e => {
      const t = e.target;
      if (t === root){ if (downOnBack) close(); return; }
      if (t.closest(".gsX")) return close();
      if (t.closest(".gsClr")){ inp.value = ""; t.closest(".gsClr").hidden = true; run(); inp.focus(); return; }
      const tog = t.closest(".gsTog"); if (tog){ F.kr = !F.kr; run(); return; }
      if (t.closest(".gsReset") || t.closest("[data-act=reset]")){ F = blank(); run(); inp.focus(); return; }
      if (t.closest("[data-act=retry]")){ start(true); return; }
      const un = t.closest("[data-un]"); if (un){ const k = un.dataset.un; F[k] = k === "kr" ? false : ""; if (k === "room" && !isArcadeRoom()) F.kind = ""; run(); inp.focus(); return; }
      const ch = t.closest("[data-set]");
      if (ch){ const o = JSON.parse(ch.dataset.set); if (o.q != null){ inp.value = o.q; $(".gsClr").hidden = !o.q; } Object.assign(F, o.f || {}); run(); inp.focus(); return; }
      if (t.closest(".gsMore button")){ paint(true); return; }
      if (t === shade || t.closest(".gsDX")){ sheet(false); return; }
      if (t.closest("[data-go]")){ go(results[sel]); return; }
      if (t.closest("[data-mu]")){ goMuseum(results[sel]); return; }
      // 「▶ 바로 실행」「▶ 이식판 실행」 표시는 초록·주황 단추처럼 보여 누르는 사람이 많은데 아무 일도 없었다 → 그 게임으로 간다
      const stb = t.closest(".gsSt.run,.gsSt.port");
      if (stb){ const rw = stb.closest(".gsRow"); if (rw) sel = +rw.dataset.n; go(results[sel]); return; }
      const yb = t.closest("[data-j]");
      if (yb && results[sel]){   // 여러 해에 나온 게임: 어느 해로 갈지
        results[sel].j = +yb.dataset.j;
        const row = list.querySelector(`#gs-o-${sel}`); if (row) row.outerHTML = rowHtml(results[sel], sel, inp.value.trim());
        hilite(false);
        const again = det.querySelector(`[data-j="${yb.dataset.j}"]`); if (again) again.focus({preventScroll: true});
        return;
      }
      // 줄을 누르면 자세히(넓은 화면은 오른쪽 칸에 이미 보임, 좁은 화면은 아래 판)
      const row = t.closest(".gsRow"); if (row){ sel = +row.dataset.n; hilite(false); if (narrow()) sheet(true); }
    });
    if ("IntersectionObserver" in window){
      io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting) && shown < results.length) paint(true); }, {root: body, rootMargin: "300px"});
      io.observe(more);
    }
  }
  const isArcadeRoom = () => IDX && F.room !== "" && IDX.rooms[+F.room] && IDX.rooms[+F.room].k === "arcade";

  /* 화면 키보드가 올라오면 창을 보이는 자리(visualViewport)에 맞춘다 — 검색 칸·결과가 키보드에 덮이지 않게 */
  // 바깥 틀(shell.html) 안이면 길보드 단추·LED 시계가 부모 창에 그려져 이 창의 아래를 덮는다 → 그만큼 창을 올린다(room_nav.js shellGap 과 같은 셈)
  function shellGap(){
    try {
      const P = window.parent; if (P === window || !P.GIL_SHELL) return 0;
      const fb = window.frameElement ? window.frameElement.getBoundingClientRect().bottom : P.innerHeight;
      let top = Infinity;
      for (const id of ["gilPill", "ledClock"]){
        const el = P.document.getElementById(id); if (!el) continue;
        const r = el.getBoundingClientRect(), cs = P.getComputedStyle(el);
        if (r.width && r.height && cs.display !== "none" && cs.visibility !== "hidden") top = Math.min(top, r.top);
      }
      return top === Infinity ? 0 : Math.max(0, Math.ceil(fb - top + 6));
    } catch (e) { return 0; }
  }
  // 휴대폰 브라우저의 화면 키보드는 맨 바깥 창(shell.html)의 visualViewport 만 줄인다 — 이 창은 그 안의 iframe 이라 저절로는 모른다 → 바깥 것을 본다
  const outerVV = () => { try { const P = window.parent; return P !== window && P.GIL_SHELL && P.visualViewport || null; } catch (e) { return null; } };
  function kbHide(){   // 이 창의 아래쪽이 키보드에 가려진 만큼(px). 손가락으로 확대해 보는 중이면 재지 않는다
    try {
      const o = outerVV(); if (!o || Math.abs(o.scale - 1) > .01) return 0;
      const fb = window.frameElement ? window.frameElement.getBoundingClientRect().bottom : window.parent.innerHeight;
      return Math.max(0, Math.round(fb - o.offsetTop - o.height));
    } catch (e) { return 0; }
  }
  function fitVV(){
    if (!root) return;
    const hide = kbHide();
    root.style.setProperty("--gsGap", Math.max(0, shellGap() - hide) + "px");
    const v = window.visualViewport;
    if (!v && !hide){ root.style.removeProperty("--gsVH"); root.style.removeProperty("--gsVT"); return; }
    root.style.setProperty("--gsVH", Math.max(0, Math.round(v ? v.height : innerHeight) - hide) + "px");
    root.style.setProperty("--gsVT", Math.round(v ? v.offsetTop : 0) + "px");
  }
  const vvs = () => [window.visualViewport, outerVV()].filter(Boolean);
  // 상자가 낮으면 머리를 줄인다(css 의 gsLow · gsTiny). 줄이면 위 여백이 줄어 상자가 조금 커지므로, 켜는 높이와 끄는 높이를 달리해 오락가락하지 않게
  function lowFit(){
    if (!isOpen()) return;
    const h = box.offsetHeight; if (!h) return;
    const c = root.classList;
    c.toggle("gsLow", h < (c.contains("gsLow") ? 500 : 440));
    c.toggle("gsTiny", h < (c.contains("gsTiny") ? 250 : 220));
  }

  /* ---- 필터 칸 채우기 ---- */
  function fillSelects(){
    const ys = $("select[data-f=year]"), rs = $("select[data-f=room]"), ss = $("select[data-f=st]"), ks = $("select[data-f=kind]");
    const yrs = IDX.years.filter(y => y > 0);
    let h = `<option value="">모든 해</option><optgroup label="연대">`;
    for (const [d, t] of DECADES) if (yrs.some(y => y >= d && y < d + 10)) h += `<option value="d${d}">${t}</option>`;
    h += `</optgroup><optgroup label="해">` + yrs.map(y => `<option value="${y}">${y}년</option>`).join("") + `</optgroup>`;
    if (IDX.years.includes(0)) h += `<option value="0">연도 미상</option>`;
    // 데이터에 없는 해로 열었으면(open({year})) 그 해도 칸에 넣어 고른 것이 보이게
    if (F.year && F.year[0] !== "d" && !IDX.years.includes(+F.year)) h += `<option value="${esc(F.year)}">${esc(F.year)}년</option>`;
    ys.innerHTML = h;
    // r.f = 본관 대전 격투 코너의 시리즈 방(진열장 게임기 방과 따로 묶는다, 2026-11-25)
    const ar = IDX.rooms.filter(r => r.k === "arcade"), hr = IDX.rooms.filter(r => r.k !== "arcade" && !r.f), fr = IDX.rooms.filter(r => r.f);
    rs.innerHTML = `<option value="">모든 기종 (${IDX.rooms.length}곳)</option>` + ar.map(r => `<option value="${r.i}">${esc(r.n)} · ${fmt(r.cnt)}편</option>`).join("")
      + (fr.length ? `<optgroup label="본관 대전 격투 코너 · 시리즈 방">` + fr.map(r => `<option value="${r.i}">${esc(r.n)} · ${fmt(r.cnt)}편</option>`).join("") + `</optgroup>` : "")
      + `<optgroup label="내집 오락실 · 나온 해 차례">` + hr.map(r => `<option value="${r.i}">${esc(r.n)} · ${fmt(r.cnt)}편</option>`).join("") + `</optgroup>`;
    // 데이터에 실제로 있는 상태만
    ss.innerHTML = ST_FILTER.filter(([k]) => k === "" || k === "play" ? IDX.stCnt[0] + IDX.stCnt[1] > 0 : IDX.stCnt[+k] > 0)
      .map(([k, t]) => `<option value="${k}">${t}${k !== "" && k !== "play" ? ` · ${fmt(IDX.stCnt[+k])}편` : ""}</option>`).join("");
    ks.innerHTML = `<option value="">모든 기계</option>` + ["A", "C", "B"].map(k => `<option value="${k}">${KIND[k]}</option>`).join("");
    $(".gsTog").hidden = !IDX.kr;
  }
  function syncFilters(){
    const set = (k, v) => { const s = $(`select[data-f=${k}]`); if (s.value !== v) s.value = v; if (s.value !== v){ F[k] = s.value; } s.closest(".gsSel").classList.toggle("on", !!s.value); };
    set("year", F.year); set("room", F.room); set("st", F.st);
    const kw = $(".gsSel[data-k=kind]"); kw.hidden = !isArcadeRoom(); set("kind", F.kind);
    $(".gsTog").setAttribute("aria-pressed", F.kr ? "true" : "false");
    // 고른 필터(누르면 풀림)
    const p = [];
    if (F.year) p.push(["year", yearName(F.year)]);
    if (F.room !== "") p.push(["room", IDX.rooms[+F.room].n]);
    if (F.st){ const t = ST_FILTER.find(x => x[0] === F.st); p.push(["st", t ? t[1].replace(/\(.*\)/, "").trim() : F.st]); }
    if (F.kr) p.push(["kr", "한국판·한글판"]);
    if (F.kind) p.push(["kind", "본관 " + KIND[F.kind]]);
    pick.innerHTML = p.map(([k, t]) => `<button type="button" data-un="${k}" aria-label="${esc(t)} 필터 풀기">${esc(t)}</button>`).join("");
    reset.hidden = !p.length;
  }
  const yearName = v => !v ? "모든 해" : v[0] === "d" ? v.slice(1) + "년대" : v === "0" ? "연도 미상" : v + "년";

  /* ---- 결과 ---- */
  function run(){
    clearTimeout(timer); timer = 0;
    if (!IDX) return;
    syncFilters();
    const q = inp.value.trim();
    msg.hidden = true; msg.innerHTML = "";
    if (!q && !active(F)){ results = []; list.innerHTML = ""; shown = 0; sel = -1; more.hidden = true; showDetail(); emptyState(); return; }
    results = search(q, F);
    shown = 0; sel = results.length ? 0 : -1; list.innerHTML = ""; body.scrollTop = 0;
    if (!results.length) noResult(q);
    else cnt.innerHTML = `<b>${fmt(results.length)}</b>편 찾았어요`;
    paint(false);
  }
  function emptyState(){
    cnt.innerHTML = `모두 <b>${fmt(IDX.games.length)}</b>편 · ${IDX.rooms.length}곳`;
    const dec = DECADES.map(([d, t]) => { const n = IDX.games.filter(e => e.ys.some(y => y >= d && y < d + 10)).length; return n ? `<button type="button" class="gsChip" data-set='${esc(JSON.stringify({f: {year: "d" + d}}))}'>${t} <small>${fmt(n)}편</small></button>` : ""; }).join("");
    const chip = r => `<button type="button" class="gsChip" style="--c:${esc(r.c)}" data-set='${esc(JSON.stringify({f: {room: String(r.i), kind: ""}}))}'><i></i>${esc(r.n)} <small>${fmt(r.cnt)}</small></button>`;
    const rooms = IDX.rooms.filter(r => !r.f && !r.s).map(chip).join(""), fights = IDX.rooms.filter(r => r.f).map(chip).join(""), series = IDX.rooms.filter(r => r.s).map(chip).join("");
    const arc = IDX.rooms.find(r => r.k === "arcade");
    const ex = [["ㅅㅌㄹㅌ", "초성"], ["마리오", "한글 제목"], ["Gradius", "원제"], ["코나미", "제작사"]]
      .map(([q, t]) => `<button type="button" class="gsChip" data-set='${esc(JSON.stringify({q}))}'>${esc(q)} <small>${t}</small></button>`).join("");
    const quick = (IDX.stCnt[0] + IDX.stCnt[1] ? `<button type="button" class="gsChip" style="--c:#3fcf7a" data-set='${esc(JSON.stringify({f: {st: "play"}}))}'><i></i>▶ 바로 실행되는 것 <small>${fmt(IDX.stCnt[0] + IDX.stCnt[1])}편</small></button>` : "")
      + (arc ? `<button type="button" class="gsChip" style="--c:${esc(arc.c)}" data-set='${esc(JSON.stringify({f: {room: String(arc.i), kind: "A"}}))}'><i></i>본관 해마다 TOP 10</button>` : "")
      + (IDX.kr ? `<button type="button" class="gsChip" style="--c:#5fb4ff" data-set='${esc(JSON.stringify({f: {kr: true}}))}'><i></i>한국판·한글판 <small>${fmt(IDX.kr)}편</small></button>` : "");
    msg.hidden = false;
    msg.innerHTML = `<h3>무슨 게임을 찾을까요?</h3><p>한글 제목·원제·제작사로 찾아요. 띄어쓰기·대소문자는 몰라도 되고, 첫소리(ㅅㅍㅁㄹㅇ)만 쳐도 돼요.
      고르면 그 게임이 있는 방의 그해로 데려가요.</p>
      <div class="gsSec">이렇게 쳐 보세요</div><div class="gsChips">${ex}</div>
      <div class="gsSec">바로 고르기</div><div class="gsChips">${quick}</div>
      <div class="gsSec">연대로</div><div class="gsChips">${dec}</div>
      ${fights ? `<div class="gsSec">⚔ 대전 격투 코너 <small style="font-weight:500;color:#a8977f">· 격투 시리즈 방</small></div><div class="gsChips">${fights}</div>` : ""}
      ${series ? `<div class="gsSec">📜 시리즈 방 <small style="font-weight:500;color:#a8977f">· 한 시리즈를 해마다</small></div><div class="gsChips">${series}</div>` : ""}
      <div class="gsSec">기종으로 <small style="font-weight:500;color:#a8977f">· 나온 해 차례</small></div><div class="gsChips">${rooms}</div>`;
    inp.setAttribute("aria-expanded", "false"); inp.removeAttribute("aria-activedescendant");
  }
  function noResult(q){
    cnt.innerHTML = `찾은 게임 <b>0</b>편`;
    const names = {year: "연도", room: "기종", st: "상태", kr: "한국판·한글판", kind: "본관 구분"};
    const tries = [];
    for (const k of Object.keys(names)){
      if (k === "kr" ? !F.kr : !F[k]) continue;
      const g = {...F, [k]: k === "kr" ? false : ""}; if (k === "room") g.kind = "";
      const n = search(q, g).length;
      if (n) tries.push(`<button type="button" class="gsChip" data-un="${k}">「${esc(k === "year" ? yearName(F.year) : k === "room" ? IDX.rooms[+F.room].n : names[k])}」 풀기 <small>→ ${fmt(n)}편</small></button>`);
    }
    const all = active(F) ? search(q, blank()).length : 0;
    msg.hidden = false;
    msg.innerHTML = `<h3>${q ? `「${esc(q)}」에 맞는 게임이 없어요` : "이 조건에 맞는 게임이 없어요"}</h3>
      <p>${active(F) ? (all ? `필터를 모두 풀면 <b>${fmt(all)}편</b>이 있어요.` + (tries.length ? " 하나만 풀어 봐도 돼요." : "") : q ? "필터를 풀어도 없어요. 제목을 조금만 쳐 보거나(「스트리트」), 원제(Street Fighter)·첫소리(ㅅㅌㄹㅌ)로 찾아 보세요." : "고른 필터를 하나씩 풀어 보세요.")
        : "제목을 조금만 쳐 보거나(「스트리트」), 원제(Street Fighter)·첫소리(ㅅㅌㄹㅌ)·제작사로 찾아 보세요."}</p>
      ${tries.length ? `<div class="gsChips" style="margin-bottom:12px">${tries.join("")}</div>` : ""}
      ${active(F) ? `<button type="button" class="gsBtn" data-act="reset">필터 지우기</button>` : ""}`;
  }
  function hl(text, q){
    const t = String(text || ""); if (!q) return esc(t);
    const i = t.toLowerCase().indexOf(q.toLowerCase());
    return i < 0 ? esc(t) : esc(t.slice(0, i)) + "<mark>" + esc(t.slice(i, i + q.length)) + "</mark>" + esc(t.slice(i + q.length));
  }
  function rowHtml(r, n, q){
    const e = r.e, y = e.ys[r.j], st = ST[e.st] || ST[3];
    const extra = e.ys.length > 1 ? `<small>외 ${e.ys.length - 1}해</small>` : "";
    const tags = [];
    if (e.room.k === "arcade"){ const k = e.kinds[r.j]; if (k === "A" && e.rank[r.j]) tags.push(`그해 ${e.rank[r.j]}위`); else if (k === "C") tags.push("지난해 단골"); }
    if (e.fl.includes("h")) tags.push(e.room.han || "한글판"); else if (e.fl.includes("k")) tags.push(e.room.kr || "한국판");
    const lab = `${e.ko}${e.en && e.en !== e.ko ? ", " + e.en : ""}, ${y ? y + "년" : "연도 미상"}, ${e.room.n}${e.mk ? ", " + e.mk : ""}, ${st.t}`;
    return `<li class="gsRow" role="option" id="gs-o-${n}" data-n="${n}" data-rk="${esc(e.room.k)}" aria-selected="false" style="--c:${esc(e.room.c)}" aria-label="${esc(lab)}">
      <span class="gsTh" aria-hidden="true">${iconOf(e.room)}${imgHtml(thumbUrl(e))}</span>
      <span class="gsMeta"><b class="gsYr">${y ? y : "연도 미상"}${extra}</b><span class="gsRm">${esc(e.room.n)}</span></span>
      <span class="gsNm"><b>${hl(e.ko, q)}</b><small>${e.en && e.en !== e.ko ? hl(e.en, q) : ""}${e.mk ? (e.en && e.en !== e.ko ? " · " : "") + hl(e.mk, q) : ""}</small></span>
      <span class="gsTags"><em class="gsSt ${st.cls}" title="${esc(st.d)}">${esc(st.t)}</em>${tags.map(t => `<i class="gsTg">${esc(t)}</i>`).join("")}</span></li>`;
  }
  function paint(append){
    const q = inp.value.trim();
    const from = append ? shown : 0, to = Math.min(results.length, from + PAGE_N);
    if (to > from){
      let h = ""; for (let n = from; n < to; n++) h += rowHtml(results[n], n, q);
      list.insertAdjacentHTML("beforeend", h);
      shown = to;
    }
    const left = results.length - shown;
    more.hidden = left <= 0;
    more.innerHTML = left > 0 ? `<button type="button">${fmt(Math.min(left, PAGE_N))}편 더 보기 <small>(남은 ${fmt(left)}편)</small></button>` : "";
    inp.setAttribute("aria-expanded", results.length ? "true" : "false");
    if (!append) hilite(false);
  }
  function hilite(scroll){
    const old = list.querySelector(".gsRow.on"); if (old){ old.classList.remove("on"); old.setAttribute("aria-selected", "false"); }
    if (sel < 0 || !results.length){ inp.removeAttribute("aria-activedescendant"); showDetail(); return; }
    while (sel >= shown && shown < results.length) paint(true);
    showDetail();
    const el = list.querySelector(`#gs-o-${sel}`); if (!el) return;
    el.classList.add("on"); el.setAttribute("aria-selected", "true");
    inp.setAttribute("aria-activedescendant", el.id);
    if (scroll) el.scrollIntoView({block: "nearest"});
  }

  /* ---- 자세히: 정보(제목·해·제작사·기종) → 상태 → 큰 단추 하나 → 작은 단추 ---- */
  const narrow = () => !!(window.matchMedia && matchMedia("(max-width:900px)").matches);
  const WHY = {2: "브라우저 실행 미지원 — 이 게임은 플레이 영상만 볼 수 있어요.", 3: "브라우저 실행 미지원 — 실행판도 영상도 없어 정보만 있어요.", 4: "수리 중 — 지금은 실행이 안 돼요."};
  function showDetail(){
    if (!det) return;
    const r = results[sel];
    if (!r){ det.hidden = true; det.innerHTML = ""; sheet(false); return; }
    const e = r.e, st = ST[e.st] || ST[3], y = e.ys[r.j], arc = e.room.k === "arcade", out = e.fl.includes("x");
    const yName = y ? y + "년" : "연도 미상";
    const years = e.ys.length > 1
      ? `<span class="gsYrs" role="group" aria-label="갈 해 고르기">${e.ys.map((v, j) => `<button type="button" data-j="${j}" aria-pressed="${j === r.j}">${v || "미상"}${arc && e.kinds[j] === "A" && e.rank[j] ? `<small>${e.rank[j]}위</small>` : ""}</button>`).join("")}</span>`
      : esc(yName) + (arc && e.kinds[0] === "A" && e.rank[0] ? ` <small>· 그해 ${e.rank[0]}위</small>` : "");
    const tags = [`<em class="gsSt ${st.cls}">${esc(st.t)}</em>`];
    if (e.fl.includes("v") && e.st !== 2) tags.push(`<i class="gsTg">영상 있음</i>`);
    if (e.fl.includes("h")) tags.push(`<i class="gsTg">${esc(e.room.han || "한글판")}</i>`); else if (e.fl.includes("k")) tags.push(`<i class="gsTg">${esc(e.room.kr || "한국판")}</i>`);
    const where = `${esc(e.room.n)}${y ? " " + y + "년" : ""}`;
    let cta;
    if (e.st <= 1) cta = `<button type="button" class="gsGo" data-go>▶ 게임 실행하러 가기</button>
      <p class="gsDNote">${where}${arc ? " 오락실의 그 기계 앞" : "의 그 게임"}으로 데려가요. 거기 쪽지의 실행 단추를 누르면 바로 시작해요${e.st === 1 ? "(원판 대신 이식판·다른 기종 판)" : ""}.${e.fl.includes("v") ? " 플레이 영상도 틀어져 있어요." : ""}</p>`;
    else cta = `<button type="button" class="gsGo" aria-disabled="true" aria-describedby="gsWhy">▶ 게임 실행하기</button>
      <p class="gsWhy" id="gsWhy">${WHY[e.st] || WHY[3]}</p>
      <button type="button" class="gsGo2" data-go>${e.st === 2 ? "📺 플레이 영상 보러 가기" : e.st === 4 ? (out ? "🔧 수리 중 코너 보기" : "그해 오락실로 가기") : "ℹ️ 게임 정보 보러 가기"}</button>`;
    if (!arc && !out) cta += `<button type="button" class="gsGo2" data-mu>🏛 ${esc(e.room.n)} 박물관 보기</button>`;
    det.hidden = false;
    det.style.setProperty("--c", e.room.c);
    det.innerHTML = `<div class="gsDTh" aria-hidden="true">${iconOf(e.room)}${imgHtml(thumbUrl(e))}</div>
      <div class="gsDHd"><div><h3 id="gsDT">${esc(e.ko)}</h3>${e.en && e.en !== e.ko ? `<p class="gsDEn">${esc(e.en)}</p>` : ""}</div>
        <button type="button" class="gsDX" aria-label="자세히 닫기">✕</button></div>
      <dl class="gsDl"><dt>나온 해</dt><dd>${years}</dd>${e.mk ? `<dt>제작사</dt><dd>${esc(e.mk)}</dd>` : ""}
        <dt>기종</dt><dd>${esc(e.room.n)}${e.room.s ? ` <small>· ${esc(e.room.s)}</small>` : ""}</dd></dl>
      <div class="gsDTags">${tags.join("")}</div>
      <div class="gsCta">${cta}</div>
      <p class="gsDNote">게임 설명과 조작법은 ${arc ? "기계 앞" : "방"}에 가면 쪽지에 적혀 있어요.</p>`;
  }
  // 좁은 화면의 아래 판 열기·닫기 — 열면 초점을 판 안으로, 닫으면 있던 자리로
  function sheet(on){
    if (!det) return;
    const was = det.classList.contains("open");
    if (on && det.hidden) return;
    det.classList.toggle("open", on); shade.classList.toggle("open", on);
    if (on){
      det.setAttribute("role", "dialog"); det.setAttribute("aria-modal", "true"); det.setAttribute("aria-labelledby", "gsDT");
      if (!was) detBack = document.activeElement;
      det.scrollTop = 0;
      const f = det.querySelector(".gsGo:not([aria-disabled=true])") || det.querySelector(".gsDX"); if (f) f.focus({preventScroll: true});
    } else {
      det.removeAttribute("role"); det.removeAttribute("aria-modal"); det.removeAttribute("aria-labelledby");
      if (was && detBack && detBack.isConnected && root.contains(detBack) && isOpen()) try { detBack.focus({preventScroll: true}); } catch (e) {}
      detBack = null;
    }
  }
  const sheetOpen = () => !!(det && det.classList.contains("open") && narrow());
  function goMuseum(r){
    if (!r) return;
    const page = r.e.room.p;
    close(true);
    if (page.toLowerCase() === here()){ const b = document.getElementById("museumBtn"); if (b) b.click(); return; }
    try { sessionStorage.setItem("arcade.museum", page); } catch (err) {}
    location.href = page;
  }

  /* ---- 가기 ---- */
  function go(r){
    if (!r) return;
    const e = r.e, year = e.ys[r.j] || 0, page = e.room.p, en = e.en;
    if (e.fl.includes("x")){ close(true); location.href = "repair.html"; return; }   // 방에서 빠진 수리 중 게임
    const cur = here();
    if (page.toLowerCase() === cur && typeof window.ArcadeGoto === "function"){
      try { window.ArcadeGoto({year, en}); } catch (err) { console.warn("ArcadeGoto", err); }
      close();
      return;
    }
    try { sessionStorage.setItem(KEY, JSON.stringify({page, year, en})); } catch (err) {}
    const url = page + (year ? "#" + year : "");
    close(true);
    if (page.toLowerCase() === cur){ location.hash = year ? String(year) : ""; location.reload(); }   // 같은 페이지는 #해 만 바뀌어 다시 읽지 않으므로
    else location.href = url;   // 바깥 틀(shell) 안이면 이 iframe 이 옮겨 가고 틀이 주소를 따라간다(room_nav·shelf 와 같은 방식)
  }

  /* ---- 열기·닫기 ---- */
  function start(force){
    msg.hidden = false; list.innerHTML = ""; more.hidden = true; results = [];
    msg.innerHTML = `<h3><span class="gsSpin" aria-hidden="true"></span>게임 목록을 펼치는 중…</h3><p>오락실 본관과 방 32곳의 목록을 읽고 있어요.</p>`;
    cnt.textContent = "목록을 읽는 중";
    load(force).then(() => { if (!isOpen()) return; applyRoom(); fillSelects(); run(); }).catch(() => {
      if (!isOpen()) return;
      cnt.textContent = "목록을 읽지 못했어요";
      msg.innerHTML = `<h3>게임 목록을 읽지 못했어요</h3><p>${loadErr === "time" ? "목록을 받는 데 너무 오래 걸렸어요." : loadErr === "bad" ? "목록 파일(search_index.js)이 비었거나 깨져 있어요." : "목록 파일(search_index.js)을 받지 못했어요."}
        인터넷·앱 연결을 확인하고 다시 시도해 주세요. 방을 옮기는 건 「⇄ 다른 방」으로도 할 수 있어요.</p><button type="button" class="gsBtn" data-act="retry">다시 시도</button>`;
      const b = msg.querySelector("[data-act=retry]"); if (b) b.focus();
    });
  }
  function open(opts){
    build();
    const o = opts || {};
    if (!isOpen()) lastFocus = document.activeElement;
    F = blank();
    if (o.year != null && o.year !== "" && !isNaN(+o.year)) F.year = String(+o.year);
    inp.value = o.q != null ? String(o.q) : "";
    $(".gsClr").hidden = !inp.value;
    root._wantRoom = o.room ? String(o.room).split("#")[0].split("?")[0].split("/").pop().toLowerCase() : "";
    root.classList.add("show");
    htmlOverflow = document.documentElement.style.overflow; document.documentElement.style.overflow = "hidden";
    fitVV(); lowFit();
    for (const v of vvs()){ v.addEventListener("resize", fitVV); v.addEventListener("scroll", fitVV); }
    try { window.focus(); } catch (e) {}   // 바깥 틀에서 눌렀어도 글자가 이 페이지로 오게
    inp.focus({preventScroll: true});
    if (IDX){ applyRoom(); fillSelects(); run(); }
    else start(false);
  }
  function applyRoom(){
    const w = root._wantRoom; if (!w || !IDX) return;
    const r = IDX.rooms.find(x => x.p.toLowerCase() === w); if (r) F.room = String(r.i);
    root._wantRoom = "";
  }
  function close(leaving){
    if (!isOpen()) return false;
    root.classList.remove("show");
    if (det){ det.classList.remove("open"); shade.classList.remove("open"); detBack = null; }
    clearTimeout(timer);
    document.documentElement.style.overflow = htmlOverflow;
    for (const v of vvs()){ v.removeEventListener("resize", fitVV); v.removeEventListener("scroll", fitVV); }
    if (leaving !== true && lastFocus && lastFocus.focus && lastFocus !== document.body && lastFocus.isConnected) try { lastFocus.focus({preventScroll: true}); } catch (e) {}
    return true;
  }
  const isOpen = () => !!(root && root.classList.contains("show"));

  /* ---- 키보드 ---- 창이 열려 있으면 페이지의 키(←→ 해 바꾸기·R 다른 방 …)로 새지 않게 맨 앞(window 잡는 단계)에서 받는다 */
  addEventListener("keydown", e => {
    if (!isOpen()) return;
    e.stopPropagation();
    const a = document.activeElement, inQ = a === inp, inSel = a && a.tagName === "SELECT";
    if (e.key === "Escape"){ e.preventDefault(); if (sheetOpen()) sheet(false); else close(); return; }
    if (e.key === "Tab"){
      const so = sheetOpen();   // 아래 판이 열려 있으면 그 안에서만 돈다
      const f = [...(so ? det : box).querySelectorAll("input,select,button,[tabindex]:not([tabindex='-1'])")].filter(x => !x.disabled && x.offsetParent !== null && !x.closest("[hidden]"));
      if (!f.length) return;
      const i = f.indexOf(a);
      if (e.shiftKey && i <= 0){ e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && (i === f.length - 1 || i < 0)){ e.preventDefault(); f[0].focus(); }
      return;
    }
    if (inSel) return;   // 고르기 칸은 제 화살표 그대로
    if (sheetOpen()) return;   // 아래 판이 열려 있으면 그 단추들만
    if ((e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "PageDown" || e.key === "PageUp") && results.length && (inQ || !a || a === document.body || box.contains(a))){
      e.preventDefault();
      if (timer) run();
      const step = e.key === "PageDown" ? 8 : e.key === "PageUp" ? -8 : e.key === "ArrowDown" ? 1 : -1;
      sel = Math.max(0, Math.min(results.length - 1, (sel < 0 ? -1 : sel) + step));
      if (!inQ) inp.focus({preventScroll: true});
      hilite(true);
      return;
    }
    if (e.key === "Enter" && inQ && !e.isComposing && e.keyCode !== 229){
      e.preventDefault();
      if (timer) run();
      if (results.length) go(results[Math.max(0, sel)]);
      return;
    }
    // 단추 위에서 글자를 치면 찾기 칸으로(그 글자도 들어가게)
    if (!inQ && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && e.key !== " ") inp.focus();
  }, true);

  /* ---- [data-game-search] 를 누르면 연다 ---- */
  document.addEventListener("click", e => {
    const t = e.target && e.target.closest && e.target.closest("[data-game-search]");
    if (!t || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const d = t.dataset, o = {};
    if (d.year && !isNaN(+d.year)) o.year = +d.year;
    if (d.room) o.room = d.room;
    if (d.q) o.q = d.q;
    open(o);
  });

  window.GameSearch = {open, close: () => close(), isOpen};
})();
