/* 방 안에서 바로 「다른 방으로」 · 「단축키」 — 내집 오락실 모든 방 공용(2026-11-23)
   예전엔 방을 바꾸려면 「← 오락실」로 입구까지 나가 진열장(서른두 칸)에서 다시 골라야 했다. 이제 방 안에서 곧장 옮긴다.
   · 「⇄ 다른 방」 단추(위 단추줄 「← 오락실」 옆)와 R 키로 연다. Esc·✕·바깥 누르기로 닫는다.
   · 지금 보던 해를 그대로 가지고 간다 — PS2 방 2001년에서 게임큐브를 고르면 게임큐브 방 2001년으로(그 방에 없는 해면 가장 가까운 해).
   · 맨 위 「최근에 간 방」(입구 「▦ 크게 보기」와 같은 기록), 「○○년에 나와 있던 방」, 그리고 모든 방을 연대별로.
   · 찾기 칸: 이름(「게임큐브」)·초성(「ㄱㅇㅋㅂ」)·영문 줄임(ps2·n64·gba)·해(「1995」 — 그해가 있는 방만, 그해로 들어감).
   · ? 키(또는 이 창의 「⌨ 단축키」): 그 방에서 쓸 수 있는 키를 모아 보여 준다(방에 있는 단추만 골라서).
   방 목록은 입구(index.html)의 진열장 링크를 읽어 만든다 — 방이 늘면 진열장에 한 줄 넣는 것으로 여기도 생긴다.
   방 페이지가 따로 부르지 않는다: shell_boot.js 가 방마다 이 파일을 넣는다(입구 index.html 빼고). */
(() => {
  "use strict";
  if (window.RoomNav) return;
  const page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  if (page === "index.html" || page === "shell.html") return;   // 입구에는 「▦ 크게 보기」가 있다
  const $ = s => document.querySelector(s);
  const LS = {
    get(k, d){ try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const RECENT = "arcade.homePick.recent";   // 입구 「▦ 크게 보기」의 「최근에 간 방」과 같이 쓴다
  const CACHE = "arcade.roomNav.v3";   // v2: 대전 격투 코너 묶음(f) 더함 · v3: 시리즈 방 묶음(s, 울티마) 더함
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  const curYear = () => { const y = +location.hash.slice(1); return y >= 1970 && y <= 2030 ? y : 0; };
  const clamp = (y, lo, hi) => Math.min(Math.max(y, lo), hi);
  // 진열장 글에 없는 부르는 이름(영문 줄임·다른 이름) — 찾기에만 쓴다
  const ALIAS = {home: "msx 재믹스 아이큐2000", tdo: "3do 얼라이브", ps1: "ps1 psx 플스 플레이스테이션1", ps2: "ps2 플스2", ps3: "ps3 플스3", psp: "psp",
    tekken: "tekken 철권 namco 남코 격투",
    vita: "vita 비타 psvita", n64: "n64 컴보이64", gb: "gb", gbc: "gbc", gba: "gba", nds: "nds ds", n3ds: "3ds", gc: "gc ngc gamecube", dc: "dc dreamcast",
    sms: "sms 겜보이 마크3", md: "md 제네시스 genesis 슈퍼겜보이", nes: "nes fc 패미컴 컴보이", sfc: "sfc snes 슈퍼컴보이 슈퍼패미컴", pce: "pce 터보그래픽스",
    gnw: "gnw 게임앤워치", x360: "x360 xbox360 엑스박스360", xbox: "xbox", wii: "wii", dos: "dos pc 도스", x68k: "x68k x68000 샤프", fmt: "fmtowns 마티",
    pc98: "pc98 pc9801", apple2: "apple2 appleii 애플2 애플투 애플 iie 2e iigs 2gs 애플2gs 호환기 세운상가", neogeo: "neogeo aes mvs", ngcd: "ngcd neogeocd 네오지오cd", saturn: "saturn 삼성새턴"};
  ALIAS.sf = "sf 스파 스트리트파이터 스트리트 파이터 street fighter 캡콤 capcom";   // 시리즈 방(2026-11-25)
  ALIAS.kof = "kof 킹오파 킹 오브 파이터즈 king of fighters snk 쿄 이오리";   // 시리즈 방(2026-11-25)
  ALIAS.samsho = "samsho 사무라이 스피리츠 사무라이스피리츠 사무라이 쇼다운 사무라이쇼다운 samurai shodown spirits snk";   // 시리즈 방(2026-11-25)
  ALIAS.vf = "vf 버파 버추어파이터 버추어 파이터 virtua fighter 세가 sega am2";   // 시리즈 방(2026-11-25)
  ALIAS.ultima = "ultima 울티마 울티마온라인 언더월드 underworld 아바타 avatar 브리타니아 오리진 origin 리처드개리엇 로드브리티쉬 rpg 롤플레잉";   // 시리즈 방(2026-12-09)
  ALIAS.garou = "garou 아랑전설 아랑 가로우 fatalfury fatal fury 리얼바웃 realbout snk 네오지오시리즈";   // 시리즈 방(2026-11-25)

  /* ---- 방 목록: 입구 진열대 링크 + 색(style 의 --c) + 그 방이 받는 해(data-y="처음-끝") ---- */
  let ROOMS = null, loading = null;
  function parse(html){
    const doc = new DOMParser().parseFromString(html, "text/html");
    const out = [], seen = new Set();
    // 진열장(.homeWall) = 게임기 방, #fightWall = 본관 대전 격투 코너의 시리즈 방(f: true — 「⚔ 대전 코너」 묶음으로 따로)
    doc.querySelectorAll(".homeWall a[href], .fightWall a[href], .seriesWall a[href]").forEach((a, i) => {
      const k = (a.className.match(/(\w+)Go\b/) || [])[1];
      if (!k || seen.has(k)) return; seen.add(k);
      const href = a.getAttribute("href").split("#")[0];
      const em = a.querySelector("small em"), y = +(em && em.textContent) || 0;
      const sm = a.querySelector("small"), sub = sm ? sm.textContent.replace(/^\s*\d{4}\s*/, "").trim() : "";
      const t = a.getAttribute("title") || "", tr = t.match(/(\d{4})\s*[~–-]\s*(\d{4})/);
      const span = (a.dataset.y || "").split("-").map(Number), lo = span[0] || (tr ? +tr[1] : y), hi = span[1] || (tr ? +tr[2] : y);
      out.push({k, href, name: ((a.querySelector("b") || {}).textContent || k).trim(), sub, title: t, y: y || lo, lo, hi,
        from: tr ? +tr[1] : lo, to: tr ? +tr[2] : hi, c: a.style.getPropertyValue("--c").trim() || "#ffd34d", i, f: !!a.closest(".fightWall"), s: !!a.closest(".seriesWall")});
    });
    return out.sort((p, q) => p.y - q.y || p.i - q.i);
  }
  function load(){
    if (ROOMS) return Promise.resolve(ROOMS);
    try { const c = JSON.parse(sessionStorage.getItem(CACHE) || "null"); if (c && c.length) return Promise.resolve(ROOMS = c); } catch (e) {}
    if (!loading) loading = fetch("index.html").then(r => r.ok ? r.text() : Promise.reject(r.status)).then(t => {
      ROOMS = parse(t);
      try { sessionStorage.setItem(CACHE, JSON.stringify(ROOMS)); } catch (e) {}
      return ROOMS;
    }).catch(() => { loading = null; return []; });
    return loading;
  }
  const here = R => R.find(r => r.href.toLowerCase() === page);
  // 들어온 방을 「최근에 간 방」에(진열장·게임 찾기 「○○ 방으로」·박물관 링크 등 어디로 왔든),
  // 마지막으로 보던 방·해는 입구 진열대의 「이어서」(shelf.js)가 쓴다
  const LAST = "arcade.roomNav.last";
  load().then(R => {
    const h = here(R); if (!h) return;
    LS.set(RECENT, [h.k, ...LS.get(RECENT, []).filter(x => x !== h.k)].slice(0, 6));
    // 방은 해를 바꿀 때 history.replaceState 로 #해 만 바꾼다(hashchange 가 없다) → 떠날 때·가려질 때·가끔 다시 적는다
    let was = "";
    const keep = () => {
      const p = LS.get(LAST, null), y = curYear() || (p && p.k === h.k ? p.y : 0), v = h.k + y;
      if (v === was) return; was = v;
      LS.set(LAST, {k: h.k, href: h.href, name: h.name, c: h.c, y, t: Date.now()});
    };
    keep();
    addEventListener("hashchange", keep); addEventListener("pagehide", keep);
    document.addEventListener("visibilitychange", keep); setInterval(keep, 4000);
  });

  /* ---- 찾기: 이름·설명·영문 줄임 / 초성 / 해 ---- */
  const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
  const norm = s => String(s).toLowerCase().replace(/[\s·・&.,'"()\-–~:]/g, "");
  const cho = s => [...s].map(ch => { const n = ch.charCodeAt(0) - 0xAC00; return n >= 0 && n < 11172 ? CHO[Math.floor(n / 588)] : ch; }).join("");
  const isJamo = s => /^[ㄱ-ㅎ]+$/.test(s);
  function match(r, q){
    if (!q) return true;
    const hay = norm(r.name + r.sub + r.title + r.k + " " + (ALIAS[r.k] || ""));
    if (hay.includes(q)) return true;
    return isJamo(q) && cho(norm(r.name + (ALIAS[r.k] || ""))).includes(q);
  }

  /* ---- 창 ---- */
  const css = `
#rn,#rnHelp{position:fixed;inset:0;z-index:2147482200;display:none;align-items:center;justify-content:center;padding:16px 16px 64px;background:#07050bd9;backdrop-filter:blur(3px);
  font-family:"Noto Sans KR","Malgun Gothic",system-ui,sans-serif;color:#f7efe0}
#rn.show,#rnHelp.show{display:flex}
#rn .rnBox,#rnHelp .rnBox{width:min(1040px,100%);max-height:100%;display:flex;flex-direction:column;border-radius:14px;border:2px solid #3a2a1c;
  background:linear-gradient(#1b1520,#0d0a12);box-shadow:0 20px 60px #000c;overflow:hidden}
#rnHelp .rnBox{width:min(520px,100%)}
#rn .rnHead,#rnHelp .rnHead{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:14px 16px 10px;border-bottom:1px solid #ffffff14}
#rn h2,#rnHelp h2{margin:0;font:400 24px/1 "Black Han Sans",sans-serif;color:#fff;text-shadow:0 0 6px #ff4fa0,0 0 16px #ff4fa088;white-space:nowrap}
#rn h2 small{margin-left:8px;font:600 12px "Noto Sans KR",sans-serif;color:#c9b8a6;text-shadow:none}
#rn .rnQ{flex:1 1 220px;min-width:0;padding:8px 12px;border-radius:10px;border:2px solid #6b4a2c;background:#120d16;color:#fff;font:600 15px "Noto Sans KR",sans-serif;outline:none}
#rn .rnQ:focus{border-color:#ffd34d;box-shadow:0 0 0 3px #ffd34d33}
#rn .rnQ::placeholder{color:#8d7c6a}
.rnX{border:1px solid #6b4a2c;background:#2a1a0e;color:#f7efe0;border-radius:10px;padding:6px 12px;font:700 16px "Noto Sans KR",sans-serif;cursor:pointer}
.rnX:hover,.rnX:focus-visible{background:#4a2e16;outline:2px solid #ffd34d}
@media (max-width:699px),(max-height:500px){html.touch .rnX{min-width:44px;min-height:44px}}   /* 휴대폰: 닫기 ✕ 가 38px 이라 손가락에 작았다 */
#rn .rnBody{overflow:auto;padding:2px 16px 16px;overscroll-behavior:contain}
#rn h3{margin:14px 2px 8px;font:700 14px "Noto Sans KR",sans-serif;color:#e9cf8a;letter-spacing:1px;display:flex;align-items:baseline;gap:8px}
#rn h3 small{font-weight:500;color:#9c8b78;letter-spacing:0}
#rn .rnGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}
#rn .rnGrid>a,#rn .rnGrid>div{position:relative;display:grid;grid-template-columns:1fr auto;align-items:center;gap:2px 8px;padding:9px 10px 9px 14px;border-radius:10px;
  text-decoration:none;color:inherit;background:#ffffff08;border:1px solid #ffffff12;transition:background .12s,transform .12s;min-width:0}
#rn .rnGrid>*::before{content:"";position:absolute;left:0;top:8px;bottom:8px;width:5px;border-radius:0 4px 4px 0;background:var(--c,#ffd34d)}
#rn .rnGrid>a:hover,#rn .rnGrid>a:focus-visible{outline:none;transform:translateY(-1px);border-color:var(--c,#ffd34d);
  background:color-mix(in srgb,var(--c,#ffd34d) 16%,#ffffff08);box-shadow:0 0 0 2px color-mix(in srgb,var(--c,#ffd34d) 55%,transparent)}
#rn .rnGrid b{font:400 17px/1.15 "Black Han Sans",sans-serif;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#rn .rnGrid small{grid-column:1;font:500 12px/1.3 "Noto Sans KR",sans-serif;color:#b9a894;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#rn .rnGrid em{grid-row:1/3;grid-column:2;font:10px/1.6 "Press Start 2P",monospace;font-style:normal;color:#ffd34d;text-align:right;white-space:nowrap}
#rn .rnGrid em i{display:block;font:600 11px "Noto Sans KR",sans-serif;font-style:normal;color:#9c8b78}
#rn .rnGrid>.here{opacity:.55;cursor:default}
#rn .rnGrid>.here em{color:#7cff4f;font:700 11px "Noto Sans KR",sans-serif}
#rn .rnEmpty{padding:24px 4px;color:#b9a894;font-size:14px}
#rn .rnFoot,#rnHelp .rnFoot{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 16px;border-top:1px solid #ffffff14;font-size:12px;color:#9c8b78}
#rn .rnFoot a,#rn .rnFoot button{border:1px solid #6b4a2c;background:#2a1a0e;color:#f7efe0;border-radius:999px;padding:6px 14px;font:700 13px "Noto Sans KR",sans-serif;cursor:pointer;text-decoration:none}
#rn .rnFoot a.rnHome{background:#2a4a1e;border-color:#6fbf4a}
#rn .rnFoot a:hover,#rn .rnFoot button:hover,#rn .rnFoot a:focus-visible,#rn .rnFoot button:focus-visible{outline:2px solid #ffd34d}
#rn .rnFoot .kbd-only{margin-left:auto}
#rnHelp dl{margin:0;padding:10px 18px 16px;display:grid;grid-template-columns:auto 1fr;gap:8px 16px;align-items:center;overflow:auto}
#rnHelp dt{text-align:right;white-space:nowrap}
#rnHelp kbd{display:inline-block;min-width:22px;padding:3px 7px;border-radius:6px;border:1px solid #6b4a2c;border-bottom-width:3px;background:#2a1a0e;color:#ffd34d;
  font:700 13px "Noto Sans KR",sans-serif;text-align:center}
#rnHelp dd{margin:0;font-size:14px;color:#f7efe0}
.hud .rnOpen{white-space:nowrap}
.hud>a.out{order:-10}.hud>.rnOpen{order:-10;background:#1e3a4a !important;border-color:#4aa8d8 !important}.hud>.rnOpen:hover{background:#28506a !important}
html.touch #rn .kbd-only,html.touch .rnHelpBtn{display:none}
html.touch #rn .rnFoot a,html.touch #rn .rnFoot button{min-height:44px}   /* 손가락: 아래 줄 단추(입구·찾기·진단 기록)도 44px */
html.kb-on #rn{padding-bottom:calc(var(--kb) + 8px)}
@media (max-width:600px){#rn,#rnHelp{padding:0 0 60px}#rn .rnBox,#rnHelp .rnBox{border-radius:0;height:100%}#rn h2 small{display:none}
  #rn .rnGrid{grid-template-columns:1fr 1fr;gap:6px}#rn .rnQ{flex-basis:100%;order:3}
  #rn .rnGrid>a,#rn .rnGrid>div{grid-template-columns:1fr;padding:8px 8px 8px 12px}
  #rn .rnGrid b{font-size:15px;white-space:normal}
  #rn .rnGrid em{grid-row:auto;grid-column:1;text-align:left;font-size:9px}#rn .rnGrid em i{display:inline;margin-left:6px}}
/* 열릴 때 — 바탕은 살짝 어두워지고 창은 아래에서 떠오르게(0.2초). 움직임 줄이기를 켠 기기는 그냥 나타난다 */
#rn.show,#rnHelp.show{animation:rnFade .16s ease-out}
#rn.show .rnBox,#rnHelp.show .rnBox{animation:rnRise .22s cubic-bezier(.2,.9,.25,1)}
@keyframes rnFade{from{opacity:0}}
@keyframes rnRise{from{opacity:0;transform:translateY(12px) scale(.985)}}
@media (prefers-reduced-motion:reduce){#rn .rnGrid>a{transition:none}#rn.show,#rnHelp.show,#rn.show .rnBox,#rnHelp.show .rnBox{animation:none}}

/* ================= 방 안내 다듬기(모든 방 공용, 2026-11-24) ================= */
/* 위 단추줄: 모양만 봐도 누를 수 있게 · 누르는 동안 · 키보드 초점 */
.hud>a,.hud>button{min-height:40px;display:inline-flex;align-items:center;justify-content:center;gap:4px;line-height:1.1;transition:background-color .12s,border-color .12s,transform .08s}
html.touch .hud>a,html.touch .hud>button{min-height:44px}
.hud>a:hover,.hud>button:hover{border-color:#f2c14e;filter:brightness(1.18)}
.hud>a:active,.hud>button:active{transform:translateY(1px);filter:brightness(.92)}
.hud>a:focus-visible,.hud>button:focus-visible{outline:3px solid #ffe14d !important;outline-offset:2px}
.hud>.rnSearch{order:-10;background:#33245a !important;border-color:#a98be0 !important;color:#fff}
.hud>.rnSearch:hover{background:#45317a !important}
.hud>.rnSearch[aria-busy=true]{cursor:progress;opacity:.75}
.hud>#yearBtn{font-variant-numeric:tabular-nums}
#pfab{display:none !important}   /* 방에서는 위 단추줄 「🔍 게임 찾기」가 대신한다(Ctrl+K 는 그대로 게임 창 찾기) */
/* 해 이름판: 「내집 오락실 › 방 이름」 위치 + 누르면 연도 고르기 */
#plate{position:relative}
#plate .rnWhere{display:block;margin:0 0 2px;font:700 15px/1.25 "Noto Sans KR",sans-serif;color:#eadcc2;letter-spacing:0;text-shadow:none;white-space:nowrap}
#plate .rnWhere i{font-style:normal;color:#b3a184;margin:0 6px}
#plate .rnWhere em{font-style:normal;color:#fff}
#plate:hover{border-color:#f2c14e}
#plate:focus-visible,#cal:focus-visible,#posterBtn:focus-visible,#doorBtn:focus-visible{outline:4px solid #ffe14d;outline-offset:4px}
#yearBar button{width:56px;height:56px;font-size:15px;transition:transform .08s,filter .12s}
#yearBar button:hover{filter:brightness(1.3);border-color:#f2c14e}
#yearBar button:active{transform:scale(.94)}
#yearBar button:focus-visible{outline:4px solid #ffe14d;outline-offset:3px}
/* 꽂이: 고른 게임은 들려 올라온 채 노란 테 + 빛, 키보드 초점은 흰 테(둘이 겹치면 흰 테가 바깥) */
#rack .rom:focus-visible{outline:4px solid #fff !important;outline-offset:3px;z-index:3}
#rack .rom.cur{outline:4px solid #ffe14d;outline-offset:1px;box-shadow:0 0 0 8px #ffe14d4d,0 0 22px 6px #ffe14d66,2px 4px 0 #0008;z-index:2}
#rack .rom .b{font-size:7px}
/* 쪽지: 정보와 「무엇을 할 수 있나」를 나눔 */
#note .en{font-size:14px;line-height:1.35}
#note .tags span{font-size:12.5px;padding:2px 8px}
#note .src{font-size:13px;line-height:1.4;color:#6b5a46}
#note.rnScroll{overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#b89a6a #0000}
#note .rnStat{display:flex;align-items:flex-start;gap:7px;margin-top:8px;padding:6px 10px;border-radius:9px;font:700 15px/1.35 "Noto Sans KR",sans-serif;letter-spacing:-.2px;
  background:#fff3c4;border:2px solid #e0b43c;color:#5a3a06}
#note .rnStat.go{background:#e3f6d6;border-color:#3f9a2c;color:#1d5210}
#note .rnStat.vid{background:#fde9e2;border-color:#d0603f;color:#6a2410}
#note .rnStat .ic{flex:0 0 auto;font-size:15px;line-height:1.35}
#note .rnStat kbd{display:inline-block;padding:0 5px;margin:0 1px;border-radius:4px;border:1px solid currentColor;font:800 12px/1.4 "Noto Sans KR",sans-serif}
/* 실행 카드: 초점·누름 */
.playSide a:focus-visible,.playSide button:focus-visible{outline:4px solid #ffe14d !important;outline-offset:3px}
.playSide a:active{transform:translateY(1px) !important}
.playSide .tx small{font-size:12px !important;color:#c8ccd4}
.playSide .key{font-size:11px !important;color:#c8ccd4}
/* 영상 없는 게임: 숨긴 「유튜브에서 보기」 자리를 비워 두지 않고 「유튜브에서 찾기」로 */
.playSide .yt[style*="visibility: hidden"]{display:none !important}
.playSide .rnYtAlt{display:none;position:relative;align-items:center;gap:11px;padding:11px 12px 11px 10px;border-radius:16px;text-decoration:none;color:#e9e4dc;
  background:linear-gradient(150deg,#2b2d33,#141519 70%);border:2px dashed #ffffff40;box-shadow:0 10px 18px #0009;font:inherit;text-align:left}
.playSide .rnYtAlt.show{display:flex}
.playSide .rnYtAlt .ic{flex:0 0 38px;height:38px;border-radius:12px;display:grid;place-items:center;background:#3a3c42;color:#fff;font:700 18px/1 sans-serif}
.playSide .rnYtAlt b{display:block;font:700 14px/1.2 "Noto Sans KR",sans-serif;color:#fff}
.playSide .rnYtAlt small{display:block;margin-top:3px;font:700 12px/1.3 "Noto Sans KR",sans-serif;color:#c8ccd4}
.playSide .rnYtAlt:hover{border-color:#ff6a6a}
/* TV 화면 안내: 영상이 없거나 못 틀 때 지글거리는 화면만 두지 않는다 */
.tv .scr .rnTvMsg{position:absolute;inset:0;z-index:4;display:none;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:18px;text-align:center;
  background:#000000b8;color:#fff;font:700 22px/1.35 "Noto Sans KR",sans-serif;text-shadow:0 1px 2px #000}
.tv .scr .rnTvMsg.show{display:flex}
.tv .scr .rnTvMsg small{display:block;font:700 16px/1.4 "Noto Sans KR",sans-serif;color:#e4dccb}
.tv .scr .rnTvMsg a{pointer-events:auto;padding:10px 20px;border-radius:999px;background:#d81f1f;color:#fff;text-decoration:none;font:800 17px/1 "Noto Sans KR",sans-serif;box-shadow:0 4px 0 #0008}
.tv .scr .rnTvMsg .rnPlay{pointer-events:auto;padding:10px 20px;border-radius:999px;border:0;background:#ffe14d;color:#2b1d12;font:800 17px/1 "Noto Sans KR",sans-serif;cursor:pointer;box-shadow:0 4px 0 #0008;margin-right:6px}
.tv .scr .rnTvMsg a:focus-visible,.tv .scr .rnTvMsg .rnPlay:focus-visible{outline:4px solid #ffe14d;outline-offset:3px}
.tv.tvmode .scr .rnTvMsg{display:none}
/* 인트로: 상자를 열지 않고 바로 들어가기 */
#intro .pick .rnSkip{padding:12px 20px;border-radius:12px;border:2px solid #d8c9a8;background:#0000;color:#f3e7cc;font:700 20px "Noto Sans KR",sans-serif;cursor:pointer;box-shadow:none}
#intro .pick .rnSkip:hover{background:#ffffff14;border-color:#fff}
#intro .pick button:focus-visible{outline:4px solid #ffe14d;outline-offset:3px}
#intro .gift.open ~ .pick .rnSkip{display:none}
#intro .note2{color:#cbbd9f}
#intro .note2 a{color:#ffd27a}
/* 연도 고르기 창 */
.years button{min-height:40px;min-width:56px}
html.touch .years button{min-height:44px}
.years button:hover{border-color:#f2c14e;filter:brightness(1.2)}
.years button.cur{box-shadow:0 0 0 3px #ffe14d88}
/* 짧은 알림 */
#rnToast{position:fixed;left:50%;bottom:calc(24px + var(--rnDockH,0px));transform:translateX(-50%);z-index:2147482300;max-width:calc(100vw - 32px);padding:10px 18px;border-radius:20px;
  background:#000d;color:#fff;font:700 14px/1.4 "Noto Sans KR",sans-serif;opacity:0;transition:opacity .25s;pointer-events:none;text-align:center}
#rnToast.show{opacity:1}
html.rnPhone .toast{bottom:calc(14px + var(--rnDockH,0px)) !important}

/* ---- 휴대폰 세로: 무대 밖 아래 막대(연도 · 그해 게임 · 할 일) ---- */
#rnDock{display:none}
html.rnPhone body.in #rnDock{display:flex}
#rnDock{position:fixed;left:0;right:0;bottom:0;z-index:330;flex-direction:column;gap:6px;padding:8px 10px calc(max(8px,env(safe-area-inset-bottom)) + var(--rnShellGap,0px));
  background:linear-gradient(#1d140cf2,#0f0a06fa);border-top:2px solid #7a4a26;box-shadow:0 -8px 20px #0009;font-family:"Noto Sans KR",system-ui,sans-serif;color:#f7efe0}
#rnDock button,#rnDock a{font-family:inherit;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
#rnDock :focus-visible{outline:3px solid #ffe14d;outline-offset:2px}
#rnDock .dkYear{display:flex;align-items:stretch;gap:6px}
#rnDock .dkYear>button{flex:0 0 48px;min-height:48px;border-radius:12px;border:2px solid #7a4a26;background:#2a1a0e;color:#f2c14e;font:800 18px/1 sans-serif;cursor:pointer}
#rnDock .dkPlate{flex:1 1 auto !important;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:3px 8px;color:#fff !important}
#rnDock .dkPlate small{max-width:100%;font:700 12px/1.25 "Noto Sans KR",sans-serif;color:#d8c9a8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#rnDock .dkPlate b{font:400 21px/1.1 "Black Han Sans","Noto Sans KR",sans-serif;color:#fff}
#rnDock .dkList{display:flex;gap:6px;overflow-x:auto;overscroll-behavior-x:contain;scroll-snap-type:x proximity;scrollbar-width:none;padding:2px 1px 3px}
#rnDock .dkList::-webkit-scrollbar{display:none}
#rnDock .dkList button{flex:0 0 auto;max-width:72vw;min-height:46px;padding:6px 12px;border-radius:12px;border:2px solid #5a3a20;background:#2a1a0e;color:#f7efe0;
  font:700 15px/1.2 "Noto Sans KR",sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;scroll-snap-align:center;cursor:pointer}
#rnDock .dkList button .pl{display:inline-block;margin-right:5px;padding:0 5px;border-radius:6px;background:#2fbf3a;color:#fff;font-size:11px;line-height:17px;vertical-align:1px}
#rnDock .dkList button[aria-current=true]{background:#ffe14d;border-color:#ffe14d;color:#2b1d12}
#rnDock .dkAct{display:grid;grid-template-columns:1.5fr 1fr 1fr 48px;gap:6px}
#rnDock .dkAct>*{min-height:48px;border-radius:12px;border:2px solid #6b4a2c;background:#2a1a0e;color:#f7efe0;font:800 14px/1.15 "Noto Sans KR",sans-serif;cursor:pointer;
  display:flex;align-items:center;justify-content:center;gap:4px;padding:2px 6px;text-align:center;text-decoration:none;min-width:0}
#rnDock .dkRun{background:linear-gradient(#ffe36a,#f2a81e) !important;border-color:#f2a81e !important;color:#3a1d00 !important}
#rnDock .dkRun.off{background:#2a1a0e !important;border-color:#6b4a2c !important;color:#d8c9a8 !important;font-weight:700}
#rnDock .dkFind{background:#33245a !important;border-color:#a98be0 !important;font-size:18px}
#rnDock button:active{transform:translateY(1px);filter:brightness(.92)}
#rnDock button:disabled{opacity:.45;cursor:default}
/* 키가 작은 휴대폰(높이 740px 미만): 두 줄로 — 「◀ 해 ▶ · 실행 · 쪽지 · 찾기」 + 게임 칩. 「⛶ 크게」는 위 단추줄 「⛶ 최대 화면」과 TV 안 ⛶ 로 */
html.rnPhone.rnShort body.in #rnDock{display:grid}
html.rnShort #rnDock{grid-template-columns:42px minmax(0,1fr) 42px minmax(0,1.25fr) 44px 44px;grid-template-areas:"pv pl nx rn nf fd" "ls ls ls ls ls ls";gap:5px;padding-top:6px;padding-left:8px;padding-right:8px}
html.rnShort #rnDock .dkYear,html.rnShort #rnDock .dkAct{display:contents}
html.rnShort #rnDock .dkPrev{grid-area:pv}html.rnShort #rnDock .dkNext{grid-area:nx}
html.rnShort #rnDock .dkPlate{grid-area:pl;padding:2px 4px}html.rnShort #rnDock .dkPlate small{display:none}html.rnShort #rnDock .dkPlate b{font-size:18px}
html.rnShort #rnDock .dkRun{grid-area:rn;font-size:13px;padding:2px 4px}
html.rnShort #rnDock .dkInfo{grid-area:nf;font-size:0}html.rnShort #rnDock .dkInfo::before{content:"📝";font-size:18px}
html.rnShort #rnDock .dkFind{grid-area:fd}
html.rnShort #rnDock .dkVid{display:none}
html.rnShort #rnDock .dkList{grid-area:ls}
html.rnShort #rnDock .dkYear>button,html.rnShort #rnDock .dkAct>*{min-height:44px;flex:none}
html.rnShort #rnDock .dkList button{min-height:44px;font-size:14px;padding:4px 10px}
html.rnPhone #gilPill{bottom:calc(var(--rnDockH,0px) + 8px) !important}
html.rnPhone #ledClock{display:none !important}
/* 쪽지 시트(휴대폰): 무대 안 쪽지는 너무 작아서 크게 펼쳐 읽는다 */
#rnSheet{position:fixed;inset:0;z-index:2147482100;display:none;align-items:flex-end;background:#07050bb3}
#rnSheet.show{display:flex}
#rnSheet .shBox{width:100%;max-height:82vh;overflow:auto;padding:16px 18px calc(max(18px,env(safe-area-inset-bottom)) + var(--rnShellGap,0px));border-radius:18px 18px 0 0;background:#fffbe6;color:#2b1d12;
  box-shadow:0 -10px 30px #000a;font-family:"Noto Sans KR",system-ui,sans-serif}
#rnSheet .shTop{display:flex;align-items:flex-start;gap:10px}
#rnSheet h2{flex:1;margin:0;font:400 26px/1.15 "Black Han Sans","Noto Sans KR",sans-serif}
#rnSheet .shX{flex:0 0 44px;height:44px;border-radius:12px;border:2px solid #7a4a26;background:#2a1a0e;color:#fff;font:700 18px/1 sans-serif;cursor:pointer}
#rnSheet .shEn{margin:4px 0 0;font:700 14px/1.4 "Noto Sans KR",sans-serif;color:#7a4a26}
#rnSheet .shTags{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}
#rnSheet .shTags span{padding:2px 9px;border-radius:10px;background:#2b1d12;color:#fff;font:700 13px "Noto Sans KR",sans-serif}
#rnSheet .shMemo{margin:10px 0 0;font:400 25px/1.2 "Nanum Pen Script","Noto Sans KR",sans-serif}
#rnSheet .shSrc{margin:8px 0 0;font:13px/1.45 "Noto Sans KR",sans-serif;color:#6b5a46}
#rnSheet .rnStat{display:flex;gap:7px;margin-top:10px;padding:8px 11px;border-radius:10px;font:700 15px/1.4 "Noto Sans KR",sans-serif;background:#fff3c4;border:2px solid #e0b43c;color:#5a3a06}
#rnSheet .rnStat.go{background:#e3f6d6;border-color:#3f9a2c;color:#1d5210}
#rnSheet .rnStat.vid{background:#fde9e2;border-color:#d0603f;color:#6a2410}
#rnSheet .shAct{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px}
#rnSheet .shAct button{min-height:48px;border-radius:12px;border:2px solid #7a4a26;background:#2a1a0e;color:#f7efe0;font:800 15px/1.2 "Noto Sans KR",sans-serif;cursor:pointer;padding:4px 8px}
#rnSheet .shAct .go{grid-column:1/-1;background:linear-gradient(#ffe36a,#f2a81e);border-color:#f2a81e;color:#3a1d00;font-size:17px}
#rnSheet .shAct .go.off{background:#efe3c8;border-color:#b9a27a;color:#5a3a06;font-size:15px}
#rnSheet :focus-visible{outline:3px solid #c47a00;outline-offset:2px}
#rnSheet.show .shBox{animation:rnRise .22s cubic-bezier(.2,.9,.25,1)}

/* ---- 움직임 줄이기: 장식 애니메이션·긴 전환을 끈다(모든 방) ---- */
@media (prefers-reduced-motion:reduce){
  .tv .static,.tv.on ~ .tvglow,.media.disc.in .cd{animation:none !important}
  #room,#intro,#intro .lines p,.gift .lid,.gift .pop,.gift .shine,.gift .foam,.item,.rom,.playSide a,.tv .static,.tv .osd,.tv .boot,.media .lb,.media .cd{transition-duration:.01s !important;transition-delay:0s !important}
  .media .fl,.media.vdisk .fl,.machine.busy .acc,.machine.busy .hdd,.machine.busy .led{animation-duration:.01s !important;animation-delay:0s !important}
  .rom:hover{transform:none !important}
  .playSide a.pc::before{display:none}
  #rnSheet.show .shBox{animation:none}
  .hud>a,.hud>button,#yearBar button{transition:none}
}`;
  let box = null, help = null, lastFocus = null, helpFrom = null;

  function card(r, Y, R){
    const cur = here(R);
    if (cur && r.k === cur.k) return `<div class="here" style="--c:${esc(r.c)}" title="지금 보고 있는 방"><b>${esc(r.name)}</b><small>${r.from}–${r.to} · ${esc(r.sub)}</small><em>지금 여기</em></div>`;
    const ty = Y ? clamp(Y, r.lo, r.hi) : 0;
    const href = r.href + (ty ? "#" + ty : "");
    const why = ty && ty !== Y ? `<i>${Y}년엔 없어</i>` : `<i>${ty ? "그해로" : "처음 해부터"}</i>`;
    return `<a href="${esc(href)}" data-k="${esc(r.k)}" style="--c:${esc(r.c)}" title="${esc(r.title)}"><b>${esc(r.name)}</b><small>${r.from}–${r.to} · ${esc(r.sub)}</small><em>${ty || r.lo}${why}</em></a>`;
  }
  function render(){
    const body = box.querySelector(".rnBody"), qEl = box.querySelector(".rnQ");
    const R = ROOMS || [];
    if (!R.length){ body.innerHTML = `<p class="rnEmpty">${loading ? "방 목록을 불러오는 중…" : "방 목록을 읽지 못했어요 — 「🏠 오락실 입구」 진열장에서 골라 주세요."}</p>`; return; }
    const raw = qEl.value.trim(), q = norm(raw);
    const qYear = /^(19[78]\d|20[0-3]\d)$/.test(q) ? +q : 0;
    const Y = qYear || curYear();
    const cur = here(R);
    box.querySelector("h2 small").textContent = cur ? `지금: ${cur.name}${curYear() ? " · " + curYear() : ""}` : `${R.length}곳`;
    let html = "";
    if (q){
      const hit = qYear ? R.filter(r => r.from <= qYear && qYear <= r.to) : R.filter(r => match(r, q));
      html = hit.length ? `<h3>${qYear ? `${qYear}년에 나와 있던 방` : "찾은 방"} <small>${hit.length}곳${qYear ? " · 그해로 들어가요" : ""}</small></h3><div class="rnGrid">${hit.map(r => card(r, Y, R)).join("")}</div>`
        : `<p class="rnEmpty">「${esc(raw)}」 에 맞는 방이 없어요. 이름(게임큐브)·초성(ㄱㅇㅋㅂ)·영문(ps2)·해(1995)로 찾아 보세요.</p>`;
    } else {
      const recent = LS.get(RECENT, []).map(k => R.find(r => r.k === k)).filter(r => r && r !== cur).slice(0, 4);
      if (recent.length) html += `<h3>최근에 간 방</h3><div class="rnGrid">${recent.map(r => card(r, Y, R)).join("")}</div>`;
      if (Y){
        const same = R.filter(r => r !== cur && !r.f && !r.s && r.from <= Y && Y <= r.to);   // 격투 시리즈 방은 아래 「⚔ 대전 격투 코너」 묶음에만
        if (same.length) html += `<h3>${Y}년에 나와 있던 방 <small>${same.length}곳 · 그해 그대로 옮겨 가요</small></h3><div class="rnGrid">${same.map(r => card(r, Y, R)).join("")}</div>`;
      }
      const F = R.filter(r => r.f), S = R.filter(r => r.s), H = R.filter(r => !r.f && !r.s);
      if (F.length || /fight\.html$/.test(location.pathname)){
        const ty = Y || 0, onCorner = /fight\.html$/.test(location.pathname);
        const corner = onCorner ? `<div class="here" style="--c:#ff6b8b"><b>⚔ 대전 격투 코너</b><small>대전대 ${F.length}쌍 · 통합 연표</small><em>지금 여기</em></div>`
          : `<a href="fight.html${ty ? "#" + ty : ""}" data-k="fight" style="--c:#ff6b8b" title="본관 대전 격투 코너 — 격투 시리즈 방·통합 연표·크로스오버"><b>⚔ 대전 격투 코너</b><small>대전대 ${F.length}쌍 · 통합 연표</small><em>본관<i>안쪽</i></em></a>`;
        html += `<h3>⚔ 대전 격투 코너 <small>격투 시리즈 방 ${F.length}곳 · 게임기 방과 따로</small></h3><div class="rnGrid">${corner}${F.map(r => card(r, Y, R)).join("")}</div>`;
      }
      if (S.length) html += `<h3>📜 시리즈 방 <small>한 시리즈를 해마다 · ${S.length}곳</small></h3><div class="rnGrid">${S.map(r => card(r, Y, R)).join("")}</div>`;
      const groups = new Map();
      for (const r of H){ const d = r.y < 1990 ? "1980년대" : r.y < 2000 ? "1990년대" : r.y < 2010 ? "2000년대" : "2010년대"; if (!groups.has(d)) groups.set(d, []); groups.get(d).push(r); }
      html += `<h3>내집 오락실 방 <small>${H.length}곳 · 나온 해 차례</small></h3>`;
      for (const [d, rs] of groups) html += `<h3 style="margin-top:8px;font-size:12px;color:#c9b8a6">${d}</h3><div class="rnGrid">${rs.map(r => card(r, Y, R)).join("")}</div>`;
    }
    body.innerHTML = html;
    const home = box.querySelector(".rnHome");
    if (home) home.href = "index.html" + (Y ? "#" + clamp(Y, 1980, 2011) : "");
  }
  function ensureCss(){ if ($("#roomNavCss")) return; const st = document.createElement("style"); st.id = "roomNavCss"; st.textContent = css; (document.head || document.documentElement).appendChild(st); }
  function build(){
    if (box) return;
    ensureCss();
    box = document.createElement("div"); box.id = "rn"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-labelledby", "rnTitle");
    box.innerHTML = `<div class="rnBox"><div class="rnHead"><h2 id="rnTitle">⇄ 다른 방으로<small></small></h2>
      <input class="rnQ" type="search" placeholder="방 찾기 — 게임큐브 · ㄱㅇㅋㅂ · ps2 · 1995" aria-label="방 찾기" autocomplete="off" spellcheck="false" enterkeyhint="go">
      <button type="button" class="rnX" aria-label="닫기 (Esc)">✕</button></div>
      <div class="rnBody"></div>
      <div class="rnFoot"><a class="rnHome" href="index.html">🏠 오락실 입구</a><button type="button" class="rnFind">🔍 모든 방 게임 찾기</button><button type="button" class="rnHelpBtn">⌨ 단축키</button><button type="button" class="rnDiag" title="진단 기록 — 켜고 끄기·파일로 내보내기·⚑ 여기 이상해요">🩺 진단 기록</button>
      <span class="kbd-only">↑↓←→ 고르기 · Enter 들어가기 · Esc 닫기 · R 로 열기</span></div></div>`;
    document.body.appendChild(box);
    const qEl = box.querySelector(".rnQ");
    qEl.addEventListener("input", render);
    box.addEventListener("click", e => {
      if (e.target === box || e.target.closest(".rnX")) return close();
      if (e.target.closest(".rnFind")){ close(); openSearch(); return; }
      if (e.target.closest(".rnHelpBtn")){ close(); showHelp(true); return; }
      if (e.target.closest(".rnDiag")){ close(); if (window.ArcadeDiag) window.ArcadeDiag.open(); return; }   // 현장 진단 기록(diag.js)
      const a = e.target.closest(".rnGrid a[data-k]");
      if (a) LS.set(RECENT, [a.dataset.k, ...LS.get(RECENT, []).filter(x => x !== a.dataset.k)].slice(0, 6));
    });
  }
  function open(){
    build();
    lastFocus = document.activeElement;
    box.querySelector(".rnQ").value = "";
    render();
    box.classList.add("show");
    box.querySelector(".rnBody").scrollTop = 0;
    // 손가락 화면은 화면 키보드가 방을 가리지 않게 찾기 칸 대신 첫 칸에
    const first = box.querySelector(".rnGrid a");
    try { window.focus(); } catch (e) {}   // 바깥 틀(shell)이 넘겨준 키로 열렸으면 글자가 이 방(iframe)으로 오게
    if (document.documentElement.classList.contains("touch") && first) first.focus({preventScroll: true});
    else box.querySelector(".rnQ").focus({preventScroll: true});
    if (!ROOMS) load().then(() => { if (box.classList.contains("show")) render(); });
  }
  function close(){
    if (!box || !box.classList.contains("show")) return false;
    box.classList.remove("show");
    if (lastFocus && lastFocus.focus && lastFocus !== document.body) try { lastFocus.focus({preventScroll: true}); } catch (e) {}
    return true;
  }
  const isOpen = () => !!(box && box.classList.contains("show"));

  /* ---- 단축키 창: 그 방에 있는 단추만 골라 ---- */
  function shown(sel){ const el = $(sel); if (!el) return null; const cs = getComputedStyle(el); return cs.display === "none" || cs.visibility === "hidden" ? null : el; }
  function keys(){
    const rows = [];
    if ($("#prev") || $("#iprev")) rows.push(["← →", "해 바꾸기"]);
    if ($("#rack, .rack")) rows.push(["↑ ↓", "꽂이에서 게임 고르기"]);
    if ($("#gift")) rows.push(["Enter", "상자 열기 · 방에 들어가기"]);
    if (shown("#runBtn")) rows.push(["G", "게임 실행하기(게임 창)"]);
    const mu = $("#museumBtn"); if (mu) rows.push(["B", mu.textContent.trim() || "박물관"]);
    if ($("#devBtn")) rows.push(["D", "개발실(그 기계로 게임 만들기)"]);
    if ($("#rfbox")) rows.push(["T", "TV ⇄ 게임 화면 바꾸기"]);
    if ($("#greenBtn")) rows.push(["C", "그린 모니터(녹색 단색) ⇄ 컬러"]);
    if ($("#muteBtn")) rows.push(["M", "음소거"]);
    if ($("#zoomBtn")) rows.push(["Z", "게임 화면 2배 · 작게"]);
    if ($("#fullBtn")) rows.push(["F", "게임 화면만 최대 화면"]);
    if ($("#tvStopBtn")) rows.push(["K", "TV 영상 멈추기 · 다시 틀기"]);
    rows.push(["/", "모든 방의 게임 찾기"]);
    if (window.PlayWin) rows.push(["Ctrl+K", "바로 되는 게임 찾기(게임 창)"]);
    rows.push(["R", "다른 방으로 옮기기"], ["?", "이 단축키 보기"], ["Esc", "열린 창 닫기"]);
    return rows;
  }
  function showHelp(on){
    if (!help){
      help = document.createElement("div"); help.id = "rnHelp"; help.setAttribute("role", "dialog"); help.setAttribute("aria-modal", "true"); help.setAttribute("aria-labelledby", "rnHelpTitle");
      help.innerHTML = `<div class="rnBox"><div class="rnHead"><h2 id="rnHelpTitle">⌨ 이 방의 단축키</h2><button type="button" class="rnX" aria-label="닫기 (Esc)" style="margin-left:auto">✕</button></div><dl></dl>
        <div class="rnFoot">키보드가 없는 기기에서는 위 단추줄의 단추가 같은 일을 해요.</div></div>`;
      document.body.appendChild(help);
      help.addEventListener("click", e => { if (e.target === help || e.target.closest(".rnX")) showHelp(false); });
      ensureCss();
    }
    if (on){
      help.querySelector("dl").innerHTML = keys().map(([k, t]) => `<dt>${k.split(" · ").map(x => `<kbd>${esc(x)}</kbd>`).join(" ")}</dt><dd>${esc(t)}</dd>`).join("");
      // 다른 방 창에서 넘어왔으면 그 창을 연 단추로 돌아가게(그 창이 이미 초점을 돌려 놓았다)
      if (!help.classList.contains("show")) helpFrom = document.activeElement;
      help.classList.add("show"); try { window.focus(); } catch (e) {} help.querySelector(".rnX").focus({preventScroll: true});
    } else if (help.classList.contains("show")){
      help.classList.remove("show");
      if (helpFrom && helpFrom.focus && helpFrom !== document.body && helpFrom.isConnected) try { helpFrom.focus({preventScroll: true}); } catch (e) {}
      helpFrom = null;
      return true;
    }
    return false;
  }
  const helpOpen = () => !!(help && help.classList.contains("show"));

  /* ---- 키보드 ---- 창이 열려 있으면 방의 키(화살표=해 바꾸기 등)로 새지 않게 여기서 먼저 받는다 */
  function move(e){
    const cards = [...box.querySelectorAll(".rnGrid a")], cur = document.activeElement, i = cards.indexOf(cur);
    if (i < 0){ if (cards[0]){ cards[0].focus(); cards[0].scrollIntoView({block: "nearest"}); } return; }
    if (e.key === "ArrowLeft"){ if (i > 0) cards[i - 1].focus(); else box.querySelector(".rnQ").focus(); return; }
    if (e.key === "ArrowRight"){ if (i < cards.length - 1) cards[i + 1].focus(); return; }
    const b = cur.getBoundingClientRect(), cx = b.left + b.width / 2, down = e.key === "ArrowDown";
    let best = null, bd = 1e9;
    for (const c of cards){
      const r = c.getBoundingClientRect();
      if (down ? r.top < b.bottom - 2 : r.bottom > b.top + 2) continue;
      const d = Math.abs(r.top - b.top) * 4 + Math.abs(r.left + r.width / 2 - cx);
      if (d < bd){ bd = d; best = c; }
    }
    if (best){ best.focus(); best.scrollIntoView({block: "nearest"}); }
    else if (!down) box.querySelector(".rnQ").focus();
  }
  document.addEventListener("keydown", e => {
    if (helpOpen()){
      if (e.key === "Escape" || e.key === "?"){ e.preventDefault(); e.stopPropagation(); showHelp(false); }
      else if (e.key === "Tab"){ e.preventDefault(); help.querySelector(".rnX").focus(); e.stopPropagation(); }
      else e.stopPropagation();
      return;
    }
    if (isOpen()){
      e.stopPropagation();   // 방의 키(←→ 해 바꾸기·G 실행 …)로 넘기지 않는다
      const qEl = box.querySelector(".rnQ"), inQ = document.activeElement === qEl;
      if (e.key === "Escape"){ e.preventDefault(); if (inQ && qEl.value){ qEl.value = ""; render(); } else close(); return; }
      if (e.key === "Tab"){
        const f = [...box.querySelectorAll("input,button,a[href]")].filter(x => x.offsetParent); const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0){ e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1){ e.preventDefault(); f[0].focus(); }
        return;
      }
      if (inQ){
        if (e.key === "ArrowDown"){ e.preventDefault(); move(e); }
        else if (e.key === "Enter" && !e.isComposing){ e.preventDefault(); const a = box.querySelector(".rnGrid a"); if (a) a.click(); }
        return;
      }
      if (/^Arrow/.test(e.key)){ e.preventDefault(); move(e); return; }
      // 칸 위에서 글자를 치면 찾기 칸으로(그 글자도 들어가게)
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && e.key !== " ") qEl.focus();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
    const t = e.target;
    if (t && t.closest && t.closest("input,textarea,select,[contenteditable=true]")) return;
    if (document.querySelector("#pw.show,#pf.show")) return;   // 게임 창·게임 찾기가 열려 있을 때
    if (t && t.closest && t.closest('[role="dialog"]:not(#museum)')) return;   // 다른 창(게임 찾기 등) 안에서 친 글자
    if (e.key === "r" || e.key === "R"){ e.preventDefault(); e.stopPropagation(); open(); }
    else if (e.key === "?"){ e.preventDefault(); e.stopPropagation(); showHelp(true); }
  }, true);

  /* ---- 게임 찾기(game_search.js — 다른 파일): 처음 누를 때 한 번 읽어 와서 GameSearch.open({year, room}) ----
     단추에 data-game-search 를 달지 않는다(그 모듈이 그 속성의 클릭을 스스로 받아 두 번 열리므로) — 여기서 직접 부른다.
     읽기에 실패하면 짧게 알리고, 게임 창의 예전 찾기(PlayWin.finder)가 있으면 그것을 연다. */
  let gsLoad = null;
  function loadSearch(){
    if (window.GameSearch && typeof window.GameSearch.open === "function") return Promise.resolve(window.GameSearch);
    if (!gsLoad) gsLoad = new Promise((res, rej) => {
      const s = document.createElement("script"); s.src = "game_search.js"; s.async = true;
      s.onload = () => { if (window.GameSearch && typeof window.GameSearch.open === "function") res(window.GameSearch); else { gsLoad = null; rej(new Error("GameSearch 없음")); } };
      s.onerror = () => { gsLoad = null; s.remove(); rej(new Error("game_search.js 를 못 읽음")); };
      (document.head || document.documentElement).appendChild(s);
    });
    return gsLoad;
  }
  function openSearch(){
    close(); showHelp(false); sheet(false);
    const btn = $(".hud .rnSearch");
    if (btn) btn.setAttribute("aria-busy", "true");
    loadSearch().then(G => {
      try { window.focus(); } catch (e) {}
      G.open({year: curYear() || null, room: page});
    }).catch(() => {
      const old = window.PlayWin && typeof PlayWin.finder === "function";
      note("게임 찾기를 불러오지 못했어요" + (old ? " — 게임 창 찾기로 엽니다" : " — 잠시 뒤 다시 눌러 주세요"));
      if (old) PlayWin.finder();
    }).then(() => { if (btn) btn.removeAttribute("aria-busy"); });
  }
  // 「/」 — 게임 창(play_window.js)도 같은 키로 예전 찾기를 연다. 이쪽이 먼저 받으면 거기까지 가지 않게 막고,
  // 저쪽이 먼저 받아 열어 버렸으면(스크립트 읽는 차례에 따라) 그 창을 닫고 이쪽을 연다.
  addEventListener("keydown", e => {
    if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    const t = e.target;
    if (t && t.closest && t.closest("input,textarea,select,[contenteditable=''],[contenteditable=true]")) return;
    if (document.querySelector("#pw.show")) return;   // 게임 창이 열려 있을 때
    e.preventDefault(); e.stopImmediatePropagation();
    const pf = $("#pf");
    if (pf && pf.classList.contains("show")){ pf.classList.remove("show"); document.documentElement.classList.remove("pf-on"); }
    openSearch();
  }, true);

  /* ---- 짧은 알림 ---- */
  function note(t){
    let el = $("#rnToast");
    if (!el){ ensureCss(); el = document.createElement("div"); el.id = "rnToast"; el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite"); document.body.appendChild(el); }
    el.textContent = t; el.classList.add("show");
    clearTimeout(note.t); note.t = setTimeout(() => el.classList.remove("show"), 3400);
  }

  /* ---- 위 단추줄에 「⇄ 다른 방」 · 「🔍 게임 찾기」 ---- */
  // 본관 대전 격투 코너의 시리즈 방: 나가는 곳은 입구가 아니라 코너(fight.html), 위치 표시도 「대전 격투 코너 › 방」(2026-11-25)
  const FIGHT_ROOM = /^(sf|tekken|kof|samsho|vf|garou)\.html$/.test(page);
  function addButton(){
    ensureCss();
    const out = $(".hud a.out");
    if (!out || $(".hud .rnOpen")) return;
    if (FIGHT_ROOM){
      out.textContent = "← 대전 코너"; out.title = "본관 대전 격투 코너로 — 다른 격투 시리즈 대전대·통합 연표";
      const sync = () => { const y = curYear(); out.href = "fight.html" + (y ? "#" + y : ""); };
      sync(); addEventListener("hashchange", sync);
    }
    const b = document.createElement("button"); b.type = "button"; b.className = "rnOpen"; b.textContent = "⇄ 다른 방";
    b.title = "다른 방으로 — 보던 해 그대로 다른 게임기 방으로 (R) · 단축키는 ?";
    b.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); open(); });
    out.insertAdjacentElement("afterend", b);
    const s = document.createElement("button"); s.type = "button"; s.className = "rnSearch"; s.textContent = "🔍 게임 찾기";
    s.title = "모든 방의 게임 찾기 (/)";
    s.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); openSearch(); });
    b.insertAdjacentElement("afterend", s);
    enhance();
  }

  /* ================= 방 안내 다듬기(모든 방 공용, 2026-11-24) =================
     방 26곳(home_room.js)과 따로 그리는 방 5곳(MSX·패미컴·PC엔진·슈퍼 패미컴·메가드라이브)이 같은 id 를 쓰므로
     (#stage #plate #yTxt #rack .rom.cur #note #nTitle #runBtn #ytBtn .tv .scr #years #intro .pick)
     방 코드를 고치지 않고 화면만 읽어서 덧붙인다:
       · 해 이름판 위에 「내집 오락실 › 방 이름」, 위 단추줄 「연도 ▾」에 지금 해
       · 꽂이: 고른 게임 aria-current, 해·게임을 바꿔도 키보드 초점이 꽂이에 남게
       · 쪽지: 「바로 실행 / 영상만」 상태 글, 영상 없는 게임은 「유튜브에서 찾기」, TV 에 영상 없음·못 틀어요 안내
       · 인트로: 「건너뛰고 방으로」, 달력·포스터·박물관 문도 키보드로
       · 휴대폰 세로: 무대 밖 아래 막대(연도 ◀▶ · 그해 게임 · 실행/영상/쪽지/찾기)와 쪽지 시트 */
  const ROOM_NAME = (() => {
    const t = document.title || "", m = t.match(/[—–-]\s*(.+)$/);
    return (m ? m[1] : t).trim();
  })();
  const txt = el => el ? el.textContent.replace(/\s+/g, " ").trim() : "";
  function yearLabel(){
    const c = $("#years button.cur"), v = c ? txt(c) : "";
    if (v) return /^\d{4}$/.test(v) ? v + "년" : v;
    const y = curYear(); return y ? y + "년" : "";
  }
  // 지금 고른 게임의 상태: 실행 단추가 꺼져 있으면(.off) 바로 실행판이 없음 · 유튜브 단추가 숨거나 꺼져 있으면 영상 없음
  function gameState(){
    const run = $("#runBtn"), yt = $("#ytBtn");
    const runnable = !!run && !run.classList.contains("off");
    const hasVid = !!yt && yt.style.visibility !== "hidden" && !yt.classList.contains("off") && !/#$/.test(yt.getAttribute("href") || "#");
    const runLab = run ? txt(run.querySelector(".tx b")) || txt(run).replace(/\s*G$/, "") : "";
    return {run, yt, runnable, hasVid, runLab, alt: !!run && run.classList.contains("pwRunAlt")};
  }
  function statHtml(s){
    const k = window.TU && TU.touch ? "" : ` <kbd>G</kbd>`;
    if (s.runnable) return {cls: "go", h: `<span class="ic">▶</span><span>바로 실행할 수 있어요 — 「${esc(s.runLab || "게임 실행하기")}」${k}${s.hasVid ? "" : " · 영상은 없어요"}</span>`};
    if (s.hasVid) return {cls: "vid", h: `<span class="ic">📺</span><span>이 게임은 영상만 볼 수 있어요 — 브라우저 실행판이 아직 없어요</span>`};
    return {cls: "", h: `<span class="ic">ⓘ</span><span>아직 실행판도 영상도 없어요 — 「${esc(s.runLab || "목록에서 찾기")}」로 찾아보세요</span>`};
  }
  const ytSearch = q => "https://www.youtube.com/results?search_query=" + encodeURIComponent(q + " gameplay");

  let enhanced = false, sig = "", rackFocus = false, ytErrFor = "", vidSince = 0, vidFor = "", wasIn = false, ytState = -1, ytId = "";
  function enhance(){
    if (enhanced || !$("#stage")) return;
    enhanced = true;
    // 누르면 되는 그림(해 이름판·달력·포스터·박물관 문)을 키보드로도
    for (const [sel, lab] of [["#plate", "연도 고르기"], ["#cal", "달력 — 연도 고르기"], ["#posterBtn", ""], ["#doorBtn", ""]]){
      const el = $(sel); if (!el || el.tagName === "BUTTON" || el.tagName === "A") continue;
      el.setAttribute("role", "button"); el.tabIndex = 0;
      if (lab || el.title) el.setAttribute("aria-label", lab || el.title);
      el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " "){ e.preventDefault(); e.stopPropagation(); el.click(); } });
    }
    const plate = $("#plate");
    if (plate && !plate.querySelector(".rnWhere")) plate.insertAdjacentHTML("afterbegin", `<span class="rnWhere">${FIGHT_ROOM ? "대전 격투 코너" : "내집 오락실"}<i>›</i><em>${esc(ROOM_NAME)}</em></span>`);
    const yb = $("#yearBtn"), yrs = $("#years");
    if (yb && yrs){ yb.setAttribute("aria-controls", "years"); yb.setAttribute("aria-haspopup", "true"); if (!yrs.getAttribute("aria-label")) yrs.setAttribute("aria-label", "연도 고르기"); }
    // 인트로: 상자를 열지 않고 바로 들어가기(「켜기」 단추와 같은 일)
    const pk = $("#intro .pick"), tvb = $("#tvBtn");
    if (pk && tvb && !pk.querySelector(".rnSkip")){
      const sk = document.createElement("button"); sk.type = "button"; sk.className = "rnSkip"; sk.textContent = "건너뛰고 방으로 ▶▶";
      sk.title = "상자를 열지 않고 바로 방에 들어가기";
      sk.addEventListener("click", e => { e.stopPropagation(); tvb.click(); });
      pk.appendChild(sk);
    }
    // 영상 없는 게임: 「유튜브에서 찾기」
    const yt = $("#ytBtn");
    if (yt && yt.parentElement && yt.classList.contains("pc")){
      yt.insertAdjacentHTML("afterend", `<a class="rnYtAlt" target="_blank" rel="noopener"><span class="ic">?</span><span class="tx"><b>영상이 없어요</b><small>유튜브에서 찾아보기 ↗</small></span></a>`);
    }
    const scr = $(".tv .scr");
    if (scr && !scr.querySelector(".rnTvMsg")){
      scr.insertAdjacentHTML("beforeend", `<div class="rnTvMsg" role="status" aria-live="polite"></div>`);
      scr.querySelector(".rnTvMsg").addEventListener("click", e => {
        e.stopPropagation();
        if (!e.target.closest(".rnPlay")) return;
        const f = scr.querySelector("iframe");   // 유튜브 퍼가기 플레이어에 「재생」 명령(screen_zoom.js 와 같은 방법)
        if (f && f.contentWindow) f.contentWindow.postMessage(JSON.stringify({event: "command", func: "playVideo", args: []}), "*");
        vidSince = Date.now();
        tvMsg(gameState(), txt($("#nTitle")));
      });
    }
    document.addEventListener("focusin", e => { rackFocus = !!(e.target.closest && e.target.closest("#rack")); });
    buildDock();
    const mo = new MutationObserver(soon);
    mo.observe($("#stage"), {subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["class", "style"]});
    if (yrs) mo.observe(yrs, {childList: true, subtree: true, attributes: true, attributeFilter: ["class"]});
    mo.observe(document.body, {attributes: true, attributeFilter: ["class"]});
    addEventListener("hashchange", soon);
    addEventListener("resize", phoneFit);
    // 단추줄이 해 이름판을 피해 아래로 내려오면(screen_zoom.js 의 hudLow) 오른쪽 실행 카드 윗부분을 덮었다 → 그만큼 카드·쪽지를 내린다
    const hudLater = () => { clearTimeout(hudLater.t); hudLater.t = setTimeout(clearHud, 260); };
    addEventListener("resize", hudLater); addEventListener("load", hudLater);
    const hud = $(".hud"); if (hud) new MutationObserver(hudLater).observe(hud, {attributes: true, attributeFilter: ["class", "style"], childList: true});
    // 방에 들어가는 동안은 #room 이 1.2초 동안 줄어들며(scale) 자리가 움직인다 → 다 끝난 뒤에 한 번 더 잰다
    new MutationObserver(() => { hudLater(); setTimeout(clearHud, 1500); }).observe(document.body, {attributes: true, attributeFilter: ["class"]});
    if (document.fonts) (window.fontsIn || document.fonts.ready).then(hudLater);
    hudLater();
    setInterval(tvCheck, 1000);
    // 유튜브 플레이어가 알리는 오류(삭제·비공개·퍼가기 금지)
    addEventListener("message", e => {
      const f = $(".tv .scr iframe");
      if (!f || e.source !== f.contentWindow || typeof e.data !== "string" || e.data.indexOf("onError") < 0) return;
      try { const d = JSON.parse(e.data); if (d && d.event === "onError"){ ytErrFor = txt($("#nTitle")); sync(true); } } catch (er) {}
    });
    // 플레이어 상태(-1 시작 전 · 0 끝 · 1 재생 · 2 멈춤 · 3 불러오는 중 · 5 준비됨) — 자동 재생이 막혀 멈춘 것과 진짜 실패를 가른다
    addEventListener("message", e => {
      const f = $(".tv .scr iframe");
      if (!f || e.source !== f.contentWindow || typeof e.data !== "string") return;
      let d; try { d = JSON.parse(e.data); } catch (er) { return; }
      if (!d) return;
      const info = d.info;
      if (info && typeof info === "object"){
        const id = info.videoData && info.videoData.video_id;
        if (id && id !== ytId){ ytId = id; ytState = -1; vidSince = Date.now(); }
        if (typeof info.playerState === "number") ytState = info.playerState; else return;
      } else if (d.event === "onStateChange" && typeof info === "number") ytState = info;
      else return;
      if (ytState === 1) tvMsg(gameState(), txt($("#nTitle")));   // 재생이 시작되면 안내를 바로 걷는다
    });
    // 숨은 탭에서는 유튜브가 틀지 않는다 → 다시 보이면 처음부터 다시 잰다
    document.addEventListener("visibilitychange", () => { if (!document.hidden) vidSince = Date.now(); tvCheck(); });
    phoneFit(); sync(true);
  }
  function clearHud(){
    const hud = $(".hud"), ps = $(".playSide"), nt = $("#note"), st = $("#stage");
    if (!hud || !ps || !st) return;
    const big = document.body.classList.contains("bigscr");
    ps.style.marginTop = ""; if (nt && big) nt.style.marginTop = "";
    try { clearHudMove(hud, ps, nt, st, big); } finally { noteFit(); }
  }
  function clearHudMove(hud, ps, nt, st, big){
    if (!hud.classList.contains("hudLow") || document.body.classList.contains("pano")) return;
    const pr = ps.getBoundingClientRect(), K = st.getBoundingClientRect().width / (st.offsetWidth || 1600) || 1;
    let hb = 0;
    for (const c of hud.children){ const r = c.getBoundingClientRect(); if (r.width && r.left < pr.right && r.right > pr.left && r.bottom > pr.top) hb = Math.max(hb, r.bottom); }
    if (!hb) return;
    const d = Math.ceil((hb + 8 - pr.top) / K) + "px";
    ps.style.marginTop = d; if (nt && big) nt.style.marginTop = d;
  }
  // 쪽지가 무대(900px) 아래로 넘치면(MSX 방처럼 글이 긴 쪽지 + 상태 글) 잘리지 않게 쪽지 안에서 스크롤
  function noteFit(){
    const nt = $("#note"), st = $("#stage"); if (!nt || !st || !st.contains(nt)) return;
    nt.style.maxHeight = ""; nt.classList.remove("rnScroll");
    // 화면에 보이는 크기로 잰다 — 방(#room)이 따로 확대돼 있는 방(MSX 는 scale 1.08)도 있어서 무대 좌표만으로는 모자랐다
    const nb = nt.getBoundingClientRect(), sb = st.getBoundingClientRect(), k = nb.height / (nt.offsetHeight || 1) || 1;
    const room = Math.floor((Math.min(sb.bottom, innerHeight) - 8 - nb.top) / k);
    if (room > 140 && nt.scrollHeight > room + 2){ nt.style.maxHeight = room + "px"; nt.classList.add("rnScroll"); }
  }
  let soonT = 0;
  function soon(){ if (!soonT) soonT = setTimeout(() => { soonT = 0; sync(); }, 40); }   // rAF 는 가려진 창에서 멈춰서 setTimeout

  function sync(force){
    const s = gameState(), title = txt($("#nTitle")), yl = yearLabel();
    const roms = [...document.querySelectorAll("#rack .rom")], ci = roms.findIndex(b => b.classList.contains("cur"));
    const yb = $("#yearBtn"), yrs = $("#years");
    if (yb && yrs){ const ex = String(yrs.classList.contains("show")); if (yb.getAttribute("aria-expanded") !== ex) yb.setAttribute("aria-expanded", ex); }
    const isIn = document.body.classList.contains("in");
    const v = [yl, title, s.runnable, s.hasVid, s.runLab, roms.length, ci, ytErrFor, isIn].join("|");
    if (v === sig && !force) return;
    const newGame = v.split("|").slice(0, 2).join() !== sig.split("|").slice(0, 2).join() || (isIn && !wasIn);
    sig = v; wasIn = isIn;
    // 위치
    if (yb && yl){ const t = yl + " ▾"; if (yb.textContent !== t){ yb.textContent = t; yb.setAttribute("aria-label", `연도 고르기 — 지금 ${yl}`); } }
    // 꽂이
    const rack = $("#rack");
    if (rack && !rack.hasAttribute("role")){ rack.setAttribute("role", "group"); rack.setAttribute("aria-label", (txt(rack.querySelector("h3")) || "게임 꽂이") + " — 그해 게임 고르기"); }
    roms.forEach((b, i) => {
      const on = i === ci;
      if (b.getAttribute("aria-current") !== (on ? "true" : "false")) b.setAttribute("aria-current", on ? "true" : "false");
      if (b.tagName === "BUTTON" && !b.getAttribute("type")) b.type = "button";
      if (b.title && !b.hasAttribute("aria-label")) b.setAttribute("aria-label", b.title);
    });
    // 해·게임을 바꾸며 꽂이가 다시 그려지면 키보드 초점을 고른 게임에 다시 둔다
    const ae = document.activeElement;
    if (ci >= 0 && rackFocus && (ae === document.body || !ae || (ae.closest && ae.closest("#rack .rom") && ae !== roms[ci]))) try { roms[ci].focus({preventScroll: true}); } catch (e) {}
    // 쪽지 상태 글
    const nt = $("#note");
    if (nt && title){
      let st = nt.querySelector(".rnStat");
      // 제목·원제·꼬리표 바로 밑(쪽지가 길어 아래가 잘리는 방에서도 보이게)
      if (!st){ st = document.createElement("div"); st.className = "rnStat"; const at = nt.querySelector("#nTags") || nt.querySelector("#nEn"); at ? at.insertAdjacentElement("afterend", st) : nt.appendChild(st); }
      const h = statHtml(s);
      if (st.dataset.h !== h.h){ st.dataset.h = h.h; st.className = "rnStat " + h.cls; st.innerHTML = h.h; }
    }
    const alt = $(".rnYtAlt");
    if (alt){ const show = !!s.yt && s.yt.style.visibility === "hidden"; alt.classList.toggle("show", show); if (show) alt.href = ytSearch(enOf() || title); }
    if (newGame){ vidSince = Date.now(); vidFor = title; ytState = -1; }
    tvMsg(s, title);
    dockSync(s, title, yl, roms, ci);
    noteFit();
  }
  const enOf = () => (txt($("#nEn")).split(" · ")[0] || "").trim();
  // TV 안내: 영상이 없음 / 플레이어가 오류를 알림 / 10초가 지나도 화면이 켜지지 않음(인터넷·유튜브 막힘)
  function tvMsg(s, title){
    const m = $(".tv .scr .rnTvMsg"), tv = $("#tv"); if (!m || !tv) return;
    let h = "";
    if (document.body.classList.contains("in") && !tv.classList.contains("tvmode")){
      const link = s.yt && s.hasVid ? `<a href="${esc(s.yt.href)}" target="_blank" rel="noopener">유튜브에서 보기 ↗</a>` : "";
      if (!s.hasVid) h = `<span>이 게임은 영상이 없어요<small>${s.runnable ? "▶ 「" + esc(s.runLab || "게임 실행하기") + "」로 직접 해 보세요" : "쪽지의 설명을 읽어 보세요"}</small></span>`;
      else if (ytErrFor && ytErrFor === title) h = `<span>이 영상은 여기서 못 틀어요<small>삭제됐거나 퍼가기가 막힌 영상이에요</small></span>${link}`;
      else if (!document.hidden && !tv.classList.contains("on") && vidFor === title && vidSince){
        // 기다린 시간만으로 실패라고 하지 않는다:
        //  · 플레이어가 있고 「시작 전·준비됨」(-1·5)에 머묾 = 브라우저가 소리 나는 자동 재생을 막음 → 12초 뒤 「▶ 틀기」(실패 아님)
        //  · 재생(1)·멈춤(2 — 박물관·게임 창·TV 정지)·끝(0)·불러오는 중(3) → 안내 없음
        //  · 플레이어도, 유튜브 API 도 25초 넘게 없음 = 진짜로 못 불러옴(인터넷·유튜브 막힘)
        const waited = Date.now() - vidSince, fr = $(".tv .scr iframe");
        if (fr){ if ((ytState === -1 || ytState === 5) && waited > 12000) h = `<span>영상이 아직 안 나와요<small>「▶ 틀기」를 누르거나 유튜브에서 보세요</small></span><span><button type="button" class="rnPlay">▶ 틀기</button> ${link}</span>`; }
        else if (!(window.YT && window.YT.Player) && waited > 25000) h = `<span>영상을 불러오지 못했어요<small>인터넷 연결을 확인하거나 유튜브에서 보세요</small></span>${link}`;
      }
    }
    if (m.dataset.h !== h){ m.dataset.h = h; m.innerHTML = h; }
    m.classList.toggle("show", !!h);
  }
  function tvCheck(){
    if (document.body.classList.contains("in") && !document.hidden) tvMsg(gameState(), txt($("#nTitle")));
    if (isPhone() && document.documentElement.style.getPropertyValue("--rnShellGap") !== shellGap() + "px") phoneFit();   // 부모 창 시계는 늦게 뜰 수 있다
  }

  /* ---- 휴대폰 세로: 아래 막대 ---- */
  let dock = null, sh = null, shFrom = null;
  const isPhone = () => innerWidth <= 600 && innerHeight > innerWidth * 1.15;
  // 바깥 틀(shell.html) 안이면 길보드 단추(#gilPill)·LED 시계(#ledClock)가 부모 창에 그려져 이 iframe 의 아래를 덮는다
  // → 부모에서 둘의 윗변을 재어 그만큼 막대·쪽지 시트 아래에 자리를 비운다(단독 ?noshell 에서는 둘을 막대 위로 올리거나 감춘다)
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
  function phoneFit(){
    const on = isPhone(), root = document.documentElement;
    root.classList.toggle("rnPhone", on);
    const sh0 = root.classList.contains("rnShort");
    if (root.classList.toggle("rnShort", on && innerHeight < 740) !== sh0) setTimeout(() => sync(true), 0);   // 단추 글 길이를 다시
    const gap = on ? shellGap() : 0;
    if (root.style.getPropertyValue("--rnShellGap") !== gap + "px") root.style.setProperty("--rnShellGap", gap + "px");
    setTimeout(() => {
      const v = on && dock && dock.offsetHeight ? dock.offsetHeight + "px" : "0px";
      if (root.style.getPropertyValue("--rnDockH") === v) return;
      root.style.setProperty("--rnDockH", v);
      dispatchEvent(new Event("resize"));   // 무대 크기(screen_zoom.js panoFit)가 막대 높이를 다시 읽게 — 같은 값이면 여기서 멈춤
    }, 0);
  }
  function buildDock(){
    if (dock || !$("#rack")) return;
    dock = document.createElement("div"); dock.id = "rnDock"; dock.setAttribute("role", "region"); dock.setAttribute("aria-label", "방 조작 막대");
    dock.innerHTML = `<div class="dkYear"><button type="button" class="dkPrev" aria-label="이전 해">◀</button>
      <button type="button" class="dkPlate" aria-label="연도 고르기"><small>내집 오락실 › ${esc(ROOM_NAME)}</small><b></b></button>
      <button type="button" class="dkNext" aria-label="다음 해">▶</button></div>
      <div class="dkList" role="group" aria-label="그해 게임"></div>
      <div class="dkAct"><button type="button" class="dkRun"></button><button type="button" class="dkVid">⛶ 크게</button><button type="button" class="dkInfo">📝 쪽지</button><button type="button" class="dkFind" aria-label="모든 방 게임 찾기">🔍</button></div>`;
    document.body.appendChild(dock);
    const click = sel => { const el = $(sel); if (el) el.click(); return !!el; };
    dock.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      e.stopPropagation();   // 방의 「바깥 누르면 연도 창 닫기」로 가지 않게
      if (b.classList.contains("dkPrev")) click("#prev");
      else if (b.classList.contains("dkNext")) click("#next");
      else if (b.classList.contains("dkPlate")) click("#yearBtn") || click("#plate");
      else if (b.classList.contains("dkRun")) click("#runBtn");
      else if (b.classList.contains("dkVid")){ if (!((document.fullscreenEnabled || document.webkitFullscreenEnabled) && click("#fullBtn"))) click("#ytBtn"); }
      else if (b.classList.contains("dkInfo")) sheet(true);
      else if (b.classList.contains("dkFind")) openSearch();
      else if (b.dataset.i != null){ const r = document.querySelectorAll("#rack .rom")[+b.dataset.i]; if (r) r.click(); }
    });
  }
  let dockSig = "";
  function dockSync(s, title, yl, roms, ci){
    if (!dock) return;
    dock.querySelector(".dkPlate b").textContent = yl;
    const list = dock.querySelector(".dkList"), ls = roms.map(r => r.title || txt(r.querySelector(".t"))).join("\n");
    if (ls !== dockSig){
      dockSig = ls;
      list.innerHTML = roms.map((r, i) => { const t = txt(r.querySelector(".t")) || (r.title || "").split(" — ")[0];
        return `<button type="button" data-i="${i}" aria-current="false" title="${esc(r.title || t)}">${r.querySelector(".pl") ? `<span class="pl" aria-label="바로 실행">▶</span>` : ""}${esc(t)}</button>`; }).join("");
    }
    [...list.children].forEach((b, i) => b.setAttribute("aria-current", i === ci ? "true" : "false"));
    const cb = list.children[ci];
    if (cb && isPhone()){ const want = cb.offsetLeft - (list.clientWidth - cb.offsetWidth) / 2; if (Math.abs(list.scrollLeft - want) > 4) list.scrollTo({left: want, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"}); }
    const run = dock.querySelector(".dkRun");
    run.classList.toggle("off", !s.runnable);
    const short = document.documentElement.classList.contains("rnShort");
    run.textContent = short ? (s.runnable ? "▶ 실행" : "☰ 목록") : s.runnable ? "▶ " + (s.runLab || "게임 실행하기") : "☰ " + (s.runLab || "목록에서 찾기");
    run.setAttribute("aria-label", s.runnable ? s.runLab || "게임 실행하기" : s.runLab || "목록에서 찾기");
    const vid = dock.querySelector(".dkVid");
    vid.disabled = !s.hasVid;
    vid.title = s.hasVid ? "TV 화면을 크게" : "이 게임은 영상이 없어요";
    if (sh && sh.classList.contains("show")) fillSheet();
    if (isPhone()) phoneFit();
  }
  /* 쪽지 시트 */
  // 쪽지 시트의 Esc 는 시트 안에서만 받았다 → 안드로이드 뒤로(app_back.js)·브라우저 뒤로(phone_shell.js)가 body 에 보내는 Esc 로는 닫히지 않던 것(2026-12-03)
  addEventListener("keydown", e => {
    if (e.key !== "Escape" || !sh || !sh.classList.contains("show")) return;
    e.preventDefault(); e.stopPropagation(); sheet(false);
  }, true);
  function fillSheet(){
    const s = gameState(), h = statHtml(s);
    sh.querySelector("h2").textContent = txt($("#nTitle"));
    sh.querySelector(".shEn").textContent = txt($("#nEn"));
    sh.querySelector(".shTags").innerHTML = [...document.querySelectorAll("#nTags span")].map(x => `<span>${esc(txt(x))}</span>`).join("");
    sh.querySelector(".shMemo").textContent = txt($("#nMemo"));
    sh.querySelector(".shSrc").textContent = txt($("#nSrc"));
    const st = sh.querySelector(".rnStat"); st.className = "rnStat " + h.cls; st.innerHTML = h.h;
    const go = sh.querySelector(".go"); go.classList.toggle("off", !s.runnable); go.textContent = s.runnable ? "▶ " + (s.runLab || "게임 실행하기") : "☰ " + (s.runLab || "목록에서 찾기");
    const yt = sh.querySelector(".shYt"); yt.textContent = s.hasVid ? "유튜브에서 보기 ↗" : "유튜브에서 찾기 ↗";
    const mu = sh.querySelector(".shMu"), mb = $("#museumBtn"); mu.hidden = !mb; if (mb) mu.textContent = "🏛 " + txt(mb);
  }
  function sheet(on){
    if (!on){ if (!sh || !sh.classList.contains("show")) return false; sh.classList.remove("show");
      if (shFrom && shFrom.focus && shFrom.isConnected) try { shFrom.focus({preventScroll: true}); } catch (e) {}
      shFrom = null; return true; }
    if (!sh){
      sh = document.createElement("div"); sh.id = "rnSheet"; sh.setAttribute("role", "dialog"); sh.setAttribute("aria-modal", "true"); sh.setAttribute("aria-labelledby", "rnShTitle");
      sh.innerHTML = `<div class="shBox"><div class="shTop"><h2 id="rnShTitle"></h2><button type="button" class="shX" aria-label="쪽지 닫기">✕</button></div>
        <p class="shEn"></p><div class="shTags"></div><p class="shMemo"></p><div class="rnStat"></div><p class="shSrc"></p>
        <div class="shAct"><button type="button" class="go"></button><button type="button" class="shYt"></button><button type="button" class="shMu"></button></div></div>`;
      document.body.appendChild(sh);
      sh.addEventListener("click", e => {
        if (e.target === sh || e.target.closest(".shX")) return sheet(false);
        if (e.target.closest(".go")){ sheet(false); const r = $("#runBtn"); if (r) r.click(); }
        else if (e.target.closest(".shYt")){ const s = gameState(); sheet(false); if (s.hasVid) s.yt.click(); else window.open(ytSearch(enOf() || txt($("#nTitle"))), "_blank", "noopener"); }
        else if (e.target.closest(".shMu")){ sheet(false); const m = $("#museumBtn"); if (m) m.click(); }
      });
      sh.addEventListener("keydown", e => {
        if (e.key === "Escape"){ e.preventDefault(); e.stopPropagation(); sheet(false); }
        else if (e.key === "Tab"){
          const f = [...sh.querySelectorAll("button")].filter(x => !x.hidden && x.offsetParent); const i = f.indexOf(document.activeElement);
          if (e.shiftKey && i <= 0){ e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1){ e.preventDefault(); f[0].focus(); }
        }
        e.stopPropagation();   // 방의 키(←→ 해 바꾸기 등)로 새지 않게
      });
    }
    fillSheet();
    shFrom = document.activeElement;
    sh.classList.add("show");
    sh.querySelector(".shX").focus({preventScroll: true});
    return true;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addButton); else addButton();
  // 방 페이지가 단추줄을 늦게 그리는 경우(home_room.js 가 DOMContentLoaded 뒤에 그린다)
  addEventListener("load", addButton);

  /* 박물관으로 바로 — 입구 「🏛 박물관」·게임 찾기 「○○ 박물관 보기」가 sessionStorage["arcade.museum"] = 이 방 파일 이름 을 적고 온다.
     읽고 지운 뒤, 방이 박물관 단추를 다 차리면(home_room.js 는 늦게 그린다) 그 단추를 누른다 — 인트로 위로 박물관이 열린다 */
  try {
    const want = (sessionStorage.getItem("arcade.museum") || "").toLowerCase().split(/[?#]/)[0].split("/").pop();
    if (want && want === (location.pathname.split("/").pop() || "").toLowerCase()){
      sessionStorage.removeItem("arcade.museum");
      const openMu = n => { const b = document.getElementById("museumBtn"); if (b && b.onclick) b.click(); else if (n < 60) setTimeout(() => openMu(n + 1), 150); };
      if (document.readyState === "complete") setTimeout(() => openMu(0), 0); else addEventListener("load", () => setTimeout(() => openMu(0), 0));
    }
  } catch (e) {}

  window.RoomNav = {open, close, isOpen, help: showHelp, search: openSearch};
})();
