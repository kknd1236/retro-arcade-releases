/* 현장 진단 기록기(2026-12-13) — 형식 arcade-diag/1 (QA 저장소 qa-auto/diag_report.mjs 와 약속한 형식, 바꾸지 말 것)
   왜: 실제 태블릿(인터넷·adb 없음)에서 느끼는 「소리 밀림」·「선반 빠짐」은 에뮬레이터로 재현이 안 됐다.
       그래서 앱이 놀면서 일어난 일을 **기기 안에만** 적어 두고, 사용자가 누를 때만 파일로 꺼내 QA 에 넘긴다. 어디로도 보내지 않는다.
   구조:
     · 본체(core) — 맨 위 창(바깥 틀 shell.html, 또는 틀 없이 연 쪽)에서 돈다. 세션·저장(IndexedDB, 안 되면 localStorage)·
       쪽 이동(nav)·앱 시작(boot)·긴 작업(longtask)·가시성(vis)·인터넷(net)·회전(orient)·메모리(mem)·🩺 진단 기록 창·⚑ 단추.
     · 쪽 탐지기(probe) — 바깥 틀 안의 방(iframe)에서 돈다(shell_boot.js 가 넣는다). 화면 튐(cls)·오류(err)·파일 실패(resfail)·
       소리(audio)·프레임(fps)·조작(ui) 을 재서 본체에 넘긴다.
   절대 적지 않는 것: 글 입력 내용(쪽지·장부·이니셜·찾기 칸), 누른 단추의 글자, 주소의 ?뒤(쿼리), 이름·이메일·비밀번호·토큰.
   켜고 끄기: localStorage "arcade.diag.on" = "0" 이면 끔(기본 켬). 창: ArcadeDiag.open(). 설명은 DIAG.md. */
(() => {
  "use strict";
  if (window.ArcadeDiag) return;

  const SCHEMA = "arcade-diag/1";
  const VERSION_FALLBACK = "0.77.0";          // 복사 스크립트(copy-app.js·copy-www.js)가 끝에 ARCADE_DIAG_BUILD 를 붙이면 그 값이 이긴다
  const LIMIT_N = 20000, LIMIT_BYTES = 2 * 1024 * 1024, LIMIT_BYTES_LS = 900 * 1024;
  const FLUSH_MS = 5000;
  const RATE = {cls: 60, err: 30, resfail: 40, ui: 120};   // 1분에 이만큼 넘으면 버린다(세션에 dropped 로 셈)
  const KEY_ON = "arcade.diag.on", KEY_FLAG = "arcade.diag.flag";
  const NOTES = ["소리 밀림", "화면 튐", "느림", "안 눌림", "기타"];

  const pageOf = loc => { try { return (loc.pathname.split("/").pop() || "index.html"); } catch (e) { return "?"; } };
  const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

  /* 맨 위 창의 본체를 찾는다. 방(바깥 틀의 바로 아래 iframe)이면 탐지기, 그보다 깊은 iframe(거리 장면 등)은 아무것도 안 한다. */
  let top = null;
  try { top = window.top; void top.document; } catch (e) { top = null; }
  const isTop = window === window.top;
  if (!isTop) {
    if (!top || window.parent !== top) return;   // 더 깊은 창·남의 주소 아래
    const C = top.ArcadeDiag;
    if (!C || !C.core) return;                    // 본체가 없는 틀(옛 shell 등)
    probe(C);
    window.ArcadeDiag = {open: o => C.open(o), close: () => C.close(), isOpen: () => C.isOpen(), get on(){ return C.on; }, note: (t, x) => C.note(t, x)};
    return;
  }
  core();

  /* =============================== 쪽 탐지기(방마다) =============================== */
  // add(type, data) 는 본체에 넘긴다. 본체가 꺼져 있으면 아무것도 하지 않는다.
  function probe(C) {
    const page = pageOf(location);
    const add = (type, data) => { if (C.on) C.add(type, data, page); };
    probeCommon(add, page, () => C.on, () => { try { return C.gilboard(); } catch (e) { return false; } });
    C.attached(page, window);
    // 진단 창(바깥 틀)이 열린 동안 키보드 초점이 방에 남아 있어도 Esc 는 그 창만 닫는다(방의 「입구로 나가기」 등으로 새지 않게)
    addEventListener("keydown", e => {
      if (e.key !== "Escape") return;
      let o = false; try { o = C.isOpen(); } catch (x) {}
      if (!o) return;
      e.preventDefault(); e.stopImmediatePropagation(); C.close();
    }, true);
  }

  /* 탐지기 공통(틀 없이 연 쪽은 본체가 자기에게도 이것을 붙인다) */
  function probeCommon(add, page, isOn, gil, noSamplers) {
    const doc = document;
    /* ---- 화면 튐(layout-shift): 입력 직후 것 빼고 0.01 이상만 ---- */
    try {
      new PerformanceObserver(list => {
        if (!isOn()) return;
        for (const e of list.getEntries()) {
          if (e.hadRecentInput || e.value < 0.01) continue;
          add("cls", {value: +e.value.toFixed(4), sources: (e.sources || []).map(s => selOf(s.node)).filter(Boolean).slice(0, 3)});
        }
      }).observe({type: "layout-shift", buffered: true});
    } catch (e) {}
    /* ---- 오류·파일 실패 ---- */
    addEventListener("error", e => {
      if (!isOn()) return;
      const t = e.target;
      if (t && t !== window && t.tagName) {
        const u = t.currentSrc || t.src || t.href || (t.getAttribute && (t.getAttribute("src") || t.getAttribute("href"))) || "";
        if (u) add("resfail", {path: cleanUrl(u)});
        return;
      }
      add("err", {msg: scrub(e.message || String(e.error || "오류")), src: e.filename ? cleanUrl(e.filename) : "", line: e.lineno || 0});
    }, true);
    addEventListener("unhandledrejection", e => {
      if (!isOn()) return;
      const r = e.reason;
      add("err", {msg: scrub("(promise) " + (r && r.message ? r.message : String(r))), src: "", line: 0});
    });
    /* ---- 조작: 누른 단추의 id(없으면 태그.클래스)만 — 글자는 적지 않는다 ---- */
    doc.addEventListener("click", e => {
      if (!isOn() || !e.isTrusted) return;
      const el = e.target && e.target.closest && e.target.closest("button,a,[role=button],summary,select,label,input[type=checkbox],input[type=radio]");
      if (!el || el.closest("#diagPanel,#diagFlag")) return;   // 진단 창 자신의 단추는 빼고(열고 닫기는 따로 남음)
      const target = selOf(el);
      if (target) add("ui", {action: "tap", target});
    }, {capture: true, passive: true});
    /* ---- 창 열고 닫기: 대화상자(role=dialog·aria-modal·dialog·.dlg)의 show/open/hidden 이 바뀌는 것만 ---- */
    const DLG = "[role=dialog],[aria-modal=true],dialog,.dlg";
    const was = new WeakMap();
    const isOpenEl = el => el.hasAttribute("hidden") ? false : (el.classList.contains("show") || el.classList.contains("open") || el.hasAttribute("open") || (el.tagName === "DIALOG" ? el.open : false));
    const startMO = () => {
      try {
        for (const el of doc.querySelectorAll(DLG)) was.set(el, isOpenEl(el));
        new MutationObserver(recs => {
          if (!isOn()) return;
          for (const r of recs) {
            const el = r.target;
            if (el.nodeType !== 1 || !el.matches(DLG)) continue;
            const o = isOpenEl(el), p = was.has(el) ? was.get(el) : false;
            if (o === p) continue;
            was.set(el, o);
            add("ui", {action: o ? "open" : "close", target: selOf(el)});
          }
        }).observe(doc.documentElement, {subtree: true, attributes: true, attributeFilter: ["class", "open", "hidden"]});
      } catch (e) {}
    };
    if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", startMO); else startMO();
    /* ---- 소리: 이 쪽이 이미 만든 AudioContext(shell_boot.js 가 모아 둠, 새로 만들지 않음)가 돌고 있으면 30초마다 3초 렌더 간격 표본 ---- */
    let audioBusy = false;
    function sampleAudio() {
      if (!isOn() || audioBusy || doc.visibilityState !== "visible") return;
      const list = (window.__arcadeAC || []).filter(c => c && c.state === "running");
      if (!list.length) return;
      const c = list[list.length - 1];
      let sp, g;
      try {
        const N = 2048;
        sp = c.createScriptProcessor(N, 1, 1); g = c.createGain(); g.gain.value = 0;
        const ts = [];
        sp.onaudioprocess = () => { ts.push(performance.now()); };
        sp.connect(g); g.connect(c.destination);
        audioBusy = true;
        setTimeout(() => {
          try { sp.onaudioprocess = null; sp.disconnect(); g.disconnect(); } catch (e) {}
          audioBusy = false;
          if (!isOn() || ts.length < 3) return;
          const exp = N / c.sampleRate * 1000;
          const d = ts.slice(1).map((t, i) => t - ts[i]);
          let yt = 0;
          try { for (const f of doc.querySelectorAll('iframe[src*="youtube"]')) if (f.offsetWidth > 1 && f.offsetHeight > 1) yt++; } catch (e) {}
          add("audio", {
            base: Math.round((c.baseLatency || 0) * 1000), output: Math.round((c.outputLatency || 0) * 1000),
            maxGap: Math.round(Math.max(...d)), over2x: d.filter(x => x > exp * 2.2).length,
            yt, gilboard: !!gil(), rate: c.sampleRate, n: ts.length,
          });
        }, 3000);
      } catch (e) { audioBusy = false; try { sp && sp.disconnect(); g && g.disconnect(); } catch (x) {} }
    }
    /* ---- 프레임: 30초마다 2초 rAF 표본(화면이 안 보이면 쉼) ---- */
    let fpsBusy = false;
    function sampleFps() {
      if (!isOn() || fpsBusy || doc.visibilityState !== "visible") return;
      fpsBusy = true;
      const ts = [];
      const t0 = performance.now();
      const step = t => {
        ts.push(t);
        if (t - t0 < 2000 && doc.visibilityState === "visible") { requestAnimationFrame(step); return; }
        fpsBusy = false;
        if (!isOn() || ts.length < 10 || doc.visibilityState !== "visible") return;
        const d = ts.slice(1).map((x, i) => x - ts[i]).filter(x => x > 0);
        const s = [...d].sort((a, b) => a - b), med = s[s.length >> 1] || 16.7;
        const span = (ts[ts.length - 1] - ts[0]) / 1000;
        add("fps", {avg: Math.round((ts.length - 1) / span), dropPct: +(d.filter(x => x > med * 1.5).length / d.length * 100).toFixed(1)});
      };
      requestAnimationFrame(step);
    }
    /* ---- 선반(.homeWall): 이 쪽에 있으면 열린 2초·8초 뒤 자리와 보이기 값을 한 번씩, 선반 링크를 누르면 덮개 상태를 1·5·12·25초 뒤 따라가며 남긴다 ---- */
    const wallOnce = kind => { try { if (isOn() && doc.querySelector(".homeWall")) add("wall", wallSnap(doc, kind)); } catch (e) {} };
    const wallLoad = kind => { try { if (doc.body && doc.body.classList.contains("in")) return; wallOnce(kind); } catch (e) {} };   // 그 사이 「입장」했으면 선반은 가려져 0×0 이라 헛경보 — 안 남긴다 (QA P3-30)
    setTimeout(() => wallLoad("load2s"), 2000); setTimeout(() => wallLoad("load8s"), 8000);
    doc.addEventListener("click", e => {
      if (!isOn() || !e.isTrusted || !(e.target && e.target.closest && e.target.closest(".homeWall a"))) return;
      wallOnce("tap");
      try { if (window.top.ArcadeDiag && window.top.ArcadeDiag.watchCover) window.top.ArcadeDiag.watchCover(); } catch (x) {}
    }, {capture: true, passive: true});
    if (noSamplers) return;   // 바깥 틀은 방과 같은 화면이라 프레임·소리는 방 쪽에서만 잰다
    setTimeout(() => { sampleAudio(); setInterval(sampleAudio, 30000); }, 20000);
    setTimeout(() => { sampleFps(); setInterval(sampleFps, 30000); }, 5000);
  }

  /* 본관 좌우 「내집 오락실」 선반(.homeWall)·바깥 틀의 불러오는 덮개(#boot) 상태 — 글자·입력은 없고 자리·보이기 값만(QA P3-27, 2026-12-13).
     왜: 안드로이드 웹뷰에서 선반 바탕만 남고 안이 빠지거나 덮개가 안 걷히는 일이 에뮬레이터에서만 보였다. DOM 자리·계산된 스타일이 정상이면 그리기(렌더링) 문제로 가를 수 있다. */
  // function 선언으로(호이스팅): 방 iframe 은 위의 `return` 으로 이 줄 아래를 지나지 않아 const 면 끝내 초기화되지 않는다
  function rc(r) { return {x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height)}; }
  function cs(el) { const c = getComputedStyle(el); return {display: c.display, visibility: c.visibility, opacity: c.opacity, transform: c.transform === "none" ? "none" : String(c.transform).slice(0, 60)}; }
  function wallSnap(doc, kind) {
    const walls = [...doc.querySelectorAll(".homeWall")].slice(0, 2).map(w => {
      const a = w.querySelector("a"), i = a && a.querySelector("i"), im = i && i.querySelector("svg,img");
      const links = [...w.querySelectorAll("a")];
      return {side: w.classList.contains("r") ? "r" : "l", n: links.length, rect: rc(w.getBoundingClientRect()), ...cs(w),
        a: a ? {rect: rc(a.getBoundingClientRect()), ...cs(a)} : null,
        i: i ? {rect: rc(i.getBoundingClientRect()), ...cs(i), kids: i.childElementCount} : null,
        img: im ? {tag: im.tagName.toLowerCase(), rect: rc(im.getBoundingClientRect()), complete: im.tagName === "IMG" ? !!im.complete : true} : null,
        inView: links.filter(l => { const r = l.getBoundingClientRect(); return r.width > 4 && r.height > 4 && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight; }).length};
    });
    const fr = [...doc.querySelectorAll("iframe")].filter(f => /youtube|ytimg/.test(f.src || "")), vis = fr.filter(f => { const r = f.getBoundingClientRect(), c = getComputedStyle(f); return r.width > 4 && r.height > 4 && c.display !== "none" && c.visibility !== "hidden"; });
    return {kind, vw: innerWidth, vh: innerHeight, dpr: +(devicePixelRatio || 1).toFixed(2), pre: doc.documentElement.classList.contains("pre"), entered: doc.body ? doc.body.classList.contains("in") : false, era: (doc.getElementById("entry") || {dataset: {}}).dataset.era || "", year: +((doc.getElementById("lbYear") || {}).textContent || 0) || 0, yt: {attached: fr.length, visible: vis.length}, walls};   // yt: 붙은·보이는 영상 iframe 수 — 그리기 실패(P2-8)를 가르는 단서 (QA P3-31)
  }
  function coverSnap(kind, ms) {
    let b = null; try { b = top.document.getElementById("boot"); } catch (e) {}
    if (!b) return {kind, ms, boot: null};
    return {kind, ms, boot: {hidden: !!b.hidden, off: b.classList.contains("off"), aria: b.getAttribute("aria-hidden") || "", ...cs(b), rect: rc(b.getBoundingClientRect())}};
  }

  /* 짧은 CSS 선택자: #id, 없으면 태그.클래스(둘까지) — 글자 내용은 절대 안 씀 */
  function selOf(n) {
    if (!n) return "";
    if (n.nodeType !== 1) n = n.parentElement;
    if (!n || !n.tagName) return "";
    if (n.id) return "#" + n.id.slice(0, 40);
    let s = n.tagName.toLowerCase();
    const cls = typeof n.className === "string" ? n.className.trim().split(/\s+/).filter(c => c && c.length < 30).slice(0, 2) : [];
    if (cls.length) s += "." + cls.join(".");
    const p = n.parentElement;
    if (p && p.id && !cls.length) s = "#" + p.id.slice(0, 30) + ">" + s;
    return s.slice(0, 60);
  }
  /* 주소 줄이기: 우리 쪽이면 경로만, 바깥이면 호스트+경로, ? 뒤(쿼리)·# 뒤는 버림 */
  function cleanUrl(u) {
    try {
      if (/^data:/i.test(u)) return "data:";
      if (/^blob:/i.test(u)) return "blob:";
      const x = new URL(u, location.href);
      const p = x.pathname.length > 120 ? x.pathname.slice(0, 120) + "…" : x.pathname;
      return x.origin === location.origin ? p : x.host + p;
    } catch (e) { return String(u).split(/[?#]/)[0].slice(0, 120); }
  }
  /* 오류 글에 우연히 섞인 개인 정보 지우기(메일·긴 숫자·토큰 같은 긴 글자) */
  function scrub(s) {
    return String(s).slice(0, 200)
      .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[메일]")
      .replace(/\b\d{6,}\b/g, "[숫자]")
      .replace(/\b[A-Za-z0-9_-]{32,}\b/g, "[긴글자]")
      .replace(/(https?:\/\/[^\s?#"']+)\?[^\s"']*/g, "$1");
  }

  /* =============================== 본체(맨 위 창) =============================== */
  function core() {
    const T0 = Date.now();
    let on = lsGet(KEY_ON) !== "0";
    let flagOn = lsGet(KEY_FLAG) === "1";
    const sid = "s-" + T0.toString(36) + "-" + Math.random().toString(36).slice(2, 6);
    const startISO = new Date(T0).toISOString();
    let curPage = pageOf(location);
    const pending = [];              // 아직 저장 안 한 사건
    const rate = {};                 // {type: {m, n}}
    const dropped = {};
    const counts = {};               // 이번 세션 사건 수(창 요약용)
    let maxOver2x = 0;
    let store = null, storeKind = "", ready = false;
    let metas = [];                  // 저장된 지난 세션 요약들 [{id,start,end,n,bytes,c,o2,last}]
    let truncated = false;
    let totalN = 0, totalBytes = 0;
    const isAndroid = (() => { try { const C = window.Capacitor; return !!(C && (C.isNativePlatform ? C.isNativePlatform() : C.platform && C.platform !== "web")); } catch (e) { return false; } })();
    const isTauri = () => !!window.__TAURI_INTERNALS__;
    const platform = () => isTauri() ? "tauri" : isAndroid ? "android" : "web";
    const tNow = () => Date.now() - T0;
    const seenFail = new Set();

    /* ---- 사건 넣기 ---- */
    function add(type, data, page) {
      if (!on) return;
      const t = tNow();
      const lim = RATE[type];
      if (lim) {
        const m = Math.floor(t / 60000), r = rate[type] || (rate[type] = {m, n: 0});
        if (r.m !== m) { r.m = m; r.n = 0; }
        if (++r.n > lim) { dropped[type] = (dropped[type] || 0) + 1; return; }
      }
      if (type === "resfail") {   // 같은 쪽의 같은 파일은 한 번만(인터넷이 없으면 바깥 그림이 줄줄이 실패한다)
        const k = (page || curPage) + "|" + data.path;
        if (seenFail.has(k)) return;
        if (seenFail.size > 3000) seenFail.clear();
        seenFail.add(k);
      }
      const e = Object.assign({t, type, page: page || curPage}, data);
      pending.push(e);
      counts[type] = (counts[type] || 0) + 1;
      if (type === "audio" && e.over2x > maxOver2x) maxOver2x = e.over2x;
      if (pending.length > 2000) flush();
    }

    /* ---- 긴 작업: 같은 이벤트 루프라 맨 위에서 한 번만 본다(방 iframe 것도 들어옴). 200ms 넘는 것은 하나씩, 50~199ms 는 1분마다 묶음 ---- */
    let ltBucket = null;
    function ltFlush(force) {
      if (!ltBucket) return;
      if (!force && Math.floor(tNow() / 60000) === ltBucket.m) return;
      add("longtask", {ms: ltBucket.max, n: ltBucket.n, sumMs: ltBucket.sum, agg: 1}, ltBucket.page);
      ltBucket = null;
    }
    try {
      new PerformanceObserver(list => {
        if (!on) return;
        for (const e of list.getEntries()) {
          const ms = Math.round(e.duration);
          if (ms >= 200) add("longtask", {ms});
          else if (ms >= 50) {
            const m = Math.floor(tNow() / 60000);
            if (ltBucket && ltBucket.m !== m) ltFlush(true);
            if (!ltBucket) ltBucket = {m, n: 0, sum: 0, max: 0, page: curPage};
            ltBucket.n++; ltBucket.sum += ms; if (ms > ltBucket.max) ltBucket.max = ms;
          }
        }
      }).observe({type: "longtask", buffered: true});
    } catch (e) {}

    /* ---- 가시성·인터넷·회전·메모리 ---- */
    let lastVis = document.visibilityState;
    const vis = st => { if (st === lastVis) return; lastVis = st; add("vis", {state: st}); if (st === "hidden") { ltFlush(true); flush(); } };
    document.addEventListener("visibilitychange", () => vis(document.visibilityState));
    document.addEventListener("pause", () => vis("hidden"));     // 안드로이드 앱이 뒤로 갔을 때(Capacitor)
    document.addEventListener("resume", () => vis("visible"));
    addEventListener("online", () => add("net", {online: true}));
    addEventListener("offline", () => add("net", {online: false}));
    const orient = () => setTimeout(() => {
      let a = 0; try { a = screen.orientation ? screen.orientation.angle : (window.orientation || 0); } catch (e) {}
      add("orient", {angle: a, w: innerWidth, h: innerHeight});
    }, 300);
    try { if (screen.orientation) screen.orientation.addEventListener("change", orient); else addEventListener("orientationchange", orient); } catch (e) {}
    const mem = () => { try { const m = performance.memory; if (m && m.usedJSHeapSize) add("mem", {heapMB: Math.round(m.usedJSHeapSize / 1048576)}); } catch (e) {} };
    setInterval(() => { if (document.visibilityState === "visible") mem(); ltFlush(false); }, 60000);
    addEventListener("pagehide", () => { ltFlush(true); flush(); });
    if (!navigator.onLine) add("net", {online: false});

    /* ---- 쪽 이동(nav)·앱 시작(boot): 방 iframe 의 pagehide → 새 쪽이 첫 자리를 잡을 때(shell_boot.js 가 html.pre 를 떼며 __arcadeRevealAt 을 남김) ---- */
    let bootDone = false, navPoll = 0;
    function watchNav(fr, t0, from, oldDoc) {
      clearInterval(navPoll);
      let black = null, readyMs = null;
      const lim = t0 + 30000;
      const done = to => {
        clearInterval(navPoll); navPoll = 0;
        if (!on) return;
        if (from == null) {   // 앱을 켠 뒤 첫 쪽
          if (!bootDone) { bootDone = true; add("boot", {ms: Math.max(0, (black != null ? t0 + black : Date.now()) - Math.round(performance.timeOrigin))}, to); }
          return;
        }
        add("nav", {from, to, blackMs: black, readyMs}, to);
      };
      navPoll = setInterval(() => {
        let w, d;
        try { w = fr.contentWindow; d = w && w.document; } catch (e) { done("(바깥 주소)"); return; }
        if (!d || d === oldDoc || (w.location && w.location.protocol === "about:")) { if (Date.now() > lim) done("?"); return; }
        const to = pageOf(w.location);
        if (black == null) {
          const ra = w.__arcadeRevealAt;
          if (ra) black = Math.max(0, ra - t0);
          else if (d.readyState !== "loading" && !d.documentElement.classList.contains("pre")) black = Date.now() - t0;
        }
        if (readyMs == null && d.readyState === "complete") {
          let at = Date.now();
          try { const nt = w.performance.getEntriesByType("navigation")[0]; if (nt && nt.loadEventEnd) at = Math.round(w.performance.timeOrigin + nt.loadEventEnd); } catch (e) {}
          readyMs = Math.max(0, at - t0);
        }
        if ((black != null && readyMs != null) || Date.now() > lim) done(to);
      }, 100);
    }
    function hookFrame() {
      const fr = document.getElementById("room");
      if (!fr) {   // 틀 없이 연 쪽: 그 쪽 자체를 잰다
        probeCommon((type, data) => add(type, data, curPage), curPage, () => on, () => false);
        const mark = () => { if (!bootDone && on) { bootDone = true; add("boot", {ms: Math.round(performance.now())}); } };
        if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mark); else mark();
        return;
      }
      watchNav(fr, Math.round(performance.timeOrigin), null, null);   // 앱 시작 → 첫 쪽 첫 그림 = boot
      fr.addEventListener("load", () => {
        let w; try { w = fr.contentWindow; void w.document; } catch (e) { return; }
        if (!w || w.location.protocol === "about:") return;
        curPage = pageOf(w.location);
        try {
          w.addEventListener("pagehide", () => {
            let od = null; try { od = w.document; } catch (e) {}
            if (Date.now() - coverAt > 2000 && window.ArcadeDiag && window.ArcadeDiag.cancelCover) window.ArcadeDiag.cancelCover();   // 선반 링크가 아닌 이동(「← 오락실」 등)이면 앞 덮개 타이머를 버림 (QA P3-30)
            if (on) watchNav(fr, Date.now(), curPage, od);
          });
        } catch (e) {}
      });
      // 바깥 틀 자신의 조작(길보드 단추 등)·오류
      probeCommon((type, data) => add(type, data, "shell.html"), "shell.html", () => on, () => false, true);
    }

    /* =============================== 저장 =============================== */
    function idbStore() {
      return new Promise((res, rej) => {
        let rq;
        try { rq = indexedDB.open("arcade-diag", 1); } catch (e) { rej(e); return; }
        rq.onupgradeneeded = () => {
          const db = rq.result;
          const ch = db.createObjectStore("chunks", {keyPath: "k", autoIncrement: true});
          ch.createIndex("sid", "sid");
          db.createObjectStore("sessions", {keyPath: "id"});
          db.createObjectStore("meta", {keyPath: "k"});
        };
        rq.onerror = () => rej(rq.error);
        rq.onsuccess = () => {
          const db = rq.result;
          const tx = (names, mode) => db.transaction(names, mode);
          const done = t => new Promise((ok, no) => { t.oncomplete = () => ok(); t.onerror = t.onabort = () => no(t.error); });
          const all = (t, name) => new Promise((ok, no) => { const r = t.objectStore(name).getAll(); r.onsuccess = () => ok(r.result || []); r.onerror = () => no(r.error); });
          res({
            kind: "IndexedDB",
            async load() {
              const t = tx(["sessions", "meta"], "readonly");
              const [ss, mm] = await Promise.all([all(t, "sessions"), all(t, "meta")]);
              return {sessions: ss, truncated: !!(mm.find(m => m.k === "truncated") || {}).v};
            },
            async append(meta, events, bytes) {
              const t = tx(["chunks", "sessions"], "readwrite");
              t.objectStore("chunks").add({sid: meta.id, n: events.length, bytes, events});
              t.objectStore("sessions").put(meta);
              await done(t);
            },
            async putMeta(meta) { const t = tx(["sessions"], "readwrite"); t.objectStore("sessions").put(meta); await done(t); },
            async dropSession(id) {
              const t = tx(["chunks", "sessions"], "readwrite");
              t.objectStore("sessions").delete(id);
              const ix = t.objectStore("chunks").index("sid").openKeyCursor(IDBKeyRange.only(id));
              ix.onsuccess = () => { const c = ix.result; if (c) { t.objectStore("chunks").delete(c.primaryKey); c.continue(); } };
              await done(t);
            },
            async dropOldestChunk(id) {   // 돌아가는 세션 하나뿐인데 넘칠 때: 그 세션의 가장 오래된 조각
              const t = tx(["chunks"], "readwrite");
              let got = null;
              const ix = t.objectStore("chunks").index("sid").openCursor(IDBKeyRange.only(id));
              ix.onsuccess = () => { const c = ix.result; if (c) { got = {n: c.value.n, bytes: c.value.bytes}; c.delete(); } };
              await done(t);
              return got;
            },
            async setTruncated(v) { const t = tx(["meta"], "readwrite"); t.objectStore("meta").put({k: "truncated", v}); await done(t); },
            async dump() {
              const t = tx(["chunks", "sessions"], "readonly");
              const [ss, cs] = await Promise.all([all(t, "sessions"), all(t, "chunks")]);
              return {sessions: ss, chunks: cs};
            },
            async clear() {
              const t = tx(["chunks", "sessions", "meta"], "readwrite");
              for (const n of ["chunks", "sessions", "meta"]) t.objectStore(n).clear();
              await done(t);
            },
          });
        };
      });
    }
    function lsStore() {   // IndexedDB 가 안 되는 곳(드묾): localStorage 한 칸에
      const K = "arcade.diag.ls";
      const empty = () => ({sessions: [], chunks: [], truncated: false, k: 0});
      const read = () => { try { return JSON.parse(localStorage.getItem(K)) || empty(); } catch (e) { return empty(); } };
      const write = d => { localStorage.setItem(K, JSON.stringify(d)); };
      return {
        kind: "localStorage",
        async load() { const d = read(); return {sessions: d.sessions, truncated: d.truncated}; },
        async append(meta, events, bytes) { const d = read(); d.chunks.push({k: ++d.k, sid: meta.id, n: events.length, bytes, events}); d.sessions = d.sessions.filter(s => s.id !== meta.id).concat([meta]); write(d); },
        async putMeta(meta) { const d = read(); d.sessions = d.sessions.filter(s => s.id !== meta.id).concat([meta]); write(d); },
        async dropSession(id) { const d = read(); d.sessions = d.sessions.filter(s => s.id !== id); d.chunks = d.chunks.filter(c => c.sid !== id); write(d); },
        async dropOldestChunk(id) { const d = read(); const i = d.chunks.findIndex(c => c.sid === id); if (i < 0) return null; const [c] = d.chunks.splice(i, 1); write(d); return {n: c.n, bytes: c.bytes}; },
        async setTruncated(v) { const d = read(); d.truncated = v; write(d); },
        async dump() { const d = read(); return {sessions: d.sessions, chunks: d.chunks}; },
        async clear() { localStorage.removeItem(K); },
      };
    }
    let myN = 0, myBytes = 0;
    const myMeta = () => ({id: sid, start: startISO, end: null, last: tNow(), n: myN, bytes: myBytes, c: Object.assign({}, counts), o2: maxOver2x, dropped: Object.assign({}, dropped)});
    const openStore = (async () => {
      try { store = await idbStore(); await store.load(); }
      catch (e) { store = lsStore(); }
      storeKind = store.kind;
      try {
        const d = await store.load();
        truncated = d.truncated;
        metas = d.sessions.filter(s => s.id !== sid);
        // 지난번에 앱이 갑자기 꺼져 끝 시각이 없는 세션: 마지막 사건 시각으로 닫는다
        for (const m of metas) if (!m.end && m.start) { m.end = new Date(Date.parse(m.start) + (m.last || 0)).toISOString(); store.putMeta(m).catch(() => {}); }
        totalN = metas.reduce((a, m) => a + (m.n || 0), 0);
        totalBytes = metas.reduce((a, m) => a + (m.bytes || 0), 0);
      } catch (e) {}
      ready = true;
    })();

    let flushing = null;
    function flush() {
      if (!ready || flushing || !pending.length) return flushing || Promise.resolve();
      const batch = pending.splice(0, pending.length);
      const bytes = JSON.stringify(batch).length;
      myN += batch.length; myBytes += bytes; totalN += batch.length; totalBytes += bytes;
      flushing = store.append(myMeta(), batch, bytes).catch(() => {}).then(trim).catch(() => {}).then(() => { flushing = null; });
      return flushing;
    }
    async function trim() {
      const maxB = storeKind === "localStorage" ? LIMIT_BYTES_LS : LIMIT_BYTES;
      let cut = false;
      while (totalN > LIMIT_N || totalBytes > maxB) {
        metas.sort((a, b) => String(a.start).localeCompare(String(b.start)));
        const old = metas.shift();
        if (old) { await store.dropSession(old.id).catch(() => {}); totalN -= old.n || 0; totalBytes -= old.bytes || 0; cut = true; continue; }
        const c = await store.dropOldestChunk(sid).catch(() => null);
        if (!c) break;
        totalN -= c.n; totalBytes -= c.bytes; myN -= c.n; myBytes -= c.bytes; cut = true;
      }
      if (cut && !truncated) { truncated = true; await store.setTruncated(true).catch(() => {}); }
      if (cut) await store.putMeta(myMeta()).catch(() => {});
    }
    // 몇 초마다 모아서 쓴다(쓰기가 화면을 막지 않게 한가할 때)
    setInterval(() => {
      if (!pending.length) return;
      if (window.requestIdleCallback) requestIdleCallback(() => flush(), {timeout: 2000}); else flush();
    }, FLUSH_MS);
    const settle = async () => { await openStore; ltFlush(true); while (flushing || pending.length) { await flush(); } };

    /* =============================== 내보내기 =============================== */
    const pad = n => String(n).padStart(2, "0");
    const stamp = d => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
    function device() {
      const ua = navigator.userAgent;
      const m = ua.match(/Edg\/([\d.]+)/) || ua.match(/Chrome\/([\d.]+)/) || ua.match(/Firefox\/([\d.]+)/) || ua.match(/Version\/([\d.]+).*Safari/);
      return {
        ua, webview: m ? m[1] : "",
        screen: {w: screen.width, h: screen.height, dpr: +(devicePixelRatio || 1).toFixed(2)},
        viewport: {w: innerWidth, h: innerHeight},
        cores: navigator.hardwareConcurrency || null, memGB: navigator.deviceMemory || null,
        touch: (navigator.maxTouchPoints || 0) > 0, lang: navigator.language || "",
      };
    }
    function appInfo() {
      const b = window.ARCADE_DIAG_BUILD || {};
      return {version: b.version || window.ARCADE_APP_VERSION || VERSION_FALLBACK, platform: platform(), build: b.build || "dev"};
    }
    async function buildFile() {
      await settle();
      const {sessions, chunks} = await store.dump();
      const by = {};
      chunks.sort((a, b) => a.k - b.k);
      for (const c of chunks) (by[c.sid] || (by[c.sid] = [])).push(...c.events);
      const out = sessions.sort((a, b) => String(a.start).localeCompare(String(b.start))).map(s => {
        const o = {id: s.id, start: s.start, end: s.id === sid ? null : (s.end || null), events: (by[s.id] || []).sort((a, b) => a.t - b.t)};
        if (s.dropped && Object.keys(s.dropped).length) o.dropped = s.dropped;
        return o;
      });
      const now = new Date();
      const data = {schema: SCHEMA, app: appInfo(), device: device(), exportedAt: now.toISOString(), truncated, sessions: out};
      return {name: `diag-${stamp(now)}-${platform()}.json`, text: JSON.stringify(data), events: out.reduce((a, s) => a + s.events.length, 0)};
    }
    let lastSaved = null;   // {where, uri}
    async function exportFile() {
      const f = await buildFile();
      const kb = (f.text.length / 1024).toFixed(0);
      if (isTauri()) {
        const p = await window.__TAURI_INTERNALS__.invoke("diag_save", {name: f.name, text: f.text});
        lastSaved = {where: p};
        return `저장했어요(${kb}KB, 사건 ${f.events}개):\n${p}\n「📂 폴더 열기」로 그 폴더를 열 수 있어요.`;
      }
      const FS = isAndroid && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem;
      if (FS) {
        try {
          const r = await FS.writeFile({path: "RetroArcade/diag/" + f.name, data: f.text, directory: "DOCUMENTS", encoding: "utf8", recursive: true});
          lastSaved = {where: "Documents/RetroArcade/diag/" + f.name, uri: r && r.uri};
          return `저장했어요(${kb}KB, 사건 ${f.events}개):\n내부 저장소 › Documents › RetroArcade › diag › ${f.name}\n\n` +
            "태블릿을 PC 에 USB(파일 전송)로 꽂고 내부 저장소 > Documents > RetroArcade > diag 폴더를 복사하세요.\n(PC 에서 파일이 안 보이면 USB 를 뺐다 다시 꽂아 보세요.)";
        } catch (e) {
          // 공용 Documents 에 못 쓰는 기기: 앱 전용 폴더(Android/data/…/files)로
          const r = await FS.writeFile({path: "RetroArcade/diag/" + f.name, data: f.text, directory: "EXTERNAL", encoding: "utf8", recursive: true});
          // 실제 위치는 돌려받은 uri 로(디버그 판은 패키지 이름 끝에 .debug 가 붙음)
          const m = r && r.uri && decodeURIComponent(String(r.uri)).match(/Android\/data\/([\w.]+)\//);
          const pkg = m ? m[1] : "com.kknd1236.retroarcade";
          lastSaved = {where: "Android/data/" + pkg + "/files/RetroArcade/diag/" + f.name, uri: r && r.uri};
          return `Documents 폴더에 못 써서(${scrub(e && e.message || e)}) 앱 폴더에 저장했어요(${kb}KB):\n내부 저장소 › Android › data › ${pkg} › files › RetroArcade › diag › ${f.name}\nUSB(파일 전송)로 꽂고 그 폴더를 복사하세요.`;
        }
      }
      // 웹(또는 저장 플러그인이 없는 앱): 브라우저 내려받기
      const url = URL.createObjectURL(new Blob([f.text], {type: "application/json"}));
      const a = document.createElement("a"); a.href = url; a.download = f.name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      lastSaved = {where: f.name};
      return `내려받기 폴더에 ${f.name} (${kb}KB, 사건 ${f.events}개) 를 저장했어요.`;
    }
    /* 다른 쪽이 글 하나를 파일로 남길 때(내 기록 — records.js). 앱이면 문서 폴더(RetroArcade/records)에 쓰고 그 자리를,
       브라우저면 "" 를 돌려준다(부른 쪽이 내려받기로). 이름은 record-….json 만 */
    async function saveText(name, text) {
      if (!/^record-[\w-]{1,60}\.json$/.test(name)) throw new Error("파일 이름이 올바르지 않음");
      if (isTauri()) return window.__TAURI_INTERNALS__.invoke("diag_save", {name, text});
      const FS = isAndroid && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem;
      if (!FS) return "";
      const put = directory => FS.writeFile({path: "RetroArcade/records/" + name, data: text, directory, encoding: "utf8", recursive: true});
      try { await put("DOCUMENTS"); return "내부 저장소 › Documents › RetroArcade › records › " + name; }
      catch (e) { await put("EXTERNAL"); return "내부 저장소 › Android › data › (앱 이름) › files › RetroArcade › records › " + name; }
    }
    async function clearAll() {
      await openStore;
      pending.length = 0;
      while (flushing) await flushing;
      await store.clear().catch(() => {});
      metas = []; totalN = 0; totalBytes = 0; myN = 0; myBytes = 0; truncated = false;
      for (const k in counts) delete counts[k];
      for (const k in dropped) delete dropped[k];
      maxOver2x = 0;
      await store.putMeta(myMeta()).catch(() => {});
    }

    /* =============================== 🩺 진단 기록 창 · ⚑ 단추 =============================== */
    const CSS = `
#diagPanel{position:fixed;inset:0;z-index:2147483600;display:none;align-items:center;justify-content:center;background:#000a;font:15px/1.5 "Noto Sans KR",system-ui,sans-serif;color:#f2ead8}
#diagPanel.show{display:flex}
#diagPanel .dpBox{width:min(560px,calc(100vw - 20px));max-height:calc(100% - 20px);overflow:auto;overscroll-behavior:contain;background:#1b1426;border:2px solid #7f6aa8;border-radius:14px;padding:14px 16px 16px;box-shadow:0 12px 40px #000c;box-sizing:border-box}
#diagPanel .dpHead{display:flex;align-items:center;gap:8px;margin-bottom:6px}
#diagPanel h2{margin:0;font-size:19px;color:#ffe08a;flex:1}
#diagPanel button{min-height:44px;min-width:44px;padding:6px 12px;border-radius:9px;border:2px solid #7f6aa8;background:#2b2140;color:#fff3cf;font:700 14px "Noto Sans KR",system-ui,sans-serif;cursor:pointer}
#diagPanel button:hover,#diagPanel button:focus-visible{background:#3d2f5c;outline:2px solid #ffe08a;outline-offset:1px}
#diagPanel button[hidden]{display:none}
#diagPanel button:disabled{opacity:.5;cursor:wait}
#diagPanel p{margin:6px 0}
#diagPanel small,#diagPanel .dpLead{color:#bfb3d8;font-size:13px}
#diagPanel label{display:flex;align-items:center;gap:10px;min-height:44px;cursor:pointer}
#diagPanel input[type=checkbox]{width:28px;height:28px;accent-color:#ffcc33;flex:none}
#diagPanel .dpStat{background:#0f0b17;border-radius:9px;padding:8px 10px;margin:6px 0;font-size:14px}
#diagPanel ol{margin:4px 0 0;padding-left:20px;font-size:13px;color:#d9cfee}
#diagPanel .dpNote{border:2px dashed #b9873a;border-radius:10px;padding:8px 10px;margin:10px 0}
#diagPanel .dpNote b{color:#ffcc66}
#diagPanel .dpRow{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}
#diagPanel .dpBar{position:sticky;bottom:-16px;z-index:1;background:#1b1426;margin:6px -16px 0;padding:8px 16px 10px;box-shadow:0 -8px 10px -4px #1b1426}   /* 낮은 화면(태블릿 가로)에서도 내보내기 줄이 늘 보이게 */
#diagPanel .dpMain{background:#ffcc33;color:#1d1530;border-color:#ffcc33}
#diagPanel .dpMain:hover,#diagPanel .dpMain:focus-visible{background:#ffd966;color:#1d1530}
#diagPanel .dpDanger{border-color:#a5484f}
#diagPanel .dpMsg{white-space:pre-wrap;word-break:break-all;background:#0f0b17;border-radius:9px;padding:8px 10px;font-size:13px;color:#cde8c4}
#diagPanel .dpMsg:empty{display:none}
#diagFlag{position:fixed;right:calc(8px + env(safe-area-inset-right,0px));bottom:calc(52px + env(safe-area-inset-bottom,0px));z-index:2147483500;width:44px;height:44px;border-radius:50%;border:2px solid #b9873a;background:#1b1426cc;color:#ffcc66;font:700 20px/1 system-ui,sans-serif;cursor:pointer;opacity:.6;box-shadow:0 2px 8px #0008;padding:0}
#diagFlag:hover,#diagFlag:focus-visible{opacity:1}
#diagFlag{top:50%;bottom:auto;right:0;width:30px;height:48px;border-right:0;border-radius:24px 0 0 24px;font-size:17px}   /* 아래 오른쪽은 방 🔍·쪽지 단추·시계 자리라 모든 폭에서 가장자리 가운데로 (QA P3-28·P3-36) */
#diagFlag[hidden]{display:none}
@media print{#diagFlag,#diagPanel{display:none!important}}`;
    let panel = null, noteAt = null, backFocus = null, clearArm = 0;
    const $p = s => panel.querySelector(s);
    function ensureCss() { if (document.getElementById("diagCss")) return; const st = document.createElement("style"); st.id = "diagCss"; st.textContent = CSS; (document.head || document.documentElement).appendChild(st); }
    function buildPanel() {
      if (panel) return;
      ensureCss();
      panel = document.createElement("div");
      panel.id = "diagPanel"; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-modal", "true"); panel.setAttribute("aria-labelledby", "diagTitle");
      panel.innerHTML = `<div class="dpBox">
  <div class="dpHead"><h2 id="diagTitle">🩺 진단 기록</h2><button type="button" class="dpX" aria-label="진단 기록 닫기 (Esc)">✕ 닫기</button></div>
  <p class="dpLead">앱이 어떻게 돌았는지(쪽 이동·화면 튐·소리 지연·느려짐·오류)를 <b>이 기기 안에만</b> 적어 둡니다. 어디로도 보내지 않아요.
  쪽지·장부·이니셜처럼 직접 쓴 글은 적지 않습니다. 「파일로 내보내기」를 누를 때만 파일이 생깁니다.</p>
  <label><input type="checkbox" id="dpOn"> 기록 켜기 <small>(가벼운 모드 — 30초마다 잠깐 재요)</small></label>
  <label><input type="checkbox" id="dpFlagOn"> ⚑ 단추를 화면 오른쪽 가장자리에 늘 두기</label>
  <div class="dpStat" id="dpStat">…</div>
  <div class="dpNote"><b>⚑ 여기 이상해요</b> <small id="dpNoteAt"></small>
    <div class="dpRow" id="dpNotes">${NOTES.map(n => `<button type="button" data-note="${n}">${n}</button>`).join("")}</div></div>
  <div class="dpRow dpBar">
    <button type="button" class="dpMain" id="dpExport">💾 파일로 내보내기</button>
    <button type="button" id="dpOpen" hidden>📂 폴더 열기</button>
    <button type="button" id="dpShare" hidden>📤 보내기(공유)</button>
    <button type="button" class="dpDanger" id="dpClear">🗑 지우기</button>
  </div>
  <p class="dpMsg" id="dpMsg" role="status" aria-live="polite"></p>
  <p><small>태블릿 파일 위치: 내부 저장소 › Documents › RetroArcade › diag · PC 앱: %LOCALAPPDATA%\\net.old-game-training.arcade\\diag</small></p>
</div>`;
      document.body.appendChild(panel);
      panel.addEventListener("click", e => {
        if (e.target === panel || e.target.closest(".dpX")) { close(); return; }
        const nb = e.target.closest("[data-note]");
        if (nb) {
          if (!on) { msg("기록이 꺼져 있어요 — 「기록 켜기」를 먼저 켜 주세요."); return; }
          note(nb.dataset.note, noteAt); noteAt = null; $p("#dpNoteAt").textContent = "";
          msg(`⚑ 「${nb.dataset.note}」 표시를 남겼어요. 계속 노시다가 나중에 「파일로 내보내기」 하세요.`); stat();
        }
      });
      $p("#dpOn").addEventListener("change", e => setOn(e.target.checked));
      $p("#dpFlagOn").addEventListener("change", e => setFlag(e.target.checked));
      $p("#dpExport").addEventListener("click", async () => {
        const b = $p("#dpExport"); b.disabled = true; msg("파일을 만드는 중…");
        try {
          msg(await exportFile());
          $p("#dpOpen").hidden = !isTauri();
          $p("#dpShare").hidden = !(isAndroid && lastSaved && lastSaved.uri && window.Capacitor.Plugins && window.Capacitor.Plugins.Share);
        } catch (e) { msg("저장하지 못했어요: " + scrub(e && e.message || e)); }
        b.disabled = false; stat();
      });
      $p("#dpOpen").addEventListener("click", async () => {
        try { const p = await window.__TAURI_INTERNALS__.invoke("diag_open"); msg("폴더를 열었어요: " + p); } catch (e) { msg("폴더를 열지 못했어요: " + scrub(e && e.message || e)); }
      });
      $p("#dpShare").addEventListener("click", async () => {
        try { await window.Capacitor.Plugins.Share.share({title: "진단 기록", files: [lastSaved.uri]}); } catch (e) { msg("공유하지 못했어요(공유할 앱이 없을 수 있어요). USB 로 복사해 주세요."); }
      });
      $p("#dpClear").addEventListener("click", async () => {
        const b = $p("#dpClear");
        if (!clearArm) { clearArm = setTimeout(() => { clearArm = 0; b.textContent = "🗑 지우기"; }, 4000); b.textContent = "정말 지울까요? 한 번 더 누르기"; return; }
        clearTimeout(clearArm); clearArm = 0; b.textContent = "🗑 지우기";
        await clearAll(); msg("쌓인 기록을 모두 지웠어요."); stat();
      });
      // 열린 동안 키는 이 창만 — 바깥 틀이 방으로 넘기지 않게
      addEventListener("keydown", e => {
        if (!isOpen()) return;
        e.stopImmediatePropagation();
        if (e.key === "Escape") { e.preventDefault(); close(); return; }
        if (e.key === "Tab") {
          const f = [...panel.querySelectorAll("button,input")].filter(x => !x.hidden && x.offsetParent);
          const i = f.indexOf(document.activeElement);
          if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
          else if (!e.shiftKey && (i === f.length - 1 || i < 0)) { e.preventDefault(); f[0].focus(); }
        }
      }, true);
    }
    function msg(t) { if (panel) $p("#dpMsg").textContent = t; }
    const kbs = b => b > 1048576 ? (b / 1048576).toFixed(2) + "MB" : Math.round(b / 1024) + "KB";
    const mmss = ms => { const s = Math.round(ms / 1000); return s >= 3600 ? `${Math.floor(s / 3600)}시간 ${Math.floor(s % 3600 / 60)}분` : `${Math.floor(s / 60)}분 ${s % 60}초`; };
    function line(m) {
      const c = m.c || {}, d = new Date(m.start);
      return [`${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`, mmss(m.last || 0),
        `쪽 이동 ${c.nav || 0}`, `화면 튐 ${c.cls || 0}`, `긴 작업 ${c.longtask || 0}`,
        `소리 ${c.audio || 0}${m.o2 ? `(끊김 최대 ${m.o2})` : ""}`, `오류 ${(c.err || 0) + (c.resfail || 0)}`, `⚑ ${c.note || 0}`].join(" · ");
    }
    async function stat() {
      if (!panel) return;
      await openStore;
      const all = metas.concat([myMeta()]);
      $p("#dpStat").innerHTML = `${on ? "● 기록 중" : "○ 꺼짐"} · 쌓인 크기 <b>${kbs(totalBytes)}</b> / ${kbs(storeKind === "localStorage" ? LIMIT_BYTES_LS : LIMIT_BYTES)} · 세션 <b>${all.length}</b>개 · 사건 ${(totalN + pending.length).toLocaleString()}개` +
        (truncated ? " · <small>오래된 기록 일부를 버렸어요</small>" : "") + ` <small>(${storeKind})</small>` +
        `<ol>${all.slice(-4).reverse().map((m, i) => `<li>${i === 0 ? "<b>지금</b> " : ""}${line(m)}</li>`).join("")}</ol>`;
    }
    function open(o) {
      buildPanel();
      noteAt = (o && o.at != null) ? o.at : tNow();   // 「이상해요」는 창을 연(⚑ 를 누른) 때를 그 순간으로 본다
      $p("#dpOn").checked = on; $p("#dpFlagOn").checked = flagOn;
      $p("#dpNoteAt").textContent = "— 고르면 창을 연 때가 그 순간으로 남아요";
      if (!isOpen()) backFocus = document.activeElement;
      panel.classList.add("show");
      stat();
      setTimeout(() => { const f = o && o.note ? panel.querySelector("[data-note]") : $p("#dpExport"); try { f.focus({preventScroll: true}); } catch (e) {} }, 30);
    }
    function close() {
      if (!isOpen()) return false;
      panel.classList.remove("show");
      noteAt = null;
      const fr = document.getElementById("room");   // 키보드를 방에 돌려준다
      try { if (fr && fr.contentWindow) fr.contentWindow.focus(); else if (backFocus && backFocus.focus) backFocus.focus({preventScroll: true}); } catch (e) {}
      return true;
    }
    const isOpen = () => !!(panel && panel.classList.contains("show"));
    function note(text, at) {
      if (!NOTES.includes(text)) text = "기타";   // 고정 문구만(사용자가 쓴 글은 받지 않는다)
      if (!on) return;
      const t = at != null ? at : tNow();
      pending.push({t, type: "note", page: curPage, text});
      counts.note = (counts.note || 0) + 1;
      flush();
    }
    function setOn(v) {
      on = !!v; lsSet(KEY_ON, on ? "1" : "0");
      if (!on) pending.length = 0;
      stat(); flagSync();
    }
    let flagBtn = null, coverAt = 0;
    function flagSync() {
      if (!flagOn || !on) { if (flagBtn) flagBtn.hidden = true; return; }
      if (!flagBtn) {
        ensureCss();
        flagBtn = document.createElement("button");
        flagBtn.id = "diagFlag"; flagBtn.type = "button"; flagBtn.textContent = "⚑";
        flagBtn.title = "여기 이상해요 — 지금 이 순간을 진단 기록에 표시"; flagBtn.setAttribute("aria-label", "여기 이상해요 — 진단 기록에 표시");
        flagBtn.addEventListener("click", () => open({note: true, at: tNow()}));
        document.body.appendChild(flagBtn);
      }
      flagBtn.hidden = false;
    }
    function setFlag(v) { flagOn = !!v; lsSet(KEY_FLAG, flagOn ? "1" : "0"); flagSync(); }

    window.ArcadeDiag = {
      core: true,
      get on() { return on; },
      add, open, close, isOpen, note,
      attached(page) { curPage = page; },
      // 방을 옮기려고 눌렀을 때: 덮개(#boot)가 언제까지 남는지 — 바깥 틀(이 창)의 타이머라 방이 바뀌어도 이어진다
      cancelCover() { (this._cvT || []).forEach(clearTimeout); this._cvT = []; },
      watchCover() { (this._cvT || []).forEach(clearTimeout); coverAt = Date.now(); const t0 = Date.now(); this._cvT = [1000, 5000, 12000, 25000].map(ms => setTimeout(() => { try { if (on) add("wall", coverSnap("cover", Date.now() - t0)); } catch (e) {} }, ms)); },
      gilboard() { try { return !!(window.GIL && window.GIL.state && window.GIL.state.playing); } catch (e) { return false; } },
      // 시험·QA 용(콘솔에서 ArcadeDiag.buildFile() 등)
      exportFile, buildFile, settle, saveText,
      stats: () => ({on, storeKind, totalN: totalN + pending.length, totalBytes, sessions: metas.length + 1, truncated, sid}),
    };
    const start = () => { hookFrame(); flagSync(); };
    if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
  }
})();

window.ARCADE_DIAG_BUILD = {"version":"0.77.0","build":"dd823d24 2026-12-26T09:36"};
