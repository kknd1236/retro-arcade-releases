/* 사진 호스팅 — 박물관·방 사진(img/...)을 어디서 불러올지 정한다.
   기본: 페이지 옆 img/ 폴더(웹·일렉트론 모두). 로컬 사진이 없으면(예: 일렉트론 --lite 빌드) 아래 REMOTE 주소에서 다시 불러온다.
   REMOTE 예: "https://kknd1236.github.io/old_game_training/arcade/"  (GitHub Pages 를 공개로 켠 경우)
              "https://cdn.example.com/arcade/"                         (Cloudflare R2·Netlify·내 서버 등 — img/ 폴더째 올림)
   비워 두면 다시 불러오지 않는다. 일렉트론 lite 빌드는 copy-app.js --lite --img-host=<주소> 가 이 값을 채워 넣는다. */
window.ARCADE_IMG_REMOTE = "";

(() => {
  "use strict";
  const LOCAL = /^(?:\.\/)?(img\/.+)$/;
  // <img src="img/..."> 가 실패하면 REMOTE 로 한 번만 다시 시도(나중에 그려진 img 도 잡도록 캡처 단계에서)
  document.addEventListener("error", e => {
    const el = e.target, base = window.ARCADE_IMG_REMOTE;
    if (!base || !el || el.tagName !== "IMG" || el.dataset.remoteTried) return;
    const m = LOCAL.exec(el.getAttribute("src") || "");
    if (!m) return;
    el.dataset.remoteTried = "1";
    el.src = base.replace(/\/?$/, "/") + m[1];
    if (el.dataset.big) el.dataset.big = el.src;
  }, true);
  // 자바스크립트에서 CSS 배경·SVG <image> 처럼 onerror 가 없는 곳에 쓸 주소: lite 빌드면 바로 REMOTE
  window.arcadeImg = p => (window.ARCADE_IMG_LITE && window.ARCADE_IMG_REMOTE) ? window.ARCADE_IMG_REMOTE.replace(/\/?$/, "/") + p : p;
})();
