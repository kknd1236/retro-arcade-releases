/* 가게 앞 거리 장면(?embed=1) 공통: 옆으로 둘러보기 (2026-12-04)
   장면이 창보다 넓으면(휴대폰 세로, A 의 2560 폭 거리) 입구 기준으로 잘려 평화반점·호남꽃가게·석빙고가 화면 밖에 있었다.
   → 손가락·마우스로 끌기, 휠(가로·Shift+세로)로 옆 가게까지 밀어 보고,
     가만히 두면 카메라가 천천히 평화반점 쪽으로 갔다가 입구로 돌아온다(움직임 줄이기 설정이면 자동은 안 함).
   장면은 StreetPan({view, set}) 로 붙는다:
     view() → {vw: 보이는 폭, home: 입구 기준 왼쪽 끝, max: 왼쪽 끝 최댓값, k: 화면 px / 장면 단위, tour: 둘러볼 곳 가운데 x}
     set(x0) → 왼쪽 끝을 x0(장면 단위)으로 */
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
        glide(to, ms, () => { tourT = setTimeout(() => glide(v.home, ms, () => { moved = false; tour(16000); }), 6000); });
      }, wait);
    }
    const stopAuto = () => { cancelAnimationFrame(anim); clearTimeout(tourT); idleUntil = performance.now() + 25000; tour(26000); };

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
