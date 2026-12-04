/* 바깥 틀(shell.html)로 들어가기 — 방 페이지마다 <head> 맨 앞에서 부른다.
   방을 옮길 때마다 페이지가 통째로 바뀌면 그 페이지가 틀던 소리(길보드 노래)도 같이 끊긴다. 그래서 오디오를 가진 바깥 틀
   shell.html 하나를 두고 방은 그 안의 iframe 으로 연다 — 방을 옮겨도 바깥 틀은 그대로라 노래가 한 번도 끊기지 않는다.
   · 방 페이지를 바로 열면(웹 주소·타우리 index.html·안드로이드 첫 화면) shell.html?p=방#해 로 한 번 갈아탄다.
   · 바깥 틀 안의 방이면 앱 다리(타우리 __TAURI_INTERNALS__)를 바깥 틀에서 빌린다 — 타우리는 그것을 맨 위 창에만 넣는다.
   · 주소에 ?noshell 을 붙이면 예전처럼 방 하나만 연다(고장 찾기용). */
(function () {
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
  // 방 안 「⇄ 다른 방」(R)·단축키(?) — 방 페이지마다 줄을 넣지 않고 여기서 한 번에(입구 index.html 은 room_nav.js 가 스스로 빠진다)
  try {
    var s = document.createElement("script");
    s.src = "room_nav.js";
    (document.head || document.documentElement).appendChild(s);
  } catch (e) {}
})();
