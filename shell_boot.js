/* 바깥 틀(shell.html)로 들어가기 — 방 페이지마다 <head> 맨 앞에서 부른다.
   방을 옮길 때마다 페이지가 통째로 바뀌면 그 페이지가 틀던 소리(길보드 노래)도 같이 끊긴다. 그래서 오디오를 가진 바깥 틀
   shell.html 하나를 두고 방은 그 안의 iframe 으로 연다 — 방을 옮겨도 바깥 틀은 그대로라 노래가 한 번도 끊기지 않는다.
   · 방 페이지를 바로 열면(웹 주소·타우리 index.html·안드로이드 첫 화면) shell.html?p=방#해 로 한 번 갈아탄다.
   · 바깥 틀 안의 방이면 앱 다리(타우리 __TAURI_INTERNALS__)를 바깥 틀에서 빌린다 — 타우리는 그것을 맨 위 창에만 넣는다.
   · 주소에 ?noshell 을 붙이면 예전처럼 방 하나만 연다(고장 찾기용). */
(function () {
  window.fontIn = function () {};   // 바깥 틀로 갈아타기 직전에 글꼴이 와도 오류가 안 나게(진짜는 아래)
  try {
    if (window.top === window) {
      if (!/[?&]noshell\b/.test(location.search)) {   // ?noshell 이면 방 하나만 — 줄바꿈·「다른 방」은 그대로 붙인다
        var page = location.pathname.split("/").pop() || "index.html";
        location.replace("shell.html?p=" + encodeURIComponent(page + location.search) + location.hash);
        return;
      }
    }
    var P = window.parent;
    if (P !== window && P.GIL_SHELL) {
      if (!window.__TAURI_INTERNALS__ && P.__TAURI_INTERNALS__) window.__TAURI_INTERNALS__ = P.__TAURI_INTERNALS__;
      if (!window.__TAURI__ && P.__TAURI__) window.__TAURI__ = P.__TAURI__;
    }
  } catch (e) {}
  // 진단 기록(diag.js, 2026-12-13): 이 쪽이 만드는 AudioContext 를 모아 둔다 — 기록기가 새 것을 만들지 않고 「이미 있는 것」의 소리 지연을 재게.
  // 만드는 방식·동작은 그대로(같은 클래스를 이어받아 목록에 넣기만 함).
  try {
    ["AudioContext", "webkitAudioContext"].forEach(function (k) {
      var A = window[k]; if (!A || A.__diagWrap) return;
      var W = class extends A { constructor(o) { super(o); var l = window.__arcadeAC || (window.__arcadeAC = []); l.push(this); if (l.length > 8) l.shift(); } };
      W.__diagWrap = true; window[k] = W;
    });
  } catch (e) {}
  // 방 무대(#stage, 1600×900 고정 크기)의 첫 크기(2026-12-12, QA P1-1): 방의 fit() 은 큰 글 묶음 뒤에야 돌아서, 그 전에는 무대가 줄지 않은 채
  // 오른쪽 아래에 크게 잘려 그려졌다(방을 열 때 화면이 튐). 여기서(맨 앞) 화면 크기에 맞는 배율을 미리 정해 두면 CSS 가 첫 그림부터 맞게 놓는다.
  try { document.documentElement.style.setProperty("--K0", Math.min(innerWidth / 1600, innerHeight / 900).toFixed(4)); } catch (e) {}
  // 방을 열 때 화면이 튀던 것(QA P1-1): 방 페이지는 위에서부터 읽히는 대로 먼저 그려지는데, 그림을 채우는 글이 아래에 있어(DOMContentLoaded 직전) 그 사이
  // 단추줄·안내·기계 자리가 한 번 엉뚱한 자리에 그려졌다가 옮겨 갔다. 글이 다 도는 때(DOMContentLoaded)까지 내용을 숨겼다가 보인다.
  // 바깥 틀(shell.html)의 바탕이 짙은 색이라 흰 깜빡임은 없다. 안전장치: 3초 뒤·load 에서도 뗀다. 안 숨기려면 주소에 ?nopre.
  try {
    if (!/[?&]nopre\b/.test(location.search) && !window.__arcadeReveal) {
      var de = document.documentElement, st = document.createElement("style");
      st.id = "preHide"; st.textContent = "html.pre body{visibility:hidden}";
      (document.head || de).appendChild(st);
      de.classList.add("pre");
      var rv = function () { if (de.classList.contains("pre")) window.__arcadeRevealAt = Date.now(); de.classList.remove("pre"); };   // 진단 기록(diag.js)이 쪽 이동 시간을 잼
      var soft = function () { if (!window.__arcadeHold) rv(); };   // 입구(index.html)는 첫 자리 잡기가 끝나면 스스로 __arcadeReveal() 로 뗀다
      window.__arcadeReveal = rv;
      document.addEventListener("DOMContentLoaded", function () { requestAnimationFrame(function () { setTimeout(soft, 0); }); });
      addEventListener("load", soft);
      setTimeout(rv, 3000);
    }
  } catch (e) {}
  // 웹 글꼴(2026-12-23, QA P3-32): 구글 글꼴 CSS 는 보통 stylesheet 로 두면 그것이 올 때까지 뒤 스크립트가 모두 멈춰, 망이 느린 만큼 방을 옮길 때
  // 검은 화면이 길어졌다(0.8초 늦으면 0.8초). → 쪽마다 media="print" 로 걸어 막지 않고 받고, 오면 fontIn 이 켠다.
  // 글꼴을 보고 자리를 맞추는 곳은 document.fonts.ready 가 아니라 fontsIn 을 기다린다(CSS 가 오기 전의 ready 는 「받을 글꼴 없음」으로 곧바로 끝난다).
  try {
    var fontOk, fontGo = function () {
      var end = function () { try { void document.documentElement.offsetWidth; document.fonts.ready.then(fontOk, fontOk); } catch (e) { fontOk(); } };   // 배치를 한 번 시켜야 글꼴 파일을 받기 시작한다
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", end); else end();
    };
    window.fontsIn = new Promise(function (r) { fontOk = r; });
    window.fontIn = function (l) { l.media = "all"; fontGo(); };
    document.addEventListener("DOMContentLoaded", function () { if (!document.querySelector("link[onload^=fontIn]")) fontGo(); });   // 웹 글꼴을 안 거는 쪽
  } catch (e) {}
  // 한글 줄바꿈(모든 쪽 공용, 2026-11-23) — 기본값은 낱말 가운데서도 줄을 바꿔 「기 / 계다」처럼 갈라졌다.
  // 띄어쓰기에서만 바꾸고(keep-all), 그래도 칸을 넘는 긴 낱말만 쪼갠다. 제목은 줄 길이를 고르게, 글은 끝줄에 한 낱말만 남지 않게.
  // <head> 맨 앞에서 넣으므로 쪽마다 따로 정한 줄바꿈이 있으면 그쪽이 이긴다.
  try {
    var t = document.createElement("style");
    t.id = "krWrap";
    t.textContent = "html{word-break:keep-all;overflow-wrap:break-word}" +
      "h1,h2,h3,h4,.note b,figcaption b{text-wrap:balance}p,li,dd,figcaption{text-wrap:pretty}";
    (document.head || document.documentElement).appendChild(t);
  } catch (e) {}
  // 현장 진단 기록(diag.js) — 바깥 틀 안의 방이면 본체(shell.html)에 넘겨 주는 탐지기, 틀 없이 연 쪽이면 혼자 기록. 설명 DIAG.md
  try {
    var dg = document.createElement("script");
    dg.src = "diag.js";
    (document.head || document.documentElement).appendChild(dg);
  } catch (e) {}
  // 방 안 「⇄ 다른 방」(R)·단축키(?) — 방 페이지마다 줄을 넣지 않고 여기서 한 번에(입구 index.html 은 room_nav.js 가 스스로 빠진다)
  try {
    var s = document.createElement("script");
    s.src = "room_nav.js";
    (document.head || document.documentElement).appendChild(s);
  } catch (e) {}
})();
