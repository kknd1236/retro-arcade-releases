/* 손가락 화면(태블릿·휴대폰·안드로이드 앱) — 키보드를 전제로 한 안내를 하나도 보이지 않게 하는 공용 파일.
   모든 방 페이지가 <head> 에서 가장 먼저 불러온다(안드로이드 앱은 app_back.js 가 한 번 더 넣어 준다).

   손가락 화면으로 치는 것(하나라도 맞으면):
     · 주 입력이 손가락(pointer:coarse)이고 마우스 같은 정밀 입력이 없음
     · 안드로이드·아이패드·아이폰(데스크톱 사이트 요청 아이패드 = 맥 + 터치점 2 이상) — S 펜·블루투스 키보드가 붙어도 태블릿은 태블릿
     · 안드로이드 앱 안(app_back.js 의 arcadeBack 이 있음)
   그러면 <html class="touch"> 와 window.TOUCH_UI = true. PC(마우스·키보드)는 아무것도 바뀌지 않는다.

   하는 일:
     1) .kbd-only(키보드 안내)는 숨기고 .touch-only(손가락 안내)는 보인다. 반대로 PC 에서는 .touch-only 를 숨긴다.
     2) 단추 title·aria-label 끝의 단축키 표시 「(Esc)」「(F · Esc 로 돌아오기)」「(Ctrl+K)」「(D)」「…, L)」를 지운다(나중에 생기는 단추도).
     3) 무엇이든 전체 화면이 되면 그 안에 손가락 크기 「✕ 작게 보기」 단추를 띄운다 — Esc 를 누를 수 없으니까.
     4) TU.t(PC 문구, 손가락 문구) — 스크립트가 안내 글을 만들 때 고른다. */
(function () {
  if (window.TU) return;
  const mq = q => { try { return matchMedia(q).matches; } catch (e) { return false; } };
  const ua = navigator.userAgent || "";
  const touch = (mq("(pointer:coarse)") && !mq("(any-pointer:fine)"))
    || /Android|iPad|iPhone|iPod/i.test(ua)
    || (/Macintosh/.test(ua) && (navigator.maxTouchPoints || 0) > 1)
    || typeof window.arcadeBack === "function"
    || /[?&]touch=1(?!\d)/.test(location.search);   // PC 에서 손가락 화면 확인용: 주소 끝에 ?touch=1
  window.TOUCH_UI = touch;
  const root = document.documentElement;
  root.classList.toggle("touch", touch);
  // 태블릿(손가락 + 넓은 화면) 다듬기는 따로 — 작은 단추 누르는 자리 넓히기·더블탭 확대 막기(tablet_ui.js, 좁은 화면에선 아무 일 안 함)
  if (touch && !window.__tabletUi) { const me = document.currentScript, s = document.createElement("script"); s.src = me && me.src ? new URL("tablet_ui.js", me.src).href : "tablet_ui.js"; (document.head || root).appendChild(s); }

  const css = `html.touch .kbd-only,html.touch kbd.kbd-only{display:none !important}
/* 닫기 단추는 손가락 화면에서 어디서나 44×44 이상(2026-12-12 QA P2-1: 태블릿 36~38px · 폰 개발실 32px · 기술집 40×24 · 투어 바 59×29) */
html.touch :is(#muTvX,#muClose,#memX,#townX,#ownerX,#cupClose,#cupPrint,#cupGo,#tvX,#mvX,#libClose,#hsClose,#eduClose,#dvClose,#basClose,#helpClose,#pwX,#tourNext,#tourStop,#tourNoteBtn,.shX,.rnX,.pfX,.hpX,.gsX,.gsDX,#vfdX,#udX,#ssdX,#sfdX,#kofdX,#gdX,.tuFsX){min-width:44px;min-height:44px;box-sizing:border-box;touch-action:manipulation}
html:not(.touch) .touch-only{display:none !important}
/* 단추를 빨리 여러 번 누르면 안드로이드가 단추 글자를 골라 선택 막대를 띄웠다 — 입구·위 단추줄(QA P3-42)에 더해 본관 해 ◀ ▶·「⋯ 더 보기」·방 위 단추줄·연도 고르기까지(QA P3-43). 입력칸은 그대로 */
html.touch :is(button,[role=button],.hud,.hud *,.hudMore,.hudMore *,.yearSign,.yearSign *,#years,#years *,#cal,#cal *):not(input,textarea,select,[contenteditable]){-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.tuFsX{position:absolute;right:max(14px,env(safe-area-inset-right));top:max(14px,env(safe-area-inset-top));z-index:2147483647;
  display:flex;align-items:center;gap:8px;padding:12px 20px;min-height:52px;border-radius:999px;border:2px solid #ffd66b;
  background:#1a1222ee;color:#fff3cf;font:800 17px "Noto Sans KR",sans-serif;box-shadow:0 6px 20px #000a;cursor:pointer;touch-action:manipulation}
.tuFsX b{font-size:22px;line-height:1}
/* 휴대폰(2026-12-03): 누르면 화면이 움직이던 것 — 아이폰은 두 번 톡 누르면 확대되고, 16px 보다 작은 입력칸을 누르면 확대된 채로 남는다.
   두 손가락 확대는 그대로 두고 두 번 누르기 확대만 막는다(manipulation), 입력칸 글자는 16px 이상으로 */
@media (max-width:699px),(max-height:500px){
html.touch{touch-action:manipulation}
html.touch input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]),html.touch textarea,html.touch select{font-size:max(16px,1em) !important}
/* 방 박물관: 「✕ 닫기」가 갈래 단추 열한 개 끝(넷째 줄)에 38px 로 붙어 있었다 → 제목 오른쪽 맨 위, 손가락 크기로 */
html.touch .mu header{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px}
html.touch .mu header h2{min-width:0;font-size:24px}
html.touch .mu header>#muClose{grid-row:1;grid-column:2;min-height:44px;padding:8px 14px}
html.touch .mu header>nav{grid-column:1/-1}
html.touch .mu header nav button{min-height:40px}}`;
  const st = document.createElement("style"); st.id = "touchUiCss"; st.textContent = css;
  (document.head || root).appendChild(st);

  // 단축키 꼬리 지우기: 「(Esc)」「(Z)」「(Ctrl+K)」「(F · Esc 로 돌아오기)」 같은 괄호, 「(…, L)」의 「, L」
  const KEY = String.raw`(?:Esc|ESC|Ctrl\s*\+?\s*\w+|Shift|Alt|Tab|Enter|Space|PgUp|PgDn|F\d{0,2}|[A-Z0-9?/])`;
  const PAREN = new RegExp(String.raw`\s+\(\s*${KEY}(?:\s*(?:·|,|또는|/)\s*(?:${KEY}|[^()]*?(?:Esc|키)[^()]*?))*\s*\)`, "g");
  const TAIL = new RegExp(String.raw`,\s*${KEY}\s*\)`, "g");
  const clean = s => s.replace(PAREN, "").replace(TAIL, ")").replace(/\s+\(\s*\)/g, "");
  function fix(el) {
    for (const a of ["title", "aria-label"]) {
      const v = el.getAttribute && el.getAttribute(a);
      if (v) { const c = clean(v); if (c !== v) el.setAttribute(a, c); }
    }
  }
  function sweep(node) {
    if (!node || node.nodeType !== 1) return;
    fix(node);
    node.querySelectorAll && node.querySelectorAll("[title],[aria-label]").forEach(fix);
  }
  if (touch) {
    const go = () => {
      sweep(document.body);
      new MutationObserver(recs => {
        for (const r of recs) {
          if (r.type === "attributes") fix(r.target);
          else r.addedNodes.forEach(sweep);
        }
      }).observe(document.body, {subtree: true, childList: true, attributes: true, attributeFilter: ["title", "aria-label"]});
    };
    if (document.body) go(); else document.addEventListener("DOMContentLoaded", go);
  }

  // 전체 화면 안의 「✕ 작게 보기」 — 전체 화면 요소 안에 넣어야 보인다(밖의 것은 가려짐)
  function fsEl() { return document.fullscreenElement || document.webkitFullscreenElement || null; }
  function exitFs() { try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) {} }
  function onFs() {
    document.querySelectorAll(".tuFsX").forEach(b => b.remove());
    const el = fsEl();
    if (!touch || !el || /^(IFRAME|VIDEO|IMG|CANVAS)$/.test(el.tagName)) return;
    const b = document.createElement("button");
    b.type = "button"; b.className = "tuFsX"; b.innerHTML = "<b>✕</b> 작게 보기";
    b.addEventListener("click", e => { e.stopPropagation(); exitFs(); });
    el.appendChild(b);
  }
  document.addEventListener("fullscreenchange", onFs);
  document.addEventListener("webkitfullscreenchange", onFs);

  /* PC(마우스) 전체 화면에도 눈에 보이는 「✕ 작게 보기 (Esc)」(2026-12-03) — 예전엔 손가락 화면에만 있어서
     「⛶ 최대 화면」(F)으로 들어간 뒤 마우스로는 나올 길이 없었다(Esc 를 모르면 갇힘).
     게임을 가리지 않게 오른쪽 위에 작게, 마우스를 3초 안 움직이면 흐려지고 움직이면 다시 또렷해진다. */
  if (!touch) {
    const pcCss = document.createElement("style");
    pcCss.textContent = `.pcFsX{position:absolute;right:16px;top:16px;z-index:2147483647;display:flex;align-items:center;gap:6px;
  padding:8px 14px;border-radius:999px;border:2px solid #ffd66b;background:#1a1222e6;color:#fff3cf;font:800 14px "Noto Sans KR",sans-serif;
  box-shadow:0 4px 14px #000a;cursor:pointer;transition:opacity .4s}
.pcFsX b{font-size:17px;line-height:1}.pcFsX small{font-weight:600;opacity:.75}
.pcFsX.idle{opacity:.18}.pcFsX:hover,.pcFsX:focus-visible{opacity:1}`;
    (document.head || root).appendChild(pcCss);
    let idleT = 0;
    const wake = () => {
      const b = document.querySelector(".pcFsX"); if (!b) return;
      b.classList.remove("idle"); clearTimeout(idleT); idleT = setTimeout(() => b.classList.add("idle"), 3000);
    };
    const onPcFs = () => {
      document.querySelectorAll(".pcFsX").forEach(b => b.remove());
      const el = fsEl();
      if (!el || /^(IFRAME|VIDEO|IMG|CANVAS)$/.test(el.tagName) || el.querySelector(".bx,#bigX")) return;   // 제 닫기 단추가 있는 창(홀 「크게 보기」)은 그대로
      const b = document.createElement("button");
      b.type = "button"; b.className = "pcFsX"; b.title = "전체 화면 끝내기 (Esc)";
      b.innerHTML = "<b>✕</b> 작게 보기 <small>Esc</small>";
      b.addEventListener("click", e => { e.stopPropagation(); exitFs(); });
      el.appendChild(b); wake();
    };
    document.addEventListener("fullscreenchange", onPcFs);
    document.addEventListener("webkitfullscreenchange", onPcFs);
    document.addEventListener("mousemove", wake, {passive: true});
  }

  /* 위 단추줄(.hud) 한 줄 맞추기 — 홀·모든 방 공용(태블릿 세로·작은 창).
     단추 글자가 「← 오락 / 실」처럼 두 줄로 꺾이지 않게 늘 한 줄로 두고, 줄이 화면보다 넓으면
     단계마다 조금씩 줄인다: 1 간격·옆 여백 → 2 글자 12px → 3 글자 11px → 4 여백 더 좁게 → 5 그래도 넘치면 옆으로 밀어 보기. */
  const hudCss = document.createElement("style");
  hudCss.id = "hudFitCss";
  hudCss.textContent = `.hud{max-width:100vw;box-sizing:border-box}
.hud>a,.hud>button,.hud>span:not(.sp){white-space:nowrap;flex-shrink:0}
.hud.hf1{gap:4px !important}
.hud.hf1>a,.hud.hf1>button{padding-left:8px !important;padding-right:8px !important}
.hud.hf2>a,.hud.hf2>button{font-size:12px !important;padding-top:6px !important;padding-bottom:6px !important}
.hud.hf3>a,.hud.hf3>button{font-size:11px !important;padding-left:6px !important;padding-right:6px !important;letter-spacing:-.3px}
.hud.hf4{gap:2px !important}
.hud.hf4>a,.hud.hf4>button{padding-left:4px !important;padding-right:4px !important;letter-spacing:-.5px}
.hud.hf5{overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.hud.hf5::-webkit-scrollbar{display:none}
.hud.hf5.hfMore{-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 34px),#0000);mask-image:linear-gradient(90deg,#000 calc(100% - 34px),#0000)}`;   /* 오른쪽에 더 있으면 가장자리를 흐리게 — 개발실이 반쯤 잘려 보이던 것(QA P3-4) */
  (document.head || root).appendChild(hudCss);
  const HF = ["hf1", "hf2", "hf3", "hf4", "hf5"];
  const hudSeen = new WeakSet();
  // 다시 맞추는 때: 단추가 늦게 붙을 때(화면 2배·TV 정지), 단추 크기가 바뀔 때(글자 「▶ TV 재생」, 홀 입장 뒤 시계가 보임 등)
  const hudRo = typeof ResizeObserver === "function" ? new ResizeObserver(() => fitAll()) : null;
  const watchKids = h => { if (hudRo) for (const c of h.children) hudRo.observe(c); };
  const hudMo = new MutationObserver(recs => { for (const r of recs) if (r.target.classList && r.target.classList.contains("hud")) watchKids(r.target); fitAll(); });
  function fitHud(h) {
    if (!hudSeen.has(h)) { hudSeen.add(h); hudMo.observe(h, {childList: true}); watchKids(h); }
    const cs = getComputedStyle(h);
    if (cs.position === "fixed" && !h.style.maxWidth) {
      // 오른쪽에 붙은 방 단추줄(right:10px)은 왼쪽에도 같은 여백, 양쪽에 붙은 홀 단추줄은 그대로
      const r = Math.max(0, parseFloat(cs.right) || 0), l = parseFloat(cs.left) || 0;
      h.style.maxWidth = `calc(100vw - ${l <= 1 ? r : 2 * r}px)`;
    }
    h.classList.remove(...HF);
    for (let i = 0; i < HF.length && h.scrollWidth > h.clientWidth + 1; i++) h.classList.add(HF[i]);
    if (!h._hfScroll) { h._hfScroll = true; h.addEventListener("scroll", () => hfMore(h), {passive: true}); }
    hfMore(h);
  }
  const hfMore = h => h.classList.toggle("hfMore", h.classList.contains("hf5") && h.scrollLeft + h.clientWidth < h.scrollWidth - 2);
  let hudRaf = 0;
  const fitAll = () => { cancelAnimationFrame(hudRaf); hudRaf = requestAnimationFrame(() => document.querySelectorAll(".hud").forEach(fitHud)); };
  window.hudFit = fitAll;   // screen_zoom.js 가 두 줄(세로 태블릿)을 풀 때 부른다
  const hudGo = () => {
    fitAll();
    addEventListener("resize", fitAll);
    addEventListener("load", fitAll);
    if (document.fonts) (window.fontsIn || document.fonts.ready).then(fitAll);
  };
  if (document.readyState !== "loading") hudGo(); else document.addEventListener("DOMContentLoaded", hudGo);

  window.TU = {touch, t: (pc, finger) => touch ? finger : pc, clean, fitHud: fitAll};
})();
