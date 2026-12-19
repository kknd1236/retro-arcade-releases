/* 바깥 틀(shell.html)의 일 — 방 iframe 열기, 주소·제목 따라가기, 앱(타우리·안드로이드)이 맨 위 창에만 해 주던 일을 방에도.
   노래는 gilboard.js(바깥 틀 모드)가 튼다. 방 페이지는 shell_boot.js 로 이 틀에 들어온다. */
(() => {
  "use strict";
  const fr = document.getElementById("room");
  let p = new URLSearchParams(location.search).get("p") || "index.html";
  if (!/^[A-Za-z0-9_-]+\.html(\?[^#]*)?$/.test(p) || /^shell\.html/.test(p)) p = "index.html";   // 우리 폴더의 방만
  // 앱을 처음 켜 입구로 올 때는 가게 앞 거리(street.html, 2026-12-04)부터 — 한 번 켠 동안 한 번만, #해 로 바로 가는 주소·「건너뛰기」면 그대로
  try {
    if (p === "index.html" && !location.hash && !sessionStorage.getItem("arcade.street.seen") && localStorage.getItem("arcade.street.skip") !== "1") p = "street.html";
    sessionStorage.setItem("arcade.street.seen", "1");
  } catch (e) {}
  const W = () => { try { const w = fr.contentWindow; if (w && w.document) return w; } catch (e) {} return null; };

  /* ---- 주소·제목: 방이 바뀌거나 방이 #해 를 바꾸면 바깥 주소도 바꾼다(새로 고침·즐겨찾기가 그 방으로) ---- */
  let last = "";
  function sync(){
    const w = W(); if (!w) return;
    const l = w.location; if (l.protocol === "about:") return;
    const url = "shell.html?p=" + encodeURIComponent((l.pathname.split("/").pop() || "index.html") + l.search) + l.hash;
    if (url !== last){ last = url; try { history.replaceState(history.state, "", url); } catch (e) {} }
    const t = w.document.title; if (t && document.title !== t) document.title = t;
  }
  setInterval(sync, 400);

  /* ---- 앱 ---- */
  const tauri = () => window.__TAURI_INTERNALS__;
  const android = !!window.Capacitor || (location.protocol === "https:" && location.hostname === "localhost" && !location.port);

  function hook(w){
    const d = w.document;
    // 타우리 main.rs 의 KEYS_JS 는 맨 위 창에만 들어간다 — 방 안에서 누른 F11·Ctrl+R·새 탭 링크도 똑같이
    if (tauri()){
      w.addEventListener("keydown", e => {
        if (e.defaultPrevented) return;   // 타우리가 KEYS_JS 를 방에도 넣었으면 그쪽이 이미 했다
        if (e.key === "F11"){ e.preventDefault(); tauri().invoke("toggle_fullscreen"); }
        else if (e.ctrlKey && (e.key === "r" || e.key === "R")){ e.preventDefault(); location.reload(); }
      }, true);
      w.addEventListener("click", e => {
        const a = e.target && e.target.closest && e.target.closest('a[target="_blank"][href]');
        if (!a || e.button !== 0 || e.defaultPrevented) return;
        e.preventDefault(); window.open(a.href, "_blank");
      }, true);
    }
    // 바깥 사이트로 가는 보통 링크는 예전처럼 맨 위 창에서 — 앱은 그 이동을 바깥 브라우저·크롬 탭으로 넘긴다(방 iframe 안에 남의 사이트가 뜨지 않게)
    w.addEventListener("click", e => {
      if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const a = e.target && e.target.closest && e.target.closest("a[href]");
      if (!a || (a.target && a.target !== "_self" && a.target !== "_top")) return;
      let u; try { u = new URL(a.href, w.location.href); } catch (x) { return; }
      if (!/^https?:$/.test(u.protocol) || u.origin === location.origin) return;
      e.preventDefault(); location.href = u.href;
    });
    // 안드로이드: MainActivity 가 맨 위 창에 넣던 「뒤로」(app_back.js)·손가락 화면 표시를 방에
    if (android){
      d.documentElement.classList.add("in-app");
      if (window.__arcadeKb) w.__arcadeKb = window.__arcadeKb;
      if (!w.arcadeBack && !d.getElementById("appBackJs")){
        const s = d.createElement("script"); s.id = "appBackJs"; s.src = "/app_back.js"; (d.head || d.documentElement).appendChild(s);
      }
    }
    try { w.focus(); } catch (e) {}
  }
  // 소리 장치 미리 깨우기(QA P2-7, 2026-12-13): 거리의 「오락실로 들어가기」를 누를 때 바깥 틀(이 창은 방이 바뀌어도 그대로)에서 AudioContext 를 만들고 resume() 해 둔다.
  // 방(index.html)이 처음 소리 낼 때 장치를 여는 시간만큼 첫 소리·영상 소리가 밀리는 것을 줄이려는 것. 소리는 내지 않고(무음 한 칸), 이미 있으면 다시 만들지 않는다.
  window.GIL_SHELL.warmAudio = () => {
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      const c = window.__warmAC || (window.__warmAC = new AC());
      if (c.state === "suspended") c.resume();
      const b = c.createBuffer(1, 1, c.sampleRate), s = c.createBufferSource(); s.buffer = b; s.connect(c.destination); s.start(0);
    } catch (e) {}
  };
  fr.addEventListener("load", () => {
    const w = W(); if (!w || w.location.protocol === "about:") return;
    sync(); hook(w);
    if (window.GIL_SHELL.attach) window.GIL_SHELL.attach(w);   // 길보드가 없는 페이지도 노래 단추가 그 방에서 일하게
  });
  // 안드로이드 뒤로·화면 키보드: MainActivity 가 맨 위 창을 부른다 → 방에 넘긴다(arcadeBack 이 있으면 MainActivity 는 app_back.js 를 따로 넣지 않는다)
  window.arcadeBack = () => {
    try { if (document.fullscreenElement){ document.exitFullscreen(); return "closed"; } } catch (e) {}
    try { if (window.ArcadeDiag && ArcadeDiag.isOpen && ArcadeDiag.isOpen()){ ArcadeDiag.close(); return "closed"; } } catch (e) {}   // 🩺 진단 기록 창(diag.js)
    // 길보드 곡 목록은 이 바깥 틀에 있다 — 열려 있으면 그것만 닫는다(방에 Esc 를 보내면 목록은 닫히지만 방은 그대로라
    // 방의 arcadeBack 이 「닫을 것 없음」으로 보고 홀로 나가 버렸다: 한 번에 두 단계, 2026-12-03)
    const gl = document.getElementById("gilList");
    if (gl && gl.classList.contains("show")){ gl.classList.remove("show"); return "closed"; }
    const w = W();
    try { if (w && w.arcadeBack) return w.arcadeBack(); } catch (e) {}
    return "none";
  };
  window.arcadeKb = h => { window.__arcadeKb = h; const w = W(); try { if (w && w.arcadeKb) w.arcadeKb(h); } catch (e) {} };
  // 열쇠(키보드)는 방이 받아야 한다 — 바깥 틀(노래 단추 등)을 누른 뒤에도 방으로 돌려준다
  addEventListener("focus", () => { const w = W(); if (w) try { w.focus(); } catch (e) {} });
  document.addEventListener("keydown", e => {
    if (e.target && e.target.closest && e.target.closest("input,textarea,select,#diagPanel")) return;
    const w = W(); if (!w) return;
    try {
      w.focus();
      const t = w.document.activeElement || w.document.body;
      t.dispatchEvent(new w.KeyboardEvent("keydown", {key: e.key, code: e.code, keyCode: e.keyCode, which: e.which, shiftKey: e.shiftKey, ctrlKey: e.ctrlKey, altKey: e.altKey, metaKey: e.metaKey, bubbles: true, cancelable: true}));
    } catch (x) {}
  });
  document.addEventListener("pointerup", () => setTimeout(() => { const w = W(); if (w && !document.activeElement.closest("#gilList,#diagPanel")) try { w.focus(); } catch (e) {} }, 0));

  /* ---- 타우리(PC 앱) F11 창 전체 화면: 마우스로 나가는 단추(2026-12-03) ----
     F11 로 창을 전체 화면으로 만들면 제목 막대·닫기 단추가 사라져 키보드(F11) 말고는 빠져나올 길이 없었다.
     → 전체 화면이 되면 화면 위 가운데에 「✕ 전체 화면 끝내기」를 잠깐 보여 주고, 그 뒤엔 마우스를 화면 맨 위로 올리면 다시 내려온다. */
  if (tauri()){
    const css = document.createElement("style");
    css.textContent = `#fsOut{position:fixed;left:50%;top:0;z-index:2147483647;transform:translate(-50%,-110%);transition:transform .25s;display:flex;align-items:center;gap:6px;
      padding:7px 16px 8px;border:2px solid #ffd66b;border-top:0;border-radius:0 0 14px 14px;background:#1a1222f0;color:#fff3cf;font:800 14px "Noto Sans KR",sans-serif;
      box-shadow:0 4px 14px #000a;cursor:pointer}
      #fsOut.on{transform:translate(-50%,0)}#fsOut b{font-size:17px;line-height:1}#fsOut small{font-weight:600;opacity:.75}`;
    document.head.appendChild(css);
    const fo = document.createElement("button");
    fo.id = "fsOut"; fo.type = "button"; fo.hidden = true; fo.title = "창 전체 화면 끝내기 (F11)";
    fo.innerHTML = "<b>✕</b> 전체 화면 끝내기 <small>F11</small>";
    fo.addEventListener("click", () => { fo.classList.remove("on"); tauri().invoke("toggle_fullscreen"); });
    document.body.appendChild(fo);
    const isFs = () => !document.fullscreenElement && Math.abs(innerWidth - screen.width) <= 2 && Math.abs(innerHeight - screen.height) <= 2;
    let t = 0, was = false;
    const peek = ms => { if (fo.hidden) return; fo.classList.add("on"); clearTimeout(t); t = setTimeout(() => { if (!fo.matches(":hover")) fo.classList.remove("on"); }, ms); };
    const check = () => { const f = isFs(); fo.hidden = !f; if (f && !was) peek(4000); if (!f) fo.classList.remove("on"); was = f; };
    addEventListener("resize", () => setTimeout(check, 150));
    fo.addEventListener("mouseleave", () => peek(1200));
    // 마우스는 방 iframe 안에서 움직인다 → 방 창의 mousemove 로 맨 위 가장자리를 본다
    fr.addEventListener("load", () => { const w = W(); if (w) w.addEventListener("mousemove", e => { if (!fo.hidden && e.clientY < 6) peek(2500); }, {passive: true}); });
    addEventListener("mousemove", e => { if (!fo.hidden && e.clientY < 6) peek(2500); }, {passive: true});
    check();
  }

  /* ---- 불러오는 중 안내(shell.html 의 #boot): 앱을 켤 때, 그리고 방을 옮길 때마다 ----
     걷는 때: 새 방이 첫 자리 잡기를 끝냈거나(shell_boot.js 가 html.pre 를 뗌) 다 읽혔을 때.
     방을 옮길 때(2026-12-13, QA P3-26): 앞 방이 내려간 뒤(pagehide) 새 방은 자리 잡기 전까지 숨어 있어(html.pre, 화면 튐 막기 P1-1)
     그동안 빈 검은 화면만 0.3~2.7초 보였다 → 그 사이 이 안내를 덮는다. 바탕색이 같아 빠른 전환에서는 글만 잠깐(.25초 뒤 서서히) 비친다. */
  const boot = document.getElementById("boot");
  if (boot){
    const msg = boot.querySelector("span"), slow = boot.querySelector("small");
    let on = true, oldDoc = null, poll = 0, tSlow = 0, tMax = 0, tOff = 0;
    const ready = () => {
      const w = W(); if (!w) return false;
      try {
        const d = w.document;
        if (d === oldDoc || w.location.protocol === "about:") return false;   // 아직 앞 방이거나 빈 틀
        return d.readyState === "complete" || (!!w.__arcadeReveal && d.readyState !== "loading" && !d.documentElement.classList.contains("pre"));
      } catch (e) { return true; }   // 남의 주소면 볼 수 없다 — 걷는다
    };
    const hide = () => {
      if (!on) return; on = false; oldDoc = null;
      clearInterval(poll); clearTimeout(tSlow); clearTimeout(tMax);
      boot.classList.add("off"); boot.setAttribute("aria-hidden", "true");
      tOff = setTimeout(() => { if (!on) boot.hidden = true; }, 400);
    };
    const show = (first, ms) => {
      on = true; clearTimeout(tOff); clearInterval(poll); clearTimeout(tSlow); clearTimeout(tMax);
      boot.hidden = false; boot.removeAttribute("aria-hidden");
      boot.classList.toggle("move", !first); boot.classList.remove("off");
      if (msg) msg.textContent = first ? "오락실 불러오는 중…" : "불러오는 중…";
      if (slow) slow.hidden = true;
      poll = setInterval(() => { if (ready()) hide(); }, 100);
      tSlow = setTimeout(() => { if (slow && on) slow.hidden = false; }, 10000);
      tMax = setTimeout(hide, ms);
    };
    show(true, 60000);
    fr.addEventListener("load", () => {
      const w = W(); if (!w) return;
      // 이 방이 내려가면(다른 방으로 감) 새 방이 보일 때까지 안내를 덮는다. 같은 쪽 안 #해 이동은 pagehide 가 없다.
      try { w.addEventListener("pagehide", () => { try { oldDoc = w.document; } catch (e) {} show(false, 20000); }); } catch (e) {}
      if (on && ready()) hide();
    });
  }
  fr.src = p + location.hash;
})();
