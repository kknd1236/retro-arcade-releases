// 안드로이드 앱(태블릿)의 「뒤로」 — 시스템 뒤로 버튼·화면 가장자리 밀기를 누르면 MainActivity 가 arcadeBack() 을 부른다.
// 페이지마다 따로 고치지 않고, 이미 있는 Esc 닫기를 그대로 쓴다:
//   1) Esc 를 한 번 보내 열려 있는 창(게임 창·게임 찾기·박물관·연표·개발실·쪽지…)이나 확대한 기계를 닫는다.
//      그 사이 화면(class·style·hidden·open)이나 주소(#)가 실제로 바뀌었으면 「닫았다」로 친다.
//   2) 닫을 것이 없고 방 페이지면 오락실 홀로 돌아간다(왔던 길이 있으면 history.back, 없으면 index.html).
//   3) 홀에서 더 닫을 것이 없으면 "exit" — 앱이 「한 번 더 누르면 종료」를 띄운다.
// PC·브라우저판에서는 아무도 부르지 않으니 영향이 없다(앱이 페이지마다 이 파일을 넣는다).
(function () {
  if (window.arcadeBack) return;
  // 손가락 화면 공용 파일(touch_ui.js) — 페이지가 이미 불렀으면 그대로, 아니면 여기서(앱 안은 늘 손가락 화면)
  if (!window.TU) { const s = document.createElement("script"); s.src = "/touch_ui.js"; (document.head || document.documentElement).appendChild(s); }
  function changed(recs) {
    const seen = new Map();   // 같은 요소·속성의 첫 옛값과 지금 값을 견줘 실제로 바뀐 것만
    for (const r of recs) {
      if (r.type === "childList") { if (r.addedNodes.length || r.removedNodes.length) return true; continue; }
      const k = r.target, a = r.attributeName;
      if (!seen.has(k)) seen.set(k, new Map());
      const m = seen.get(k); if (!m.has(a)) m.set(a, r.oldValue);
    }
    for (const [el, m] of seen) for (const [a, old] of m) if (el.getAttribute(a) !== old) return true;
    return false;
  }
  function pressEsc() {
    const ob = new MutationObserver(() => {});
    ob.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeOldValue: true,
      attributeFilter: ["class", "style", "hidden", "open"] });
    const href = location.href;
    const t = document.body || document.documentElement;   // 입력칸이 아닌 곳에서 누른 Esc 로(e.target.closest 를 쓰는 처리기가 많다)
    t.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", keyCode: 27, which: 27, bubbles: true, cancelable: true }));
    t.dispatchEvent(new KeyboardEvent("keyup", { key: "Escape", code: "Escape", keyCode: 27, which: 27, bubbles: true, cancelable: true }));
    const recs = ob.takeRecords(); ob.disconnect();
    return location.href !== href || changed(recs);
  }
  const isHall = () => /(^|\/)(index\.html)?$/.test(location.pathname);
  // 방 안의 창(개발실 책 #dev/… 등)은 열 때 기록을 쌓고 닫을 때는 바꿔 적기만 한다 → 그냥 history.back() 하면 방을 떠나지 못하고
  // 방금 닫은 창이 다시 열렸다(같은 곳에 갇힘, 2026-12-03). 기록 목록(Navigation API)에서 이 방이 아닌 가장 가까운 앞 기록으로 한 번에 간다.
  // 그 목록을 볼 수 없으면 이 페이지에서 기록을 쌓은 적(#주소 바뀜·pushState)이 있는지로 가리고, 있으면 위 단추줄 「← 오락실」(시리즈 방은 「← 대전 코너」)이 가는 곳으로.
  // (history.length 는 50 에서 멈춰 오래 쓰면 믿을 수 없다)
  let moved = false;
  addEventListener("hashchange", () => { moved = true; });
  try { const ps = history.pushState; history.pushState = function () { moved = true; return ps.apply(this, arguments); }; } catch (e) {}
  function leaveRoom() {
    const nav = window.navigation;
    try {
      if (nav && nav.currentEntry && typeof nav.entries === "function") {
        const es = nav.entries(), here = location.pathname;
        for (let i = nav.currentEntry.index - 1; i >= 0; i--) {
          let p = ""; try { p = new URL(es[i].url).pathname; } catch (e) {}
          if (p && p !== here) { nav.traverseTo(es[i].key); return; }
        }
      } else if (!moved) {
        let same = false;
        try { same = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) {}
        if (same && history.length > 1) { history.back(); return; }
      }
    } catch (e) {}
    const out = document.querySelector(".hud a.out[href]");
    location.href = out ? out.href : "index.html";
  }
  window.arcadeBack = function () {
    try { if (document.fullscreenElement) { document.exitFullscreen(); return "closed"; } } catch (e) {}
    try { if (pressEsc()) return "closed"; } catch (e) {}
    // 홀에 들어가 있으면 앱을 끄지 않고 입구로(「🏠 집으로」) — 휴대폰은 Esc 로 물러나지 않아 곧장 「종료」가 떴다(2026-12-03)
    if (isHall() && document.body && document.body.classList.contains("in")){ const h = document.getElementById("homeBtn"); if (h){ h.click(); return "closed"; } }
    if (isHall()) return "exit";
    leaveRoom();
    return "page";
  };

  // 화면 키보드 — 앱은 키보드가 떠도 화면 크기를 바꾸지 않는다(MainActivity: 바꾸면 홀·방이 줄어든 높이에 맞춰
  // 작아지며 위로 쏠렸다). 대신 키보드 높이(CSS px)를 알려 주면 검색·입력 창만 그 위에서 끝나게 줄인다.
  const kbCss = document.createElement("style");
  kbCss.textContent = `html.kb-on #pf .pfBox{max-height:calc(95vh - var(--kb) - 12px)}
html.kb-on .lib{bottom:calc(var(--kb) + 8px)}
html.kb-on .movesP{bottom:calc(var(--kb) + 8px)}
html.kb-on .dlg{padding-bottom:calc(var(--kb) + 16px)}`;
  (document.head || document.documentElement).appendChild(kbCss);
  window.arcadeKb = function (h) {
    h = Math.max(0, Math.round(+h || 0));
    const r = document.documentElement;
    r.style.setProperty("--kb", h + "px");
    r.classList.toggle("kb-on", h > 0);
    if (!h) return;
    requestAnimationFrame(() => {   // 입력칸이 키보드 밑에 깔렸으면 보이는 곳으로
      const el = document.activeElement;
      if (!el || !(el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)) return;
      const b = el.getBoundingClientRect();
      if (b.bottom > innerHeight - h - 8 || b.top < 0) el.scrollIntoView({ block: "center" });
    });
  };
  if (window.__arcadeKb) window.arcadeKb(window.__arcadeKb);   // 이 파일이 늦게 읽혀도 이미 뜬 키보드에 맞춤
})();
