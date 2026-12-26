/* 입구 진열대(index.html #case) — 내집 오락실 32대와 해 자(2026-12-23 새로 만듦. 예전 entry_consoles.js 의 선반 채우기 + home_picker.js 「크게 보기」 창을 하나로).
   · 칸은 HTML 에 그대로 있다(그림은 img/shelf/*.webp, tools/build_shelf_art.js). 여기서는 움직임만 맡는다 — 이 파일이 없어도 칸은 보이고 눌린다.
   · Shelf.sync(해)  그해를 다루는 방의 기계에 불을 켜고(.on), 그해 무렵 기계가 보이게 줄을 민다.
   · HomePicker.open({museum}) · close() · isOpen()  전체 보기. 창을 따로 만들지 않고 같은 진열대가 커진다(칸도 같은 요소). 이름은 옛 창의 것을 그대로 — 본관 단축키 · 뒤로 가기가 부른다.
   · 박물관으로: 칸을 누르면 sessionStorage["arcade.museum"] = 방 파일 이름 을 적고 그 방으로(room_nav.js 가 읽어 박물관을 바로 연다).
   · 키보드: ↓ 선반으로, 선반에서 ← → (전체 보기는 ↑ ↓ 도) 칸 옮기기, Enter 들어가기, Esc 닫기 · 나오기. */
(() => {
  "use strict";
  const $ = s => document.querySelector(s), box = $("#case"), shelf = $("#shelf"), lobby = $("#lobby");
  if (!box || !shelf) return;
  const LS = {
    get(k, d){ try { const v = localStorage.getItem("arcade.homePick." + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v){ try { localStorage.setItem("arcade.homePick." + k, JSON.stringify(v)); } catch (e) {} }
  };
  // 만든 곳 — 방 머리글자(칸 class 「…Go」 앞부분) 기준
  const MAKER = [
    ["닌텐도", ["gnw", "nes", "gb", "sfc", "n64", "gbc", "gba", "gc", "nds", "wii", "n3ds"]],
    ["소니", ["ps1", "ps2", "psp", "ps3", "vita"]],
    ["세가", ["sms", "md", "saturn", "dc"]],
    ["마이크로소프트", ["xbox", "x360"]],
    ["SNK", ["neogeo", "ngcd"]],
    ["NEC · 허드슨", ["pc98", "pce"]],
    ["컴퓨터", ["apple2", "home", "dos", "x68k", "fmt"]],
    ["그 밖", []],
  ];
  const R = [...shelf.querySelectorAll("a[href]")].map(a => {
    const k = (a.className.match(/(\w+)Go\b/) || [])[1] || "", [lo, hi] = (a.dataset.y || "0-9999").split("-").map(Number);
    a.draggable = false; a.tabIndex = -1;
    return {k, a, lo, hi, y: +a.querySelector("em").textContent, name: a.querySelector("b").textContent, maker: (MAKER.find(([, ks]) => ks.includes(k)) || ["그 밖"])[0]};
  });
  const tiles = R.map(r => r.a), of = a => R[tiles.indexOf(a)];
  // 그림을 못 받은 칸은 비워 두지 않고 두 번까지 다시 받는다(1.5초 · 5초 뒤)
  R.forEach(({a}) => {
    const im = a.querySelector("img"), src = im.getAttribute("src"); let n = 0;
    const again = () => { if (n < 2) setTimeout(() => { im.src = src + "?r=" + n; }, n++ ? 5000 : 1500); };
    im.addEventListener("error", again); if (im.complete && !im.naturalWidth) again();
  });
  // 입구가 뜬 뒤 한가할 때 안 보이는 칸의 그림도 받아 둔다(모두 334KB) — 해 자를 휙 돌려도 빈 칸이 스치지 않게
  setTimeout(() => shelf.querySelectorAll("img").forEach(im => { im.loading = "eager"; }), 3500);
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches || document.documentElement.classList.contains("touch");
  let year = 0, all = false, mu = false, sort = LS.get("mode", "era") === "maker" ? "maker" : "era", back = null, home = tiles[0];

  /* ---- 그해에 맞추기 ---- */
  function sync(y){
    if (y === year) return;
    const first = !year; year = y;
    let n = 0, last = 0;
    R.forEach((r, i) => { const on = y >= r.lo && y <= r.hi; r.a.classList.toggle("on", on); if (on) n++; if (r.y <= y) last = i; });
    $("#csCount").innerHTML = `<span>${y}년에 켜 둔 기계 </span><b>${n}대</b>`;
    setHome(tiles[last]);
    if (all) return;
    if (!first) return show(tiles[last]);
    // 처음 한 번은 다음 프레임에 — 스크립트가 도는 도중에 자리를 재면 배치 계산을 한 번 더 시킨다(느린 기기 0.3초). 가려진 창에는 프레임이 오지 않으므로 타이머도 건다
    let done = false; const go = () => { if (!done){ done = true; if (!all) show(home, true); } }; requestAnimationFrame(go); setTimeout(go, 200);
  }
  const setHome = a => { home.tabIndex = -1; home = a; a.tabIndex = 0; };
  // 막 나온 기계가 가운데보다 조금 오른쪽에 — 왼쪽엔 그 무렵 한창이던 기계, 오른쪽엔 곧 나올 기계 몇 대
  function show(a, now){
    const x = a.offsetLeft + a.offsetWidth / 2 - shelf.clientWidth * (shelf.clientWidth < 700 ? .5 : .64);
    shelf.scrollTo({left: x, behavior: now ? "auto" : "smooth"});
  }

  /* 이름 · 아랫글이 칸보다 길면(안드로이드 글꼴 130% 의 「게임보이 어드밴스」, 좁은 폰의 「HuCard·CD-ROM²」) 말줄임 대신 그 줄만 글씨를 조금 줄인다 */
  const words = R.flatMap(r => [r.a.querySelector("b"), r.a.querySelector("small")]);
  function nameFit(){
    words.forEach(w => { w.style.removeProperty("--nz"); w.style.width = "max-content"; });
    const k = words.map(w => { const cs = getComputedStyle(w.parentNode); return (w.parentNode.clientWidth - (w.localName === "small" ? 6 : parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight))) / w.offsetWidth; });
    words.forEach((w, i) => { w.style.width = ""; if (k[i] > 0 && k[i] < 1) w.style.setProperty("--nz", Math.max(.7, k[i] * .98).toFixed(3)); });
  }
  (window.fontsIn || Promise.resolve()).then(nameFit, nameFit);

  addEventListener("resize", () => { nameFit(); if (!all) show(home, true); });

  /* ---- 옆으로 밀기: 휠 · 마우스 끌기 · 양 끝 단추(손가락은 브라우저가) ---- */
  shelf.addEventListener("wheel", e => {
    if (all || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault(); shelf.scrollLeft += e.deltaY * (e.deltaMode ? 32 : 1);
  }, {passive: false});
  let drag = null;
  shelf.addEventListener("pointerdown", e => { if (!all && e.pointerType === "mouse" && e.button === 0) drag = {x: e.clientX, l: shelf.scrollLeft, on: false}; });
  addEventListener("pointermove", e => {
    if (!drag) return;
    const d = e.clientX - drag.x;
    if (!drag.on && Math.abs(d) > 6){ drag.on = true; shelf.classList.add("drag"); }
    if (drag.on) shelf.scrollLeft = drag.l - d;
  });
  const drop = () => { if (drag && drag.on){ shelf.classList.remove("drag"); drag.end = performance.now(); } setTimeout(() => { drag = null; }, 0); };
  addEventListener("pointerup", drop); addEventListener("pointercancel", drop);
  shelf.addEventListener("click", e => { if (drag && drag.on){ e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  const [pl, pr] = box.querySelectorAll(".csPage");
  pl.onclick = () => shelf.scrollBy({left: -shelf.clientWidth * .7, behavior: "smooth"});
  pr.onclick = () => shelf.scrollBy({left: shelf.clientWidth * .7, behavior: "smooth"});
  if (window.IntersectionObserver){
    const io = new IntersectionObserver(es => es.forEach(e => { (e.target === R[0].a ? pl : pr).hidden = e.intersectionRatio > .9; }), {root: shelf, threshold: [0, .9, 1]});
    io.observe(R[0].a); io.observe(R[R.length - 1].a);
  }

  /* ---- 전체 보기 ---- */
  function arrange(){
    const mk = all && sort === "maker", L = mk ? MAKER.flatMap(([m]) => R.filter(r => r.maker === m)) : R;
    let g = "";
    L.forEach(r => {
      const t = mk ? r.maker : r.y < 1980 ? "1970년대" : Math.floor(r.y / 10) * 10 + "년대";
      if (all && t !== g) r.a.dataset.g = t; else delete r.a.dataset.g;
      g = t;
    });
    if (L.some((r, i) => shelf.children[i] !== r.a)) shelf.append(...L.map(r => r.a));
  }
  function paint(){
    box.querySelectorAll("[data-sort]").forEach(b => b.setAttribute("aria-pressed", b.dataset.sort === sort));
    box.querySelectorAll("[data-to]").forEach(b => b.setAttribute("aria-pressed", (b.dataset.to === "museum") === mu));
    $("#csTitle").textContent = mu ? "게임기 박물관" : "내집 오락실";
    const rec = LS.get("recent", []).map(k => R.find(r => r.k === k)).filter(Boolean).slice(0, 4);
    const el = $("#csRecent"); el.textContent = rec.length ? "최근" : "";
    rec.forEach(r => { const a = document.createElement("a"); a.href = r.a.getAttribute("href"); a.dataset.k = r.k; a.textContent = r.name; el.append(a); });
  }
  // 칸이 옛 자리에서 새 자리로 미끄러진다(마우스 PC 만 — 태블릿은 층을 늘리지 않게 바로 바꾼다)
  function morph(change){
    if (calm || !shelf.animate) return change();
    const was = tiles.map(a => a.getBoundingClientRect()); change();
    tiles.forEach((a, i) => {
      const p = was[i], r = a.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return;
      const seen = p.right > 0 && p.left < innerWidth && p.bottom > 0 && p.top < innerHeight;
      a.animate(seen ? [{transform: `translate(${p.left - r.left}px,${p.top - r.top}px)`}, {transform: "none"}] : [{opacity: 0, transform: "translateY(16px)"}, {opacity: 1, transform: "none"}],
        {duration: 240, easing: "cubic-bezier(.2,.8,.2,1)"});
    });
  }
  function open(o){
    mu = !!(o && o.museum);
    if (all) return paint();
    back = document.activeElement;
    paint();
    morph(() => { all = true; box.classList.add("all"); arrange(); nameFit(); shelf.scrollLeft = 0; home.scrollIntoView({block: "center"}); });
    box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); lobby.inert = true;
    $("#ebRooms").setAttribute("aria-expanded", "true");
    home.focus({preventScroll: true});
  }
  function close(){
    if (!all) return false;
    morph(() => { all = false; mu = false; box.classList.remove("all"); arrange(); nameFit(); show(home, true); });
    box.removeAttribute("role"); box.removeAttribute("aria-modal"); lobby.inert = false;
    $("#csTitle").textContent = "내집 오락실"; $("#ebRooms").setAttribute("aria-expanded", "false");
    if (back && back !== document.body && back.isConnected) back.focus({preventScroll: true}); else if (document.activeElement) document.activeElement.blur();
    return true;
  }
  $("#ebRooms").onclick = () => open(); $("#csX").onclick = close;
  box.querySelectorAll("[data-sort]").forEach(b => b.onclick = () => { if (sort === b.dataset.sort) return; sort = b.dataset.sort; LS.set("mode", sort); morph(arrange); paint(); });
  box.querySelectorAll("[data-to]").forEach(b => b.onclick = () => { mu = b.dataset.to === "museum"; paint(); });

  /* ---- 들어가기 ---- */
  const note = k => { if (k) LS.set("recent", [k, ...LS.get("recent", []).filter(x => x !== k)].slice(0, 6)); };
  box.addEventListener("click", e => {
    const a = e.target.closest("a[href]"); if (!a) return;
    note(a.dataset.k || (of(a) || {}).k);
    if (!mu || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const page = a.getAttribute("href").split("#")[0];
    try { sessionStorage.setItem("arcade.museum", page); } catch (err) {}
    e.preventDefault(); location.href = page;
  });
  // 이어서 보기 — 마지막으로 보던 방 · 해(room_nav.js 가 적어 둠)로 한 번에
  try {
    const last = JSON.parse(localStorage.getItem("arcade.roomNav.last") || "null");
    if (last && /^[\w-]+\.html$/.test(last.href || "")){
      const c = $("#csCont"), y = +last.y || 0;
      c.href = last.href + (y ? "#" + y : ""); c.dataset.k = last.k || ""; c.title = "지난번에 보던 방으로";
      c.firstElementChild.textContent = `이어서: ${last.name || last.href}${y ? " " + y : ""}`; c.hidden = false;
    }
  } catch (e) {}

  /* ---- 키보드 ---- */
  shelf.addEventListener("focusin", e => { const a = e.target.closest("a"); if (a) setHome(a); });
  function move(from, key){
    const L = [...shelf.children], i = L.indexOf(from);
    if (key === "Home") return L[0]; if (key === "End") return L[L.length - 1];
    if (key === "ArrowLeft") return L[i - 1]; if (key === "ArrowRight") return L[i + 1];
    const b = from.getBoundingClientRect(), dn = key === "ArrowDown";
    return L.map(a => [a, a.getBoundingClientRect()]).filter(([, r]) => dn ? r.top > b.top + 4 : r.top < b.top - 4)
      .sort(([, p], [, q]) => (Math.abs(p.top - b.top) - Math.abs(q.top - b.top)) || (Math.abs(p.left - b.left) - Math.abs(q.left - b.left))).map(([a]) => a)[0];
  }
  box.addEventListener("keydown", e => {
    if (e.key === "Escape" && all){ e.preventDefault(); e.stopPropagation(); close(); return; }
    if (e.key === "Tab" && all){   // 전체 보기 안에서만 돈다
      const f = [...box.querySelectorAll("button,a[href],input")].filter(x => x.tabIndex >= 0 && x.offsetParent), i = f.indexOf(document.activeElement);
      if (e.shiftKey ? i <= 0 : i === f.length - 1){ e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
      return;
    }
    const a = e.target.closest("#shelf a"); if (!a || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!all && (e.key === "ArrowUp" || e.key === "Escape")){ e.preventDefault(); e.stopPropagation(); $("#enter").focus({preventScroll: true}); return; }
    if (!/^(Arrow(Left|Right|Up|Down)|Home|End)$/.test(e.key)) return;
    e.preventDefault(); e.stopPropagation();
    const t = !all && e.key === "ArrowDown" ? null : move(a, e.key);
    if (t){ t.focus({preventScroll: true}); if (all) t.scrollIntoView({block: "nearest"}); else { const r = t.getBoundingClientRect(); if (r.left < 60 || r.right > innerWidth - 60) show(t); } }
  });
  document.addEventListener("keydown", e => {
    if (e.key !== "ArrowDown" || e.defaultPrevented || document.body.classList.contains("in") || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest("input,textarea,select,[role=dialog],.years,.dlg,.help,.cup")) return;
    e.preventDefault(); home.focus({preventScroll: true}); if (!all) show(home);
  });

  window.Shelf = {sync, rooms: R};
  window.HomePicker = {open, close, isOpen: () => all};
})();
