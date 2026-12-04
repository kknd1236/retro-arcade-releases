/* 안드로이드 앱(Capacitor)에서만 — 손에 잡히는 앱 느낌 다듬기(2026-12-03).
   MainActivity 가 맨 위 창(바깥 틀 shell.html)에 넣는다. 웹·타우리에서는 window.Capacitor 가 없어 아무 일도 하지 않는다.
   · 누를 때 가벼운 진동(@capacitor/haptics) — 방은 바깥 틀 안의 iframe 이라, 같은 주소의 모든 창에 누름 감지를 붙인다.
     끄려면 localStorage "arcade.haptics" = "0" (길보드 곡 목록 아래 「진동」 단추가 바꾼다).
   · 앱이 뒤로 가면(홈 단추·다른 앱) 방의 TV·영상·소리를 멈췄다가, 돌아오면 멈췄던 것만 다시 튼다.
     Capacitor 가 바깥 틀에 document "pause"/"resume" 을 보낸다(길보드 노래는 gilboard.js 가 같은 신호로 멈춘다).
   · 인터넷이 끊기면 알림 — 상자 그림·영상·길보드가 바깥 주소라 끊기면 비어 보인다. */
(function () {
  if (window.__nativeApp) return;
  window.__nativeApp = true;
  const C = window.Capacitor;
  if (!C || !(C.isNativePlatform ? C.isNativePlatform() : C.platform && C.platform !== "web")) return;
  const P = C.Plugins || {};
  const KEY = "arcade.haptics";
  const hapticsOn = () => { try { return localStorage.getItem(KEY) !== "0"; } catch (e) { return true; } };

  /* ---- 진동 ---- */
  const TAP = "button,a[href],[role=button],summary,select,label,input[type=checkbox],input[type=radio],[onclick],[data-k],.tap";
  let lastBuzz = 0;
  function buzz(e) {
    if (!P.Haptics || !hapticsOn()) return;
    if (e.pointerType && e.pointerType !== "touch") return;   // 마우스·펜은 빼고 손가락만
    const t = e.target && e.target.closest ? e.target.closest(TAP) : null;
    if (!t || t.disabled || t.getAttribute("aria-disabled") === "true") return;
    const now = Date.now(); if (now - lastBuzz < 70) return; lastBuzz = now;
    try { P.Haptics.impact({ style: "LIGHT" }); } catch (err) {}
  }

  /* ---- 같은 주소의 모든 창(바깥 틀·방·게임 창·개발실 …) ---- */
  function frames(w, out) {
    out = out || [];
    let d = null; try { d = w.document; } catch (e) { return out; }   // 유튜브 등 다른 주소는 건너뜀
    if (!d) return out;
    out.push(w);
    for (let i = 0; i < w.frames.length; i++) frames(w.frames[i], out);
    return out;
  }
  function attach() {
    for (const w of frames(window)) {
      try {
        const d = w.document;
        if (d.__naTap) continue;
        d.__naTap = true;
        d.addEventListener("pointerdown", buzz, { capture: true, passive: true });
      } catch (e) {}
    }
  }
  attach();
  setInterval(attach, 1500);   // 방을 옮기거나 창(iframe)이 새로 열리면 새 문서 — 가볍게 다시 붙인다
  document.addEventListener("load", attach, true);

  /* ---- 앱이 뒤로 갔다가 돌아올 때 ---- */
  let held = [];
  function ytCmd(f, func) {
    try { f.contentWindow.postMessage(JSON.stringify({ event: "command", func: func, args: "" }), "*"); } catch (e) {}
  }
  document.addEventListener("pause", () => {
    held = [];
    for (const w of frames(window)) {
      let d; try { d = w.document; } catch (e) { continue; }
      d.querySelectorAll("audio,video").forEach(m => { if (!m.paused && !m.ended) { held.push({ m: m }); try { m.pause(); } catch (e) {} } });
      // 방 TV 의 유튜브(다른 주소 iframe) — 플레이어 API 가 켜진 것(enablejsapi=1)만 말을 듣는다. 나머지는 웹뷰 일시정지가 멈춘다.
      d.querySelectorAll('iframe[src*="youtube"]').forEach(f => { if (/enablejsapi=1/.test(f.src)) { held.push({ yt: f }); ytCmd(f, "pauseVideo"); } });
      try { if (w.EJS_emulator && w.EJS_emulator.pause) { w.EJS_emulator.pause(); held.push({ ejs: w }); } } catch (e) {}
    }
  });
  document.addEventListener("resume", () => {
    const list = held; held = [];
    setTimeout(() => {
      for (const h of list) {
        try {
          if (h.m && h.m.isConnected) h.m.play().catch(() => {});
          else if (h.yt && h.yt.isConnected) ytCmd(h.yt, "playVideo");
          else if (h.ejs && h.ejs.EJS_emulator && h.ejs.EJS_emulator.play) h.ejs.EJS_emulator.play();
        } catch (e) {}
      }
    }, 250);
  });

  /* ---- 인터넷 끊김 알림 ---- */
  const css = document.createElement("style");
  css.textContent = "#naNet{position:fixed;left:50%;top:max(10px,env(safe-area-inset-top));transform:translate(-50%,-140%);z-index:2147483646;"
    + "padding:10px 16px;border-radius:12px;background:#2a1418f0;color:#ffe7c2;border:1px solid #ff8a65;font:700 14px 'Noto Sans KR',sans-serif;"
    + "box-shadow:0 6px 18px #000a;transition:transform .3s;pointer-events:none;max-width:calc(100vw - 32px);text-align:center}"
    + "#naNet.show{transform:translate(-50%,0)}";
  document.head.appendChild(css);
  let tip = null, hideT = 0;
  function say(t, keep) {
    if (!tip) { tip = document.createElement("div"); tip.id = "naNet"; tip.setAttribute("role", "status"); document.body.appendChild(tip); }
    tip.textContent = t; tip.classList.add("show");
    clearTimeout(hideT); if (!keep) hideT = setTimeout(() => tip.classList.remove("show"), 3000);
  }
  addEventListener("offline", () => say("📡 인터넷이 끊겼어요 — 상자 그림·영상·길보드는 다시 연결되면 나와요", true));
  addEventListener("online", () => say("📶 인터넷이 다시 연결됐어요"));
  if (navigator.onLine === false) setTimeout(() => say("📡 인터넷이 꺼져 있어요 — 상자 그림·영상·길보드는 연결되면 나와요", true), 1500);

  /* ---- 진동 켜고 끄기(설정 자리가 따로 없어 페이지·콘솔에서 부를 수 있게) ---- */
  window.arcadeHaptics = on => {
    if (on === undefined) return hapticsOn();
    try { localStorage.setItem(KEY, on ? "1" : "0"); } catch (e) {}
    say(on ? "📳 누를 때 진동을 켰어요" : "📴 누를 때 진동을 껐어요");
    return !!on;
  };
})();
