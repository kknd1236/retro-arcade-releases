/* 내집 오락실 — 롬팩·상자 그림이 없는 게임은 게임 화면 캡처로 대신한다.
   그 게임 영상(유튜브)의 대표 장면(mqdefault 320×180, 위아래 검은 띠 없음)을 상자 그림 자리에 넣는다.
   방 페이지가 데이터(*.js)와 상자 그림(*_covers.js) 다음에 부른다:
     <script src="cover_snap.js" data-years="SFC_YEARS" data-covers="SFC_COVERS"></script>
   MSX 처럼 상자 그림이 {media, front} 객체인 방은 data-shape="obj".
   채운 게임은 window.ROOM_SNAPS(Set)에 적어, 페이지가 출처를 「화면 캡처」 로 따로 적고 박물관의 상자 그림 벽에서는 뺄 수 있게 한다. */
(() => {
  "use strict";
  const me = document.currentScript, d = me ? me.dataset : {};
  const Y = window[d.years] || [], name = d.covers;
  const C = window[name] = window[name] || {};
  const snaps = window.ROOM_SNAPS = window.ROOM_SNAPS || new Set();
  const shot = id => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
  for (const y of Y) for (const g of y.games || []){
    const v = C[g.en];
    const has = d.shape === "obj" ? v && (v.media || v.front) : !!v;
    if (has || !g.video || !g.video.id) continue;
    const s = shot(g.video.id);
    C[g.en] = d.shape === "obj" ? {media: s, front: s, snap: true} : s;
    snaps.add(g.en);
  }
  window.ROOM_SNAP_CREDIT = en => snaps.has(en) ? " · 그림: 게임 화면 캡처(유튜브 영상)" : null;
})();
