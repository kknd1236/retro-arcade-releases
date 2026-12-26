/* 가게 앞 거리 장면(?embed=1) 공통: 옆으로 둘러보기 (2026-12-04)
   장면이 창보다 넓으면(휴대폰 세로, A 의 2560 폭 거리) 입구 기준으로 잘려 평화반점·호남꽃가게·석빙고가 화면 밖에 있었다.
   → 손가락·마우스로 끌기, 휠(가로·Shift+세로)로 옆 가게까지 밀어 보고,
     가만히 두면 카메라가 천천히 평화반점 쪽으로 갔다가 입구로 돌아온다(움직임 줄이기 설정이면 자동은 안 함).
     2026-12-12: 저절로 둘러보기는 처음 한 번만(16초마다 되풀이하던 움직임이 눈길을 빼앗고, 장면 전체를 다시 그리게 했음). 손으로 밀면 그 뒤로는 저절로 안 움직임
   장면은 StreetPan({view, set}) 로 붙는다:
     view() → {vw: 보이는 폭, home: 입구 기준 왼쪽 끝, max: 왼쪽 끝 최댓값, k: 화면 px / 장면 단위, tour: 둘러볼 곳 가운데 x}
     set(x0) → 왼쪽 끝을 x0(장면 단위)으로 */
/* 2026-12-20 QA 17회차 P2-8 · P2-14: 바깥 틀(index.html 입구)이 장면을 잠깐 멈추게 — postMessage({type: "street-pause", on: true/false}).
   오락실 안(홀)에 있는 동안과 「집으로」 직후 몇 초는 장면의 눈·비·김 움직임(초당 30장 SVG 고치기)이 태블릿 메인 스레드와 타일 메모리를
   같이 써서 소리가 끊기고 선반이 늦게 그려졌다. 네 장면의 그리기 고리를 각각 고치지 않고 requestAnimationFrame 을 여기서 감싸,
   멈춘 동안 들어온 다음 장 요청은 쥐고 있다가 풀릴 때 넘긴다(장면 코드는 그대로). CSS 움직임도 함께 멈춘다. embed 일 때만 */
(() => {
  if (new URLSearchParams(location.search).get("embed") !== "1") return;
  const raf = window.requestAnimationFrame.bind(window), caf = window.cancelAnimationFrame.bind(window);
  let paused = false, seq = 0;
  const waiting = new Map(), moved = new Map();   // 쥔 요청(음수 id → cb), 풀 때 넘긴 것(음수 id → 진짜 id)
  window.requestAnimationFrame = cb => {
    if (!paused) return raf(cb);
    const id = -(++seq); waiting.set(id, cb); return id;
  };
  window.cancelAnimationFrame = id => {
    if (id < 0){ waiting.delete(id); if (moved.has(id)){ caf(moved.get(id)); moved.delete(id); } }
    else caf(id);
  };
  // QA 20회차 P2-8: 장면 a 만 .inner 에 will-change:transform 이 늘 붙어 있었다(옆으로 밀기용). 이런 층은 처음 그린 배율을 그대로 쥔다 —
  // 입장 뒤 입구는 2.3배로 커진 채 숨었다가, 「집으로」 때 그 크기로 다시 그려진 뒤 1배로 물러나므로 장면 층 다섯 장(4576×1609)이 2.3배 배율로
  // 남아 타일 메모리를 차지하고, 선반 타일이 그려졌다가 곧 버려졌다(30초 뒤 양쪽 빔). 장면 b · c · d 는 will-change 가 없고 P2-8 도 닫혔다.
  // → 멈춘 동안(홀 안 · 집으로 직후 몇 초)은 will-change 를 빼 물러남이 끝나면 제 배율로 다시 그리게 하고, 풀릴 때 되돌린다(1배에서 다시 붙음)
  // QA 21회차: 입장 때 멈춤과 함께 바로 빼니 입구가 2.3배로 커지는 1.5초 사이에 장면 층을 큰 배율로 다시 그려 입장 프레임 최대가 늘었다
  // (0.66 595~1073 → 0.67 1013~1681ms) → 빼기는 입구가 숨은 뒤(입장 1.7초)로 미룬다(sceneCalm). 집으로 때는 이미 빠져 있다
  // QA 22회차: 풀릴 때(집으로 12초) 되돌리면 1배여도 층이 기기 배율로 커져 타일 메모리가 넘치고, 바로 그 뒤 선반이 비었다 → 되돌리지 않는다.
  // .inner 는 translate3d 라 will-change 없이도 제 층이어서 옆으로 밀기는 그대로다. 다시 입장할 때만(street-zoom) 커지는 동안 잠깐 켠다
  const css = document.createElement("style");
  css.textContent = "html.scenePaused *,html.scenePaused *::before,html.scenePaused *::after{animation-play-state:paused!important}"
    + "html.sceneCalm .inner{will-change:auto!important}";
  document.head.appendChild(css);
  let calmT = 0;
  const calm = ms => { clearTimeout(calmT); calmT = setTimeout(() => document.documentElement.classList.add("sceneCalm"), ms); };
  addEventListener("message", e => {
    const d = e.data;
    if (!d || e.source !== parent) return;
    if (d.type === "street-calm"){ calm(0); return; }
    if (d.type === "street-zoom"){ document.documentElement.classList.remove("sceneCalm"); calm(1900); return; }
    if (d.type !== "street-pause") return;
    const on = !!d.on;
    if (on === paused) return;
    paused = on;
    document.documentElement.classList.toggle("scenePaused", on);
    if (on && !document.documentElement.classList.contains("sceneCalm")) calm(1800);
    if (!on){ moved.clear(); waiting.forEach((cb, id) => moved.set(id, raf(cb))); waiting.clear(); }
    dispatchEvent(new CustomEvent("street-paused", {detail: on}));   // 아래 StreetPan 이 저절로 둘러보기를 거둔다
  });
})();
(() => {
  "use strict";
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.StreetPan = function (o) {
    let v = o.view(), x = v.home, moved = false, idleUntil = 0, anim = null, tourT = null;
    const clamp = n => Math.max(0, Math.min(v.max, n));
    const put = n => { x = clamp(n); o.set(x); };
    const can = () => v.max > 1;
    document.documentElement.classList.toggle("canPan", can());

    /* 천천히 옮기기 */
    function glide(to, ms, done){
      cancelAnimationFrame(anim);
      const from = x, t0 = performance.now(); to = clamp(to);
      if (Math.abs(to - from) < 1){ if (done) done(); return; }
      const step = now => {
        const p = Math.min(1, (now - t0) / ms), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        put(from + (to - from) * e);
        if (p < 1) anim = requestAnimationFrame(step); else if (done) done();
      };
      anim = requestAnimationFrame(step);
    }
    /* 저절로 둘러보기: 입구에서 잠깐 → 평화반점 쪽으로 → 머물다 → 입구로 → 한참 쉬고 다시 */
    function tour(wait){
      clearTimeout(tourT);
      if (RM) return;
      tourT = setTimeout(() => {
        if (!can() || v.tour == null || performance.now() < idleUntil || document.hidden){ tour(4000); return; }
        const to = clamp(v.tour - v.vw / 2);
        if (Math.abs(to - x) < 40){ tour(20000); return; }
        const ms = Math.min(9000, Math.max(3500, Math.abs(to - x) * v.k * 9));
        glide(to, ms, () => { tourT = setTimeout(() => glide(v.home, ms, () => { moved = false; }), 6000); });
      }, wait);
    }
    const stopAuto = () => { cancelAnimationFrame(anim); clearTimeout(tourT); idleUntil = performance.now() + 25000; };
    /* 2026-12-22 QA 21회차 P2-8: 둘러보기(7초 뒤)가 홀 안에서 멈춘 채 쥐여 있다가, 「집으로」 뒤 멈춤이 풀리는 때(약한 기기 12초)
       한 장에 평화반점 쪽으로 튀고(시작 시각이 오래전이라) 6초 뒤 입구로 8초 동안 돌아왔다 — 입구 장면 전체를 새로 그리는 때가
       선반이 비는 때(13초 · 21~23초)와 겹쳤다. 장면이 한 번 멈추면(= 오락실에 들어감) 둘러보기는 거두고 입구 자리로 돌려 둔다 */
    addEventListener("street-paused", e => {
      if (!e.detail) return;
      cancelAnimationFrame(anim); clearTimeout(tourT);
      if (!moved && Math.abs(x - v.home) >= 1) put(v.home);
    });

    /* 창 크기가 바뀌면: 손대지 않았으면 입구로, 손댔으면 그 자리에서 범위만 맞춤 */
    function refresh(){
      v = o.view();
      document.documentElement.classList.toggle("canPan", can());
      put(moved ? x : v.home);
    }

    /* 끌기 — 조금이라도(8px) 움직였으면 그 뒤 click(입구 누름)은 버림 */
    let drag = null, ate = false;
    addEventListener("pointerdown", e => {
      if (!can() || e.button !== 0 || (e.target.closest && e.target.closest("button,a,[data-nopan]"))) return;
      drag = {id: e.pointerId, sx: e.clientX, x0: x, go: false}; ate = false;
    });
    addEventListener("pointermove", e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.sx;
      if (!drag.go && Math.abs(dx) > 8){ drag.go = true; stopAuto(); document.documentElement.classList.add("panning"); }
      if (drag.go){ moved = true; put(drag.x0 - dx / v.k); }
    });
    const end = e => {
      if (!drag || e.pointerId !== drag.id) return;
      ate = drag.go; drag = null; document.documentElement.classList.remove("panning");
      setTimeout(() => { ate = false; }, 0);
    };
    addEventListener("pointerup", end); addEventListener("pointercancel", end);
    addEventListener("click", e => { if (ate){ e.stopPropagation(); e.preventDefault(); ate = false; } }, true);
    addEventListener("wheel", e => {
      if (!can()) return;
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
      if (!d) return;
      e.preventDefault(); stopAuto(); moved = true; put(x + d / v.k);
    }, {passive: false});
    addEventListener("resize", () => requestAnimationFrame(refresh));

    const css = document.createElement("style");
    css.textContent = "html.embed.canPan body{touch-action:pan-y pinch-zoom;cursor:grab}html.embed.canPan.panning body,html.embed.canPan.panning body *{cursor:grabbing!important}";
    document.head.appendChild(css);

    put(v.home); tour(7000);
    return {refresh};
  };
})();
