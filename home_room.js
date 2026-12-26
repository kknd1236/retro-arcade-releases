/* 내집 오락실 X68000·DOS·네오지오 방이 같이 쓰는 방 엔진 — 슈퍼 패미컴 방(sfc.html)의 스크립트를 설정(window.ROOM)으로 돌리게 바꾼 것.
   페이지는 window.ROOM 을 먼저 정하고 이 파일을 부른다. 방 DOM(창문·달력·TV·꽂이·쪽지·인트로·박물관)도 여기서 만든다.

   ROOM = {
     key: "x68k",                    // localStorage 머리글자
     YEARS, LIST, COVERS, R,         // 데이터(find_*.py)·상자 그림(find_room_covers.py)·렌더러(*_render.js)
     MACHINES: {kind: {kind, sub}}, mine(Y) → MACHINES 항목, MY_YEAR,
     mineOf(Y, g) → MACHINES 항목(선택 — 게임마다 기계가 다를 때, 애플 II 방의 IIgs), tvOf(kind) → tv(선택 — 기계마다 모니터 글자),
     MEDIA: {media: "짧은 표시"}, TAGS: {media: "쪽지 꼬리표"},
     ITEMS: {k: [처음, 끝]}, ITEM_TAG: {k: "이름"}, ITEM_TXT: {k: "설명"},
     insert: "disk" | "cart" | (kind) => "disk"|"cart"|"disc",   // 매체 넣는 모양
     boot(g, Y) → ["화면 글줄", ...],                              // 게임을 고르면 화면에 잠깐 뜨는 글(부팅·명령 줄)
     tv: {brand, model, sub, osd},  rackTitle, noteHint, runList(ia 없을 때 단추 설명), runTitle(g),
     intro: {h1, h2, box: "상자 HTML", note2, open: "상자 열기", go: "켜기 ▶"}, STORY: [...],
     museum: {title, plate, sections: [[k, 이름, () => HTML]], foot},
     yLabel(y), yTitle(Y), yearBtn(Y)
   } */
(() => {
  "use strict";
  const C = window.ROOM;
  const $ = s => document.querySelector(s);
  const YEARS = C.YEARS || [];
  const IA = "https://archive.org/details/";
  const COV = C.COVERS || {}, R = C.R;
  const yLabel = C.yLabel || (y => y + "년");

  /* ================= 방 DOM ================= */
  const items = Object.keys(C.ITEMS).map(k => `<div class="item ${k}" data-k="${k}"><span class="tag">${C.ITEM_TAG[k]}</span></div>`).join("");
  document.body.insertAdjacentHTML("afterbegin", `
<div id="stage">
  <div id="room">
    <div class="wallp"></div>
    <div class="win"><i></i><div class="moon"></div><div class="lace"></div></div>
    <div class="curtain l"></div><div class="curtain r"></div><div class="valance"></div>
    <div class="clock" title="벽시계"><span class="dial">${Array.from({length: 12}, (_, i) => `<em style="--a:${i + 1}">${i + 1}</em>`).join("")}</span><i class="h" id="clH"></i><i class="m" id="clM"></i></div>
    <div class="cal" id="cal" title="연도 고르기"><div class="top">달 력</div><b id="calY"></b><small id="calT"></small><div class="grid"></div></div>
    <div class="poster" id="posterBtn" title="${C.museum.title}"><b>${C.museum.plate}</b><span></span><em>들어가 보기 ▶</em></div>
    <div class="museumDoor" id="doorBtn" title="${C.museum.title}으로"><div class="plate">${C.museum.title}<small>${C.museum.sub}</small></div></div>
    <div class="wains"></div>
    <div class="molding"></div>
    <div class="floor"></div><div class="floorShade"></div>
    <div class="doily"></div>
    <div class="tv" id="tv">
      <b class="sony">${C.tv.brand}</b>
      <div class="bezel"><div class="scr"><div id="yt"></div><div class="static"></div><pre class="boot" id="boot"></pre></div></div>
      <div class="osd" id="osd"></div>
      <span class="trin">${C.tv.model}</span><span class="kv">${C.tv.sub}</span>
      <div class="ctrl"><i class="spk l"></i><button class="knob" id="knob" aria-label="다음 게임">${C.tv.knob || "CH ▲"}</button><i class="btns"></i><i class="pwr"></i><i class="led"></i><i class="spk r"></i></div>
    </div>
    <div class="tvglow"></div>
    <div class="playSide">
      <a class="pc run" id="runBtn" target="_blank" rel="noopener"></a>
      <a class="pc yt" id="ytBtn" target="_blank" rel="noopener"><span class="ic"><svg viewBox="0 0 24 24"><rect x="2.5" y="5" width="19" height="14" rx="4" fill="currentColor"/><path d="M10 9v6l5-3z" fill="#c4101e"/></svg></span><span class="tx"><b>유튜브에서 보기</b><small id="ytSub">영상 전체를 새 탭에서</small></span></a>
    </div>
    <div class="cabinet"></div>
    <div class="machine" id="machine"><div class="msvg" id="mSvg"></div><div class="media" id="media"></div><span class="sub" id="mSub"></span></div>
    <div class="cord"></div>
    <div class="joy pad" id="pad" title="${C.padTitle || ""}"></div>
    <div class="rack" id="rack"><h3>${C.rackTitle}</h3></div>
    ${items}
    <div class="note" id="note"><img class="box" id="nBox" alt="" referrerpolicy="no-referrer" style="display:none"><b id="nTitle">${C.noteTitle}</b><span class="en" id="nEn"></span><div class="tags" id="nTags"></div><p id="nMemo">${C.noteHint}</p><div class="src" id="nSrc"></div></div>
    <div class="ceilLight"></div>
    <div class="dim"></div>
  </div>
  <div class="yearBar" id="yearBar"><button id="prev" aria-label="이전 해">◀</button><div class="plate" id="plate"><b id="yTxt"></b><small id="yTheme"></small></div><button id="next" aria-label="다음 해">▶</button></div>
  <div id="intro">
    <a class="back" href="index.html">← 역전 전자 오락실로</a>
    <div class="story"><h1>${C.intro.h1}</h1><h2>${C.intro.h2}</h2><div class="lines" id="lines"></div></div>
    <div class="gift" id="gift"><div class="shine"></div>${C.intro.box}<div class="foam"></div><div class="pop" id="popSvg"></div></div>
    <div class="pick">
      <div class="yp"><button id="iprev" aria-label="이전 해">◀</button><b id="iyear"></b><button id="inext" aria-label="다음 해">▶</button></div>
      <button id="openBtn">${C.intro.open || "상자 열기"}</button>
      <button id="tvBtn">${C.intro.go || "켜기 ▶"}</button>
    </div>
    <div class="note2">${C.intro.note2}</div>
  </div>
</div>
<div class="hud">
  <a class="out" href="index.html">← 오락실</a>
  <button id="yearBtn">연도 ▾</button>
  ${C.dev ? `<button id="devBtn">개발실</button>` : ""}
  <button id="museumBtn">${C.museum.title}</button>
  <button id="muteBtn" aria-pressed="false">음소거</button>
</div>
<nav class="years" id="years"></nav>
<div id="museum" role="dialog" aria-modal="true" aria-label="${C.museum.title}"><div class="mu">
  <header><h2>${C.museum.title}</h2><nav id="muNav"></nav><button id="muClose">✕ 닫기</button></header>
  <div id="muBody"></div>
</div></div>
<div class="muTv" id="muTv"><div class="in"><button id="muTvX" aria-label="닫기">✕ 닫기</button><div id="muTvBox"></div></div></div>
<div class="toast" id="toast"></div>`);

  const stage = $("#stage");
  let rig = null;
  let yi = 0, gi = -1, player = null, apiReady = false, muted = false, entered = false;
  function safeGet(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }
  function safeSet(k, v){ try { localStorage.setItem(k, v); } catch(e){} }
  const seen = new Set(JSON.parse(safeGet(C.key + ".seen") || "[]"));
  function toast(t){ const el = $("#toast"); el.textContent = t; el.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("show"), 3200); }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  // 바깥 상자 그림(libretro-thumbnails·유튜브 캡처)이 안 열리면 깨진 그림 대신 글자 롬팩·이름표로 바꾼다.
  // 한 번 실패한 주소는 기억해 두어 해를 바꿔 다시 그릴 때도 글자 롬팩으로 나온다.
  // (2026-11 thumbnails.libretro.com 이 통째로 비어 모든 방 롬팩 그림이 빈칸이 된 일이 있었다)
  const badArt = new Set();
  // 쪽지 상자 그림이 끝내 안 열리면: 그림 자리는 감추고 출처 줄의 「상자 그림: …」을 짧은 안내로 바꾼다
  function boxMiss(){ const s = $("#nSrc"); if (s && !/상자 그림을 못/.test(s.textContent)) s.textContent = s.textContent.replace(/ · (상자 그림|롬팩·상자 스캔|테이프 스캔)[^·]*$/, "") + " · 상자 그림을 못 불러왔어요"; }
  const artOf = en => { const v = COV[en]; return v && !badArt.has(v) ? v : ""; };
  document.addEventListener("error", e => {
    const im = e.target;
    if (!im || im.tagName !== "IMG") return;
    const src = im.getAttribute("src") || "";
    if (!/^https?:/.test(src)) return;   // 로컬 img/ 사진은 img_host.js 가 다시 불러온다
    // TheGamesDB(FM TOWNS·PC-98 상자 그림)는 리퍼러 없이 부르면 거부한다 → 한 번만 리퍼러를 실어 다시(2026-11-23 점검)
    if (/^https:\/\/cdn\.thegamesdb\.net\//.test(src) && im.referrerPolicy === "no-referrer"){
      e.stopImmediatePropagation();
      im.referrerPolicy = "strict-origin-when-cross-origin"; im.src = src; return;
    }
    // 그림 서버(특히 TheGamesDB)는 한꺼번에 여러 장을 부르면 몇 장을 그냥 끊는다 → 조금 기다렸다 한 번만 다시(2026-11-23 재점검)
    if (!im.dataset.retry && !/ytimg\.com/.test(src)){
      e.stopImmediatePropagation();
      im.dataset.retry = "1";
      setTimeout(() => { if (im.isConnected) im.src = src + (src.includes("?") ? "&" : "?") + "r=1"; }, 400 + Math.random() * 1200);
      return;
    }
    badArt.add(src.replace(/[?&]r=1$/, ""));
    const rom = im.closest(".rom");
    if (rom){ rom.querySelectorAll("img,.hg,.gl,.chip").forEach(x => x.remove()); rom.classList.remove("case"); return; }
    if (im.id === "nBox"){ im.style.display = "none"; boxMiss(); return; }
    const lb = im.closest("#media .lb");
    if (lb){ lb.innerHTML = `<span>${esc($("#nTitle").textContent || "")}</span>`; return; }
    if (im.closest("#media")){ im.remove(); return; }
    const fig = im.closest("figure.photo");
    if (fig) fig.remove();
  }, true);

  function fit(){
    const K = Math.min(innerWidth / 1600, innerHeight / 900);
    stage.style.transform = `translate(-50%,-50%) scale(${K})`;
  }
  addEventListener("resize", fit); fit();

  /* ---- 연도 ---- */
  // 매체 모양: fd5(5.25인치 플로피) · fd3(3.5인치) · vfd5(세로 틈 5.25인치 — X68000) · cart(롬팩) · disc(CD)
  const shapeOf = (kind, g) => typeof C.insert === "function" ? C.insert(kind, g || {}) : C.insert;
  const groupOf = sh => sh === "fd5" || sh === "fd3" ? "disk" : sh === "vfd5" ? "vdisk" : sh;
  function go(i, quiet){
    if (!YEARS.length) return;
    yi = (i + YEARS.length) % YEARS.length;
    const Y = YEARS[yi], M = C.mine(Y);
    $("#yTxt").textContent = C.yTitle ? C.yTitle(Y) : `${Y.year}년`;
    $("#yTheme").textContent = Y.theme;
    $("#calY").textContent = Y.year; $("#calT").textContent = Y.theme.split("—")[0].trim();
    $("#iyear").textContent = Y.year;
    const pg = Y.games.find(x => COV[x.en] && !(window.ROOM_SNAPS && ROOM_SNAPS.has(x.en))) || Y.games.find(x => COV[x.en]), art = pg ? COV[pg.en] : "";
    $("#posterBtn").style.setProperty("--pos", art ? `url("${art}")` : "");
    for (const el of document.querySelectorAll("#room .item")){ const svg = R.prop(el.dataset.k, art); if (!svg) continue;
      el.classList.add("svgp"); el.querySelector("svg")?.remove(); el.insertAdjacentHTML("afterbegin", svg); }
    setRig(M);
    for (const el of document.querySelectorAll("#room .item")){ const r = C.ITEMS[el.dataset.k]; el.classList.toggle("off", !(Y.year >= r[0] && Y.year <= r[1])); }
    const rack = $("#rack"); rack.querySelectorAll(".rom").forEach(e => e.remove()); rack.classList.toggle("many", Y.games.length > 10);
    Y.games.forEach((g, k) => {
      const b = document.createElement("button"), cv = artOf(g.en);
      b.type = "button";
      b.className = "rom m-" + g.media + (g.machine ? " k-" + g.machine : "") + (cv ? " case" : "") + (seen.has(g.en) ? " seen" : "");
      b.innerHTML = (cv ? `<img src="${cv}" alt="" loading="lazy" referrerpolicy="no-referrer"><i class="hg"></i><i class="gl"></i>` : "") +
        `<span class="t">${esc(g.ko)}</span><span class="b">${C.MEDIA[g.media] || ""}</span>` + (cv && C.MEDIA[g.media] ? `<i class="chip">${C.MEDIA[g.media]}</i>` : "") + ((g.ia || g.more) ? `<i class="pl">▶</i>` : "");
      b.title = `${g.ko} — ${g.maker}` + ((g.ia || g.more) ? " · 바로 실행" : "");
      b.onclick = () => pick(k);
      rack.appendChild(b);
    });
    renderYears();
    if (location.hash !== "#" + Y.year) history.replaceState(null, "", "#" + Y.year);
    pick(0, quiet);
  }

  // 책상 위 기계(본체·매체 틈·조이스틱). 한 해에 기계가 둘인 방은 게임마다 바꾼다(애플 II 방의 IIgs 디스크 — C.mineOf)
  let rigKind = null;
  function setRig(M){
    rigKind = M.kind;
    rig = R.console(M.kind); $("#mSvg").innerHTML = rig.svg; $("#mSub").textContent = M.sub;
    document.body.dataset.kind = M.kind;
    const md = $("#media");
    md.style.left = rig.slot.x + "px"; md.style.top = rig.slot.y + "px"; md.style.width = rig.slot.w + "px"; md.style.height = rig.slot.h ? rig.slot.h + "px" : "";
    $("#pad").innerHTML = R.pad(M.kind);
    if (C.tvOf){ const t = C.tvOf(M.kind) || C.tv; $("#tv .sony").textContent = t.brand; $("#tv .trin").textContent = t.model; $("#tv .kv").textContent = t.sub; }
    syncDesk();
  }
  // 개발실 책상도 기계를 따라간다: ROOM.dev.byKind = {기계 종류: {key, books, title, sub}} (애플 II 방의 IIgs → IIgs 책장)
  const devNow = () => (C.dev && C.dev.byKind && C.dev.byKind[rigKind]) || (C.dev || {});
  function syncDesk(){
    const d = document.getElementById("devDesk");
    if (!d || !C.dev || !C.dev.byKind) return;
    const o = {...C.dev.desk, ...devNow()}, b = o.books || [];
    d.querySelectorAll(".bk").forEach((el, i) => { el.textContent = b[i] || ""; });
    d.querySelector(".nb b").textContent = o.title;
    d.querySelector(".nb small").textContent = o.sub || "개발 노트";
  }
  const mineOf = (Y, g) => C.mineOf ? C.mineOf(Y, g) : C.mine(Y);

  function mediaHtml(g, art, sh){
    const it = groupOf(sh);
    if (it === "none") return "";
    const lab = art ? `<img src="${art}" alt="" referrerpolicy="no-referrer">` : `<span>${esc(g.ko)}</span>`;
    if (it === "cart") return `<div class="lb">${lab}</div>`;
    if (it === "disc") return `<div class="cd">${art ? `<img src="${art}" alt="" referrerpolicy="no-referrer">` : ""}<i></i></div>`;
    return `<div class="fl ${sh}"><div class="lb">${lab}</div><i class="hub"></i><i class="sh"></i></div>`;   // 플로피
  }

  function pick(k, quiet){
    const Y = YEARS[yi], g = Y.games[k]; if (!g) return;
    gi = k;
    document.querySelectorAll("#rack .rom").forEach((e, j) => e.classList.toggle("cur", j === k));
    $("#nTitle").textContent = g.ko; $("#nEn").textContent = `${g.en} · ${g.maker} · ${yLabel(Y.year)}`;
    $("#nTags").innerHTML = [C.TAGS[g.media] || "", (g.ia || g.more) ? "바로 실행" : ""].filter(Boolean).map(t => `<span>${t}</span>`).join("");
    $("#nMemo").textContent = g.memo;
    $("#nSrc").textContent = g.video ? `영상: ${g.video.title} — ${g.video.channel}` : "영상 없음";
    const run = $("#runBtn");
    run.href = g.ia ? IA + g.ia : C.LIST;
    run.classList.toggle("off", !g.ia);
    run.innerHTML = g.ia ? `<span class="ic"><svg viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg></span><span class="tx"><b>게임 실행하기</b><small><i>●</i> archive.org 바로</small></span><span class="key">G</span>`
                         : `<span class="ic"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h10" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" fill="none"/></svg></span><span class="tx"><b>${C.runList[0]}</b><small>${C.runList[1]}</small></span>`;
    run.title = g.ia ? `인터넷 아카이브에서 「${g.en}」 을 브라우저로 실행 (새 탭 — 화면의 ▶ 를 누르면 시작)` : C.runList[2];
    if (window.PlayWin) PlayWin.decorate(run, C.key, g, Y.year);   // 게임 창(play_window.js) — 원판이 없으면 X68000 디스크·재현판 등 다른 판
    $("#ytBtn").href = g.video ? `https://www.youtube.com/watch?v=${g.video.id}` : "#";
    $("#ytBtn").style.visibility = g.video ? "" : "hidden";
    if (g.video) $("#ytSub").textContent = (g.video.channel || "유튜브") + (g.video.len ? " · " + g.video.len : "");
    const art = artOf(g.en), md = $("#media"), bx = $("#nBox");
    md.classList.remove("in");
    if (art){ bx.src = art; bx.style.display = ""; $("#nSrc").textContent += (window.ROOM_SNAP_CREDIT && ROOM_SNAP_CREDIT(g.en)) || " · 상자 그림: libretro-thumbnails"; } else bx.style.display = "none";
    const MK = mineOf(Y, g);
    if (MK.kind !== rigKind) setRig(MK);
    const sh = shapeOf(MK.kind, g);
    md.className = "media " + groupOf(sh);
    md.innerHTML = mediaHtml(g, art, sh);
    setTimeout(() => md.classList.add("in"), 80);
    $("#machine").classList.remove("busy"); void $("#machine").offsetWidth; $("#machine").classList.add("busy");
    if (!quiet) { seen.add(g.en); safeSet(C.key + ".seen", JSON.stringify([...seen])); document.querySelectorAll("#rack .rom")[k].classList.add("seen"); sfx(groupOf(sh)); }
    boot(g, Y);
    playVideo(g);
  }

  /* 화면에 잠깐 뜨는 부팅·명령 글줄 — 한 글자씩 */
  let bootT = null;
  function boot(g, Y){
    const el = $("#boot"), lines = C.boot ? C.boot(g, Y) : [];
    clearInterval(bootT); el.textContent = ""; el.classList.toggle("show", lines.length > 0);
    if (!lines.length) return;
    const all = lines.join("\n"); let i = 0;
    bootT = setInterval(() => { i += 2; el.textContent = all.slice(0, i) + (i < all.length ? "▌" : "_"); if (i >= all.length) clearInterval(bootT); }, 28);
  }

  function renderYears(){
    const n = $("#years"); n.innerHTML = "";
    YEARS.forEach((Y, i) => { const b = document.createElement("button"); b.textContent = C.yearBtn ? C.yearBtn(Y) : Y.year; b.className = i === yi ? "cur" : ""; b.onclick = () => { showYears(false); go(i); }; n.appendChild(b); });
  }
  // 연도 고르기 창: 열면 지금 해에 초점(Tab·Enter 로 고름), Esc 로 닫으면 연 단추로 초점을 돌려준다
  let yearsFrom = null;
  function showYears(on){
    const n = $("#years"), was = n.classList.contains("show");
    n.classList.toggle("show", on);
    if (on && !was){ yearsFrom = document.activeElement; const c = n.querySelector(".cur") || n.querySelector("button"); if (c) c.focus({preventScroll: true}); }
    else if (!on && was && n.contains(document.activeElement) && yearsFrom && yearsFrom.focus) yearsFrom.focus({preventScroll: true});
  }

  /* ---- 화면(유튜브) ---- */
  // 유튜브 퍼가기 플레이어는 한참 쓰다 보면 onStateChange 알림을 더는 보내지 않을 때가 있다(상태 정보 infoDelivery 는 계속 옴).
  // 그러면 영상은 뒤에서 도는데 TV 를 켜지 못해 검은 부팅 화면(네오지오 「NOW LOADING」)이 그대로 덮는다 → 상태를 직접 살핀다.
  let wantId = null, watchT = null, sinceT = 0;
  function tvOn(){ $("#tv").classList.add("on"); $("#boot").classList.remove("show"); }
  function watchTv(){
    if (watchT) return;
    watchT = setInterval(() => {
      if (!player || !player.getPlayerState) return;
      const s = player.getPlayerState();
      if (s === 1){ if (!$("#tv").classList.contains("on")) tvOn(); }
      else if (s === 0){ player.seekTo(30); player.playVideo(); }
      else if (sinceT && Date.now() - sinceT > 7000 && !gaming && !$("#museum").classList.contains("show")){
        sinceT = 0; player.playVideo();   // 7초가 지나도 시작을 못 하면 한 번 더 「재생」
      }
    }, 400);
  }
  function playVideo(g){
    const tv = $("#tv"); tv.classList.remove("on");
    const osd = $("#osd"); osd.textContent = (((C.tvOf && C.tvOf(rigKind)) || C.tv).osd || "VIDEO 1") + "  " + (g.video ? "" : "NO SIGNAL"); osd.classList.add("show"); setTimeout(() => osd.classList.remove("show"), 1800);
    if (!g.video || !apiReady || !entered) return;
    wantId = g.video.id; sinceT = Date.now(); watchTv();
    if (!player){
      player = new YT.Player("yt", {videoId: g.video.id, playerVars: {autoplay: 1, controls: 0, rel: 0, playsinline: 1, modestbranding: 1, start: 30, mute: muted ? 1 : 0},
        events: {onReady: e => { e.target.setVolume(80); if (muted) e.target.mute();
                                 if (wantId !== g.video.id) e.target.loadVideoById({videoId: wantId, startSeconds: 30}); else e.target.playVideo(); },
                 onStateChange: e => { if (e.data === YT.PlayerState.PLAYING) tvOn(); else if (e.data === YT.PlayerState.ENDED){ e.target.seekTo(30); e.target.playVideo(); } },
                 // 삭제·비공개·퍼가기 금지 영상: 부팅 화면을 걷어 유튜브 안내가 보이게 하고 「유튜브에서 보기」 로 안내
                 onError: () => { sinceT = 0; tvOn(); osd.textContent = "이 영상은 여기서 못 틀어요 — 「유튜브에서 보기」"; osd.classList.add("show"); setTimeout(() => osd.classList.remove("show"), 4000); }}});
    } else if (player.loadVideoById){
      player.loadVideoById({videoId: g.video.id, startSeconds: 30});
    }   // 아직 준비 전이면 onReady 가 wantId 를 튼다
  }
  function setMute(on){
    muted = on; $("#muteBtn").setAttribute("aria-pressed", on); $("#muteBtn").textContent = on ? "소리 켜기" : "음소거";
    if (player && player.mute) on ? player.mute() : player.unMute();
  }

  /* ---- 효과음: 디스크 드라이브 「드르륵 틱틱」 · 롬팩 「철컥」 · CD 「위잉」 ---- */
  let ac = null;
  function sfx(kind){
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (muted) return;
      const t0 = ac.currentTime;
      const tone = (t, f1, f2, d, v, type) => { const o = ac.createOscillator(), gn = ac.createGain();
        o.type = type || "square"; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + d);
        gn.gain.setValueAtTime(v, t); gn.gain.exponentialRampToValueAtTime(.001, t + d + .02); o.connect(gn).connect(ac.destination); o.start(t); o.stop(t + d + .03); };
      if (kind === "disk" || kind === "vdisk"){
        tone(t0, 120, 60, .08, .12);                               // 디스크가 걸리는 소리
        for (let i = 0; i < 9; i++) tone(t0 + .25 + i * .07 + (i > 5 ? .2 : 0), 900, 300, .015, .06, "sawtooth");   // 헤드 탐색 틱틱
        tone(t0 + .3, 55, 50, .7, .03, "triangle");               // 모터 웅
      } else if (kind === "none"){
        tone(t0, 2400, 2400, .05, .03); tone(t0 + .09, 3200, 3200, .05, .03);   // 액정 게임 「삐빅」
      } else if (kind === "disc"){
        tone(t0, 200, 900, .9, .04, "sine"); tone(t0 + .1, 2400, 2600, .8, .01, "sine");
      } else {
        tone(t0, 140, 50, .1, .15);
      }
    } catch(e){}
  }
  function beep(){   // PC 스피커 「삑」
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (muted) return;
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = "square"; o.frequency.value = 1000;
      g.gain.setValueAtTime(.06, t); g.gain.setValueAtTime(0, t + .18); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .2); } catch(e){}
  }

  /* ---- 인트로 ---- */
  function story(){
    const box = $("#lines"); box.innerHTML = "";
    C.STORY.forEach((s, i) => { const p = document.createElement("p"); p.textContent = s; box.appendChild(p); setTimeout(() => p.classList.add("show"), 400 + i * 1500); });
  }
  function openGift(){
    $("#popSvg").innerHTML = C.popSvg ? C.popSvg() : R.console(C.mine(YEARS[yi]).kind).svg;
    $("#gift").classList.add("open"); sfx("cart");
    $("#openBtn").style.display = "none"; $("#tvBtn").style.display = "block";
  }
  function enter(){
    if (entered) return;
    entered = true; document.body.classList.add("in"); if (C.beepOnEnter) beep(); else sfx("cart");
    setTimeout(() => { $("#intro").style.display = "none"; }, 1500);
    const g = YEARS[yi] && YEARS[yi].games[gi]; if (g){ boot(g, YEARS[yi]); playVideo(g); }
  }
  $("#gift").onclick = () => $("#gift").classList.contains("open") ? enter() : openGift();
  $("#openBtn").onclick = openGift;
  $("#tvBtn").onclick = enter;
  $("#iprev").onclick = () => go(yi - 1, true);
  $("#inext").onclick = () => go(yi + 1, true);

  /* ---- 방 단추 ---- */
  $("#prev").onclick = () => go(yi - 1);
  $("#next").onclick = () => go(yi + 1);
  $("#plate").onclick = $("#cal").onclick = $("#yearBtn").onclick = e => { e.stopPropagation(); showYears(!$("#years").classList.contains("show")); };
  document.addEventListener("click", e => { if (!e.target.closest("#years,#yearBtn,#plate,#cal")) showYears(false); });
  $("#knob").onclick = () => pick((gi + 1) % YEARS[yi].games.length);
  $("#muteBtn").onclick = () => setMute(!muted);
  /* 「게임 실행하기」: 앱판은 앱 안 게임 창(msxGameOpen — 다른 방과 같은 이름), 브라우저는 새 탭. 게임하는 동안 화면을 멈춘다. */
  let gaming = false;
  window.msxGameOpen = on => {
    gaming = on;
    if (!player || !player.pauseVideo) return;
    if (on) player.pauseVideo(); else if (entered && !$("#museum").classList.contains("show")) player.playVideo();
    if (on) toast("게임 창이 열렸어요 — 닫으면 이 방으로 돌아옵니다");
  };
  const inApp = () => /Electron|Tauri/.test(navigator.userAgent) || !!window.__TAURI__ || !!window.__TAURI_INTERNALS__;
  $("#runBtn").addEventListener("click", () => { sfx("cart"); if (!inApp()) window.msxGameOpen(true); });
  addEventListener("focus", () => { if (gaming && !inApp()) window.msxGameOpen(false); });
  for (const el of document.querySelectorAll("#room .item")) el.onclick = () => toast(C.ITEM_TXT[el.dataset.k]);
  document.addEventListener("keydown", e => {
    if (e.target.closest("input,textarea") || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Escape"){   // 한 겹씩(QA P3-1): 사진·영상 확대 → 박물관 → 연도 목록
      if ($("#muTv").classList.contains("show")){ closeMuTv(); return; }
      if ($("#museum").classList.contains("show")){ showMuseum(false); return; }
      showYears(false); return;
    }
    if (e.target.closest && e.target.closest('[role="dialog"]:not(#museum)')) return;   // 게임 찾기 같은 다른 창 안에서 친 키
    if (!entered){ if (e.key === "Enter") ($("#gift").classList.contains("open") ? enter() : openGift()); return; }
    if ($("#museum").classList.contains("show")) return;
    if (e.key === "ArrowLeft") go(yi - 1);
    else if (e.key === "ArrowRight") go(yi + 1);
    else if (e.key === "ArrowDown") pick((gi + 1) % YEARS[yi].games.length);
    else if (e.key === "ArrowUp") pick((gi - 1 + YEARS[yi].games.length) % YEARS[yi].games.length);
    else if (e.key === "g" || e.key === "G") $("#runBtn").click();
    else if (e.key === "m" || e.key === "M") setMute(!muted);
    else if (e.key === "b" || e.key === "B") showMuseum(true);
    else if ((e.key === "d" || e.key === "D") && openDev) openDev();
  });
  /* 개발실(devroom.js): ROOM.dev = {key, desk:{left, top, scale?, books, title, sub}, big?:{left, top, scale?}, byKind?:{기계: {key, books, title, sub}}} 이 있으면 책상·단추·D 키로 연다.
     열려 있는 동안은 TV 영상을 멈춘다 */
  const openDev = C.dev && window.DevRoom ? () => { showMuseum(false); DevRoom.open(devNow().key || C.dev.key); } : null;
  if (openDev){
    DevRoom.desk($("#room"), C.dev.desk).addEventListener("click", openDev);
    syncDesk();
    // 「화면 2배」(screen_zoom.js, body.bigscr) 일 때는 커진 TV·옮긴 기계를 피해 다른 자리(ROOM.dev.big)로
    if (C.dev.big) document.head.insertAdjacentHTML("beforeend", `<style>body.bigscr #devDesk{left:${C.dev.big.left}px !important;top:${C.dev.big.top}px !important${C.dev.big.scale ? `;scale:${C.dev.big.scale};transform-origin:0 0` : ""}}</style>`);
    $("#devBtn").addEventListener("click", openDev);
    addEventListener("devroom:open", () => { if (player && player.pauseVideo) player.pauseVideo(); });
    addEventListener("devroom:close", () => { if (player && player.playVideo && entered && !gaming && !$("#museum").classList.contains("show")) player.playVideo(); });
  } else if ($("#devBtn")) $("#devBtn").remove();

  /* ================= 박물관 — 공용 그리기 도구(페이지의 sections 가 씀) ================= */
  const PH = (window.MUSEUM_PHOTOS || {})[C.key] || {};
  const M = {
    IMG: `img/${C.key}/`,
    // 위키미디어 공용 사진 출처(museum_photos.js 가 Commons API 로 읽어 둔 작가·라이선스)
    //  img 에 「방/파일」(예: "gbc/color.jpg")을 적으면 그 방의 사진·출처를 그대로 쓴다 — 같은 사진을 방마다 따로 두지 않음
    src: img => img.includes("/") ? `img/${img}` : M.IMG + img,
    cr(file){ const [room, f] = file.includes("/") ? file.split("/") : [C.key, file]; const p = room === C.key ? PH[f] : ((window.MUSEUM_PHOTOS || {})[room] || {})[f]; return p ? `사진: ${esc(p.artist)}, ${esc(p.license)}, <a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(p.file)}" target="_blank" rel="noopener">Commons</a>` : ""; },
    BOXCR: "상자 스캔: libretro-thumbnails (저작권은 각 게임 권리자)",
    box: en => COV[en],
    caseHtml(c, extra){
      const src = c.img ? M.src(c.img) : c.src;
      const cr = c.cr || (c.img ? M.cr(c.img) : "");
      const glass = src ? `<img src="${src}" alt="${esc(c.t)}" loading="lazy" referrerpolicy="no-referrer" data-big="${src}">` : "";
      return `<div class="case"><div class="glass">${c.y ? `<span class="yr">${c.y}</span>` : ""}${glass}</div><div class="body"><b>${c.t}</b><small>${c.s || ""}</small>
        ${c.p ? `<p>${c.p}</p>` : ""}${c.li ? `<ul>${c.li.map(x => `<li>${x}</li>`).join("")}</ul>` : ""}${cr ? `<span class="credit">${cr}</span>` : ""}${c.go ? `<button class="go" data-go="${c.go}">그해로 ▶</button>` : ""}${extra || ""}</div></div>`;
    },
    fig: (f, cls) => `<figure class="photo ${cls || ""}"><img src="${f.src}" alt="${esc(f.t)}" loading="lazy" referrerpolicy="no-referrer" data-big="${f.src}"><figcaption><b>${f.t}</b> ${f.p || ""}<small>${f.cr}</small></figcaption></figure>`,
    vid: ([id, t, d, big]) => `<button class="vid${big ? " big" : ""}" data-v="${id}"><span class="play"><img src="https://i.ytimg.com/vi/${id}/${big ? "maxresdefault" : "hqdefault"}.jpg" alt="" loading="lazy" onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/${id}/hqdefault.jpg'"></span><div><b>${t}</b>${d}</div></button>`,
    timeline: rows => `<ul class="timeline">${rows.map(([y, t]) => `<li><b>${y}</b>${t}</li>`).join("")}</ul>`,
    // 이 방의 게임 상자 그림 벽(해마다)
    boxWall(){ return YEARS.map(Y => { const gs = Y.games.filter(g => COV[g.en] && !(window.ROOM_SNAPS && ROOM_SNAPS.has(g.en))); return gs.length ? `<h3>${yLabel(Y.year)} <button class="go" data-go="${Y.year}" style="margin-left:8px">그해로 ▶</button></h3><div class="photos">${gs.map(g => M.fig({src: COV[g.en], t: g.ko, p: g.maker, cr: M.BOXCR})).join("")}</div>` : ""; }).join(""); },
  };
  window.ROOM_M = M;

  let muCur = "";
  function renderMuseum(){
    const S = C.museum.sections(M);
    $("#muNav").innerHTML = S.map(([k, t]) => `<button data-k="${k}" class="${k === muCur ? "cur" : ""}">${t}</button>`).join("");
    $("#muBody").innerHTML = S.map(([k, , f]) => `<section data-k="${k}" class="${k === muCur ? "cur" : ""}">${f()}</section>`).join("") +
      `<p style="margin-top:30px;font-size:12px;color:#8d7c63">${C.museum.foot}</p>`;
  }
  if (typeof C.museum.sections !== "function"){ const s = C.museum.sections; C.museum.sections = () => s; }
  muCur = C.museum.sections(M)[0][0];
  const yearIdx = y => { let b = 0; YEARS.forEach((Y, i) => { if (Y.year <= y) b = i; }); return b; };
  let muFrom = null;
  function showMuseum(on){
    const was = $("#museum").classList.contains("show");
    if (on){ renderMuseum(); if (player && player.pauseVideo) player.pauseVideo(); }
    else if (player && player.playVideo && entered && was) player.playVideo();
    $("#museum").classList.toggle("show", on);
    // 박물관을 열면 「✕ 닫기」에 초점(Tab 이 뒤의 방으로 새지 않게), 닫으면 연 단추로
    if (on && !was){ muFrom = document.activeElement; $("#muClose").focus({preventScroll: true}); }
    else if (!on && was && muFrom && muFrom.focus && muFrom !== document.body){ muFrom.focus({preventScroll: true}); muFrom = null; }
  }
  $("#museum").addEventListener("click", e => {
    const n = e.target.closest("#muNav button"); if (n){ muCur = n.dataset.k; renderMuseum(); $("#museum").scrollTop = 0; return; }
    const g = e.target.closest("[data-go]"); if (g){ showMuseum(false); if (!entered) enter(); go(yearIdx(+g.dataset.go)); return; }
    const v = e.target.closest("[data-v]"); if (v){ $("#muTvBox").innerHTML = `<iframe src="https://www.youtube.com/embed/${v.dataset.v}?autoplay=1&rel=0" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>`; $("#muTv").classList.add("show"); return; }
    const im = e.target.closest("img[data-big]"); if (im){ $("#muTvBox").innerHTML = `<img src="${im.dataset.big}" alt="" referrerpolicy="no-referrer">`; $("#muTv").classList.add("show"); }
  });
  function closeMuTv(){ $("#muTv").classList.remove("show"); $("#muTvBox").innerHTML = ""; }
  $("#muTvX").onclick = closeMuTv;
  $("#muTv").onclick = e => { if (e.target.id === "muTv" || e.target.tagName === "IMG") closeMuTv(); };   // 바깥이나 사진을 누르면 닫힘(손가락 화면)
  $("#muClose").onclick = () => showMuseum(false);
  $("#museumBtn").onclick = $("#doorBtn").onclick = $("#posterBtn").onclick = () => showMuseum(true);
  function tick(){ const d = new Date(), h = d.getHours() % 12 + d.getMinutes() / 60, m = d.getMinutes();
    $("#clH").style.transform = `rotate(${h * 30}deg)`; $("#clM").style.transform = `rotate(${m * 6}deg)`; }
  tick(); setInterval(tick, 30000);

  /* ---- 시작 ---- */
  const want = +location.hash.slice(1);
  if (!YEARS.length){ $("#lines").textContent = `${C.key}.js 를 읽지 못했습니다 — tools/find_${C.key}.py 를 실행하세요.`; }
  else { go(want ? yearIdx(want) : Math.max(0, YEARS.findIndex(Y => Y.year > 0)), true)   /* 처음엔 그 방의 가장 이른 해부터 */; story(); }
  addEventListener("hashchange", () => { const k = YEARS.findIndex(Y => Y.year === +location.hash.slice(1)); if (k >= 0 && k !== yi) go(k); });

  /* ---- 바로 가기 계약(게임 찾기 등 → 이 방): ArcadeGoto({year, en}) ----
     그해로 가서(go) 원제 en 이 같은 게임을 고른다(pick). 인트로가 떠 있으면 건너뛰고 방으로 들어간다.
     그해에 그 게임이 없어도 해는 옮겼으니 true, 그해 자체가 없으면 false.
     다른 페이지에서 넘어올 때는 sessionStorage["arcade.goto"] = {page, year, en} — 자기 파일 이름일 때만 읽고 지운다. */
  const SELF = (location.pathname.split("/").pop() || "").toLowerCase().replace(/\.html$/, "");
  const normEn = s => String(s || "").trim().toLowerCase();
  window.ArcadeGoto = function(o){
    const {year, en} = o || {};
    const k = YEARS.findIndex(Y => Y.year === +year);
    if (k < 0) return false;
    showMuseum(false); showYears(false); closeMuTv();
    if (k !== yi) go(k, true);
    const n = normEn(en), j = n ? YEARS[k].games.findIndex(g => normEn(g.en) === n) : -1;
    if (j >= 0 && j !== gi) pick(j);
    if (!entered) enter();
    return true;
  };
  try {
    const o = JSON.parse(sessionStorage.getItem("arcade.goto") || "null");
    if (o && String(o.page || "").toLowerCase().split(/[?#]/)[0].split("/").pop().replace(/\.html$/, "") === SELF){
      sessionStorage.removeItem("arcade.goto"); window.ArcadeGoto(o);
    }
  } catch (e) {}
  // 게임 찾기(Ctrl+K)·게임 창(play_window.js)을 부르지 않던 방(3DO·새턴·게임큐브·엑스박스·Xbox 360·PS3·Wii·비타·3DS)도 모든 방 게임을 찾을 수 있게
  if (!window.PlayWin){
    const s = document.createElement("script"); s.src = "play_window.js";
    s.onload = () => { const Y = YEARS[yi], g = Y && Y.games[gi]; if (g && window.PlayWin) PlayWin.decorate($("#runBtn"), C.key, g, Y.year); };
    document.head.appendChild(s);
  }
  // 유튜브 API 가 방에 들어간 뒤에 준비되면(바로 가기로 인트로를 건너뛴 경우 등) 그때 지금 게임 영상을 튼다 — 전에는 다음 게임을 고를 때까지 TV 가 꺼져 있었다
  window.onYouTubeIframeAPIReady = () => { apiReady = true; const g = entered && !player && YEARS[yi] && YEARS[yi].games[gi]; if (g && !$("#museum").classList.contains("show")) playVideo(g); };
  const tag = document.createElement("script"); tag.src = "https://www.youtube.com/iframe_api"; document.head.appendChild(tag);
})();
