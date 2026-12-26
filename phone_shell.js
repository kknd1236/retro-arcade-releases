/* 휴대폰 손보기(2026-12-03) — 바깥 틀(shell.html)이 부른다. 휴대폰 크기의 손가락 화면(세로 폭 699px 이하 · 가로 높이 500px 이하)에서만 일한다.
   PC·태블릿은 아무것도 바뀌지 않는다.
   1) 안전 영역 값을 방에 --tuSaT/R/B/L(px)로 넘긴다 — 방 iframe 안에서는 env(safe-area-inset-*) 가 늘 0 이라,
      방이 전체 화면이 되면(iframe 이 노치·시스템 막대까지 덮음) 「✕ 작게 보기」(touch_ui.js)가 그 밑에 깔릴 수 있었다.
   2) 방에 화면을 덮는 창(게임 창·게임 찾기·박물관·연표·개발실·⇄ 다른 방·크게 보기 …)이 열리면 길보드 단추·시계를 감춘다 —
      바깥 틀에 떠 있는 둘이 창 아래쪽(닫기·안내·목록 끝)을 덮어 누를 수 없었다. 창을 닫으면 다시 보인다.
   3) 브라우저 「뒤로」(GitHub 웹페이지로 보는 휴대폰): 덮는 창이 열려 있으면 사이트를 떠나거나 앞 방으로 가지 않고 그 창만 닫는다.
      창이 열릴 때 기록 한 칸을 끼워 두었다가, 뒤로를 누르면 방에 Esc 를 보낸다(방마다 이미 Esc 로 창을 닫는다).
      홀(index.html)에 들어가 있으면 뒤로 = 「🏠 집으로」(입구로) — 전엔 사이트 밖으로 튕겨 나갔다.
      앱(안드로이드 arcadeBack · 타우리)은 제 뒤로가 따로 있어서 빼고. */
(() => {
  "use strict";
  const fr = document.getElementById("room");
  if (!fr) return;
  const mq = q => { try { return matchMedia(q).matches; } catch (e) { return false; } };
  const ua = navigator.userAgent || "";
  const touch = mq("(pointer:coarse)") || /Android|iPhone|iPod|iPad/i.test(ua) || /[?&]touch=1(?!\d)/.test(location.search);
  const phone = () => touch && (innerWidth <= 699 || innerHeight <= 500);
  const app = () => !!window.__TAURI_INTERNALS__ || !!window.Capacitor || (location.protocol === "https:" && location.hostname === "localhost" && !location.port);
  const W = () => { try { const w = fr.contentWindow; if (w && w.document && w.document.body) return w; } catch (e) {} return null; };

  const css = document.createElement("style");
  css.textContent = `html.pfCover #gilPill,html.pfCover #gilList,html.pfCover #ledClock,html.pfCover #gilToast{visibility:hidden !important;pointer-events:none !important}
/* 가로 휴대폰: 아래 한 줄에 방 단추(입구 길잡이 등)가 있어 길보드 단추·시계가 덮었다 → 시계는 감추고 길보드 단추는 곡 이름 없이 짧게 */
@media (max-height:500px){html.pfPhone #ledClock{display:none !important}html.pfPhone #gilPill .now{display:none !important}}
/* 길보드 곡 목록: 안쪽 여백만큼 화면 오른쪽 밖으로 26px 넘쳤고, 테이프·달·해 단추가 36px(해는 38px 폭)로 손가락에 작았다 */
html.pfPhone #gilList{box-sizing:border-box}
html.pfPhone #gilList .mnav button,html.pfPhone #gilList .foot button{min-height:42px;min-width:44px}`;
  document.head.appendChild(css);
  // 방에 길보드 단추 오른쪽 끝(--shPillR)을 알려 준다 — 방이 아래 단추줄을 그 오른쪽에서 시작하게
  function passPill(){
    const w = W(); if (!w) return;
    const p = document.getElementById("gilPill"), r = w.document.documentElement;
    let v = "0px";
    if (p && getComputedStyle(p).display !== "none"){ const b = p.getBoundingClientRect(); if (b.width) v = Math.ceil(b.right - fr.getBoundingClientRect().left + 8) + "px"; }
    if (r.style.getPropertyValue("--shPillR") !== v) r.style.setProperty("--shPillR", v);
  }
  if (typeof ResizeObserver === "function") setTimeout(() => { const p = document.getElementById("gilPill"); if (p) new ResizeObserver(passPill).observe(p); }, 0);

  /* ---- 1) 안전 영역 ---- */
  const probe = document.createElement("div");
  probe.style.cssText = "position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;" +
    "padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)";
  document.body.appendChild(probe);
  function passInsets(){
    document.documentElement.classList.toggle("pfPhone", phone());
    passPill();
    const w = W(); if (!w) return;
    const cs = getComputedStyle(probe), r = w.document.documentElement;
    [["T", cs.paddingTop], ["R", cs.paddingRight], ["B", cs.paddingBottom], ["L", cs.paddingLeft]].forEach(([k, v]) => {
      const px = Math.round(parseFloat(v) || 0) + "px";
      if (r.style.getPropertyValue("--tuSa" + k) !== px) r.style.setProperty("--tuSa" + k, px);
    });
    if (!w.document.getElementById("pfShellCss")){
      const s = w.document.createElement("style"); s.id = "pfShellCss";
      // 전체 화면이면 방이 화면 전체 — 노치·막대만큼 안으로
      s.textContent = `.tuFsX{top:max(14px,calc(var(--tuSaT,0px) + 10px)) !important;right:max(14px,calc(var(--tuSaR,0px) + 10px)) !important}`;
      (w.document.head || w.document.documentElement).appendChild(s);
    }
  }

  window.phoneShellSync = passInsets;   // 방이 뜨자마자 불러 간다(index.html) — load 를 기다리면 4~5초 동안 해 자의 1980 이 길보드 단추 밑에 깔렸다

  /* ---- 2) 화면을 덮는 창 찾기 ---- */
  let base = new WeakSet();   // 방이 처음 뜰 때부터 덮고 있던 것(인트로·무대)은 창으로 치지 않는다
  function cands(w){
    const d = w.document, els = [...d.body.children];
    for (const c of d.body.children) for (const g of c.children) if (g.id || g.getAttribute("role") === "dialog") els.push(g);
    return els;
  }
  function isCover(w, el, still){
    if (/^(SCRIPT|STYLE|LINK|IFRAME)$/.test(el.tagName)) return false;
    const cs = w.getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || cs.pointerEvents === "none") return false;
    // 나타나거나 사라지는 중(rnFade·입구 화면 전환)이면 아직 판단하지 않고 끝난 뒤 다시 잰다 — 입구로 나올 때 입구 화면이 덮개로 잡혀 뒤로를 붙잡던 것
    if (!still && el.getAnimations && el.getAnimations().some(x => x.playState === "running" && !(x.effect && x.effect.getTiming().iterations === Infinity))){ moving = true; return false; }
    if (+cs.opacity < .2) return false;
    if (cs.position !== "fixed" && cs.position !== "absolute") return false;
    if (!(parseInt(cs.zIndex, 10) >= 100)) return false;
    const r = el.getBoundingClientRect(), vw = w.innerWidth, vh = w.innerHeight;
    return r.width >= vw * .85 && r.height >= vh * .6 && r.left < vw * .1 && r.top < vh * .3;
  }
  let moving = false;
  function covering(w){
    const d = w.document;
    moving = false;
    if (d.fullscreenElement || d.webkitFullscreenElement) return null;   // 전체 화면은 브라우저 뒤로가 빠져나온다
    for (const el of cands(w)) if (!base.has(el) && isCover(w, el)) return el;
    return null;
  }

  /* ---- 3) 뒤로 ---- */
  // 닫을 것: 덮는 창, 또는 홀(index.html)에 들어가 있는 것(뒤로 = 「🏠 집으로」 입구로 나오기 — 전엔 사이트 밖으로 나갔다)
  // 갇힘 막기: ① 잠깐 스치는 덮개(입구 화면이 다시 나타나는 전환 등)는 0.35초 넘게 남아야 창으로 친다
  //           ② 뒤로로 닫으려 했는데 그대로 남은 창·홀은 이 방에서 다시는 붙잡지 않는다(뒤로가 계속 먹히지 않게)
  let cover = null, want = false, mark = false, cur = history.state, skipPop = false;
  //           ③ 방을 옮기는 중(새 방의 load 전)에는 판단하지 않는다 — 홀을 닫은 것으로 보고 history.back() 해서 옮긴 방에서 도로 홀로 돌아오던 것
  //             (휴대폰에서 홀 → 「가게 앞 거리」처럼 늦게 뜨는 곳, 2026-12-23)
  let seen = null, seenAt = 0, tried = null, hallOff = false, live = null;
  const isMark = s => !!(s && s.pfCover);
  // 끼운 칸마다 번호를 달리한다 — 방을 다녀오면 앞서 끼운 칸이 밑에 남는데, 같은 표시면 뒤로가 그 칸에 닿았을 때 「아직 안 닫힘」으로 보고 한 번 헛돌았다
  let my = 0;
  const isMine = s => isMark(s) && s.pfCover === my;
  const hallIn = w => !hallOff && /(^|\/)(index\.html)?$/.test(w.location.pathname) && w.document.body.classList.contains("in") && !!w.document.getElementById("homeBtn");
  function update(fromBack){
    const w = W(), ph = phone() && !!w;
    if (!w || w.document !== live) return;
    cover = ph ? covering(w) : null;
    if (moving) setTimeout(update, 300);
    document.documentElement.classList.toggle("pfCover", !!cover);
    const hall = ph && hallIn(w);
    if (tried && fromBack !== true) return;   // 뒤로로 닫는 중 — 닫히는 전환이 끝난 뒤(아래 450ms)에 판단
    if (tried){   // 바로 앞의 뒤로가 닫지 못한 것
      if (tried.el && cover === tried.el){ base.add(cover); cover = null; document.documentElement.classList.remove("pfCover"); }
      if (tried.hall && hall) hallOff = true;
      tried = null;
      return;   // 이번에는 다시 끼우지 않는다 — 다음 뒤로는 그대로 브라우저에
    }
    if (cover !== seen){ seen = cover; seenAt = performance.now(); }
    if (cover && performance.now() - seenAt < 350){ setTimeout(update, 400); return; }
    want = !!cover || (ph && hallIn(w));
    if (app()) return;
    if (want && !mark){
      try { my = Date.now() + Math.random(); history.pushState({pfCover: my}, ""); mark = true; cur = history.state; } catch (e) {}
    } else if (!want && mark){
      // 창을 손가락(✕)으로 닫음 → 끼워 둔 기록 한 칸을 걷어 낸다(뒤로 한 번이 헛돌지 않게)
      mark = false;
      if (isMine(history.state)){ skipPop = true; history.back(); }
    }
  }
  addEventListener("popstate", e => {
    const prev = cur; cur = e.state;
    if (skipPop){ skipPop = false; return; }
    if (mark && isMine(prev) && !isMine(e.state)){
      // 뒤로 = 창 닫기(방마다 Esc 로 닫는다) · 홀이면 입구로
      mark = false;
      const w = W(); if (!w) return;
      try {
        tried = {el: cover, hall: !cover && hallIn(w)};
        if (tried.hall) w.document.getElementById("homeBtn").click();
        else {
          const t = w.document.body;
          t.dispatchEvent(new w.KeyboardEvent("keydown", {key: "Escape", code: "Escape", keyCode: 27, which: 27, bubbles: true, cancelable: true}));
          t.dispatchEvent(new w.KeyboardEvent("keyup", {key: "Escape", code: "Escape", keyCode: 27, which: 27, bubbles: true, cancelable: true}));
        }
      } catch (x) {}
      setTimeout(() => { update(true); setTimeout(update, 100); }, 450);   // 닫혔는지 보고, 창이 겹쳐 있었으면(홀 + 게임 찾기) 다음 뒤로를 위해 다시 한 칸
      return;
    }
    // 창을 연 채 다른 방으로 옮겨 남은 빈 칸에 왔으면 한 칸 더(눌러도 아무 일 없는 뒤로를 없앰)
    if (!mark && isMark(prev) && !isMark(e.state) && !want) history.back();
  });

  let mo = null, t = 0, t2 = 0;
  // 창은 흐릿하게 나타나며 열린다(opacity 전환) — 바로 한 번, 전환이 끝난 뒤 한 번 더 잰다
  const soon = () => { clearTimeout(t); clearTimeout(t2); t = setTimeout(update, 80); t2 = setTimeout(update, 500); };
  fr.addEventListener("load", () => {
    const w = W();
    if (mo){ mo.disconnect(); mo = null; }
    // 창을 연 채 방이 바뀌었다(게임 찾기 → 다른 방): 끼워 둔 칸은 그대로 두고(뒤로가 앞 방으로 가게) 표시만 푼다
    mark = false; cover = null; want = false; seen = null; tried = null; hallOff = false; document.documentElement.classList.remove("pfCover");
    base = new WeakSet();
    live = w ? w.document : null;
    if (!w) return;
    passInsets();
    setTimeout(() => {
      const w2 = W(); if (!w2 || w2 !== w) return;
      for (const el of cands(w)) if (isCover(w, el, true)) base.add(el);   // 처음부터 덮고 있던 것(인트로·입구 화면)
      mo = new MutationObserver(soon);
      mo.observe(w.document.body, {subtree: true, childList: true, attributes: true, attributeFilter: ["class", "style", "hidden", "open"]});
      update();
      // 처음 화면이 흐릿하게 나타나는 중(opacity 0)이면 위에서 빠진다 — 다 나타난 뒤 한 번 더(입구 화면 #entry)
      setTimeout(() => { if (W() !== w || tried) return; for (const el of cands(w)) if (el !== cover && isCover(w, el, true)) base.add(el); update(); }, 1600);
    }, 400);
  });
  addEventListener("resize", () => { passInsets(); soon(); });
  document.addEventListener("fullscreenchange", () => { passInsets(); soon(); });
})();
