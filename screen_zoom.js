/* 내집 오락실 — 게임 화면 크게 보기(모든 방 공용)
   · 「화면 2배」: 방의 TV(#tv)를 2배로 키워 무대 가운데 위쪽에 두고, 기계·패드는 TV 앞(아래)으로, 꽂이는 왼쪽에 줄여서,
     실행 단추·쪽지는 오른쪽으로 옮긴다. 2배가 무대(1600×900)를 넘는 방(세로로 긴 게임보이 등)은 들어가는 만큼만 키운다.
     켜고 끈 상태는 이 브라우저에 기억한다(처음엔 켜짐).
   · 「최대 화면」: 화면(.tv .scr)만 전체 화면으로(브라우저 Fullscreen API). Esc 로 돌아온다.
   · 단축키: Z = 화면 2배 켜고 끄기, F = 최대 화면.
   방 페이지가 맨 끝에 부른다(방 DOM 이 다 만들어진 뒤). 위치는 무대 좌표(1600×900)로 한 번 계산해 <style> 로 넣는다. */
(() => {
  "use strict";
  const KEY = "room.bigscr";
  const $ = s => document.querySelector(s);
  const tv = $("#tv"), stage = $("#stage");
  if (!tv || !stage) return;
  const room = (location.pathname.split("/").pop() || "").replace(/\.html$/, "");
  const get = () => { try { return localStorage.getItem(KEY); } catch(e){ return null; } };
  const set = v => { try { localStorage.setItem(KEY, v); } catch(e){} };
  const box = el => el ? {x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight} : null;

  // 「최대 화면」: 그 시절 게임 화면은 4:3 — 화면 높이에 꽉 찬 4:3 창만 보이고, 양옆(넓은 화면의 남는 곳)은 모니터 베젤로 채운다.
  // 영상(16:9 안에 4:3 게임)은 4:3 창 높이에 맞춰 키워 가운데만 보이게. 게임보이·게임 & 워치는 화면 모양이 달라 예전처럼 꽉 채운다.
  const FS43 = !["gb", "gba", "gnw", "n3ds", "vita", "x360", "wii", "ps3", "psp"].includes(room);   // 화면 모양이 4:3 이 아닌 방(게임보이·게임 & 워치·16:9 기계)은 꽉 채운다
  const FS43_CSS = `
    .tv .scr .fsWin{display:none}
    .tv .scr:fullscreen{--fh:min(100vh,75vw);--fw:calc(var(--fh) * 4 / 3);border-radius:0 !important;
      background:radial-gradient(70% 90% at 50% 45%,#2f3034,#141416 75%) !important}
    .tv .scr:fullscreen iframe,.tv .scr:fullscreen #yt{inset:auto !important;left:50% !important;top:50% !important;
      height:calc(var(--fh) * 1.1) !important;width:calc(var(--fh) * 1.1 * 16 / 9) !important;transform:translate(-50%,-50%) !important}
    .tv .scr:fullscreen .static{inset:auto !important;left:50% !important;top:50% !important;width:var(--fw);height:var(--fh);transform:translate(-50%,-50%)}
    .tv .scr:fullscreen::after{inset:auto !important;left:50% !important;top:50% !important;width:var(--fw);height:var(--fh);transform:translate(-50%,-50%);border-radius:2.4% / 3.2%}
    .tv .scr:fullscreen .glare{inset:auto !important;left:50% !important;top:50% !important;width:var(--fw);height:var(--fh);transform:translate(-50%,-50%);border-radius:2.4% / 3.2%}
    /* 4:3 창의 테두리부터 화면 끝까지: 유리 가장자리 → 안쪽 턱 → 베젤 → 바깥 몸통 (그림자 고리로 채움) */
    .tv .scr:fullscreen .fsWin{display:block;position:absolute;z-index:6;left:50%;top:50%;width:var(--fw);height:var(--fh);transform:translate(-50%,-50%);pointer-events:none;
      border-radius:2.4% / 3.2%;box-shadow:inset 0 0 22px 6px #000c,0 0 0 2px #000,0 0 0 1.4vh #0b0b0d,0 0 0 1.7vh #3a3b40,0 0 0 4.2vh #1d1e21,0 0 0 4.5vh #44454a,0 0 0 200vmax #262729}
    .tv .scr:fullscreen .fsWin::after{content:"";position:absolute;top:0;bottom:0;left:calc(100% + 4.5vh);width:calc((100vw - var(--fw)) / 2 - 4.5vh);
      background:linear-gradient(90deg,#0000,#ffffff08 40%,#0000),repeating-linear-gradient(#0000 0 3px,#00000012 3px 4px)}
    .tv .scr:fullscreen .fsWin::before{content:"";position:absolute;top:0;bottom:0;right:calc(100% + 4.5vh);width:calc((100vw - var(--fw)) / 2 - 4.5vh);
      background:linear-gradient(90deg,#0000,#ffffff08 60%,#0000),repeating-linear-gradient(#0000 0 3px,#00000012 3px 4px)}`;
  const st = document.createElement("style"); st.id = "bigscrCss"; document.head.appendChild(st);
  // 최대 화면 · 단추 모양(늘 켜 둠)
  const base = document.createElement("style");
  base.textContent = `
    ${FS43 ? FS43_CSS : `
    .tv .scr:fullscreen{border-radius:0 !important;background:#000}
    .tv .scr:fullscreen iframe,.tv .scr:fullscreen #yt{inset:0 !important;width:100% !important;height:100% !important;transform:none !important}
    .tv .scr:fullscreen::after{border-radius:0;box-shadow:none}
    .tv .scr:-webkit-full-screen{border-radius:0 !important;background:#000}
    .tv .scr:-webkit-full-screen iframe{inset:0 !important;width:100% !important;height:100% !important;transform:none !important}`}
    .hud .zbtn{white-space:nowrap}
    .bigFull{position:absolute;z-index:30;right:10px;bottom:10px;padding:6px 10px;border-radius:8px;border:2px solid #fff8;background:#000a;color:#fff;font:700 14px "Noto Sans KR",sans-serif;cursor:pointer;opacity:.75}
    .bigFull:hover{opacity:1}
    @media(max-width:600px){.bigFull{right:44px;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box}}   /* 폰: 오른쪽 가장자리 30px 는 ⚑ 진단 단추 자리 (QA P3-40) */`;
  document.head.appendChild(base);

  // 휴대폰 세로(옆으로 미는 방, 아래 panoFit)에서 한눈에 보이는 무대 폭은 620 — 2배 TV 가 그보다 넓어 화면이 잘렸다(QA 14회차 P2-12)
  const phoneTall = () => innerHeight > innerWidth * 1.15 && innerWidth < 600;
  const HANDHELD = ["gb", "gba", "gnw", "n3ds", "psp", "vita", "nds"];
  function layout(){
    const T = box(tv);
    // 게임 화면(.scr)이 TV 상자 안 어디에 있는지 — TV 상자만 보고 키우면 TV 모양 따라 화면 크기·가운데가 방마다 달랐다
    const sc = tv.querySelector(".scr");
    let S = null;
    if (sc){ let x = 0, y = 0, e = sc; while (e && e !== tv){ x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; } if (e === tv && sc.offsetWidth) S = {x, y, w: sc.offsetWidth, h: sc.offsetHeight}; }
    // 커다란 기계가 곧 화면인 방(게임보이·게임 & 워치)은 2배 그대로 — 아래쪽 단추는 무대 밖으로 넘쳐도 화면은 다 보인다
    let s = room === "gb" || room === "gnw" ? 2 : Math.min(2, 1000 / T.w, 770 / T.h);
    if (room === "n3ds") s = 1.7;   // 펼친 3DS: 위 화면과 아래 터치 화면까지 들어가게(몸 아래쪽 단추는 무대 밖으로)
    // 4:3 화면 방: 게임 화면 폭을 700px 쯤으로(패미컴 · 메가드라이브 · MSX 와 같게) — TV 가 작은 애플 II 는 2배여도 540px 로 다른 방의 2/3 였다(QA 14회차 P2-12)
    const fair = !!S && FS43 && !HANDHELD.includes(room);
    if (fair) s = Math.min(1000 / T.w, 770 / T.h, Math.max(s, 700 / S.w));
    // 휴대폰 세로: 보이는 폭(620) 안에 게임 화면이 다 들어오게(TV 테두리는 조금 잘려도 됨). 방에 들어간 뒤 #room 이 1.08배쯤 다가오니 560
    const narrow = phoneTall() && !!S && !HANDHELD.includes(room);
    if (narrow) s = Math.min(s, 560 / S.w);
    const W = T.w * s, H = T.h * s;
    // 가운데: 게임 화면 가운데를 무대 가운데(800)에 — 패미컴 TV 는 오른쪽 조작판 탓에 화면이 왼쪽으로 치우쳐 0.45 였다
    const cx = fair || narrow ? (S.x + S.w / 2) * s : W / 2;
    const left = Math.max(0, Math.min(1600 - W, 800 - cx)), top = room === "gb" ? 104 : room === "gnw" ? 110 : 98;
    const right = left + W, bottom = top + H;
    let css = `#tv{transform-origin:0 0 !important;transform:translate(${left - T.x}px,${top - T.y}px) scale(${s}) !important;z-index:5 !important}
      .cabinet,.doily,.cord,.tvglow,.antenna{display:none !important}`;
    // 기계: 게임보이는 커다란 게임보이 윗변의 팩 틈, 키가 큰 기계(X68000 탑)는 오른쪽 아래, 나머지는 TV 앞 가운데 아래
    const m = $("#machine"), mb = box(m);
    if (m){
      const ms = parseFloat((getComputedStyle(m).transform.match(/matrix\(([^,]+)/) || [])[1]) || 1;
      if (room === "n3ds"){   // 3DS 는 카드가 몸 뒤에 꽂혀 보이지 않음 — 기계 이름표·엇갈림 통신 3DS 는 감춘다
        css += `#machine,#pad{display:none !important}`;
      } else if (["gb", "gba", "psp", "vita", "nds"].includes(room)){   // 팩·UMD·카드가 몸 윗변 뒤쪽에 꽂히는 휴대용 기계
        css += `#machine{left:${800 - mb.w / 2}px !important;top:${top - 162}px !important;z-index:4 !important}`;
      } else if (mb.h * ms > 220){
        css += `#machine{left:${Math.min(1600 - mb.w * ms - 20, right + 16)}px !important;top:${900 - mb.h * ms - 6}px !important;transform-origin:0 0 !important;z-index:8 !important}`;
      } else {
        css += `#machine{left:${800 - mb.w / 2}px !important;top:${900 - mb.h * ms - 4}px !important;z-index:8 !important}`;
      }
    }
    const pad = $("#pad") || $(".joy");
    if (pad && !pad.id) pad.id = "padZ";
    const tall = m && mb.h > 220;
    if (pad && room !== "gb") css += `#${pad.id || "pad"}{left:${tall ? Math.max(10, left + 20) : Math.min(1600 - pad.offsetWidth - 10, 800 + 210)}px !important;top:${900 - pad.offsetHeight - 6}px !important;z-index:9 !important}`;
    // 꽂이: TV 왼쪽 빈자리에 맞춰 줄임
    const rack = $("#rack"), rb = box(rack);
    if (rack){
      const room_ = Math.max(200, left - 24 - rb.x);
      const k = Math.min(1, room_ / rb.w);
      css += `#rack{transform-origin:0 0 !important;transform:scale(${k.toFixed(3)}) !important;top:${Math.max(110, rb.y - 60)}px !important;z-index:7 !important}`;
    }
    // 실행 단추·쪽지·포스터: TV 오른쪽
    const ps = $(".playSide");
    if (ps) css += `.playSide{left:${Math.min(1600 - ps.offsetWidth - 8, right + 14)}px !important;top:96px !important;z-index:20 !important}`;
    const note = $("#note");
    if (note) css += `#note{left:${Math.min(1600 - note.offsetWidth - 14, right + 14)}px !important;top:${(ps ? ps.offsetHeight + 96 + 18 : 260)}px !important;z-index:19 !important}`;
    // RF 스위치 상자(패미컴 · 메가드라이브 방): 2배로 커진 TV 화면 오른쪽 위에 그대로 남아 화면을 덮었다(QA 13회차 제안 4) → TV 왼쪽 아래 빈자리로
    const rf = $("#rfbox");
    if (rf) css += `#rfbox{left:${Math.max(10, left - rf.offsetWidth - 16)}px !important;top:${Math.min(900 - rf.offsetHeight - 40, 480)}px !important;z-index:9 !important}`;
    css += `.poster{z-index:1}`;
    // TV 앞으로 나온 기계(z-index 8) 그림 상자의 빈 곳이 TV 아래 「CH ▲」 손잡이를 덮어 눌리지 않았다 — 그림이 칠해진 곳만 누름을 받게(2026-12-03)
    css += `#machine,#machine .msvg,#machine svg{pointer-events:none}#machine svg *{pointer-events:visiblePainted}#machine a,#machine button,#machine [role=button]{pointer-events:auto}`;
    st.textContent = css;
  }

  function on(v){
    st.disabled = !v;
    document.body.classList.toggle("bigscr", v);
    const b = $("#zoomBtn"); if (b){ b.setAttribute("aria-pressed", v); b.textContent = v ? "화면 작게" : "화면 2배"; }
    set(v ? "1" : "0");
    nudgeSoon();
  }
  function full(){
    const el = $(".tv .scr");
    if (document.fullscreenElement || document.webkitFullscreenElement){ (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    const req = el && (el.requestFullscreen || el.webkitRequestFullscreen);
    if (req) req.call(el).catch?.(() => {});
  }

  // 단추: 위 단추 줄(.hud) + 화면 오른쪽 아래 작은 「⛶」
  const hud = $(".hud");
  if (hud){
    hud.insertAdjacentHTML("afterbegin", `<button class="zbtn" id="zoomBtn" aria-pressed="true" title="게임 화면 크기 (Z)">화면 작게</button><button class="zbtn" id="fullBtn" title="게임 화면만 전체 화면으로 (F · Esc 로 돌아오기)">⛶ 최대 화면</button>`);
    $("#zoomBtn").onclick = () => on(st.disabled);
    $("#fullBtn").onclick = full;
  }
  const scrEl = tv.querySelector(".scr");
  if (FS43 && scrEl) scrEl.insertAdjacentHTML("beforeend", `<i class="fsWin"></i>`);
  const bz = tv.querySelector(".bezel") || tv;
  bz.insertAdjacentHTML("beforeend", `<button class="bigFull" title="최대 화면 (F)">⛶</button>`);
  const bigF = bz.querySelector(".bigFull");
  bigF.onclick = e => { e.stopPropagation(); full(); };
  // 폰: TV 가 화면보다 넓은 방(PS1 등)은 TV 가장자리에서 44px 비켜도 ⛶ 가 ⚑ 진단 단추(오른쪽 가장자리 30px) 밑에 온다 — 실제 화면 자리를 재어 비킴 (QA P3-40)
  function nudgeBigF(){
    bigF.style.transform = ""; bigF.style.minWidth = bigF.style.minHeight = "";
    if (innerWidth > 600) return;
    let r = bigF.getBoundingClientRect(); if (!r.width) return;
    const k = r.width / (bigF.offsetWidth || r.width);
    // 폰: 방 무대가 줄어 ⛶ 가 22px 쯤으로 작아짐 — 실제 화면에서 44×44 이상이 되게 무대 축척만큼 키움 (QA P3-44)
    if (r.width < 44 || r.height < 44){
      const need = Math.ceil(44 / k);
      bigF.style.minWidth = bigF.style.minHeight = need + "px";
      r = bigF.getBoundingClientRect();
    }
    const over = r.right - (innerWidth - 36);
    if (over > 0) bigF.style.transform = `translateX(${(-over / k).toFixed(1)}px)`;
  }
  var nbT = 0; function nudgeSoon(){ clearTimeout(nbT); nbT = setTimeout(nudgeBigF, 120); }
  addEventListener("resize", nudgeSoon); addEventListener("load", nudgeSoon); nudgeSoon();
  document.addEventListener("keydown", e => {
    if (e.target.closest("input,textarea") || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "z" || e.key === "Z") on(st.disabled);
    else if (e.key === "f" || e.key === "F") full();
  });

  /* ---- TV 유튜브 영상(모든 방 공용) ----
     · 「■ TV 정지」 단추(K): 방 TV 영상을 멈추고, 다시 누르면 튼다. 멈춘 동안에는 방이 저절로 다시 틀어도(박물관을 닫을 때 등)
       곧바로 다시 멈춘다. 다른 게임을 고르면(영상이 바뀌면) 정지가 풀린다.
     · 영상이 끝나면 처음부터 다시 튼다(방마다 30초부터 되감기를 하지만, 그보다 짧은 영상 등에서 멈춰 있던 것을 막는 그물).
     · 화질: 유튜브는 플레이어 크기(CSS 픽셀)로 화질을 고른다. 방 TV 는 500px 남짓이라 360p 가 걸려 화면 2배·큰 창에서 글씨가 뭉갰다.
       그래서 iframe 을 실제로는 가로 1280px 이상으로 만들고 scale 로 줄여 TV 에 넣는다 → 720p~1080p.
     방 코드는 건드리지 않고 iframe 에 유튜브 postMessage 명령을 보낸다. */
  const scr = tv.querySelector(".scr");
  const frame = () => scr && scr.querySelector("iframe");
  const cmd = (func, args = []) => { const f = frame(); if (f && f.contentWindow) f.contentWindow.postMessage(JSON.stringify({event: "command", func, args}), "*"); };
  let ytState = -1, ytId = "", userStop = false;
  function stopBtn(){ const b = $("#tvStopBtn"); if (b){ b.textContent = userStop ? "▶ TV 재생" : "■ TV 정지"; b.setAttribute("aria-pressed", userStop); } }
  function tvToggle(){
    userStop = !userStop;
    cmd(userStop ? "pauseVideo" : "playVideo");
    stopBtn();
  }
  if (hud && scr){
    $("#fullBtn").insertAdjacentHTML("afterend", `<button class="zbtn" id="tvStopBtn" aria-pressed="false" title="TV 영상 멈추기·다시 틀기 (K)">■ TV 정지</button>`);
    $("#tvStopBtn").onclick = e => { e.stopPropagation(); tvToggle(); };
  }
  addEventListener("message", e => {
    const f = frame();
    if (!f || e.source !== f.contentWindow || typeof e.data !== "string") return;
    let d; try { d = JSON.parse(e.data); } catch (er) { return; }
    const info = d && d.info;
    if (!info || typeof info !== "object") { if (d && d.event === "onStateChange" && typeof info === "number") ytState = info; else return; }
    else {
      if (info.videoData && info.videoData.video_id && info.videoData.video_id !== ytId){
        if (ytId && userStop){ userStop = false; stopBtn(); }   // 다른 게임으로 바뀜 → 정지 풀기
        ytId = info.videoData.video_id;
      }
      if (typeof info.playerState === "number") ytState = info.playerState; else return;
    }
    if (ytState === 1 && userStop) cmd("pauseVideo");
    else if (ytState === 0 && !userStop){
      setTimeout(() => { if (ytState === 0 && !userStop){ cmd("seekTo", [0, true]); cmd("playVideo"); } }, 1500);
    }
  });
  function sharpen(){
    const f = frame();
    if (!f || f.dataset.sharp === "1") return;
    const w = f.offsetWidth, h = f.offsetHeight;
    if (!w || !h) return;
    const x = f.offsetLeft, y = f.offsetTop, N = Math.min(3, Math.max(1, 1280 / w));
    if (N <= 1.05){ f.dataset.sharp = "1"; return; }
    Object.assign(f.style, {right: "auto", bottom: "auto", left: x + "px", top: y + "px", width: w * N + "px", height: h * N + "px",
      transform: `scale(${1 / N})`, transformOrigin: "0 0"});
    f.dataset.sharp = "1";
  }
  if (scr){
    new MutationObserver(sharpen).observe(scr, {childList: true, subtree: true});
    setInterval(sharpen, 2000);
  }
  document.addEventListener("keydown", e => {
    if (e.target.closest("input,textarea") || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "k" || e.key === "K") tvToggle();
  });

  // 무대(1600×900)는 늘 제자리: 고른 롬팩을 scrollIntoView 로 보여 줄 때 무대까지 옆으로 밀려 왼쪽 꽂이가 잘리던 것 막기
  stage.addEventListener("scroll", () => { if (stage.scrollLeft || stage.scrollTop){ stage.scrollLeft = 0; stage.scrollTop = 0; } });
  const room0 = $("#room");
  if (room0) room0.addEventListener("scroll", () => { if (room0.scrollLeft || room0.scrollTop){ room0.scrollLeft = 0; room0.scrollTop = 0; } });

  /* ---- 위 단추줄(.hud) 왼쪽·오른쪽 두 묶음(모든 방 공용, 2026-11-23) ----
     단추가 오른쪽에 한 줄로 몰려(화면 2배·최대 화면·TV 정지·오락실·연도·박물관·음소거) 1600 화면에서도 가운데 해 이름판을 덮었다.
     → 왼쪽: 「← 오락실」·연도·박물관·서재 같은 「갈 곳」, 오른쪽: 화면·TV·소리. 인트로의 「← 역전 전자 오락실로」는 왼쪽 「← 오락실」과 겹쳐 감춘다.
     그래도 해 이름판과 겹치면(단추가 많은 MSX 방·좁은 창) 단추줄을 이름판 아래로 내린다. */
  const hudCss = document.createElement("style");
  hudCss.id = "hudSplitCss";
  hudCss.textContent = `
    .hud{left:10px;pointer-events:none}
    .hud>*{pointer-events:auto}
    .hud>a.out{order:-10}.hud>#yearBtn{order:-9}.hud>#museumBtn{order:-8}.hud>#libBtn{order:-7}.hud>#basBtn{order:-6}.hud>#eduBtn{order:-5}.hud>#devBtn{order:-4}
    .hud>#zoomBtn{margin-left:auto}
    #intro .back{display:none}
    #intro .story{margin-top:var(--hudDy,0px)}
    .hud.hudLow{top:var(--hudTop,110px)}
    /* 손가락 화면에서 단추줄이 해 이름판과 겹치면, 통째로 내려 TV 윗부분을 가리기(QA 13회차 제안 1: 태블릿 9.8%) 전에
       먼저 「다른 방」「게임 찾기」를 그림만, 「○○ 박물관」을 「박물관」으로 줄여 본다(글은 그대로 있어 화면 읽기 · 길게 누르기 이름은 같다) */
    html.touch .hud.hudTight>.rnOpen,html.touch .hud.hudTight>.rnSearch{font-size:0 !important;min-width:40px !important;padding-left:4px !important;padding-right:4px !important}
    html.touch .hud.hudTight{gap:4px !important}
    html.touch .hud.hudTight>a,html.touch .hud.hudTight>button{padding-left:6px !important;padding-right:6px !important}
    .hud.hudTight>.rnOpen::before{content:"⇄";font-size:17px}
    .hud.hudTight>.rnSearch::before{content:"🔍";font-size:15px}
    html .hud.hudTight>#museumBtn{font-size:0 !important}
    .hud.hudTight>#museumBtn::before{content:"박물관";font-size:12px}
    /* 그래도 겹치면 해 이름판의 아랫줄(그해 이야기)을 한 줄로 잘라 판 폭을 줄인다 — 이야기는 오른쪽 아래 쪽지 · 연도 목록에 그대로 있다 */
    /* 가로로 든 휴대폰(높이 500 이하): 무대 양옆 검은 띠(무대가 16:9 라 남는 자리)에 단추를 세로 두 줄로 — 왼쪽은 「갈 곳」, 오른쪽은 화면 · 소리.
       예전엔 해 이름판 밑으로 내려와 TV 화면 위쪽 30%를 덮었다(QA 13회차 제안 1) */
    .hud.hudSide{display:block;pointer-events:none}
    html.touch .hud.hudSide>a,html.touch .hud.hudSide>button{position:fixed;width:var(--sideW,64px);box-sizing:border-box;margin:0 !important;
      white-space:normal !important;text-align:center;line-height:1.1;font-size:11px !important;padding:3px 2px !important;min-height:44px;z-index:300;letter-spacing:-.3px}
    .yearBar.ybTight .plate{max-width:450px;min-width:0;box-sizing:border-box}
    .yearBar.ybTight .plate small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .hud a:focus-visible,.hud button:focus-visible{outline:3px solid #ffe14d;outline-offset:1px}
    /* 방에서는 「게임 찾기」(play_window.js)를 둥근 단추로 — 오른쪽 아래 쪽지(게임 설명)를 덜 가리게. Ctrl+K · / 는 그대로 */
    #pfab .t,#pfab kbd{display:none !important}
    #pfab{padding:12px !important}`;
  document.head.appendChild(hudCss);
  const yb = $("#yearBar") || $(".yearBar");
  const intro = $("#intro");
  const inIntro = () => !!intro && !document.body.classList.contains("in") && intro.style.display !== "none";
  function hudClear(){
    if (!hud || !yb) return;
    hud.classList.remove("hudLow", "hudTight");
    // 인트로(상자 화면) 동안에는 해 이름판이 인트로 밑에 깔려 안 보인다 — 단추줄을 내리면 오히려 인트로 제목을 가린다(1366×768 PS2 방 「내집」).
    // → 인트로 동안은 맨 위에 두고, 그래도 제목과 겹치면(좁은 창) 제목 쪽을 그만큼 아래로 내린다. 방에 들어가면(body.in) 다시 잰다.
    if (inIntro()){
      const h1 = intro.querySelector("h1"), st = intro.querySelector(".story");
      if (!h1 || !st) return;
      st.style.removeProperty("--hudDy");
      const t = h1.getBoundingClientRect(), hb = Math.max(0, ...[...hud.children].map(c => { const r = c.getBoundingClientRect(); return r.width && r.left < t.right && r.right > t.left ? r.bottom : 0; }));
      const k = stage.getBoundingClientRect().width / (stage.offsetWidth || 1600) || 1;
      if (hb + 6 > t.top) st.style.setProperty("--hudDy", Math.ceil((hb + 6 - t.top) / k) + "px");
      return;
    }
    yb.classList.remove("ybTight");
    unSide();
    let b = yb.getBoundingClientRect();
    if (!b.width) return;
    const hitYb = () => [...hud.children].some(c => { const r = c.getBoundingClientRect(); return r.width && r.left < b.right - 2 && r.right > b.left + 2 && r.top < b.bottom && r.bottom > b.top; });
    let hit = hitYb();
    if (hit && document.documentElement.classList.contains("touch") && !document.body.classList.contains("pano")){
      hud.classList.add("hudTight"); hit = hitYb();
      if (hit){ yb.classList.add("ybTight"); b = yb.getBoundingClientRect(); hit = hitYb(); }
    }
    if (hit && sideCols()) return;
    if (hit){ hud.classList.remove("hudTight"); yb.classList.remove("ybTight"); b = yb.getBoundingClientRect(); hud.style.setProperty("--hudTop", Math.round(b.bottom + 6) + "px"); hud.classList.add("hudLow"); }
  }
  function unSide(){
    if (!hud.classList.contains("hudSide")) return;
    hud.classList.remove("hudSide");
    for (const c of hud.children) for (const k of ["top", "left", "right"]) c.style.removeProperty(k);
  }
  // 가로 휴대폰: 무대 양옆 띠가 52px 이상이면 단추를 두 세로줄로. 왼쪽 줄이 길로드 단추(왼쪽 아래)에 닿으면 남는 것은 오른쪽 줄 끝으로
  function sideCols(){
    if (!document.documentElement.classList.contains("touch") || document.body.classList.contains("pano") || innerHeight > 500) return false;
    const m = Math.floor(stage.getBoundingClientRect().left);
    if (m < 52) return false;
    const z = hud.querySelector("#zoomBtn"), zr = z && z.getBoundingClientRect(), zl = zr && zr.width ? zr.left : Infinity;
    const kids = [...hud.children].map(c => [c, c.getBoundingClientRect()]).filter(([, r]) => r.width).sort((a, b) => a[1].left - b[1].left);
    const L = kids.filter(([, r]) => r.left < zl).map(([c]) => c), R = kids.filter(([, r]) => r.left >= zl).map(([c]) => c);
    hud.classList.add("hudTight", "hudSide");
    hud.style.setProperty("--sideW", (m - 8) + "px");
    const step = (L[0] || R[0]).offsetHeight + 4, lN = Math.floor((innerHeight - 64) / step), rN = Math.floor((innerHeight - 56) / step);
    if (L.length > lN) R.push(...L.splice(lN));
    if (R.length > rN){ unSide(); hud.classList.remove("hudTight"); return false; }
    L.forEach((c, i) => { c.style.top = 6 + i * step + "px"; c.style.left = "4px"; });
    R.forEach((c, i) => { c.style.top = 6 + i * step + "px"; c.style.right = "4px"; });
    if (yb) yb.classList.remove("ybTight");   // 옆으로 비켰으니 해 이름판은 본디 폭으로
    return true;
  }
  let hudT = 0;
  const hudSoon = () => { clearTimeout(hudT); hudT = setTimeout(hudClear, 120); };   // touch_ui.js 가 단추 글씨를 줄인 다음에 잰다
  addEventListener("resize", hudSoon);
  addEventListener("load", hudSoon);
  // 방에 들어가는 동안은 #room 이 1.2초 동안 줄어들며(scale) 해 이름판이 커 보인다 → 다 끝난 뒤에 한 번 더 잰다(안 그러면 늘 내려간 채로 남았다)
  if (intro) new MutationObserver(() => { hudSoon(); setTimeout(hudClear, 1500); }).observe(document.body, {attributes: true, attributeFilter: ["class"]});   // 인트로 → 방(body.in)
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(hudSoon);

  /* ---- 세로 화면: 방을 크게 놓고 옆으로 밀어 둘러보기(모든 방 공용, 2026-11-23) ----
     세로로 든 태블릿(768×1024)·휴대폰(375×812)에서는 무대(1600×900)를 화면 너비에 맞추느라 0.48·0.23배로 줄어 글씨가 안 보였다.
     → 단추줄 바로 아래에 무대 높이를 키워 놓고(태블릿은 가로 1000px, 휴대폰은 620px 만큼 보임) 손가락·트랙패드로 옆으로 밀어 본다.
     처음엔 TV(가운데)가 보이고, 꽂이에서 게임을 고르면 TV 쪽으로 돌아온다. 방의 fit()(resize) 다음에 이것이 무대 위치를 다시 정한다. */
  let pano = false, panX = null, PK = 1, drag = null, moved = false;
  const paCss = document.createElement("style");
  paCss.textContent = `
    body.pano #stage{touch-action:pan-y}
    body.pano.panoGlide #stage{transition:transform .35s ease}
    .panoHint{position:fixed;left:50%;transform:translateX(-50%);z-index:310;padding:8px 16px;border-radius:999px;background:#000c;color:#fff;
      font:700 13px "Noto Sans KR",sans-serif;pointer-events:none;opacity:0;transition:opacity .4s;white-space:nowrap}
    .panoHint.show{opacity:1}
    /* 인트로(상자 화면)의 글은 1100px 폭이라 세로 화면에서는 양옆이 잘렸다 → 지금 보이는 너비(--visW) 안에서 줄을 바꾸고, 밀어도 화면 가운데에 남게 */
    body.pano #intro .story{top:40px;left:calc(var(--visL,0px) + var(--visW,1600px) / 2);width:calc(var(--visW,1600px) - 32px);max-width:1100px}
    body.pano #intro h1{font-size:min(52px,calc(var(--visW,1600px) / 12))}
    body.pano #intro h2{line-height:1.6}
    body.pano #intro .lines{margin-top:10px;min-height:0;font-size:clamp(21px,calc(var(--visW,1600px) / 33),31px);line-height:1.2}
    body.pano #intro .pick{left:calc(var(--visL,0px) + var(--visW,1600px) / 2)}
    body.pano #intro .note2{left:var(--visL,0px);right:auto;width:var(--visW,1600px);padding:0 24px;box-sizing:border-box}
    /* 좁은 너비에선 아랫글이 두세 줄이 되어 아래(bottom:44px)에서 위로 자라 「상자 열기」 단추 밑을 덮었다 → 단추줄 바로 아래에서 시작 */
    body.pano #intro .note2{top:824px;bottom:auto;line-height:1.45}`;
  document.head.appendChild(paCss);
  const hint = document.createElement("div"); hint.className = "panoHint"; hint.textContent = "◀ 옆으로 밀어 방을 둘러보세요 ▶"; document.body.appendChild(hint);
  const TOP = 56;
  function place(){
    const W = innerWidth, H = innerHeight;
    stage.style.transform = `translate(${panX}px,0) scale(${PK})`;
    stage.style.setProperty("--visL", (-panX / PK).toFixed(1) + "px");
    stage.style.setProperty("--visW", (W / PK).toFixed(1) + "px");
    hint.style.top = Math.min(H - 50, TOP + 900 * PK + 12) + "px";
  }
  function panoFit(){
    const W = innerWidth, H = innerHeight, was = pano;
    pano = H > W * 1.15;
    document.body.classList.toggle("pano", pano);
    if (!pano){
      if (was){ stage.style.left = stage.style.top = stage.style.transformOrigin = ""; stage.style.transform = `translate(-50%,-50%) scale(${Math.min(W / 1600, H / 900)})`; }
      return;
    }
    // 아래를 비우는 높이: 휴대폰 아래 막대(room_nav.js #rnDock — 높이를 --rnDockH 로 알려 줌)가 있으면 그 높이만큼.
    // 예전엔 늘 70px 만 비워서 막대(170~230px)가 무대 아랫부분(TV 다이얼·입력 단추·게임기)을 덮어 누를 수 없었다(2026-12-02)
    const dockH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--rnDockH")) || 0;
    const oldPK = PK;
    PK = Math.min((H - TOP - (dockH ? dockH + 6 : 70)) / 900, W / (W < 600 ? 620 : 1000));
    if (panX === null || !was) panX = (W - 1600 * PK) / 2;
    // QA 15회차 P3-47: 인트로를 넘기면 아래 막대(--rnDockH)가 커져 PK 가 줄어드는데(375 세로 0.605→0.563) 민 자리(panX)는 옛 배율 그대로라
    // 무대가 왼쪽으로 치우쳐 게임 화면 왼쪽 끝이 3px 화면 밖으로 나갔다 → 배율이 바뀌면 화면 한가운데에 보이던 무대 자리를 그대로 가운데에 둔다
    else if (oldPK !== PK) panX = W / 2 - (W / 2 - panX) / oldPK * PK;
    panX = Math.max(W - 1600 * PK, Math.min(0, panX));
    stage.style.left = "0"; stage.style.top = TOP + "px"; stage.style.transformOrigin = "0 0";
    place();
    if (!was){ hint.classList.add("show"); setTimeout(() => hint.classList.remove("show"), 3500); }
  }
  function panTo(x, glide){
    if (!pano) return;
    panX = Math.max(innerWidth - 1600 * PK, Math.min(0, x));
    document.body.classList.toggle("panoGlide", !!glide);
    place();
  }
  stage.addEventListener("pointerdown", e => { if (!pano || e.button) return; drag = {x: e.clientX, y: e.clientY, p: panX}; moved = false; }, true);
  addEventListener("pointermove", e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!moved){ if (Math.abs(dx) < 10) return; if (Math.abs(dy) > Math.abs(dx)){ drag = null; return; } moved = true; }
    panTo(drag.p + dx, false);
  });
  addEventListener("pointerup", () => { drag = null; });
  addEventListener("pointercancel", () => { drag = null; moved = false; });
  stage.addEventListener("click", e => {
    if (moved){ e.preventDefault(); e.stopPropagation(); moved = false; return; }   // 밀고 손을 뗀 것은 누르기가 아님
    // 꽂이에서 게임을 고르면 TV(무대 가운데)가 보이게
    if (pano && e.target.closest("#rack .rom, .rack .rom, .shelf .rom")) setTimeout(() => {
      const c = panX + 800 * PK;   // TV 는 방마다 무대 가운데쯤(화면 2배면 꼭 가운데)
      if (c < 0 || c > innerWidth) panTo(innerWidth / 2 - 800 * PK, true);
    }, 200);
  }, true);
  stage.addEventListener("wheel", e => { if (pano && Math.abs(e.deltaX) > Math.abs(e.deltaY)){ e.preventDefault(); panTo(panX - e.deltaX, false); } }, {passive: false});
  addEventListener("resize", panoFit);
  // 휴대폰을 돌려 세로 ↔ 가로가 바뀌면 2배 TV 크기(위 layout 의 휴대폰 세로 제한)를 다시 정한다
  let wasTall = phoneTall();
  addEventListener("resize", () => { const t = phoneTall(); if (t !== wasTall){ wasTall = t; layout(); nudgeSoon(); hudSoon(); } });

  layout();
  on(get() !== "0");
  panoFit();
  hudSoon();
})();
