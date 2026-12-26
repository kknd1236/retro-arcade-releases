/* 울티마 시리즈 방 — 쪽지(note) 아래 「자세히」 창 (아랑전설 방 garou_detail.js 에서 기술집을 뺀 꼴)
   · 칸을 고르면 쪽지 아래에 「자세히 ▸」 단추가 붙는다
   · 자세히: 칸의 상자·화면과 기종 사진 · 구분·날짜·회사·기종 · 그 판의 설명 · 바뀐 점 · 이식판·다시 나온 곳 · 실행판 · 같은 기종의 다른 울티마
   방 페이지(ultima.html)가 home_room.js 다음에 부른다. 전역: UltimaDetail.open(원제) */
(() => {
  "use strict";
  const $ = s => document.querySelector(s);
  const YEARS = window.ULTIMA_YEARS || [], EX = window.ULTIMA_EXTRA || {};
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  const ALL = YEARS.flatMap(Y => Y.games.map(g => ({g, Y})));
  const byEn = en => ALL.find(x => x.g.en === en);
  const KIND = {main: "본편", rev: "개정판·확장", side: "외전", port: "이식", col: "합본"};
  const platKey = p => String(p || "").split(/ · |·|,/)[0].trim();

  const css = `
#ud{position:fixed;inset:0;z-index:2147481000;display:none;align-items:center;justify-content:center;background:rgba(8,6,4,.82);font-family:"Noto Sans KR","Malgun Gothic",sans-serif;color:#f3ead7}
#ud.show{display:flex}
#ud .bx{width:min(860px,96vw);max-height:92vh;display:flex;flex-direction:column;background:#17120b;border:1px solid #7a5f2e;border-radius:16px;box-shadow:0 30px 80px #000a;overflow:hidden}
#ud header{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid #3d2f18;background:linear-gradient(#2a1f10,#1a130a)}
#ud header h2{margin:0;font-size:18px;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#ffe9a8}
#ud header small{display:block;font-size:11px;color:#c9b48a;font-weight:400}
#ud .x{appearance:none;border:1px solid #7a5f2e;background:#2a1f10;color:#f3ead7;border-radius:9px;padding:6px 12px;font:700 14px inherit;cursor:pointer}
#ud .body{padding:14px 18px;overflow:auto;font-size:14px;line-height:1.65}
#ud h3{margin:16px 0 6px;font-size:13px;letter-spacing:2px;color:#e8c766}
#ud ul{margin:4px 0;padding-left:20px}#ud li{margin:2px 0}
#ud .chip{display:inline-block;padding:2px 9px;border-radius:999px;background:#3d2f18;color:#f1e2bd;font-size:12px;margin:0 6px 4px 0}
#ud .chip.kind{background:#5a2a1a;color:#ffd9a8}#ud .chip.run{background:#123d22;color:#7ff0a6}
#ud .pics{display:flex;gap:12px;flex-wrap:wrap;margin-bottom:10px}
#ud .pics figure{margin:0;max-width:240px}
#ud .pics img{width:100%;max-height:150px;object-fit:contain;background:#0d0a06;border:1px solid #5a4520;border-radius:8px}
#ud .pics figcaption{font-size:11px;color:#c9b48a;margin-top:3px;line-height:1.4}#ud .pics small{color:#8d7c63}
#ud .brd{padding:10px 12px;border-radius:10px;background:#0d0a06;border:1px solid #5a4520}#ud .brd b{color:#ffd27a}
#un{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}
#un button{appearance:none;border:1px solid #7a5f2e;background:#2a1f10;color:#ffe9a8;border-radius:9px;padding:6px 11px;font:700 13px "Noto Sans KR",sans-serif;cursor:pointer}
#un button:hover{background:#3d2f18}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  document.body.insertAdjacentHTML("beforeend", `<div id="ud" role="dialog" aria-modal="true"><div class="bx"><header><h2 id="udT"></h2><button class="x" id="udX" aria-label="닫기">✕</button></header><div class="body" id="udB"></div></div></div>`);
  const ov = $("#ud"), body = $("#udB");

  function pics(g){
    const cov = (window.ULTIMA_COVERS || {})[g.en], ph = (EX.platPh || {})[platKey(g.plat)] || "", room = ph.split("/")[0], f = ph.split("/")[1];
    const P = ph && ((window.MUSEUM_PHOTOS || {})[room] || {})[f];
    const cr = P && window.ROOM_M ? window.ROOM_M.cr(ph) : "";
    return `<div class="pics">${cov ? `<figure><img src="${esc(cov)}" alt="${esc(g.ko)}" referrerpolicy="no-referrer"><figcaption>${esc(g.ko)} — 상자·화면</figcaption></figure>` : ""}${P ? `<figure><img src="img/${esc(ph)}" alt="${esc(g.plat)}"><figcaption>${esc(platKey(g.plat))}<br><small>${cr}</small></figcaption></figure>` : ""}</div>`;
  }
  function open(en){
    const hit = byEn(en) || ALL[0]; if (!hit) return;
    const {g, Y} = hit;
    const pk = platKey(g.plat), same = ALL.filter(x => platKey(x.g.plat) === pk && x.g.en !== g.en);
    const runs = (g.more && g.more.length ? g.more : g.ia ? [{lab: "원판", id: g.ia}] : []).map(o => ({lab: o.lab || o.id, via: o.k === "vz" ? "vizzed" : "archive.org"}));
    $("#udT").innerHTML = `${esc(g.ko)}<small>${esc(g.en)} · ${esc(Y.year)}년 · ${esc(g.maker)}</small>`;
    body.innerHTML = `${pics(g)}<div><span class="chip kind">${KIND[g.kind] || ""}</span>${runs.length ? `<span class="chip run">브라우저에서 바로 실행</span>` : ""}<span class="chip">${esc(g.day || Y.year)}</span><span class="chip">${esc(g.maker)}</span>${g.plat ? `<span class="chip">${esc(g.plat)}</span>` : ""}</div>
      <p>${esc(g.memo)}</p>
      ${g.board ? `<h3>기종</h3><div class="brd"><b>${esc(g.plat || "")}</b> — ${esc(g.board)}</div>` : ""}
      ${g.news && g.news.length ? `<h3>바뀐 점 · 이야깃거리</h3><ul>${g.news.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
      ${g.ports && g.ports.length ? `<h3>이식판 · 다시 나온 곳</h3><ul>${g.ports.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
      ${g.src ? `<p style="font-size:12px;color:#9c8b6b">출처: ${esc(g.src)}</p>` : ""}
      <h3>이 방에서 하는 법</h3>${runs.length ? `<ul>${runs.map(r => `<li>${esc(r.lab)} <small style="color:#9c8b6b">(${r.via} · 방의 「▶ 실행하기」 · G 키)</small></li>`).join("")}</ul>` : `<p style="color:#c9b48a">브라우저에서 돌릴 수 있는 판을 찾지 못했습니다(인터넷 아카이브에 없거나 빌려 보기 전용) — 영상과 상자 그림으로 봅니다.</p>`}
      ${same.length ? `<h3>같은 기종의 다른 울티마 (${esc(pk)})</h3><p style="font-size:13px">${same.map(x => `<span class="chip">${esc(x.g.ko)} · ${esc(x.Y.year)}</span>`).join("")}</p>` : ""}`;
    ov.classList.add("show"); body.scrollTop = 0; $("#udX").focus();
  }
  const close = () => ov.classList.remove("show");
  ov.addEventListener("click", e => { if (e.target === ov) close(); });
  $("#udX").onclick = close;
  document.addEventListener("keydown", e => { if (e.key === "Escape" && ov.classList.contains("show")){ e.stopPropagation(); close(); } }, true);

  const note = $("#note");
  const nav = document.createElement("div"); nav.id = "un";
  nav.innerHTML = `<button type="button" id="unI">자세히 ▸</button>`;
  if (note) note.appendChild(nav);
  let curEn = "";
  const sync = () => { const t = ($("#nEn") || {}).textContent || "", en = t.split(" · ")[0]; if (byEn(en)) curEn = en; };
  if ($("#nEn")) new MutationObserver(sync).observe($("#nEn"), {childList: true, characterData: true, subtree: true});
  $("#unI").onclick = e => { e.stopPropagation(); open(curEn); };
  sync();
  window.UltimaDetail = {open, close};
})();
