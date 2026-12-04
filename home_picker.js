/* 입구 · 내집 오락실 「크게 보고 고르기」 창 — 진열장(.homeWall)이 서른한 칸이 되며 칸이 작아져, 한눈에 크게 보고 고르는 창을 따로 둔다.
   · 진열장 제목 옆 「▦ 크게 보기」 단추, 입구에서 H 키로 연다. Esc·✕·바깥 누르기로 닫는다.
   · 묶음: 「연대순」(1980·1990·2000·2010년대) / 「만든 곳」(닌텐도·세가·소니·SNK·NEC·마이크로소프트·컴퓨터·그 밖).
     고른 묶음은 이 브라우저에 기억한다. 맨 위에 「최근에 간 방」(진열장·이 창에서 누른 방, 네 곳까지).
   · 칸은 진열장의 링크(이름·해·한 줄 설명·게임기 그림)를 그대로 옮겨 그린다 — 방이 늘면 진열장에 한 줄 넣는 것으로 여기도 생긴다.
   · 키보드: 화살표로 칸 사이를 옮기고 Enter 로 들어간다. Tab 은 창 안에서만 돈다.
   · HomePicker.open({museum: true}) — 같은 창을 「게임기 박물관」 고르기로. 칸을 누르면 sessionStorage["arcade.museum"] = 방 파일 이름 을 적고
     그 방으로 가서(room_nav.js 가 읽는다) 박물관이 바로 열린다. */
(() => {
  "use strict";
  if (window.HomePicker) return;
  const $ = s => document.querySelector(s);
  const LS = {
    get(k, d){ try { const v = localStorage.getItem("arcade.homePick." + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v){ try { localStorage.setItem("arcade.homePick." + k, JSON.stringify(v)); } catch (e) {} }
  };
  // 만든 곳 — 방 머리글자(진열장 링크 class 「…Go」 앞부분) 기준
  const MAKER = [
    ["닌텐도", ["gnw", "nes", "gb", "sfc", "n64", "gbc", "gba", "gc", "nds", "wii", "n3ds"]],
    ["세가", ["sms", "md", "saturn", "dc"]],
    ["소니", ["ps1", "ps2", "psp", "ps3", "vita"]],
    ["NEC · 허드슨", ["pc98", "pce"]],
    ["SNK", ["neogeo", "ngcd"]],
    ["마이크로소프트", ["xbox", "x360"]],
    ["컴퓨터", ["home", "dos", "x68k", "fmt"]],
  ];
  const makerOf = k => (MAKER.find(([, ks]) => ks.includes(k)) || ["그 밖"])[0];
  const decadeOf = y => y < 1990 ? "1980년대" : y < 2000 ? "1990년대" : y < 2010 ? "2000년대" : "2010년대";

  const css = `
#hp{position:fixed;inset:0;z-index:2147482100;display:none;align-items:center;justify-content:center;padding:16px 16px 64px;background:#07050bd9;backdrop-filter:blur(3px)}
#hp.show{display:flex}
#hp .hpBox{width:min(1180px,100%);max-height:100%;display:flex;flex-direction:column;border-radius:14px;border:2px solid #3a2a1c;
  background:linear-gradient(#1b1520,#0d0a12);box-shadow:0 20px 60px #000c;color:#f7efe0;font-family:"Noto Sans KR",system-ui,sans-serif;overflow:hidden}
#hp .hpHead{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:14px 16px 10px;border-bottom:1px solid #ffffff14}
#hp h2{margin:0;font:400 26px/1 "Black Han Sans",sans-serif;color:#fff;text-shadow:0 0 6px #ff4fa0,0 0 16px #ff4fa088}
#hp h2 small{margin-left:8px;font:600 14px "Noto Sans KR",sans-serif;color:#d5c8b4;text-shadow:none}
#hp .hpTabs{display:flex;gap:6px;margin-left:auto}
#hp .hpTabs button,#hp .hpX{border:1px solid #6b4a2c;background:#2a1a0e;color:#f7efe0;border-radius:999px;padding:6px 14px;font:700 13px "Noto Sans KR",sans-serif;cursor:pointer}
#hp .hpTabs button[aria-pressed=true]{background:#e9cf8a;color:#2a1a08;border-color:#e9cf8a}
#hp .hpX{border-radius:10px;padding:6px 12px;font-size:16px}
#hp .hpBody{overflow:auto;padding:4px 16px 18px;overscroll-behavior:contain}
#hp h3{margin:16px 2px 8px;font:700 14px "Noto Sans KR",sans-serif;color:#e9cf8a;letter-spacing:1px;display:flex;align-items:baseline;gap:8px}
#hp h3 small{font-weight:500;color:#9c8b78;letter-spacing:0}
#hp .hpGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:10px}
#hp a{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 8px 10px;border-radius:10px;text-decoration:none;color:inherit;
  background:radial-gradient(70% 50% at 50% 60%,color-mix(in srgb,var(--c,#ffd34d) 18%,transparent),transparent 75%),#ffffff08;border:1px solid #ffffff12;transition:background .15s,transform .15s}
#hp a:hover,#hp a:focus-visible{outline:none;transform:translateY(-2px);border-color:var(--c,#ffd34d);
  background:radial-gradient(70% 50% at 50% 60%,color-mix(in srgb,var(--c,#ffd34d) 38%,transparent),transparent 75%),#ffffff10;box-shadow:0 0 0 2px color-mix(in srgb,var(--c,#ffd34d) 60%,transparent)}
#hp a i{display:block;width:150px;height:74px;filter:drop-shadow(0 4px 3px #000a)}
#hp a i svg,#hp a i img{display:block;width:100%;height:100%;object-fit:contain;object-position:50% 100%}
#hp a b{font:400 17px/1.15 "Black Han Sans",sans-serif;color:#fff;text-align:center}
#hp a small{font:500 13px/1.3 "Noto Sans KR",sans-serif;color:#d5c8b4;text-align:center}
#hp a .hpMu{display:none;font:700 13px "Noto Sans KR",sans-serif;color:#ffe9a8}
#hp[data-mu] a .hpMu{display:block}
#hp a:active{transform:none;filter:brightness(1.15)}
@media (prefers-reduced-motion:reduce){#hp a{transition:none}#hp a:hover,#hp a:focus-visible{transform:none}}
#hp a small em{font:9px "Press Start 2P",monospace;font-style:normal;color:#ffd34d;margin-right:6px}
#hp .hpFoot{padding:8px 16px;border-top:1px solid #ffffff14;font-size:13px;color:#b9a98f}
html.touch #hp .hpFoot{display:none}
@media (max-width:600px){#hp{padding:0 0 60px}#hp .hpBox{border-radius:0;height:100%}#hp .hpGrid{grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px}
  #hp a i{width:118px;height:58px}#hp a b{font-size:15px}#hp h2{font-size:21px}#hp h2 small{display:none}#hp .hpTabs{margin-left:0}}`;

  // 진열장 제목 옆 단추 모양(늘 넣어 둠)
  const wallCss = `.homeWall h3{white-space:nowrap}
.homeWall h3 .hpOpen{margin-left:auto;margin-right:6px;padding:3px 8px;border-radius:6px;border:1px solid #ffffff44;background:#ffffff14;color:#fff;font:700 11px "Noto Sans KR",sans-serif;text-shadow:none;cursor:pointer;white-space:nowrap;align-self:center}
.homeWall h3 .hpOpen:hover,.homeWall h3 .hpOpen:focus-visible{background:#ffffff2a;outline:2px solid #ffd34d}
#homeDock .homeWall h3 .hpOpen{padding:6px 12px;font-size:13px}
html.touch #homeDock .homeWall h3 .hpOpen,html.touch #homeDock .homeWall .hpCont{min-height:44px}
#hp .hpX,#hp .hpTabs button{min-height:40px}
html.touch #hp .hpX,html.touch #hp .hpTabs button{min-height:44px;min-width:44px}
#hp .hpTabs button:focus-visible,#hp .hpX:focus-visible{outline:3px solid #ffd34d;outline-offset:2px}
.homeWall .hpCont{grid-column:1/-1;display:flex;align-items:center;gap:8px;margin:0 2px 6px;padding:5px 10px;border-radius:6px;min-width:0;cursor:pointer;text-align:left;
  border:1px solid color-mix(in srgb,var(--c,#ffd34d) 70%,#fff);background:linear-gradient(90deg,color-mix(in srgb,var(--c,#ffd34d) 38%,#1a1208),#1a1208d9);color:#fff;font:700 12px "Noto Sans KR",sans-serif;box-shadow:0 2px 0 #0008}
.homeWall .hpCont span{color:#ffe9a8;white-space:nowrap}
.homeWall .hpCont b{font:400 15px/1 "Black Han Sans",sans-serif;color:#fff;text-shadow:0 1px 0 #0008;letter-spacing:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
.homeWall .hpCont em{margin-left:auto;font:9px "Press Start 2P",monospace;font-style:normal;color:#ffd34d}
.homeWall .hpCont:hover,.homeWall .hpCont:focus-visible{outline:2px solid #ffd34d;filter:brightness(1.15)}`;
  let box = null, mode = LS.get("mode", "era"), lastFocus = null, mu = false;
  const rooms = () => [...document.querySelectorAll(".homeWall a[href]")].map(a => {
    const k = (a.className.match(/(\w+)Go\b/) || [])[1] || "";
    const y = +((a.querySelector("small em") || {}).textContent || 0);
    return {k, a, y, href: a.getAttribute("href"), name: (a.querySelector("b") || {}).textContent || "", sub: ((a.querySelector("small") || {}).textContent || "").replace(/^\d{4}/, ""), title: a.title,
      c: getComputedStyle(a).getPropertyValue("--c").trim()};
  }).filter(r => r.k).sort((p, q) => p.y - q.y);

  // 진열장 그림을 옮겨 올 때 그라디언트 id 가 겹치지 않게 머리글자를 붙인다
  const art = a => { const i = a.querySelector("i"); return i ? i.innerHTML.replace(/\bid="([^"]+)"/g, 'id="hp-$1"').replace(/url\(#([^)]+)\)/g, "url(#hp-$1)").replace(/href="#([^"]+)"/g, 'href="#hp-$1"') : ""; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  let n = 0;
  const card = r => `<a href="${esc(r.href)}" data-k="${r.k}" title="${esc(r.title)}"${r.c ? ` style="--c:${esc(r.c)}"` : ""}><i>${art(r.a).replace(/hp-/g, "hp" + (n++) + "-")}</i><b>${esc(r.name)}</b><small><em>${r.y}</em>${esc(r.sub)}</small><span class="hpMu">🏛 박물관 보기</span></a>`;

  function render(){
    const R = rooms(), body = box.querySelector(".hpBody");
    let html = "";
    const recent = LS.get("recent", []).map(k => R.find(r => r.k === k)).filter(Boolean).slice(0, 4);
    if (recent.length) html += `<h3>최근에 간 방</h3><div class="hpGrid">${recent.map(card).join("")}</div>`;
    const groups = new Map();
    if (mode === "maker") for (const [m] of MAKER) groups.set(m, []);
    for (const r of R){ const g = mode === "maker" ? makerOf(r.k) : decadeOf(r.y); if (!groups.has(g)) groups.set(g, []); groups.get(g).push(r); }
    for (const [g, rs] of groups) if (rs.length) html += `<h3>${g} <small>${rs.length}곳 · ${rs[0].y}${rs.length > 1 ? "–" + rs[rs.length - 1].y : ""}</small></h3><div class="hpGrid">${rs.map(card).join("")}</div>`;
    body.innerHTML = html;
    box.querySelectorAll(".hpTabs button").forEach(b => b.setAttribute("aria-pressed", b.dataset.m === mode));
    box.querySelector("h2").firstChild.nodeValue = mu ? "게임기 박물관" : "내집 오락실";
    box.querySelector("h2 small").textContent = mu ? `${R.length}관 · 방마다 그 게임기의 역사·광고·상자 그림` : `${R.length}곳`;
    box.setAttribute("aria-label", mu ? "게임기 박물관 — 박물관 고르기" : "내집 오락실 — 방 고르기");
    if (mu) box.dataset.mu = "1"; else delete box.dataset.mu;
    if (mu) body.querySelectorAll("a[href]").forEach(a => { a.setAttribute("href", a.getAttribute("href").split("#")[0]); a.title = a.querySelector("b").textContent + " 박물관으로"; });
  }
  function build(){
    if (box) return;
    const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    box = document.createElement("div"); box.id = "hp"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "내집 오락실 — 방 고르기");
    box.innerHTML = `<div class="hpBox"><div class="hpHead"><h2>내집 오락실<small></small></h2>
      <div class="hpTabs" role="group" aria-label="묶는 방법"><button type="button" data-m="era">연대순</button><button type="button" data-m="maker">만든 곳</button></div>
      <button type="button" class="hpX" aria-label="닫기 (Esc)">✕</button></div>
      <div class="hpBody"></div><div class="hpFoot">화살표 = 칸 옮기기 · Enter = 들어가기 · Esc = 닫기 · 입구에서 H 로 열기</div></div>`;
    document.body.appendChild(box);
    box.addEventListener("click", e => {
      if (e.target === box || e.target.closest(".hpX")) return close();
      const t = e.target.closest(".hpTabs button"); if (t){ mode = t.dataset.m; LS.set("mode", mode); render(); t.focus(); }
    });
    box.addEventListener("keydown", onKey);
  }
  function open(o){
    mu = !!(o && o.museum);
    build(); render();
    lastFocus = document.activeElement;
    box.classList.add("show");
    const first = box.querySelector(".hpBody a"); if (first) first.focus({preventScroll: true});
    box.querySelector(".hpBody").scrollTop = 0;
  }
  function close(){
    if (!box || !box.classList.contains("show")) return false;
    box.classList.remove("show");
    if (lastFocus && lastFocus.focus) try { lastFocus.focus({preventScroll: true}); } catch (e) {}
    return true;
  }
  // 화살표: 같은 줄 옆 칸 / 위아래 줄에서 가로로 가장 가까운 칸
  function onKey(e){
    if (e.key === "Escape"){ e.preventDefault(); e.stopPropagation(); close(); return; }
    if (e.key === "Tab"){   // 창 안에서만 돈다
      const f = [...box.querySelectorAll("button,a[href]")]; const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0){ e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1){ e.preventDefault(); f[0].focus(); }
      return;
    }
    if (!/^Arrow/.test(e.key)) return;
    const cards = [...box.querySelectorAll(".hpBody a")], cur = document.activeElement, i = cards.indexOf(cur);
    e.preventDefault(); e.stopPropagation();
    if (i < 0){ if (cards[0]) cards[0].focus(); return; }
    if (e.key === "ArrowLeft"){ if (i > 0) cards[i - 1].focus(); return; }
    if (e.key === "ArrowRight"){ if (i < cards.length - 1) cards[i + 1].focus(); return; }
    const b = cur.getBoundingClientRect(), cx = b.left + b.width / 2, down = e.key === "ArrowDown";
    let best = null, bd = 1e9;
    for (const c of cards){
      const r = c.getBoundingClientRect();
      if (down ? r.top < b.bottom - 2 : r.bottom > b.top + 2) continue;
      const d = Math.abs(r.top - b.top) * 4 + Math.abs(r.left + r.width / 2 - cx);
      if (d < bd){ bd = d; best = c; }
    }
    if (best){ best.focus(); best.scrollIntoView({block: "nearest"}); }
  }
  // 진열장·이 창에서 누른 방을 「최근에 간 방」으로
  document.addEventListener("click", e => {
    const a = e.target.closest && e.target.closest(".homeWall a[href], #hp a[href]");
    if (!a) return;
    const k = a.dataset.k || (a.className.match(/(\w+)Go\b/) || [])[1];
    if (k) LS.set("recent", [k, ...LS.get("recent", []).filter(x => x !== k)].slice(0, 4));
    if (mu && a.closest("#hp")) try { sessionStorage.setItem("arcade.museum", a.getAttribute("href").split("#")[0]); } catch (err) {}   // 그 방의 박물관으로 바로
  }, true);
  // 진열장 제목 옆 단추
  function addButtons(){
    document.querySelectorAll(".homeWall h3").forEach(h => {
      if (h.querySelector(".hpOpen")) return;
      const b = document.createElement("button"); b.type = "button"; b.className = "hpOpen"; b.textContent = "▦ 크게 보기"; b.title = "내집 오락실 서른 곳을 크게 보고 고르기 (H)";
      b.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); open(); });
      const sm = h.querySelector("small"); h.insertBefore(b, sm);
    });
  }
  // 「↩ 이어서 보기」 — 마지막으로 보던 방·해(방마다 room_nav.js 가 적어 둠)로 한 번에. 왼쪽 진열장 제목 바로 아래 한 줄
  //  (휴대폰·태블릿 세로에서는 진열장이 무대 아래로 옮겨 가므로 함께 따라간다)
  function addCont(){
    let last = null;
    try { last = JSON.parse(localStorage.getItem("arcade.roomNav.last") || "null"); } catch (e) {}
    if (!last || !/^[\w-]+\.html$/.test(last.href || "")) return;
    const wall = document.querySelector(".homeWall.l") || document.querySelector(".homeWall");
    if (!wall || wall.querySelector(".hpCont")) return;
    const y = +last.y || 0, href = last.href + (y ? "#" + y : "");
    const b = document.createElement("button"); b.type = "button"; b.className = "hpCont"; b.dataset.k = last.k || "";
    if (/^#[0-9a-fA-F]{3,8}$/.test(last.c || "")) b.style.setProperty("--c", last.c);
    b.title = `지난번에 보던 방으로 — ${last.name || last.href}${y ? " · " + y + "년" : ""}`;
    b.innerHTML = `<span>↩ 이어서 보기</span><b>${esc(last.name || last.href)}</b>${y ? `<em>${y}</em>` : ""}`;
    b.addEventListener("click", e => {
      e.preventDefault(); e.stopPropagation();
      if (last.k) LS.set("recent", [last.k, ...LS.get("recent", []).filter(x => x !== last.k)].slice(0, 6));
      location.href = href;
    });
    const h = wall.querySelector("h3"); if (h) h.insertAdjacentElement("afterend", b); else wall.prepend(b);
  }
  const stl = document.createElement("style"); stl.textContent = wallCss; document.head.appendChild(stl);
  const init = () => { addButtons(); addCont(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  window.HomePicker = {open, close, isOpen: () => !!(box && box.classList.contains("show"))};
})();
