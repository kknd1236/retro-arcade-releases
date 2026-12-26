/* 길보드 곡 목록(music.js, 1MB 남짓) — 방 페이지는 바깥 틀(shell.html)이 이미 읽은 것을 빌려 쓴다(2026-11-23).
   방은 shell.html 안의 iframe 이고 노래 엔진(gilboard.js)도 바깥 틀 것을 빌리므로, 방마다 같은 1MB 를 다시 읽고 풀 까닭이 없다.
   방을 옮길 때마다 받던 1MB·그 메모리를 덜어 방이 조금 더 빨리 뜬다(휴대폰에서 크다).
   바깥 틀 없이 방 하나만 열었으면(?noshell·옛 주소) 예전처럼 music.js 를 그 자리에서 읽는다(document.write 라 다음 스크립트보다 먼저 끝난다).
   shell.html 은 이 파일이 아니라 music.js 를 그대로 부른다. */
(function () {
  try {
    var P = window.parent;
    if (P !== window && P.MSX_MUSIC && P.GIL_SHELL) { window.MSX_MUSIC = P.MSX_MUSIC; return; }
  } catch (e) {}
  document.write('<script src="music.js"><\/script>');
})();
