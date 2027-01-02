/* 길보드 — 모든 방이 함께 쓰는 「길보드 최신 히트곡」 테이프(모든 방 공용)
   · 자료: music.js(window.MSX_MUSIC) — 테이프 넷: 「가요」 그달 가요 차트 열 곡(1983~2011 — 1998년 2월까지 KBS 가요톱10, 3월부터 SBS 인기가요.
     그달 1위·(1991년까지) 2~10위, 모자라면 앞뒤 달 1위곡), 「팝송」 그해 빌보드 히트 열 곡(1983~2011, 해를 따라감),
     「엔카」 1977~2011 엔카 명곡, 「93~ 내 연습 테이프」.
   · 가요·팝송은 곡 목록(「📼 길보드」 이름을 누름)의 해 단추로 직접 고를 수도 있다(가요는 달 단추도).
   · 방에서 해를 바꾸면(주소 #1986) 그해 차트로 갈아 끼운다. 차트가 없는 해는 가장 가까운 해 — 2012년 이후 방은 「최신」 2011년 차트,
     연도 미상(#0)이면 듣던 해 그대로. 노래가 나오는 동안에는 방·해를 바꿔도 듣던 곡을 그대로 이어 튼다(한 곡을 계속 듣게) —
     ■ 로 멈춘 뒤에 해를 바꿀 때만 방의 해를 따라간다.
   · 어느 방에서든 왼쪽 아래 「📼 길보드」 단추로 ▶ 시작 · ■ 정지 · ⏭ 다음 곡, 이름을 누르면 곡 목록.
     MSX 방에 들어가지 않아도 된다. MSX 방(home.html)의 카세트 데크·앰프·달력은 이 엔진을 그대로 쓴다(home_music.js).
   · 방을 옮겨도 끊기지 않는다: 이 엔진(숨긴 유튜브 플레이어·단추)은 바깥 틀 shell.html 에 하나만 있고, 방 페이지는 그 안의
     iframe 에서 바뀐다(방 페이지 <head> 의 shell_boot.js 가 바깥 틀로 데려온다). 방 안의 이 파일은 window.GIL 을 바깥 틀 것으로 빌려 쓴다.
   · 무엇을 틀고 있었는지(테이프·달·곡·위치·재생 중인지)는 이 브라우저에 기억해, 새로 고침하거나 앱을 다시 켜도 이어서 튼다
     (?noshell 로 방 하나만 열었을 때도 같은 기억으로 이어 튼다 — 이때는 페이지가 바뀌는 순간 잠깐 끊김).
     (웹뷰가 소리 자동 재생을 막으면 단추가 깜빡이며 기다리다가, 방 어디든 처음 누르거나 키를 치면 이어 튼다.
      타우리판은 main.rs 의 --autoplay-policy, 안드로이드판은 MainActivity 의 setMediaPlaybackRequiresUserGesture(false) 로 바로 이어 튼다.)
   · 게임 창이 열리면(window.msxGameOpen(true) — 모든 방 공통) 노래를 멈추고, 닫으면 이어 튼다.
   · 창이 여럿이면 마지막에 튼 창만 소리를 낸다.
   · 노래가 나오는 동안 방 TV(유튜브)의 소리를 줄인다 — MSX 방은 msxTv.duck, 다른 방은 유튜브 iframe 에 setVolume 명령.
   다른 파일과는 window.GIL 과 이벤트 「gil:change」로만 이어진다. */
(() => {
  "use strict";
  /* ---- 바깥 틀(shell.html, shell_boot.js) 안의 방이면: 노래 엔진은 바깥 틀에 하나뿐 — 방은 그것을 빌려 쓴다 ----
     그래서 방을 옮겨도(iframe 만 바뀜) 노래가 끊기지 않는다. 방의 MSX 데크(home_music.js)도 같은 window.GIL 을 쓴다. */
  let SH = null;
  try { if (window.parent !== window && window.parent.GIL_SHELL && window.parent.GIL) SH = window.parent.GIL_SHELL; } catch (e) {}
  if (SH){
    if (window.GIL) return;
    window.GIL = window.parent.GIL;
    SH.attach(window);
    let roomOpen = window.msxGameOpen;   // 게임 창: 노래 멈춤(바깥 틀) + 방이 하던 일(TV 멈춤)
    const open = on => { SH.gameOpen(on); if (roomOpen) return roomOpen(on); };
    window.__gilRoomOpen = on => { if (roomOpen) return roomOpen(on); };
    try { Object.defineProperty(window, "msxGameOpen", {configurable: true, get: () => open, set: f => { roomOpen = f === open ? roomOpen : f; }}); } catch (e) {}
    return;
  }
  const MU = window.MSX_MUSIC;
  if (!MU || window.GIL) return;
  const IN_SHELL = !!window.GIL_SHELL;   // 바깥 틀 자신 — 방은 #room iframe 안에
  const attached = new WeakSet();        // 바깥 틀이 붙은 방 문서들(iframe 의 contentWindow 는 방이 바뀌어도 같은 객체라 문서로 가린다)
  const roomWin = () => {
    if (!IN_SHELL) return window;
    try { const w = document.getElementById("room").contentWindow; if (w && w.document && w.location.protocol !== "about:") return w; } catch (e) {}
    return null;
  };
  const KEY = "gil.v1", OWN = "gil.owner";
  const me = Math.random().toString(36).slice(2);
  const pad = n => String(n).padStart(2, "0");
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const CY = [...new Set(Object.keys(MU.months).map(k => +k.slice(0, 4)))].sort((a, b) => a - b);
  const MINY = CY[0], MAXY = CY[CY.length - 1];
  const showOf = (y, m) => { const k = `${y}-${pad(m)}`; let n = "KBS 가요톱10"; (MU.shows || []).forEach(([from, name]) => { if (k >= from) n = name; }); return n; };   // 그달 차트를 낸 프로그램

  /* ---- 상태 ---- */
  const TAPES = ["chart", "pop", "enka", "rock"].filter(t => t === "chart" || MU[t]);
  const TNAME = {chart: "가요", pop: "팝송", enka: "엔카", rock: "93~ 연습"};
  let S = {tape: "chart", cy: MINY, month: new Date().getMonth() + 1, ti: 0, playing: false, vol: 5, t: 0};
  try { Object.assign(S, JSON.parse(get(KEY) || "{}")); } catch (e) {}
  if (!+get("gil.v1.seen")){ const m = +get("home.month"), v = get("home.vol"); if (m) S.month = m; if (v) S.vol = +v; set("gil.v1.seen", "1"); }   // 예전 MSX 방 설정 이어받기
  if (!+get("gil.v1.vol-1")){ if (get(KEY) || get("home.vol")) S.vol = Math.max(0, (+S.vol || 0) - 1); set("gil.v1.vol-1", "1"); }   // 2026-11-22 「길보드 소리 1 줄여」 — 기본값 6→5, 이미 정해 둔 음량도 한 번만 한 단계 낮춤
  if (!TAPES.includes(S.tape)) S.tape = "chart";
  let want = S.playing;            // 앞 방에서 듣던 중이었나
  let resuming = want;             // 그 노래를 아직 못 이어 틀었다(플레이어를 기다리는 중) — 그사이 방이 붙거나 바뀌어도 want 를 잃지 않게
  S.playing = false;
  let gaming = false, bg = false;  // 게임 창이 열림 · 앱이 뒤로 감(안드로이드) — 이때는 저절로 틀지 않는다
  let parked = null;               // 그래서 미뤄 둔 곡 {i, t} — 돌아오면 튼다
  let roomYear = 0, primed = false, muted = false, mp = null, ready = false, pending = null, fails = 0, blocked = false;
  const save = () => set(KEY, JSON.stringify({tape: S.tape, cy: S.cy, month: S.month, ti: S.ti, playing: S.playing || resuming, vol: S.vol, t: S.t}));
  const chartYear = y => !y ? S.cy : Math.max(MINY, Math.min(MAXY, y));
  const hasChart = y => !!MU.months[`${chartYear(y)}-01`];
  const follows = () => S.tape === "chart" || S.tape === "pop";
  const songs = () => S.tape === "rock" ? MU.rock.songs : S.tape === "enka" ? MU.enka.songs
    : S.tape === "pop" ? (MU.pop.years[S.cy] || []) : (MU.months[`${S.cy}-${pad(S.month)}`] || []);
  const label = () => S.tape === "rock" ? MU.rock.title : S.tape === "enka" ? `${MU.enka.title} 테이프`
    : S.tape === "pop" ? `${S.cy} ${MU.pop.title}` : `길보드 최신 히트곡 ${S.month}월호`;
  const short = () => S.tape === "rock" ? "93~ 연습 테이프" : S.tape === "enka" ? "엔카 명곡"
    : S.tape === "pop" ? `팝송 '${String(S.cy).slice(2)}` : `'${String(S.cy).slice(2)}.${S.month}월호`;

  const subs = [];
  function changed(){ save(); render(); subs.forEach(f => { try { f(S); } catch (e) {} }); dispatchEvent(new CustomEvent("gil:change", {detail: S})); duck(); }

  /* ---- 그림: 단추와 곡 목록 ---- */
  const css = document.createElement("style");
  css.textContent = `
#gilPill{position:fixed;left:calc(10px + var(--saL,env(safe-area-inset-left,0px)));bottom:calc(10px + var(--saB,env(safe-area-inset-bottom,0px)));z-index:400;display:flex;align-items:center;gap:2px;padding:3px;border-radius:20px;background:#1b120bdd;border:2px solid #7a4a26;box-shadow:0 3px 10px #0008;font:700 13px "Noto Sans KR",sans-serif;color:#f7efe0;max-width:calc(100vw - 20px)}
#gilPill button{border:0;background:none;color:inherit;font:inherit;cursor:pointer;padding:5px 8px;border-radius:16px;white-space:nowrap}
/* 태블릿(손가락 · 폭 768~1280 · 높이 600 이상) 한 단계 작게 — 글자 · 곡 이름 폭만 줄이고 누르는 칸은 그대로(QA 13회차 P2-11) */
@media (pointer:coarse) and (min-width:768px) and (max-width:1280px) and (min-height:600px){#gilPill{font-size:11.5px}#gilPill .now{max-width:150px}}
@media (min-width:768px) and (max-width:1280px) and (min-height:600px){html.touch #gilPill{font-size:11.5px}html.touch #gilPill .now{max-width:150px}}
#gilPill button:hover{background:#ffffff1c}
#gilPill .lbl{display:flex;align-items:center;gap:6px}
#gilPill .now{max-width:220px;overflow:hidden;text-overflow:ellipsis;color:#f2c14e;font-weight:400}
#gilPill.on{border-color:#f2c14e}
#gilPill.on .lbl i{animation:gilspin 1.4s linear infinite}
#gilPill i{font-style:normal;display:inline-block}
#gilPill.wait{animation:gilwait 1s ease-in-out infinite}
@keyframes gilspin{to{transform:rotate(360deg)}}
@keyframes gilwait{50%{box-shadow:0 0 0 4px #f2c14e88}}
#gilList{position:fixed;left:calc(10px + var(--saL,env(safe-area-inset-left,0px)));bottom:calc(56px + var(--saB,env(safe-area-inset-bottom,0px)));z-index:401;width:min(440px,calc(100vw - 20px));max-height:min(70vh,560px,calc(100% - 76px - var(--saB,env(safe-area-inset-bottom,0px))));overflow:auto;overscroll-behavior:contain;display:none;padding:14px 16px;border-radius:12px;background:#1b120bf6;border:2px solid #7a4a26;color:#f7efe0;font:14px "Noto Sans KR",sans-serif;box-shadow:0 10px 30px #000a}
#gilList.show{display:block}
#gilList h3{margin:0 0 8px;font:400 22px "Black Han Sans","Noto Sans KR",sans-serif;color:#f2c14e}
#gilList h3 small{display:block;font:700 12px "Noto Sans KR";color:#cbb89a;margin-top:3px}
#gilList .mnav{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0 10px}
#gilList .mnav button,#gilList .foot button{padding:4px 8px;border-radius:6px;border:1px solid #7a4a26;background:#2a1a0e;color:#f7efe0;font:700 12px "Noto Sans KR";cursor:pointer}
#gilList .mnav button.cur{background:#f2c14e;color:#2b1d12}
#gilList .mnav.yrs{gap:3px}
#gilList .mnav.yrs button{padding:3px 5px;font-size:11px}
#gilList .mnav.tapes{gap:6px;margin:8px 0 4px}
#gilList .mnav.tapes button{padding:6px 10px;font-size:13px;border-radius:14px}
#gilList ol{list-style:none;margin:0;padding:0}
#gilList li{display:flex;align-items:center;gap:10px;padding:6px 8px;border-radius:8px;cursor:pointer}
#gilList li:hover{background:#ffffff12}
#gilList li.cur{background:#f2c14e33}
#gilList li .no{width:20px;text-align:right;color:#f2c14e;font-weight:700}
#gilList li .tt{flex:1;min-width:0}
#gilList li .tt b{display:block}
#gilList li .tt span{font-size:12px;color:#cbb89a}
#gilList li a{font-size:12px;color:#9ecbff}
#gilList .foot{display:flex;gap:6px;margin-top:10px;flex-wrap:wrap}
#gilList .src{font-size:11px;color:#a8977c;margin:8px 0 0}
#gilToast{position:fixed;left:calc(10px + var(--saL,env(safe-area-inset-left,0px)));bottom:calc(58px + var(--saB,env(safe-area-inset-bottom,0px)));z-index:402;max-width:min(440px,calc(100vw - 20px));padding:7px 12px;border-radius:9px;background:#000c;color:#fff;font:700 13px "Noto Sans KR",sans-serif;opacity:0;transition:opacity .25s;pointer-events:none}
#gilToast.show{opacity:1}
/* 손가락 화면: 단추를 손가락 크기로(누를 자리 40px 이상) — 방 아래 막대는 이 단추 높이를 재어 그만큼 비켜 선다 */
@media (pointer:coarse){#gilPill{gap:0}#gilPill button{min-height:40px;min-width:40px;padding:6px 10px;touch-action:manipulation;-webkit-tap-highlight-color:transparent}#gilPill button:active{background:#ffffff26}#gilList li{min-height:40px}#gilList .mnav button,#gilList .foot button{min-height:36px;padding:6px 10px}}
/* 태블릿(넓은 손가락 화면): 곡 목록 안 단추도 40px — 월·해 단추가 36px 남짓이라 옆 단추를 잘못 누르던 것(2026-12-03) */
@media (pointer:coarse) and (min-width:700px){#gilList .mnav button,#gilList .foot button{min-height:40px;min-width:40px}#gilList li{min-height:44px}}
/* 좁은 화면: 오른쪽 아래 LED 시계(clock.js, 약 90px)를 덮지 않게 — 글꼴 130% 의 폭 360 에서 21px, 노래 이름이 붙으면 더 겹쳤다. 모자라면 곡 이름부터 줄인다 */
@media (max-width:640px){html:not(.rnPhone) #gilPill{max-width:calc(100vw - 130px)}#gilPill button{flex:none}#gilPill .now{flex:0 1 auto;min-width:0}#gilPill .lbl{flex:0 1 auto;min-width:0}#gilTxt{overflow:hidden;text-overflow:ellipsis}}
#gilPill button:focus-visible,#gilList button:focus-visible,#gilList li:focus-visible{outline:3px solid #ffe14d;outline-offset:1px}
#gilBox{position:fixed;left:-400px;top:0;width:200px;height:113px;opacity:0;pointer-events:none}`;
  document.head.appendChild(css);
  document.body.insertAdjacentHTML("beforeend",
    `<div id="gilPill" role="group" aria-label="길보드 테이프"><button class="lbl" id="gilLbl" title="곡 목록 보기"><i>📼</i><span id="gilTxt">길보드</span></button><button id="gilPP" aria-label="재생">▶</button><button id="gilNx" aria-label="다음 곡">⏭</button><span class="now" id="gilNow"></span></div>`
    + `<div id="gilList" role="dialog" aria-label="길보드 곡 목록"></div><div id="gilToast"></div><div id="gilBox"><div id="gilYt"></div></div>`);
  const $ = s => document.getElementById(s);

  function toast(t){
    const rw = roomWin(), room = rw && rw.document.getElementById("toast");   // 방의 알림 자리가 있으면 거기에
    if (room && room.offsetParent !== null){ room.textContent = t; room.classList.add("show"); clearTimeout(toast.r); toast.r = setTimeout(() => room.classList.remove("show"), 2600); }
    else { const el = $("gilToast"); el.textContent = t; el.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("show"), 2600); }
  }

  function render(){
    const s = songs()[S.ti];
    $("gilPill").classList.toggle("on", S.playing);
    $("gilPill").classList.toggle("wait", blocked && !S.playing);
    $("gilTxt").textContent = `길보드 ${short()}`;
    $("gilPP").textContent = S.playing ? "■" : blocked ? "▶ 이어 듣기" : "▶";
    $("gilPP").setAttribute("aria-label", S.playing ? "정지" : "재생");
    $("gilNow").textContent = S.playing && s ? `${S.ti + 1}. ${s.artist} — ${s.title}` : "";
    if ($("gilList").classList.contains("show")) renderList();
  }
  function renderList(){
    const list = songs(), room = !roomYear || roomYear === S.cy || !follows() ? ""
      : chartYear(roomYear) === S.cy ? ` (방은 ${roomYear}년 — ${roomYear > MAXY ? "가장 최신" : "가장 이른"} 차트)`
      : S.playing ? ` (방은 ${roomYear}년 — 듣던 테이프 그대로, ■ 멈춘 뒤 해를 바꾸면 그해로)`
      : ` (방은 ${roomYear}년 — 고른 해 그대로, 방에서 해를 바꾸면 그해로)`;
    const sub = S.tape === "rock" ? "1993년 이후 — 일렉트릭 기타로 치던 곡들"
      : S.tape === "enka" ? `${list.length}곡 · 그 시절 누구나 알던 일본 엔카`
      : S.tape === "pop" ? `${S.cy}년 · 빌보드 히트 ${list.length}곡${room}`
      : `${S.cy}년 ${S.month}월 · ${showOf(S.cy, S.month)} ${list.length}곡${room}`;
    const srcTxt = S.tape === "rock" ? "내가 기억하는 곡들 — tools/find_music.py 의 ROCK."
      : S.tape === "pop" || S.tape === "enka" ? MU[S.tape].src + "."
      : MU.src + " · 길보드(리어카 테이프)는 기록이 없어 대신 씀.";
    $("gilList").innerHTML = `<h3>${esc(label())}<small>${esc(sub)}</small></h3>`
      + `<div class="mnav tapes">${TAPES.map(t => `<button data-t="${t}" class="${t === S.tape ? "cur" : ""}">${t === "chart" ? "📼" : t === "pop" ? "🎸" : t === "enka" ? "🎌" : "🤘"} ${TNAME[t]}</button>`).join("")}</div>`
      + (S.tape === "chart" ? `<div class="mnav">${Array.from({length: 12}, (_, i) => `<button data-m="${i + 1}" class="${i + 1 === S.month ? "cur" : ""}">${i + 1}월</button>`).join("")}</div>` : "")
      + (follows() ? `<div class="mnav yrs">${(S.tape === "pop" ? Object.keys(MU.pop.years).map(Number) : CY).map(y => `<button data-y="${y}" class="${y === S.cy ? "cur" : ""}">${y}</button>`).join("")}</div>` : "")
      + `<ol>${list.map((s, i) => `<li data-i="${i}" class="${S.playing && i === S.ti ? "cur" : ""}"><span class="no">${i + 1}</span><span class="tt"><b>${esc(s.title)}</b><span>${esc(s.artist)}${s.note ? " · " + esc(s.note) : ""}</span></span>${s.video ? `<a href="https://www.youtube.com/watch?v=${s.video.id}" target="_blank" rel="noopener" title="${esc(s.video.title)} — ${esc(s.video.channel)}">유튜브 ↗</a>` : ""}</li>`).join("")}</ol>`
      + `<div class="foot"><button data-a="${S.playing ? "stop" : "play"}">${S.playing ? "■ 정지" : "▶ 재생"}</button>${window.arcadeHaptics ? `<button data-a="buzz">${window.arcadeHaptics() ? "📳 진동 켬" : "📴 진동 끔"}</button>` : ""}<button data-a="close">✕ 닫기</button></div>`
      + `<p class="src">${esc(srcTxt)} 노래는 유튜브 영상으로 재생됩니다.</p>`;
  }
  function showList(on){ $("gilList").classList.toggle("show", on); if (on) renderList(); }

  /* ---- 유튜브(숨긴 플레이어) ---- */
  function ensure(){
    if (mp) return true;
    if (!(window.YT && YT.Player)) return false;
    mp = new YT.Player("gilYt", {width: 200, height: 113, playerVars: {autoplay: 0, controls: 0, rel: 0, playsinline: 1},
      events: {
        onReady: () => { ready = true; mp.setVolume(S.vol * 10); if (muted) mp.mute(); if (pending){ const p = pending; pending = null; autoPlay(p.i, p.t); } },
        onStateChange: e => {
          if (e.data === YT.PlayerState.PLAYING){ fails = 0; if (blocked && S.playing){ blocked = false; render(); } }   // 막힌 줄 알고 멈춘 직후 늦게 온 신호면(S.playing 아님) 「▶ 이어 듣기」 를 지우지 않는다
          else if (e.data === YT.PlayerState.ENDED && S.playing){ S.t = 0; autoPlay(S.ti + 1); }
        },
        onError: e => {
          if (!S.playing) return;
          const s = songs()[S.ti]; fails++;
          toast(`「${s ? s.title : "이 곡"}」 — 여기서는 재생되지 않아 다음 곡으로 (유튜브 오류 ${e.data})`);
          if (fails >= songs().length){ stop(); toast("이 테이프는 지금 재생되는 곡이 없어요"); } else setTimeout(() => { if (S.playing) autoPlay(S.ti + 1); }, 1200);
        }}});
    return true;
  }
  if (!document.querySelector('script[src*="youtube.com/iframe_api"]')){
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { if (prev) prev(); };
    const tag = document.createElement("script"); tag.src = "https://www.youtube.com/iframe_api"; document.head.appendChild(tag);
  }
  // 안드로이드 웹뷰는 이 플레이어도 화면과 같은 메인 스레드라, 뜨자마자 홀에 들어가면 홀의 영상과 겹쳐 1초쯤 묶었다 → 오락실(index.html 의 ArcadeGilLater)에서는 미리 안 만든다.
  // ▶ 를 누르면 playAt 의 ensure 가 바로 만들고, 다른 방으로 가면 3초 뒤에 만든다. 듣던 노래(want)나 누른 노래(pending)가 있으면 미루지 않는다
  (function wait(n, calm){
    if (mp) return;
    let later = false, early = false;
    if (!want && !pending) try { const w = roomWin(); later = !!(w && w.ArcadeGilLater && w.ArcadeGilLater()); early = IN_SHELL && !(w && attached.has(w.document)); } catch (e) {}   // early: 방이 아직 안 떴다 — 유튜브가 먼저 오면 오락실인지 모른 채 만들었다
    if (early && n < 40){ setTimeout(() => wait(n + 1, calm), 500); return; }
    if (later || calm > 0){ setTimeout(() => wait(n, later ? 6 : calm - 1), 500); return; }
    if (!ensure() && n < 120) setTimeout(() => wait(n + 1, 0), 500);
  })(0, 0);

  function playAt(k, t){
    const list = songs(); if (!list.length) return;
    S.ti = (k + list.length) % list.length;
    const s = list[S.ti];
    S.playing = true; resuming = false; parked = null; set(OWN, me);
    if (!t) S.t = 0;
    changed();
    if (!s.video){ toast(`「${s.title}」 영상이 없어 건너뜁니다`); fails++; if (fails < list.length) setTimeout(() => { if (S.playing) autoPlay(S.ti + 1); }, 800); else stop(); return; }
    if (!ready){ pending = {i: S.ti, t: t || 0}; if (!ensure()) toast("유튜브를 불러오는 중이에요"); return; }
    mp.loadVideoById({videoId: s.video.id, startSeconds: t || 0});
    mp.setVolume(S.vol * 10); muted ? mp.mute() : mp.unMute();
    if (!t) toast(`♪ ${S.tape === "rock" || S.tape === "enka" ? "" : S.ti + 1 + ". "}${s.artist} — ${s.title}${s.note ? "  (" + s.note + ")" : ""}`);
  }
  function next(){ playAt(S.ti + 1); }
  // 누른 것이 아니라 저절로 트는 길(플레이어가 막 준비됨 · 다음 곡) — 게임 창이 열렸거나 앱이 뒤에 있으면 돌아올 때까지 미룬다.
  // ▶ 를 누르자마자 나가면 그때는 플레이어가 없어 멈출 것도 없었고, 뒤늦게 준비되면서 뒤에서 노래가 나왔다(QA 30회차 P3-52)
  function autoPlay(i, t){ if (gaming || bg) parked = {i, t}; else playAt(i, t); }
  function unpark(){ if (gaming || bg || !parked) return false; const p = parked; parked = null; if (S.playing) playAt(p.i, p.t); return true; }
  function stop(keepWish){
    if (mp && ready){ try { S.t = mp.getCurrentTime() || 0; } catch (e) {} mp.stopVideo(); }
    pending = parked = null; blocked = resuming = false;
    S.playing = false;
    if (!keepWish) want = false;   // 멈춘 뒤에 해를 바꾸면 그때부터 방의 해를 따라간다(멈추자마자 바꾸지는 않음 — ▶ 로 같은 곡을 다시 듣게)
    if (keepWish){ render(); duck(); }   // 다른 창이 가져감 — 기억은 그대로
    else changed();
  }
  function play(){ fails = 0; blocked = false; playAt(S.ti, S.t > 3 ? S.t : 0); }
  function toggle(){ S.playing ? (stop(), toast("■ 길보드를 멈췄어요")) : play(); }
  function setTape(t, andPlay){
    const was = S.tape; S.tape = TAPES.includes(t) ? t : "chart"; S.ti = 0; S.t = 0; fails = 0;
    if (was !== S.tape && follows() && roomYear && !(S.playing || want)) S.cy = chartYear(roomYear);   // 해 따라가는 테이프로 바꾸면 방의 해부터
    if (andPlay || (S.playing && was !== S.tape)) playAt(0); else changed();
    return was !== S.tape;
  }
  function eject(){ const to = TAPES[(TAPES.indexOf(S.tape) + 1) % TAPES.length]; setTape(to); toast(`⏏ 「${label()}」를 넣었어요`); }   // 가요 → 팝송 → 엔카 → 93~ 연습 → 가요
  function setCy(y){   // 가요·팝송 곡 목록의 해 단추 — 그해 테이프로 바꿔 끼운다
    y = chartYear(+y); if (y === S.cy) return;
    S.cy = y; S.ti = 0; S.t = 0; fails = 0;
    if (S.playing) playAt(0); else changed();
  }
  function setMonth(m){
    S.month = ((m - 1 + 12) % 12) + 1;
    if (S.tape === "chart"){ S.ti = 0; S.t = 0; fails = 0; if (S.playing) playAt(0); else changed(); } else changed();
  }
  function setYear(y){
    y = +y || 0; if (y === roomYear) return;
    const first = !primed; primed = true; roomYear = y;
    // 듣고 있는(또는 이어 들으려는) 노래는 방·해를 바꿔도 그대로 — 한 곡을 계속 듣고 싶어서 고른 것(2026-11-22 사용자)
    // 멈춰 있을 때만 방의 해를 따라 다음에 틀 테이프를 바꿔 둔다(■ 로 멈춘 뒤 해를 바꾸면 그해 차트).
    if (S.playing || want || blocked){ render(); return; }
    const cy = chartYear(y); if (cy === S.cy){ render(); return; }
    S.cy = cy;
    if (follows()){ S.ti = 0; S.t = 0; }
    changed();
  }
  function setVol(v){ S.vol = Math.max(0, Math.min(10, v)); if (mp && ready) mp.setVolume(S.vol * 10); changed(); }
  function setMuted(b){ muted = !!b; if (mp && ready) muted ? mp.mute() : mp.unMute(); }

  /* ---- 방 TV 소리 줄이기 ---- */
  let ducked = false;
  function duck(){
    const on = S.playing, rw = roomWin();
    if (!rw) return;
    if (rw.msxTv && rw.msxTv.duck){ if (on !== ducked) rw.msxTv.duck(on); ducked = on; return; }
    if (!on && !ducked) return;
    ducked = on;
    rw.document.querySelectorAll('iframe[src*="youtube"]').forEach(f => {
      if (f.closest("#gilBox")) return;
      try { f.contentWindow.postMessage(JSON.stringify({event: "command", func: "setVolume", args: [on ? 30 : 80]}), "*"); } catch (e) {}
    });
  }
  setInterval(() => { if (S.playing){ ducked = false; duck(); } }, 3000);   // 방이 TV 영상을 바꿔 끼워도 다시 줄임

  /* ---- 위치 기억 · 방 연도 · 다른 창 ---- */
  setInterval(() => { if (S.playing && mp && ready){ try { S.t = mp.getCurrentTime() || S.t; save(); } catch (e) {} } }, 3000);
  addEventListener("pagehide", () => { if (S.playing && mp && ready){ try { S.t = mp.getCurrentTime() || S.t; } catch (e) {} } save(); });
  const readHash = () => {
    const rw = roomWin(); if (!rw || IN_SHELL && !attached.has(rw.document)) return;   // 막 바뀐 방은 붙기 전까지 기다린다(앞 방 기준으로 해를 따라가지 않게)
    const h = rw.location.hash, y = +h.slice(1);
    if (y >= 1970 && y < 2100 || y === 0 && h === "#0") setYear(y);
  };
  addEventListener("hashchange", readHash);
  setInterval(readHash, 1000);   // 방은 history.replaceState 로 해를 바꿔 hashchange 가 없다
  addEventListener("storage", e => {
    if (e.key === OWN && e.newValue !== me && S.playing){ stop(true); toast("다른 창에서 길보드를 틀어 여기선 멈췄어요"); }
  });

  /* ---- 단추 ---- */
  $("gilPP").onclick = e => { e.stopPropagation(); toggle(); };
  $("gilNx").onclick = e => { e.stopPropagation(); fails = 0; playAt(S.ti + 1); };
  $("gilLbl").onclick = e => { e.stopPropagation(); showList(!$("gilList").classList.contains("show")); };
  $("gilList").addEventListener("click", e => {
    e.stopPropagation();
    if (e.target.closest("a")) return;
    const m = e.target.closest("[data-m]"); if (m){ setMonth(+m.dataset.m); return; }
    const y = e.target.closest("[data-y]"); if (y){ setCy(y.dataset.y); return; }
    const t = e.target.closest("[data-t]"); if (t){ if (setTape(t.dataset.t)) toast(`⏏ 「${label()}」를 넣었어요`); return; }
    const li = e.target.closest("li[data-i]"); if (li){ fails = 0; playAt(+li.dataset.i); return; }
    const a = e.target.closest("[data-a]"); if (!a) return;
    if (a.dataset.a === "close") showList(false);
    else if (a.dataset.a === "play") play();
    else if (a.dataset.a === "stop") stop();
    else if (a.dataset.a === "buzz"){ window.arcadeHaptics(!window.arcadeHaptics()); renderList(); }   // 안드로이드 앱만(native_app.js)
  });
  document.addEventListener("click", e => { if (!e.target.closest("#gilList,#gilPill,[data-gil]")) showList(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") showList(false); });

  window.GIL = {
    get state(){ return S; }, get roomYear(){ return roomYear; },
    songs, label, short, hasChart, chartYear, toast, render,
    play, playAt: k => { fails = 0; playAt(k); }, stop: () => stop(), toggle, next: () => { fails = 0; next(); },
    tapes: TAPES, setTape, eject, setMonth, setCy, setYear, setVol, setMuted, showList, on: f => subs.push(f),
  };
  readHash();
  render();
  // 앞 방에서 듣던 노래 이어 틀기 — 막히면 단추가 「▶ 이어 듣기」로 기다린다
  if (want){
    (function resume(n){
      if (!resuming) return;   // 기다리는 사이 직접 틀었거나 멈췄다
      if (!ready && n >= 60){ want = resuming = false; return; }
      if (!ready || gaming || bg){ setTimeout(() => resume(ready ? n : n + 1), 500); return; }
      playAt(S.ti, S.t > 3 ? S.t : 0);
      setTimeout(() => {   // 3.5초 안에 소리가 안 나면(자동 재생 막힘) 멈추고 「▶ 이어 듣기」 를 기다린다
        const st = mp.getPlayerState ? mp.getPlayerState() : -1;
        if (!S.playing || gaming || bg || st === YT.PlayerState.PLAYING || st === YT.PlayerState.BUFFERING) return;
        mp.stopVideo(); S.playing = false; blocked = true; render();
      }, 3500);
    })(0);
  }
  // 자동 재생이 막힌 곳(브라우저·안드로이드 웹뷰)에서는 방 어디든 처음 누르거나 키를 치는 순간 이어 튼다 — 단추를 찾지 않아도 된다
  const wake = e => {
    if (!blocked || S.playing || gaming) return;
    if (e.target && e.target.closest && e.target.closest("#gilPill,#gilList")) return;   // 단추는 제 일을 한다
    play();
  };
  ["pointerup", "keydown", "touchend"].forEach(t => addEventListener(t, wake, true));

  /* ---- 게임 창이 열린 동안은 노래를 멈췄다가 닫으면 이어 튼다 ----
     방마다 window.msxGameOpen(true/false) 를 부른다(게임 창 play_window.js, 타우리 main.rs 의 따로 뜨는 게임 창, MSX 방 새 탭).
     방이 나중에 msxGameOpen 을 정의해도 감싸지도록 속성으로 둔다. */
  let roomOpen = window.msxGameOpen;
  function gameOpen(on){
    on = !!on;
    if (on !== gaming){
      gaming = on;
      if (on && S.playing && mp && ready){ try { mp.pauseVideo(); } catch (e) {} }
      else if (!on && !unpark() && S.playing && mp && ready){ try { mp.playVideo(); } catch (e) {} }
    }
    if (!IN_SHELL && roomOpen) return roomOpen(on);
  }
  if (!IN_SHELL){
    try { Object.defineProperty(window, "msxGameOpen", {configurable: true, get: () => gameOpen, set: f => { roomOpen = f === gameOpen ? roomOpen : f; }}); } catch (e) {}
    return;
  }

  /* ---- 안드로이드 앱이 뒤로 가면(홈 단추·다른 앱) 노래를 잠깐 멈췄다가 돌아오면 잇는다(2026-12-03) ----
     Capacitor 가 바깥 틀에 document "pause"/"resume" 을 보낸다. 웹·타우리에서는 이 신호가 오지 않는다. */
  let bgHeld = false;
  document.addEventListener("pause", () => { bg = true; if (S.playing && mp && ready && !gaming){ try { mp.pauseVideo(); bgHeld = true; } catch (e) {} } });
  document.addEventListener("resume", () => { bg = false; if (!unpark() && bgHeld && S.playing && mp && ready && !gaming){ try { mp.playVideo(); } catch (e) {} } bgHeld = false; });

  /* ---- 바깥 틀: 방(iframe)이 바뀔 때마다 그 방에 붙는다 ---- */
  // 타우리 main.rs 는 따로 뜨는 게임 창을 열고 닫을 때 맨 위 창(바깥 틀)의 msxGameOpen 을 부른다 → 노래 멈춤 + 방 TV 멈춤
  window.msxGameOpen = on => { gameOpen(on); const rw = roomWin(); try { if (rw && rw.__gilRoomOpen) rw.__gilRoomOpen(on); } catch (e) {} };
  window.GIL_SHELL.gameOpen = gameOpen;
  window.GIL_SHELL.attach = w => {
    if (!w || attached.has(w.document)) return;
    attached.add(w.document);
    subs.length = 0;                     // 앞 방의 데크 그림 등은 이제 없다
    if (muted){ muted = false; if (mp && ready) mp.unMute(); }   // MSX 방 TV 음소거는 그 방에서만
    if (gaming) gameOpen(false);         // 게임 창을 연 채 방을 떠났으면 다시 튼다
    ducked = false; primed = false; roomYear = 0; want = S.playing || resuming;   // 듣던 테이프는 새 방에서도 그대로(방 안에서 해를 바꿀 때부터 따라감)
    try {
      w.document.addEventListener("click", e => { if (!(e.target.closest && e.target.closest("[data-gil]"))) showList(false); });
      w.document.addEventListener("keydown", e => { if (e.key === "Escape") showList(false); });
      ["pointerup", "keydown", "touchend"].forEach(t => w.addEventListener(t, wake, true));
    } catch (e) {}
    setTimeout(() => { readHash(); duck(); }, 0);
  };
})();
