/* 아랑전설 방 — 쪽지(note) 아래 「자세히」 와 기술집 창
   · 칸을 고르면 쪽지 아래에 「자세히 ▸」 「기술집 ▸」 단추가 붙는다(해당 편에 기술집이 있을 때만 기술집)
   · 자세히: 기판(오락실 기판 이름과 그 판에서 달라진 점) · 바뀐 점 · 가정용 이식판 · 실행판 · 같은 기판의 다른 게임
   · 기술집: 본관 홀이 쓰는 것과 같은 조각(moves/index.js + moves/<게임>.js, tools/sfmoves.py 가 StrategyWiki 에서 만든 것)을 그대로 읽는다
     (캐릭터 고르기 · 이름·입력 찾기 · 입력 표기 설명 · 출처 CC BY-SA 3.0)
   방 페이지(sf.html)가 home_room.js 다음에 부른다. 전역: GarouDetail.open(원제, "info"|"moves") */
(() => {
  "use strict";
  const $ = s => document.querySelector(s);
  const YEARS = window.GAROU_YEARS || [];
  const BOARDS = window.GAROU_BOARDS || {};
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  const ALL = YEARS.flatMap(Y => Y.games.map(g => ({g, Y})));
  const byEn = en => ALL.find(x => x.g.en === en);
  const mvKey = g => g.mv || g.en;

  const LEGEND = "방향: ↑↓←→ ↖↗↙↘ (캐릭터가 오른쪽을 볼 때 → 가 앞) · ↓↘→ 는 아래·아래앞·앞으로 한 번에(파워 웨이브 같은 장풍) · →↓↘ 는 승룡 · A B C D 는 네오지오 버튼(A·B 약 펀치·킥, C·D 강 펀치·킥) · A 또는 C 는 둘 중 하나 · (근접) 붙었을 때 · (공중) 점프 중 · ★ 브레이크 가능 · ◆ 페이크 가능(시티 오브 더 울브즈 위키 표기) · 이름은 위키의 영어 표기 그대로, 분류는 우리말로 옮겼습니다."

  /* ---- 기술집 조각: 본관 홀(index.html)과 같은 파일 ---- */
  const MV = {}, wait = {};
  let idx = window.ARCADE_MOVES_INDEX || null, idxWait = null;
  window.ARCADE_MOVES_ADD = window.ARCADE_MOVES_ADD || ((en, g) => { MV[en] = g; });
  const prevAdd = window.ARCADE_MOVES_ADD;
  window.ARCADE_MOVES_ADD = (en, g) => { MV[en] = g; if (prevAdd !== window.ARCADE_MOVES_ADD) try { prevAdd(en, g); } catch (e) {} };
  const script = (src, ok, bad) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = bad; document.head.appendChild(s); };
  function loadIndex(cb){
    if (idx) return cb();
    if (idxWait) return void idxWait.push(cb);
    idxWait = [cb];
    const done = () => { idx = Object.assign({}, window.ARCADE_MOVES_INDEX || {}, window.FF_MOVES_INDEX || {}); const w = idxWait; idxWait = null; w.forEach(c => c()); };
    // 본관 홀의 색인(moves/index.js — 아랑 8편)에 이 방이 더한 색인(moves/ff_index.js — 새 4편)을 합친다
    script("moves/index.js", () => script("moves/ff_index.js", done, done), () => script("moves/ff_index.js", done, done));
  }
  function loadMoves(key, cb){
    loadIndex(() => {
      const f = idx && idx[key];
      if (!f || MV[key]) return cb(MV[key] || null);
      if (wait[key]) return void wait[key].push(cb);
      wait[key] = [cb];
      script(f, () => { const w = wait[key]; delete wait[key]; w.forEach(c => c(MV[key] || null)); }, () => { const w = wait[key]; delete wait[key]; w.forEach(c => c(null)); });
    });
  }

  /* ---- 화면 ---- */
  const css = `
#gd{position:fixed;inset:0;z-index:2147481000;display:none;align-items:center;justify-content:center;background:rgba(8,5,12,.82);font-family:"Noto Sans KR","Malgun Gothic",sans-serif;color:#f3ead7}
#gd.show{display:flex}
#gd .bx{width:min(860px,96vw);max-height:92vh;display:flex;flex-direction:column;background:#17111f;border:1px solid #5b4670;border-radius:16px;box-shadow:0 30px 80px #000a;overflow:hidden}
#gd header{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid #35283f;background:linear-gradient(#2a1520,#1c1018)}
#gd header h2{margin:0;font-size:18px;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#ffe9a8}
#gd header small{display:block;font-size:11px;color:#c9a8b4;font-weight:400}
#gd .tab{appearance:none;border:1px solid #5b4670;background:#241a2e;color:#f3ead7;border-radius:999px;padding:6px 14px;font:700 13px inherit;font-family:inherit;cursor:pointer}
#gd .tab.on{background:#ffc14d;color:#2a1600;border-color:#ffc14d}
#gd .x{appearance:none;border:1px solid #6d5a7c;background:#241a2e;color:#f3ead7;border-radius:9px;padding:6px 12px;font:700 14px inherit;cursor:pointer}
#gd .body{padding:14px 18px;overflow:auto;font-size:14px;line-height:1.65}
#gd h3{margin:16px 0 6px;font-size:13px;letter-spacing:2px;color:#ff9f8a}
#gd h3:first-child{margin-top:0}
#gd ul{margin:4px 0;padding-left:20px}#gd li{margin:2px 0}
#gd .chip{display:inline-block;padding:2px 9px;border-radius:999px;background:#35283f;color:#e7dcff;font-size:12px;margin:0 6px 4px 0}
#gd .pics{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:10px}
#gd .pics figure{margin:0;max-width:240px}
#gd .pics img{width:100%;max-height:150px;object-fit:contain;background:#0d0912;border:1px solid #4b3b5e;border-radius:8px}
#gd .pics figcaption{font-size:11px;color:#bfb1cf;margin-top:3px;line-height:1.4}
#gd .pics small{color:#8d7c63}
#gd .chip.kind{background:#5a2a1a;color:#ffd9a8}
#gd .chip.run{background:#123d22;color:#7ff0a6}
#gd .brd{padding:10px 12px;border-radius:10px;background:#0d0912;border:1px solid #4b3b5e}
#gd .brd b{color:#ffd27a}
#gd select,#gd input{background:#0d0912;color:#fff;border:1px solid #6b4f8f;border-radius:8px;padding:7px 10px;font:600 14px inherit;font-family:inherit}
#gd .bar{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px}
#gd .bar input{flex:1;min-width:130px}
#gd .mv{display:grid;grid-template-columns:minmax(120px,1fr) minmax(130px,1.3fr);gap:2px 12px;padding:5px 4px;border-bottom:1px solid #2a2033;align-items:baseline}
#gd .mv b{font-size:14px}#gd .mv code{font:700 13px "Malgun Gothic",monospace;color:#9fe3ff}#gd .mv small{grid-column:1/-1;color:#b8a8c8;font-size:12px}
#gd .g{margin:12px 0 2px;font-size:12px;letter-spacing:2px;color:#ff9f8a}
#gd .lg{font-size:12px;color:#bfb1cf;line-height:1.6;margin:8px 0}
#gd .ft{font-size:12px;color:#9c8bb3;margin-top:8px}#gd .ft a{color:#ffc98a}
#gd .none{padding:24px;text-align:center;color:#b8a8c8}
#gn{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}
#gn button{appearance:none;border:1px solid #6d5a7c;background:#241a2e;color:#ffe9a8;border-radius:9px;padding:6px 11px;font:700 13px "Noto Sans KR",sans-serif;cursor:pointer}
#gn button:hover{background:#35264a}
@media (max-width:600px){#gd .mv{grid-template-columns:1fr}}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  document.body.insertAdjacentHTML("beforeend", `<div id="gd" role="dialog" aria-modal="true"><div class="bx"><header><h2 id="gdT"></h2><button class="tab" data-t="info">자세히</button><button class="tab" data-t="moves">기술집</button><button class="x" id="gdX" aria-label="닫기">✕</button></header><div class="body" id="gdB"></div></div></div>`);
  const ov = $("#gd"), body = $("#gdB");
  let cur = null, tab = "info", ci = 0;

  const KIND = {main: "본편", rev: "개정판", side: "외전", port: "이식", col: "합본"};
  // 칸의 상자·화면(방의 GAROU_COVERS)과 기종 사진(다른 방·이 방의 img/ 사진 — 출처는 museum_photos.js)을 「자세히」 맨 위에
  const PLAT = {"메가드라이브": "garou/md.jpg", "슈퍼 패미컴": "garou/sfc.jpg", "PC엔진 CD-ROM²": "garou/pce-cd.jpg", "게임보이": "gb/dmg.jpg", "게임 기어": "vf/game-gear.jpg", "메가 CD": "garou/segacd.jpg", "세가 새턴": "saturn/jp-mk1.jpg", "PS1": "ps1/scph1000.jpg", "드림캐스트": "dc/set.jpg", "PS2": "ps2/fat-set.jpg", "Xbox 360": "x360/pro.jpg"};
  const platOf = g => PLAT[g.plat] || ({hng: "samsho/hng64.jpg", ngpc: "samsho/ngpc.jpg", mvs: "neogeo/mvs-slot.jpg", aes: "neogeo/aes-set.jpg", cd: "ngcd/front.jpg"})[g.bd] || "";
  function pics(g){
    const cov = (window.GAROU_COVERS || {})[g.en], ph = platOf(g), room = ph.split("/")[0], f = ph.split("/")[1];
    const P = ph && ((window.MUSEUM_PHOTOS || {})[room] || {})[f];
    const cr = P && window.ROOM_M ? window.ROOM_M.cr(ph) : "";
    return `<div class="pics">${cov ? `<figure><img src="${esc(cov)}" alt="${esc(g.ko)}" referrerpolicy="no-referrer"><figcaption>${esc(g.ko)} — 상자·화면</figcaption></figure>` : ""}${P ? `<figure><img src="img/${esc(ph)}" alt="${esc(g.plat || g.bd)}"><figcaption>${esc(g.plat || (BOARDS[g.bd] || {}).short || "")}<br><small>${cr}</small></figcaption></figure>` : ""}</div>`;
  }
  const chips = g => [`<span class="chip kind">${KIND[g.kind] || ""}</span>`, `<span class="chip">${esc(BOARDS[g.bd] ? BOARDS[g.bd].short : g.bd)}</span>`, (g.ia || (g.more && g.more.length)) ? `<span class="chip run">브라우저에서 바로 실행</span>` : ""].join("");
  function info(){
    const {g, Y} = cur, B = BOARDS[g.bd];
    const same = ALL.filter(x => x.g.bd === g.bd && x.g.en !== g.en);
    const runs = [...(g.ia ? [{lab: "네오지오 오락실 원판", via: "archive.org"}] : []), ...(g.more || []).map(o => ({lab: o.lab, via: o.k === "vz" ? "vizzed" : o.k === "x68k" ? "WebX68k" : "archive.org"}))];
    body.innerHTML = `${pics(g)}<div>${chips(g)}<span class="chip">${esc(g.day || Y.year)}</span><span class="chip">${esc(g.maker)}</span>${g.plat ? `<span class="chip">${esc(g.plat)}</span>` : ""}</div>
      <p>${esc(g.memo)}</p>
      <h3>기판 · 기종</h3><div class="brd"><b>${esc(B ? B.name : g.bd)}</b> — ${esc(g.board || (B && B.note) || "")}${B ? `<br><small style="color:#b8a8c8">${esc(B.years)} · ${B.spec.slice(0, 3).map(([k, v]) => esc(k) + " " + esc(v)).join(" · ")}</small>` : ""}</div>
      ${g.news && g.news.length ? `<h3>바뀐 점</h3><ul>${g.news.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
      ${g.ports && g.ports.length ? `<h3>가정용 이식판 · 다시 나온 곳</h3><ul>${g.ports.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
      ${g.src ? `<p style="font-size:12px;color:#9c8bb3">출처: ${esc(g.src)}</p>` : ""}
      <h3>이 방에서 하는 법</h3>${runs.length ? `<ul>${runs.map(r => `<li>${esc(r.lab)} <small style="color:#9c8bb3">(${r.via} · 방의 「▶ 실행하기」 · G 키)</small></li>`).join("")}</ul>` : `<p style="color:#b8a8c8">브라우저 실행판이 없는 판입니다 — 영상(유튜브)과 상자 그림으로 봅니다. 위의 「실행판 없음」 이유: 오락실 원판 롬이 없거나, 에뮬레이터가 없는 현세대 기종이거나, 용량이 300MB 를 넘는 판입니다.</p>`}
      ${same.length ? `<h3>같은 기판의 다른 게임 (${esc(B ? B.short : "")})</h3><p style="color:#bfb1cf;font-size:13px">${same.map(x => `<span class="chip">${esc(x.g.ko)} · ${esc(x.Y.year)}</span>`).join("")}</p>` : ""}`;
  }
  function moves(){
    const {g} = cur;
    loadIndex(() => {
      const keys = Object.keys(idx || {}).filter(k => /Fatal Fury|Real Bout|Garou/.test(k));
      const want = keys.includes(mvKey(g)) ? mvKey(g) : "";
      const key = $("#gdG") ? $("#gdG").value : want || keys[0];
      body.innerHTML = `<div class="bar"><select id="gdG" aria-label="게임">${keys.map(k => {
        const hit = ALL.find(x => mvKey(x.g) === k);
        return `<option value="${esc(k)}"${k === (want || keys[0]) ? " selected" : ""}>${esc(hit ? hit.g.ko + " — " + k : k)}</option>`; }).join("")}</select><select id="gdC" aria-label="캐릭터"></select><input id="gdQ" type="search" placeholder="기술 이름·입력 찾기"></div>
        <div id="gdM"><div class="none">불러오는 중…</div></div>`;
      const render = () => {
        const k = $("#gdG").value;
        loadMoves(k, D => {
          if (!D || !D.chars || !D.chars.length){ $("#gdM").innerHTML = `<div class="none">이 편의 기술집은 아직 없어요.</div>`; $("#gdC").innerHTML = ""; return; }
          const sel = $("#gdC");
          if (sel.dataset.k !== k){ sel.innerHTML = D.chars.map((c, i) => `<option value="${i}">${esc(c.n)}</option>`).join(""); sel.dataset.k = k; ci = 0; }
          const c = D.chars[Math.min(+sel.value || 0, D.chars.length - 1)], q = $("#gdQ").value.trim().toLowerCase();
          let h = "", last = "";
          for (const m of c.m){
            if (q && !(m[1] + " " + m[2] + " " + m[3]).toLowerCase().includes(q)) continue;
            if (m[0] !== last){ h += `<div class="g">${esc(m[0])}</div>`; last = m[0]; }
            h += `<div class="mv"><b>${esc(m[1])}</b><code>${esc(m[2])}</code>${m[3] ? `<small>${esc(m[3])}</small>` : ""}</div>`;
          }
          $("#gdM").innerHTML = (h || `<div class="none">찾는 기술이 없어요.</div>`) + `<div class="lg">${esc(LEGEND)}</div><div class="ft">${D.chars.length}명 · ${D.chars.reduce((a, x) => a + x.m.length, 0)}개 기술 · 출처 <a href="${esc(D.url)}" target="_blank" rel="noopener">${esc(D.src)}</a> (CC BY-SA 3.0) · 같은 데이터를 본관 홀의 기술집도 씁니다</div>`;
        });
      };
      $("#gdG").onchange = () => { $("#gdC").dataset.k = ""; render(); };
      $("#gdC").onchange = render; $("#gdQ").oninput = render;
      render();
    });
  }
  function show(t){
    tab = t; ov.querySelectorAll(".tab").forEach(b => b.classList.toggle("on", b.dataset.t === t));
    $("#gdT").innerHTML = `${esc(cur.g.ko)}<small>${esc(cur.g.en)} · ${esc(cur.Y.year)}년 · ${esc(cur.g.maker)}</small>`;
    if (t === "info") info(); else moves();
    body.scrollTop = 0;
  }
  function open(en, t){
    const hit = byEn(en) || ALL[0]; cur = hit;
    ov.classList.add("show"); show(t || "info");
    $("#gdX").focus();
  }
  const close = () => ov.classList.remove("show");
  ov.addEventListener("click", e => { if (e.target === ov) close(); });
  $("#gdX").onclick = close;
  ov.querySelectorAll(".tab").forEach(b => b.onclick = () => show(b.dataset.t));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && ov.classList.contains("show")){ e.stopPropagation(); close(); } }, true);

  /* ---- 쪽지 아래 단추: 칸을 고를 때마다 새로 ---- */
  const note = $("#note");
  const nav = document.createElement("div"); nav.id = "gn";
  nav.innerHTML = `<button type="button" id="gnI">자세히 ▸</button><button type="button" id="gnM">기술집 ▸</button>`;
  if (note) note.appendChild(nav);
  let curEn = "";
  const sync = () => {
    const t = ($("#nEn") || {}).textContent || "", en = t.split(" · ")[0];
    const hit = byEn(en); if (!hit) return;
    curEn = en;
    const key = mvKey(hit.g);
    loadIndex(() => { if (curEn === en) $("#gnM").style.display = idx && idx[key] ? "" : "none"; });
  };
  if ($("#nEn")) new MutationObserver(sync).observe($("#nEn"), {childList: true, characterData: true, subtree: true});
  $("#gnI").onclick = e => { e.stopPropagation(); open(curEn, "info"); };
  $("#gnM").onclick = e => { e.stopPropagation(); open(curEn, "moves"); };
  sync();
  window.GarouDetail = {open, close};
})();
