/* 킹 오브 파이터즈 방 — 쪽지(note) 아래 「자세히」 와 기술집 창
   · 칸을 고르면 쪽지 아래에 「자세히 ▸」 「기술집 ▸」 단추가 붙는다(해당 편에 기술집이 있을 때만 기술집)
   · 자세히: 기판(오락실 기판 이름과 그 판에서 달라진 점) · 바뀐 점 · 가정용 이식판 · 실행판 · 같은 기판의 다른 게임
   · 기술집: 본관 홀이 쓰는 것과 같은 조각(moves/index.js + moves/<게임>.js, tools/sfmoves.py 가 StrategyWiki 에서 만든 것)을 그대로 읽는다
     (캐릭터 고르기 · 이름·입력 찾기 · 입력 표기 설명 · 출처 CC BY-SA 3.0)
   방 페이지(sf.html)가 home_room.js 다음에 부른다. 전역: KOFDetail.open(원제, "info"|"moves") */
(() => {
  "use strict";
  const $ = s => document.querySelector(s);
  const YEARS = window.KOF_YEARS || [];
  const BOARDS = window.KOF_BOARDS || {};
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  const ALL = YEARS.flatMap(Y => Y.games.map(g => ({g, Y})));
  const byEn = en => ALL.find(x => x.g.en === en);
  const mvKey = g => g.mv || g.en;

  const LEGEND = "방향: ↑↓←→ ↖↗↙↘ (캐릭터가 오른쪽을 볼 때 → 가 앞) · ↓↘→ 는 아래·아래앞·앞(파동) · →↓↘ 는 승룡 · A B C D 버튼(A 약손 B 약발 C 강손 D 강발) · 「A/C」 는 A 또는 C · 「MAX」 는 게이지가 가득 찼을 때 · 이름과 입력은 위키에 적힌 영문·일본어 로마자 그대로";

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
    // 본관 홀과 같은 색인 + 이 방이 따로 더한 편(moves/kof_index.js — 공유 색인을 건드리지 않으려고 따로 둠)
    const fin = () => { const w = idxWait; idxWait = null; w.forEach(c => c()); };
    script("moves/index.js", () => { idx = Object.assign({}, window.ARCADE_MOVES_INDEX || {}); script("moves/kof_index.js", () => { Object.assign(idx, window.KOF_MOVES_INDEX || {}); fin(); }, fin); },
      () => { idx = {}; script("moves/kof_index.js", () => { Object.assign(idx, window.KOF_MOVES_INDEX || {}); fin(); }, fin); });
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
#kofd{position:fixed;inset:0;z-index:2147481000;display:none;align-items:center;justify-content:center;background:rgba(8,5,12,.82);font-family:"Noto Sans KR","Malgun Gothic",sans-serif;color:#f3ead7}
#kofd.show{display:flex}
#kofd .bx{width:min(860px,96vw);max-height:92vh;display:flex;flex-direction:column;background:#17111f;border:1px solid #5b4670;border-radius:16px;box-shadow:0 30px 80px #000a;overflow:hidden}
#kofd header{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid #35283f;background:linear-gradient(#2a1520,#1c1018)}
#kofd header h2{margin:0;font-size:18px;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#ffe9a8}
#kofd header small{display:block;font-size:11px;color:#c9a8b4;font-weight:400}
#kofd .tab{appearance:none;border:1px solid #5b4670;background:#241a2e;color:#f3ead7;border-radius:999px;padding:6px 14px;font:700 13px inherit;font-family:inherit;cursor:pointer}
#kofd .tab.on{background:#ffc14d;color:#2a1600;border-color:#ffc14d}
#kofd .x{appearance:none;border:1px solid #6d5a7c;background:#241a2e;color:#f3ead7;border-radius:9px;padding:6px 12px;font:700 14px inherit;cursor:pointer}
#kofd .body{padding:14px 18px;overflow:auto;font-size:14px;line-height:1.65}
#kofd h3{margin:16px 0 6px;font-size:13px;letter-spacing:2px;color:#ff9f8a}
#kofd h3:first-child{margin-top:0}
#kofd ul{margin:4px 0;padding-left:20px}#kofd li{margin:2px 0}
#kofd .chip{display:inline-block;padding:2px 9px;border-radius:999px;background:#35283f;color:#e7dcff;font-size:12px;margin:0 6px 4px 0}
#kofd .chip.run{background:#123d22;color:#7ff0a6}
#kofd .brd{padding:10px 12px;border-radius:10px;background:#0d0912;border:1px solid #4b3b5e}
#kofd .brd b{color:#ffd27a}
#kofd select,#kofd input{background:#0d0912;color:#fff;border:1px solid #6b4f8f;border-radius:8px;padding:7px 10px;font:600 14px inherit;font-family:inherit}
#kofd .bar{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px}
#kofd .bar input{flex:1;min-width:130px}
#kofd .mv{display:grid;grid-template-columns:minmax(120px,1fr) minmax(130px,1.3fr);gap:2px 12px;padding:5px 4px;border-bottom:1px solid #2a2033;align-items:baseline}
#kofd .mv b{font-size:14px}#kofd .mv code{font:700 13px "Malgun Gothic",monospace;color:#9fe3ff}#kofd .mv small{grid-column:1/-1;color:#b8a8c8;font-size:12px}
#kofd .g{margin:12px 0 2px;font-size:12px;letter-spacing:2px;color:#ff9f8a}
#kofd .lg{font-size:12px;color:#bfb1cf;line-height:1.6;margin:8px 0}
#kofd .ft{font-size:12px;color:#9c8bb3;margin-top:8px}#kofd .ft a{color:#ffc98a}
#kofd .none{padding:24px;text-align:center;color:#b8a8c8}
#kofn{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}
#kofn button{appearance:none;border:1px solid #6d5a7c;background:#241a2e;color:#ffe9a8;border-radius:9px;padding:6px 11px;font:700 13px "Noto Sans KR",sans-serif;cursor:pointer}
#kofn button:hover{background:#35264a}
@media (max-width:600px){#kofd .mv{grid-template-columns:1fr}}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  document.body.insertAdjacentHTML("beforeend", `<div id="kofd" role="dialog" aria-modal="true"><div class="bx"><header><h2 id="kofdT"></h2><button class="tab" data-t="info">자세히</button><button class="tab" data-t="moves">기술집</button><button class="x" id="kofdX" aria-label="닫기">✕</button></header><div class="body" id="kofdB"></div></div></div>`);
  const ov = $("#kofd"), body = $("#kofdB");
  let cur = null, tab = "info", ci = 0;

  const chips = g => [`<span class="chip">${esc(BOARDS[g.media] ? BOARDS[g.media].short : g.media)}</span>`, (g.ia || (g.more && g.more.length)) ? `<span class="chip run">브라우저에서 바로 실행</span>` : ""].join("");
  function info(){
    const {g, Y} = cur, B = BOARDS[g.media];
    const same = ALL.filter(x => x.g.media === g.media && x.g.en !== g.en);
    const runs = [...(g.ia ? [{lab: "아케이드 원판", via: "archive.org"}] : []), ...(g.more || []).map(o => ({lab: o.lab, via: o.k === "vz" ? "vizzed" : o.k === "x68k" ? "WebX68k" : "archive.org"}))];
    body.innerHTML = `<div>${chips(g)}<span class="chip">${esc(g.day || Y.year)}</span><span class="chip">${esc(g.maker)}</span></div>
      <p>${esc(g.memo)}</p>
      <h3>오락실 기판</h3><div class="brd"><b>${esc(B ? B.name : g.media)}</b> — ${esc(g.board || (B && B.note) || "")}${B ? `<br><small style="color:#b8a8c8">${esc(B.years)} · ${B.spec.slice(0, 3).map(([k, v]) => esc(k) + " " + esc(v)).join(" · ")}</small>` : ""}</div>
      ${g.news && g.news.length ? `<h3>바뀐 점</h3><ul>${g.news.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
      ${g.ports && g.ports.length ? `<h3>가정용 이식판 · 다시 나온 곳</h3><ul>${g.ports.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
      <h3>이 방에서 하는 법</h3>${runs.length ? `<ul>${runs.map(r => `<li>${esc(r.lab)} <small style="color:#9c8bb3">(${r.via} · 방의 「▶ 실행하기」 · G 키)</small></li>`).join("")}</ul>` : `<p style="color:#b8a8c8">브라우저 실행판이 없는 판입니다 — 영상(유튜브)과 상자 그림으로 봅니다. 위의 「실행판 없음」 이유: 오락실 원판 롬이 없거나, 에뮬레이터가 없는 현세대 기종이거나, 용량이 300MB 를 넘는 판입니다.</p>`}
      ${same.length ? `<h3>같은 기판의 다른 게임 (${esc(B ? B.short : "")})</h3><p style="color:#bfb1cf;font-size:13px">${same.map(x => `<span class="chip">${esc(x.g.ko)} · ${esc(x.Y.year)}</span>`).join("")}</p>` : ""}`;
  }
  function moves(){
    const {g} = cur;
    loadIndex(() => {
      const keys = Object.keys(idx || {}).filter(k => /King of Fighters|KOF/.test(k));
      const want = keys.includes(mvKey(g)) ? mvKey(g) : "";
      const key = $("#kofdG") ? $("#kofdG").value : want || keys[0];
      body.innerHTML = `<div class="bar"><select id="kofdG" aria-label="게임">${keys.map(k => {
        const hit = ALL.find(x => mvKey(x.g) === k);
        return `<option value="${esc(k)}"${k === (want || keys[0]) ? " selected" : ""}>${esc(hit ? hit.g.ko + " — " + k : k)}</option>`; }).join("")}</select><select id="kofdC" aria-label="캐릭터"></select><input id="kofdQ" type="search" placeholder="기술 이름·입력 찾기"></div>
        <div id="kofdM"><div class="none">불러오는 중…</div></div>`;
      const render = () => {
        const k = $("#kofdG").value;
        loadMoves(k, D => {
          if (!D || !D.chars || !D.chars.length){ $("#kofdM").innerHTML = `<div class="none">이 편의 기술집은 아직 없어요.</div>`; $("#kofdC").innerHTML = ""; return; }
          const sel = $("#kofdC");
          if (sel.dataset.k !== k){ sel.innerHTML = D.chars.map((c, i) => `<option value="${i}">${esc(c.n)}</option>`).join(""); sel.dataset.k = k; ci = 0; }
          const c = D.chars[Math.min(+sel.value || 0, D.chars.length - 1)], q = $("#kofdQ").value.trim().toLowerCase();
          let h = "", last = "";
          for (const m of c.m){
            if (q && !(m[1] + " " + m[2] + " " + m[3]).toLowerCase().includes(q)) continue;
            if (m[0] !== last){ h += `<div class="g">${esc(m[0])}</div>`; last = m[0]; }
            h += `<div class="mv"><b>${esc(m[1])}</b><code>${esc(m[2])}</code>${m[3] ? `<small>${esc(m[3])}</small>` : ""}</div>`;
          }
          $("#kofdM").innerHTML = (h || `<div class="none">찾는 기술이 없어요.</div>`) + `<div class="lg">${esc(LEGEND)}</div><div class="ft">${D.chars.length}명 · ${D.chars.reduce((a, x) => a + x.m.length, 0)}개 기술 · 출처 <a href="${esc(D.url)}" target="_blank" rel="noopener">${esc(D.src)}</a> (CC BY-SA 3.0) · 같은 데이터를 본관 홀의 기술집도 씁니다</div>`;
        });
      };
      $("#kofdG").onchange = () => { $("#kofdC").dataset.k = ""; render(); };
      $("#kofdC").onchange = render; $("#kofdQ").oninput = render;
      render();
    });
  }
  function show(t){
    tab = t; ov.querySelectorAll(".tab").forEach(b => b.classList.toggle("on", b.dataset.t === t));
    $("#kofdT").innerHTML = `${esc(cur.g.ko)}<small>${esc(cur.g.en)} · ${esc(cur.Y.year)}년 · ${esc(cur.g.maker)}</small>`;
    if (t === "info") info(); else moves();
    body.scrollTop = 0;
  }
  function open(en, t){
    const hit = byEn(en) || ALL[0]; cur = hit;
    ov.classList.add("show"); show(t || "info");
    $("#kofdX").focus();
  }
  const close = () => ov.classList.remove("show");
  ov.addEventListener("click", e => { if (e.target === ov) close(); });
  $("#kofdX").onclick = close;
  ov.querySelectorAll(".tab").forEach(b => b.onclick = () => show(b.dataset.t));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && ov.classList.contains("show")){ e.stopPropagation(); close(); } }, true);

  /* ---- 쪽지 아래 단추: 칸을 고를 때마다 새로 ---- */
  const note = $("#note");
  const nav = document.createElement("div"); nav.id = "kofn";
  nav.innerHTML = `<button type="button" id="kofnI">자세히 ▸</button><button type="button" id="kofnM">기술집 ▸</button>`;
  if (note) note.appendChild(nav);
  let curEn = "";
  const sync = () => {
    const t = ($("#nEn") || {}).textContent || "", en = t.split(" · ")[0];
    const hit = byEn(en); if (!hit) return;
    curEn = en;
    const key = mvKey(hit.g);
    loadIndex(() => { if (curEn === en) $("#kofnM").style.display = idx && idx[key] ? "" : "none"; });
  };
  if ($("#nEn")) new MutationObserver(sync).observe($("#nEn"), {childList: true, characterData: true, subtree: true});
  $("#kofnI").onclick = e => { e.stopPropagation(); open(curEn, "info"); };
  $("#kofnM").onclick = e => { e.stopPropagation(); open(curEn, "moves"); };
  sync();
  window.KOFDetail = {open, close};
})();
