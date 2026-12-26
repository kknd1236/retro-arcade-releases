/* 태블릿(손가락 + 넓은 화면) 다듬기 — touch_ui.js 가 손가락 화면일 때만 불러온다(2026-12-03).
   PC(마우스)·휴대폰(좁은 화면, 700px 미만)에는 아무 일도 하지 않는다.

   하는 일:
     1) 두 번 톡 눌러 확대(더블탭 줌)를 막는다 — 단추를 빨리 두 번 누르면 화면이 확대되며 튀던 것. 두 손가락 확대는 그대로.
     2) 입력칸 글씨를 16px 이상으로 — 아이패드 사파리는 그보다 작은 입력칸을 누르면 화면을 확대해 버린다.
     3) 손가락으로 누르기엔 작은 단추(40px 미만)의 「누르는 자리」를 보이지 않게 넓힌다.
        방·입구는 1600×900 무대를 화면에 맞춰 0.5~0.8배로 줄여 그리므로 무대 속 단추(TV 손잡이·상자 ◀▶·달력 넘김·테이프 데크·
        간판 투어 단추·진열장 「크게 보기」 …)가 실제 화면에서는 15~30px 이 된다. 모양은 그대로 두고 투명한 ::before(또는 ::after)를
        단추 둘레로 펼쳐, 이웃 단추와 겹치지 않는 만큼만(사이 간격의 절반까지) 넓힌다. 화면 크기·무대 배율이 바뀌면 다시 잰다. */
(function () {
  if (window.__tabletUi) return;
  window.__tabletUi = true;
  const root = document.documentElement;
  const wide = () => Math.min(innerWidth, innerHeight) >= 600 && innerWidth >= 700;

  const st = document.createElement("style");
  st.id = "tabletUiCss";
  st.textContent = `@media (min-width:700px) and (min-height:600px){
html.touch{touch-action:manipulation}
html.touch input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]),html.touch select,html.touch textarea{font-size:max(16px,1em) !important}
}
.tuHitB::before,.tuHitA::after{content:"";position:absolute;top:calc(var(--tuT,0px) * -1);right:calc(var(--tuR,0px) * -1);bottom:calc(var(--tuB,0px) * -1);left:calc(var(--tuL,0px) * -1);
  background:transparent;border:0;border-radius:0;box-shadow:none;transform:none;animation:none;pointer-events:auto}
.tuPos{position:relative}
/* 태블릿(손가락 · 폭 768~1280 · 높이 600 이상)의 기본 UI 를 한 단계 작게(QA 13회차 P2-11 — 사용자 「태블릿에서는 기초적인 UI 를 좀 더 작게」).
   위 단추줄은 높이 · 글자 · 아이콘을 약 80%로 — 누르는 칸은 40×40 아래로 내리지 않는다(휴대폰의 44×44 는 그대로).
   본관 도움말 줄은 index.html 이 줄인다(길보드 라디오 · LED 시계는 바깥 틀에 그려지므로 gilboard.js · clock.js 가 같은 기준으로 줄인다). 휴대폰 · PC 는 그대로. */
@media (min-width:768px) and (max-width:1280px) and (min-height:600px){
html.touch .hud{padding-top:4px !important;padding-bottom:2px !important;gap:5px !important}
html.touch .hud>a,html.touch .hud>button,html.touch .hud button,html.touch .hud .hYear button{min-height:40px !important;min-width:40px !important;font-size:12px !important;padding:4px 9px !important;gap:4px !important}
html.touch .hud #helpBtn,html.touch .hud #moreBtn,html.touch .hud #homeBtn,html.touch .hud #muteBtn,html.touch .hud #hudSearch{min-width:40px !important}
html.touch .hud #yearBtn{font-size:10px !important}
html.touch .hud .hCrumb,html.touch .hud .hCrumb button{font-size:12px !important;min-height:40px !important}
html.touch .hud .wallet,html.touch .hud #clock{font-size:9px !important;padding:6px 8px !important}
html.touch .hud .ic,html.touch .hud button>span[aria-hidden]{font-size:13px}
}`;
  (document.head || root).appendChild(st);

  const MIN = 44;            // 바라는 크기(이웃 간격이 넉넉하면)
  const SEL = 'button,a[href],[role=button],summary,label[for]';
  const done = new Set();

  function clear(el) {
    el.classList.remove("tuHitB", "tuHitA", "tuPos");
    for (const k of ["--tuT", "--tuR", "--tuB", "--tuL"]) el.style.removeProperty(k);
    done.delete(el);
  }
  function shown(el) {
    if (el.closest(".hud,[hidden],[inert]")) return false;   // 위 단추줄은 이미 44px(touch_ui·room_nav)
    if (el.checkVisibility && !el.checkVisibility({opacityProperty: true, visibilityProperty: true})) return false;
    const cs = getComputedStyle(el);
    if (cs.pointerEvents === "none" || cs.display === "none" || cs.visibility === "hidden") return false;
    // 다른 것에 덮여 누를 수 없는 단추(입구 간판 뒤의 홀 간판 ◀▶ 등)는 넓히지도, 이웃으로 치지도 않는다
    const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (x >= 0 && y >= 0 && x < innerWidth && y < innerHeight) {
      const t = document.elementFromPoint(x, y);
      if (t && t !== el && !el.contains(t) && !t.contains(el)) return false;
    }
    return true;
  }
  function pseudoFree(el, which) {
    const c = getComputedStyle(el, which).content;
    return !c || c === "none" || c === "normal";
  }

  const emu = /(^|\/)ejs\.html$/.test(location.pathname);   // 에뮬레이터 화면은 EmulatorJS 가 제 단추를 그린다 — 건드리지 않음
  function boost() {
    if (emu || !root.classList.contains("touch") || !wide()) { [...done].forEach(clear); return; }
    // 먼저 지난번 것을 걷어 내고 본디 크기로 잰다
    [...done].forEach(clear);
    const els = [], rects = [];
    for (const el of document.querySelectorAll(SEL)) {
      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1 || r.bottom < -200 || r.top > innerHeight + 200) continue;
      if (!shown(el)) continue;
      els.push(el); rects.push(r);
    }
    els.forEach((el, i) => {
      const r = rects[i];
      const nx = Math.max(0, (MIN - r.width) / 2), ny = Math.max(0, (MIN - r.height) / 2);
      if (!nx && !ny) return;
      let L = nx, R = nx, T = ny, B = ny;
      for (let j = 0; j < els.length; j++) {
        if (j === i) continue;
        const o = rects[j], e = els[j];
        if (e.contains(el) || el.contains(e)) continue;
        // 같은 가로 띠에 있는 이웃 → 옆으로 넓힐 수 있는 만큼, 같은 세로 띠 → 위아래
        if (o.top < r.bottom + B && o.bottom > r.top - T) {
          if (o.left >= r.right - 1) R = Math.min(R, Math.max(0, (o.left - r.right) / 2));
          else if (o.right <= r.left + 1) L = Math.min(L, Math.max(0, (r.left - o.right) / 2));
          else if (o.left < r.right && o.right > r.left) { T = Math.min(T, Math.max(0, (r.top - o.bottom) / 2)); B = Math.min(B, Math.max(0, (o.top - r.bottom) / 2)); }
        }
        if (o.left < r.right + R && o.right > r.left - L) {
          if (o.top >= r.bottom - 1) B = Math.min(B, Math.max(0, (o.top - r.bottom) / 2));
          else if (o.bottom <= r.top + 1) T = Math.min(T, Math.max(0, (r.top - o.bottom) / 2));
        }
      }
      if (L + R + T + B < 2) return;
      const cls = pseudoFree(el, "::before") ? "tuHitB" : pseudoFree(el, "::after") ? "tuHitA" : "";
      if (!cls) return;
      // 무대가 줄어 있으면 화면 px → 단추 안쪽 px 로
      const s = el.offsetWidth ? r.width / el.offsetWidth : 1, k = s > 0.05 ? 1 / s : 1;
      el.style.setProperty("--tuT", (T * k).toFixed(1) + "px");
      el.style.setProperty("--tuR", (R * k).toFixed(1) + "px");
      el.style.setProperty("--tuB", (B * k).toFixed(1) + "px");
      el.style.setProperty("--tuL", (L * k).toFixed(1) + "px");
      if (getComputedStyle(el).position === "static") el.classList.add("tuPos");
      el.classList.add(cls);
      done.add(el);
    });
  }

  // 애니메이션·시계처럼 자주 바뀌는 페이지에서 너무 자주 재지 않게: 바뀐 뒤 250ms 에, 그래도 1초에 한 번까지
  let t = 0, busy = false, last = 0;
  const stat = {n: 0, ms: 0};
  const run = () => { last = Date.now(); busy = true; try { boost(); stat.n++; stat.ms = Date.now() - last; } finally { setTimeout(() => { busy = false; }, 0); } };
  const soon = (ms) => { if (t) return; t = setTimeout(() => { t = 0; run(); }, Math.max(ms == null ? 250 : ms, 1000 - (Date.now() - last))); };
  const go = () => {
    soon(400);
    addEventListener("resize", () => soon(300));
    addEventListener("orientationchange", () => soon(500));
    addEventListener("load", () => soon(300));
    if (document.fonts) (window.fontsIn || document.fonts.ready).then(() => soon(300));
    // 창이 열리고 닫히거나(class·hidden·open) 단추가 새로 생기면 다시 잰다 — 이 파일이 바꾼 것은 빼고
    new MutationObserver(recs => {
      if (busy) return;
      for (const r of recs) {
        if (r.type === "attributes" && r.attributeName === "style") continue;
        if (r.type === "attributes" && r.attributeName === "class" && done.has(r.target)) continue;
        soon(); return;
      }
    }).observe(document.body, {subtree: true, childList: true, attributes: true, attributeFilter: ["class", "hidden", "open"]});
  };
  if (document.body) go(); else document.addEventListener("DOMContentLoaded", go);

  /* 4) 위 단추줄에서 누르면 글자가 바뀌는 단추(「음소거」↔「소리 켜기」, 「화면 작게」↔「화면 2배」, 「■ TV 정지」↔「▶ TV 재생」) —
        폭이 바뀌어 옆 단추들이 5~20px 씩 밀렸다(누르자 화면이 움직임). 두 글자 중 넓은 쪽 폭을 미리 재어 min-width 로 잡아 둔다.
        화면 크기가 바뀌면(touch_ui 가 글씨 단계를 바꿀 수 있으니) 다시 잰다. */
  const ALT = {muteBtn: ["음소거", "소리 켜기"], zoomBtn: ["화면 작게", "화면 2배"], tvStopBtn: ["■ TV 정지", "▶ TV 재생"]};
  function holdWidths() {
    for (const id in ALT) {
      const b = document.getElementById(id);
      if (!b || !b.parentElement || !b.parentElement.classList.contains("hud")) continue;
      b.style.minWidth = "";
      if (!wide() || !root.classList.contains("touch")) continue;
      let m = 0;
      for (const label of ALT[id]) {
        const c = b.cloneNode(true);
        c.removeAttribute("id"); c.setAttribute("aria-hidden", "true");
        const hl = c.querySelector(".hl"); if (hl) hl.textContent = label; else c.textContent = label;
        c.style.cssText = "position:absolute;visibility:hidden;pointer-events:none;left:0;top:0;min-width:0";
        b.parentElement.appendChild(c);
        m = Math.max(m, c.getBoundingClientRect().width);
        c.remove();
      }
      if (m > b.getBoundingClientRect().width + 0.5) b.style.minWidth = Math.ceil(m) + "px";
    }
  }
  let hwT = 0;
  const holdSoon = ms => { clearTimeout(hwT); hwT = setTimeout(holdWidths, ms); };
  addEventListener("load", () => holdSoon(500));
  addEventListener("resize", () => holdSoon(400));
  if (document.fonts) (window.fontsIn || document.fonts.ready).then(() => holdSoon(300));
  window.TU_TABLET = {boost: () => soon(0), stat};
})();
