/* 개발실(devroom) — 방마다 같이 쓰는 "직접 만들어 보기" 창 (초안: MSX)
 *
 *   DevRoom.open("msx")               책장(장 고르기)
 *   DevRoom.open("msx", "03", "절")   그 장·그 절을 펼친 책
 *   DevRoom.close()
 *
 * 문서 내용은 tools/make_devroom.py 가 만든 devroom/<기종>.js 를 처음 열 때 불러온다(지연 로딩).
 * 마크다운은 같은 폴더의 marked.min.js 로 그린다(인터넷 없이도 열림).
 * 주소: #dev/<기종> · #dev/<기종>/<장> · #dev/<기종>/<장>/<절>  → 뒤로 가기·새로 고침 해도 그 자리.
 * 진도: localStorage "devroom.progress" = {기종: {장: {s: 0~3, last: 절}}}
 * 방과 주고받는 것: window 에 "devroom:open" / "devroom:close" 이벤트(방은 영상을 멈추고 다시 튼다).
 */
(() => {
  "use strict";
  const STATES = ["안 봄", "읽는 중", "다 읽음", "실습 완료"];
  const KEY = "devroom.progress";
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  let root, sys = null, sel = 0, cur = null, roomHash = "", spyT = 0;

  /* ---------- 진도 ---------- */
  function loadP() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function saveP(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {} }
  function prog(k, id) { const p = loadP(); return (p[k] && p[k][id]) || { s: 0 }; }
  function setProg(k, id, v) { const p = loadP(); p[k] = p[k] || {}; p[k][id] = Object.assign(prog(k, id), v); saveP(p); }

  /* ---------- 불러오기 ---------- */
  const loaded = {};
  function script(src) {
    return loaded[src] || (loaded[src] = new Promise((ok, no) => {
      const s = document.createElement("script"); s.src = src; s.onload = ok;
      s.onerror = () => { delete loaded[src]; no(new Error(src)); }; document.head.appendChild(s);
    }));
  }
  async function data(k) {
    await Promise.all([script("marked.min.js"), script("devroom/" + k + ".js")]);
    return window.DEVROOM_DOC[k];
  }
  async function chapterText(k, c) {   // 장 본문은 devroom/<기종>/<장>.js 로 따로(make_devroom.py)
    if (c.md == null) { await script(`devroom/${k}/${c.id}.js`); c.md = window.DEVROOM_CH[k + "/" + c.id]; }
    return c.md;
  }

  /* ---------- 제목 앵커(GitHub 규칙 — 문서 사이 #절 링크와 맞춘다) ---------- */
  function slugger() {
    const used = {};
    return (raw) => {
      let t = raw.replace(/<[^>]+>/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/`/g, "").trim().toLowerCase();
      t = Array.from(t).filter((ch) => /[\p{L}\p{N}\p{M} _-]/u.test(ch)).join("").replace(/ /g, "-");
      const n = used[t] || 0; used[t] = n + 1;
      return n ? t + "-" + n : t;
    };
  }

  /* ---------- 화면 ---------- */
  const STYLE = `
#devroom{position:fixed;inset:0;z-index:450;display:none;color:#2b1d12;font:16px/1.7 "Noto Sans KR",sans-serif;
  background:radial-gradient(1200px 700px at 50% 0,#4a3220,#1a110a 70%)}
#devroom.show{display:block}
#devroom button{font:inherit;cursor:pointer}
#devroom .dvTop{position:absolute;left:0;right:0;top:0;height:58px;display:flex;align-items:center;gap:14px;padding:0 18px;color:#f7efe0;
  background:linear-gradient(#2a1b10,#1b120b);box-shadow:0 2px 0 #00000080}
#devroom .dvTop h2{margin:0;font:400 24px "Black Han Sans";color:#f2c14e;white-space:nowrap}
#devroom .dvTop small{color:#c9b89a;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#devroom .dvTop .sp{flex:1}
#devroom .dvTop button{white-space:nowrap;padding:6px 12px;border:1px solid #6b4a2a;border-radius:4px;background:#3a2616;color:#f7efe0;font-size:13px}
#devroom .dvTop button:hover{background:#5a3a20}
#devroom .dvKeys{position:absolute;left:0;right:0;bottom:0;padding:8px 18px;font-size:12px;color:#b7a78a;background:#120c07;text-align:center}
#devroom .dvKeys b{display:inline-block;min-width:18px;padding:0 5px;margin:0 2px;border:1px solid #6b5a40;border-radius:3px;color:#f7efe0;font-weight:400}

/* 책장 — 벽에 붙은 나무 책장, 책등마다 두께(분량)·책갈피(진도), 아래에 도서 카드 */
#devroom .dvShelf{position:absolute;left:0;right:0;top:58px;bottom:34px;overflow:auto;padding:26px 18px 30px;
  background:radial-gradient(900px 420px at 50% 18%,#ffe9b022,#0000 70%),
    repeating-linear-gradient(90deg,#0000 0 46px,#00000012 46px 48px),linear-gradient(#5b4128,#3a2818 70%,#2a1c10)}
#devroom .dvHead{position:relative;max-width:1040px;margin:0 auto 18px;display:flex;align-items:flex-end;justify-content:space-between;gap:20px;color:#f7efe0}
#devroom .dvHead .lead{margin:0;font:400 30px/1.1 "Black Han Sans";color:#f2c14e;text-shadow:2px 2px 0 #0008}
#devroom .dvHead .lead small{display:block;margin-top:8px;font:400 15px/1.4 "Noto Sans KR";color:#d8c8a8;text-shadow:none}
#devroom .memo{flex:0 0 auto;padding:10px 16px 8px;background:#fff8c8;color:#3a2410;transform:rotate(2deg);box-shadow:3px 5px 0 #0006;font:400 21px/1.15 "Nanum Pen Script";position:relative}
#devroom .memo::before{content:"";position:absolute;left:50%;top:-9px;width:70px;height:18px;margin-left:-35px;background:#ffffff8c;transform:rotate(-3deg);box-shadow:0 1px 2px #0002}
#devroom .memo b{font:400 26px "Black Han Sans"}
#devroom .memo .dots{display:flex;gap:3px;margin-top:4px}
#devroom .memo .dots i{width:12px;height:12px;border-radius:2px;background:#d8cfb0}
#devroom .memo .dots i.s1{background:#c0262c}#devroom .memo .dots i.s2{background:#2f8a3a}#devroom .memo .dots i.s3{background:#e2a51e;box-shadow:0 0 4px #e2a51e}
#devroom .dvOther{max-width:1040px;margin:18px auto 0;display:flex;flex-wrap:wrap;align-items:center;gap:8px;color:#d8c8a8;font-size:14px}
#devroom .dvOther a,#devroom .dvOther b{padding:4px 12px;border:1px solid #6b4a2a;border-radius:4px;background:#3a2616;color:#f7efe0;text-decoration:none;font-weight:400}
#devroom .dvOther b{background:#f2c14e;color:#2b1d12;border-color:#f2c14e}
#devroom .case{position:relative;max-width:1040px;margin:0 auto;padding:16px 26px 0;border-radius:6px 6px 0 0;
  background:linear-gradient(90deg,#4a2c14,#6d4322 6%,#7a4c28 50%,#6d4322 94%,#4a2c14);box-shadow:0 26px 40px #000c,inset 0 0 0 2px #2a180a}
#devroom .case::before{content:"";position:absolute;left:-12px;right:-12px;top:-18px;height:20px;border-radius:4px 4px 0 0;
  background:linear-gradient(#a0683a,#6d4322);box-shadow:0 3px 0 #2a180a,0 6px 8px #0006}
#devroom .case .back{position:relative;padding:34px 18px 0;border-radius:2px;
  background:repeating-linear-gradient(90deg,#0000 0 3px,#00000014 3px 4px,#0000 4px 17px),linear-gradient(#24160b,#3a2414 30%,#2e1c0e);box-shadow:inset 0 12px 18px #000c,inset 0 -4px 10px #0008}
#devroom .books{position:relative;display:flex;align-items:flex-end;gap:3px;min-height:318px;padding:0 4px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none}
#devroom .books::-webkit-scrollbar{display:none}
#devroom .plank{height:22px;margin:0 -18px;background:linear-gradient(#b07642,#8a5a32 40%,#5e3819);box-shadow:0 8px 10px #000a,inset 0 2px 0 #d9a066}
#devroom .book{position:relative;left:auto;top:auto;flex:0 0 auto;border:0;padding:0;margin-top:24px;border-radius:3px 3px 1px 1px;color:#f7efe0;cursor:pointer;
  background:var(--c);transition:transform .18s ease-out,box-shadow .18s;transform-origin:50% 100%;
  box-shadow:inset 5px 0 6px #ffffff2a,inset -7px 0 8px #00000059,2px 0 3px #0008}
#devroom .book::before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;
  background:repeating-linear-gradient(0deg,#ffffff08 0 1px,#0000 1px 3px),
    linear-gradient(#0000 22px,#e8c76a 22px 24px,#0000 24px 28px,#e8c76a 28px 29px,#0000 29px) top/100% 40px no-repeat,
    linear-gradient(#0000 11px,#e8c76a 11px 12px,#0000 12px 16px,#e8c76a 16px 18px,#0000 18px) bottom/100% 30px no-repeat}
#devroom .book .tt{position:absolute;left:0;right:0;top:44px;bottom:64px;display:flex;align-items:center;justify-content:flex-start;
  writing-mode:vertical-rl;font:400 var(--fs,17px)/1.15 "Black Han Sans";letter-spacing:1px;color:#f6e3b0;text-shadow:1px 1px 0 #0009;overflow:hidden;margin:0 auto}
#devroom .book .lab{position:absolute;left:50%;bottom:30px;transform:translateX(-50%);min-width:30px;padding:2px 4px 1px;border-radius:3px;
  background:#f6eedb;color:#2b1d12;font:9px/1.5 "Press Start 2P";text-align:center;box-shadow:0 1px 0 #0006}
#devroom .book .lab small{display:block;font:700 7px/1.2 "Noto Sans KR";color:#7a4a26;letter-spacing:0}
#devroom .book .pub{position:absolute;left:0;right:0;top:7px;text-align:center;font:900 8px/1 "Arial Black",Arial;letter-spacing:1px;color:#e8c76a;opacity:.85}
#devroom .book .rib{position:absolute;left:22%;top:-6px;width:9px;height:0;background:#c0262c;transition:height .25s;box-shadow:1px 1px 0 #0006}
#devroom .book .rib::after{content:"";position:absolute;left:0;bottom:-5px;border:4.5px solid #c0262c;border-bottom-color:#0000}
#devroom .book.s1 .rib,#devroom .book.s2 .rib,#devroom .book.s3 .rib{height:26px}
#devroom .book .stk{position:absolute;right:-6px;top:30px;width:24px;height:24px;border-radius:50%;display:none;place-items:center;font:700 13px/1 sans-serif;color:#fff;
  box-shadow:0 2px 3px #0008,inset 0 0 0 2px #fff8;transform:rotate(-12deg)}
#devroom .book.s2 .stk{display:grid;background:#2f8a3a}#devroom .book.s2 .stk::before{content:"✓"}
#devroom .book.s3 .stk{display:grid;background:radial-gradient(#ffe36a,#e2a51e);color:#7a3a00;box-shadow:0 0 10px #ffd34a,0 2px 3px #0008}#devroom .book.s3 .stk::before{content:"★"}
#devroom .book:hover{transform:translateY(-6px)}
#devroom .book.on{transform:translateY(-26px) rotate(-1.5deg);box-shadow:inset 5px 0 6px #ffffff3a,inset -7px 0 8px #00000059,6px 10px 14px #000c;z-index:2}
#devroom .book.on::after{content:"▼";position:absolute;left:50%;top:-24px;margin-left:-7px;font:14px/1 sans-serif;color:#f2c14e;text-shadow:0 0 6px #f2c14e;animation:dvBob 1s ease-in-out infinite}
@keyframes dvBob{50%{transform:translateY(-4px)}}
#devroom .book:focus-visible{outline:2px dashed #f2c14e;outline-offset:3px}
#devroom .end{flex:0 0 auto;align-self:flex-end;position:relative}
#devroom .end.bk{width:20px;height:150px;margin-left:10px;border-radius:2px 8px 0 0;background:linear-gradient(90deg,#2a2b2e,#5a5b60 40%,#2a2b2e);box-shadow:3px 0 4px #0008}
#devroom .end.rom{width:86px;height:56px;margin-left:auto;border-radius:4px 4px 1px 1px;background:linear-gradient(#3a3b3f,#1c1d20);box-shadow:0 4px 6px #0008;transform:rotate(-4deg)}
#devroom .end.rom::before{content:attr(data-code);position:absolute;left:8px;right:8px;top:8px;padding:6px 0;border-radius:2px;background:linear-gradient(#e8303a,#9a1a20);font:9px "Press Start 2P";color:#fff;text-align:center}
#devroom .end.tape{width:96px;height:60px;margin-left:8px;border-radius:5px;background:linear-gradient(#ebe5d8,#bdb5a4);box-shadow:0 4px 6px #0008}
#devroom .end.tape::before{content:"";position:absolute;left:12px;right:12px;top:12px;height:26px;border-radius:13px;background:radial-gradient(circle at 22px 13px,#eee 0 4px,#333 5px 8px,#0000 9px),radial-gradient(circle at calc(100% - 22px) 13px,#eee 0 4px,#333 5px 8px,#0000 9px),#5a4a3a}
#devroom .end.tape::after{content:"BGM 녹음";position:absolute;left:0;right:0;bottom:6px;text-align:center;font:400 14px/1 "Nanum Pen Script";color:#3a2410}
/* 도서 카드 */
#devroom .card{position:relative;max-width:760px;margin:30px auto 0;padding:16px 24px 18px;background:#fbf5e6;border-radius:2px;color:#2b1d12;transform:rotate(-.6deg);
  box-shadow:5px 7px 0 #0007;background-image:linear-gradient(#c0262c,#c0262c),repeating-linear-gradient(#0000 0 29px,#9fb4e866 29px 30px);
  background-size:100% 3px,100% 100%;background-position:0 62px,0 66px;background-repeat:no-repeat,repeat-y;line-height:30px}
#devroom .card::before,#devroom .card::after{content:"";position:absolute;top:-10px;width:80px;height:20px;background:#ffffff99;box-shadow:0 1px 2px #0003}
#devroom .card::before{left:30px;transform:rotate(-5deg)}#devroom .card::after{right:30px;transform:rotate(4deg)}
#devroom .card .call{display:flex;align-items:baseline;gap:14px;height:46px;font:11px "Press Start 2P";color:#7a4a26}
#devroom .card .call b{font:400 25px/46px "Black Han Sans";color:#3a2410;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#devroom .card .desc{margin:6px 0 0;font-size:15px;padding-right:120px}
#devroom .card .stamp{position:absolute;right:22px;bottom:62px;padding:4px 12px;border:3px solid currentColor;border-radius:8px;transform:rotate(-12deg);
  font:400 22px/1.1 "Black Han Sans";opacity:.85;color:#9a8a6a;mix-blend-mode:multiply}
#devroom .card .stamp.s1{color:#c0262c}#devroom .card .stamp.s2{color:#2f8a3a}#devroom .card .stamp.s3{color:#d48a00}
#devroom .card .meta{font:400 22px "Nanum Pen Script";color:#7a4a26;min-height:30px}
#devroom .card .acts{display:flex;flex-wrap:wrap;gap:10px;margin-top:8px}
#devroom .card .acts button{padding:6px 18px;border:2px solid #3a2410;border-radius:4px;background:#f2c14e;color:#2b1d12;font-weight:700;box-shadow:0 3px 0 #3a2410;line-height:1.4}
#devroom .card .acts button:active{transform:translateY(2px);box-shadow:0 1px 0 #3a2410}
#devroom .card .acts button.ghost{background:#fff}

/* 펼친 책 */
#devroom .dvBook{position:absolute;left:0;right:0;top:58px;bottom:34px;display:none;gap:0;padding:14px 18px}
#devroom.reading .dvBook{display:flex}#devroom.reading .dvShelf{display:none}
#devroom .toc{position:relative;flex:0 0 270px;overflow:auto;padding:16px 10px 16px 16px;background:linear-gradient(90deg,#efe4c8,#e6d8b6);border-radius:4px 0 0 4px;box-shadow:inset -8px 0 14px #0002;font-size:13px;line-height:1.45}
#devroom .toc a{display:block;padding:4px 6px;border-radius:3px;color:#4a2c14;text-decoration:none}
#devroom .toc a.h3{padding-left:18px;font-size:12px;color:#6d4a2a}
#devroom .toc a.on{background:#3a2410;color:#f2c14e}
#devroom .page{position:relative;flex:1;min-width:0;overflow:auto;padding:28px 44px 80px;background:#fbf7ec;border-radius:0 4px 4px 0;box-shadow:0 20px 40px #000a}
#devroom .page>*{max-width:900px}
#devroom .page h1{font:400 34px/1.3 "Black Han Sans";color:#3a2410;border-bottom:3px double #c9b48f;padding-bottom:6px}
#devroom .page h2{font:400 26px/1.35 "Black Han Sans";color:#5a3418;margin-top:44px;border-bottom:1px solid #d8c8a8}
#devroom .page h3{font-size:19px;color:#5a3418;margin-top:30px}
#devroom .page a{color:#1e5fbf}
#devroom .page img{max-width:100%;height:auto;border-radius:3px}
#devroom .page code{padding:1px 5px;border-radius:3px;background:#efe4c8;font:14px Consolas,monospace}
#devroom .page pre{padding:14px 16px;border-radius:4px;background:#1b1c1f;color:#e2e2d0;overflow:auto;line-height:1.5;box-shadow:inset 0 0 0 1px #000}
#devroom .page pre code{padding:0;background:none;color:inherit}
#devroom .page table{border-collapse:collapse;font-size:14px;margin:12px 0;display:block;overflow-x:auto}
#devroom .page th,#devroom .page td{border:1px solid #d8c8a8;padding:6px 9px;vertical-align:top}
#devroom .page th{background:#efe4c8}
#devroom .page blockquote{margin:14px 0;padding:8px 16px;border-left:5px solid #f2c14e;background:#fff6d8}
#devroom .page a.ytc{position:relative;display:inline-block}
#devroom .page a.ytc::after{content:"▶";position:absolute;left:50%;top:50%;width:64px;height:44px;margin:-22px 0 0 -32px;border-radius:12px;background:#e00c;color:#fff;font:22px/44px sans-serif;text-align:center}
#devroom .page .ytv{position:relative;width:100%;max-width:720px;aspect-ratio:16/9;background:#000}
#devroom .page .ytv iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
#devroom .pager{display:flex;justify-content:space-between;gap:10px;margin-top:50px;max-width:900px}
#devroom .pager button{padding:10px 16px;border:2px solid #3a2410;border-radius:4px;background:#fff;color:#3a2410;text-align:left}
#dvView{position:fixed;inset:0;z-index:2147483000;display:none;align-items:center;justify-content:center;padding:64px 12px 12px;background:#000e}
#dvView.show{display:flex}
#dvView img{max-width:100%;max-height:100%;object-fit:contain;background:#fff;border-radius:4px}
#dvView pre{margin:0;max-width:min(960px,100%);max-height:100%;overflow:auto;padding:14px 16px;border-radius:6px;background:#1b1c1f;color:#e2e2d0;font:13px/1.5 Consolas,monospace;white-space:pre-wrap;word-break:break-all}
#dvView p{margin:0;max-width:520px;padding:18px 20px;border-radius:6px;background:#fbf5e6;color:#3a2410;font:15px/1.6 "Noto Sans KR";text-align:center}
#dvView button{position:fixed;right:max(12px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));min-height:42px;padding:0 18px;border-radius:21px;border:0;background:#f2c14e;color:#1a1209;font:700 15px "Noto Sans KR";cursor:pointer;box-shadow:0 2px 12px #000b}
#devroom .dvErr{max-width:700px;margin:80px auto;padding:20px;background:#fbf5e6;border-radius:4px}
@media (max-width:760px){
  #devroom .toc{display:none}#devroom.tocOpen .toc{display:block;position:absolute;inset:14px 18px;z-index:2;border-radius:4px}
  #devroom .page{padding:20px 16px 60px;border-radius:4px}
  #devroom .dvTop{gap:6px;padding:0 10px}#devroom .dvTop h2{font-size:19px}#devroom .dvTop button{padding:5px 8px;font-size:12px}
  #devroom .dvTop small,#devroom .dvKeys{display:none}#devroom .dvShelf,#devroom .dvBook{bottom:0}
  #devroom .dvHead{flex-direction:column;align-items:flex-start}#devroom .dvHead .lead{font-size:24px}
  #devroom .case{padding:12px 12px 0}#devroom .case .back{padding:28px 8px 0}#devroom .plank{margin:0 -8px}
  #devroom .end{display:none}#devroom .card .desc{padding-right:0}#devroom .card .call{display:block;height:auto;line-height:1.6}#devroom .card .call b{display:block;white-space:normal;line-height:1.25;padding-bottom:10px}#devroom .card{background-position:0 -10px,0 0}#devroom .card .stamp{position:static;display:inline-block;margin:4px 0}
}
@media (min-width:761px){#devroom .tocBtn{display:none}}
#devroom:not(.reading) .tocBtn{display:none}`;

  function build() {
    if (root) return;
    const st = document.createElement("style"); st.textContent = STYLE; document.head.appendChild(st);
    root = document.createElement("div");
    root.id = "devroom"; root.setAttribute("role", "dialog"); root.setAttribute("aria-label", "개발실");
    root.innerHTML = `
      <div class="dvTop"><h2 id="dvTitle">개발실</h2><small id="dvSub"></small><span class="sp"></span>
        <button class="tocBtn" id="dvToc">목차</button><button id="dvShelfBtn" hidden>책장으로</button><button id="dvClose">✕ 닫기</button></div>
      <div class="dvShelf" id="dvShelf"></div>
      <div class="dvBook"><nav class="toc" id="dvTocNav"></nav><article class="page" id="dvPage"></article></div>
      <div class="dvKeys" id="dvKeys"></div>`;
    document.body.appendChild(root);
    $("#dvClose", root).onclick = () => close();
    $("#dvShelfBtn", root).onclick = () => toShelf();
    $("#dvToc", root).onclick = () => root.classList.toggle("tocOpen");
    $("#dvTocNav", root).addEventListener("click", (e) => {
      const a = e.target.closest("a[data-to]"); if (!a) return;
      e.preventDefault(); root.classList.remove("tocOpen"); toSection(a.dataset.to, true);
    });
    $("#dvPage", root).addEventListener("click", onPageClick);
    $("#dvPage", root).addEventListener("scroll", () => { clearTimeout(spyT); spyT = setTimeout(spy, 120); });
    $("#dvShelf", root).addEventListener("click", onShelfClick);
    $("#dvShelf", root).addEventListener("dblclick", (e) => { const b = e.target.closest(".book"); if (b) go(sys.key, sys.chapters[+b.dataset.i].id); });
    window.addEventListener("keydown", onKey, true);
  }

  /* ---------- 책장 ---------- */
  function renderShelf() {
    const chs = sys.chapters;
    const st = chs.map((c) => prog(sys.key, c.id).s);
    const done = st.filter((x) => x >= 2).length;
    $("#dvShelf", root).innerHTML = `
      <div class="dvHead"><h3 class="lead">${esc(sys.name)} 게임 만들기 책장<small>그 시절엔 로망이었던 일 — 이 방의 기계로 직접 만들어 보는 공부 책들</small></h3>
        <div class="memo">다 읽은 책 <b>${done}</b> / ${chs.length}<div class="dots">${st.map((x) => `<i class="s${x}"></i>`).join("")}</div></div></div>
      <div class="case"><div class="back"><div class="books">${chs.map((c, i) => {
        const w = Math.round(Math.min(92, Math.max(52, 40 + (c.len || c.md.length) / 2600)));      // 분량만큼 두꺼운 책
        const h = [286, 270, 292, 262, 280, 274, 288, 266, 278][i % 9];
        return `<button class="book s${st[i]}${i === sel ? " on" : ""}" data-i="${i}" style="--c:${spine(i)};width:${w}px;height:${h}px;--fs:${w < 64 ? 14 : 17}px" aria-label="${esc((c.id === "A" ? "부록 A " : c.id + "장 ") + c.title + " · " + STATES[st[i]])}">
          <i class="rib"></i><i class="stk"></i><span class="pub">${esc(sys.code || sys.name)}</span><span class="tt">${esc(spineTitle(c.title))}</span>
          <span class="lab">${c.id === "A" ? "A" : c.id}<small>${c.id === "A" ? "부록" : "장"}</small></span></button>`;
      }).join("")}<i class="end bk"></i><i class="end rom" data-code="${esc(sys.code || sys.name)}"></i></div></div><div class="plank"></div></div>
      <div class="card" id="dvCard"></div>${otherShelves()}`;
    renderCard();
    keys(window.TOUCH_UI ? "책을 누르면 고르고 「펼치기 ▶」로 읽기 · 「진도」 단추로 진도 바꾸기 · 「✕ 닫기」" : "<b>←</b><b>→</b> 책 고르기 · <b>Enter</b> 펼치기 · <b>Space</b> 진도 바꾸기 · <b>Esc</b> 방으로");
  }
  // 옆 책장 무리 — 한 무리 안의 책장끼리는 서로 옮겨 갈 수 있게
  //   우리 집 PC(도스 방) 책장 옆에 꽂힌 PC 프로그래밍 교본들 · 애플 II 방의 IIe 책장과 IIgs 책장(2026-12-09)
  const SHELF_GROUPS = [
    [["dos", "MS-DOS 게임"], ["c", "C 교본"], ["cpp", "C++ 교본"], ["winapi", "WinAPI 교본"], ["mfc", "MFC 교본"], ["rust", "러스트"]],
    [["apple2", "애플 II(IIe)"], ["apple2gs", "애플 IIgs"]],
  ];
  function otherShelves() {
    const g = SHELF_GROUPS.find((list) => list.some(([k]) => k === sys.key));
    if (!g) return "";
    return `<div class="dvOther">옆 책장 ${g.map(([k, n]) =>
      k === sys.key ? `<b>${esc(n)}</b>` : `<a href="#dev/${k}">${esc(n)}</a>`).join("")}</div>`;
  }
  // 책등엔 짧게: 괄호 속·「+ VS Code」를 뺀다 (예: 「오리지널 68000 어셈블리(GNU as) + VS Code」 → 「오리지널 68000 어셈블리」)
  function spineTitle(t) { return t.replace(/\s+—.*$/, "").replace(/\s*[(（][^)）]*[)）]/g, "").replace(/\s*\+\s*VS Code/g, "").replace(/\s{2,}/g, " ").trim() || t; }
  function spine(i) {
    const c = [["#7a1a1f", "#9a2a2f"], ["#1a3f6e", "#2a5a8e"], ["#24502c", "#346a3c"], ["#4e2a66", "#6a3a86"], ["#6e4a18", "#8e6428"],
      ["#14524f", "#226e6a"], ["#3e3e44", "#56565e"], ["#6a1a44", "#8a2a5a"], ["#2c2c66", "#3e3e86"]][i % 9];
    return `linear-gradient(90deg,${c[0]},${c[1]} 30%,${c[1]} 60%,${c[0]})`;
  }
  function renderCard() {
    const c = sys.chapters[sel], p = prog(sys.key, c.id);
    $("#dvCard", root).innerHTML = `<div class="call">${esc(sys.code || sys.name)}-${c.id}<b>${esc(c.title)}</b></div>
      <p class="desc">${esc(c.desc)}</p>
      <div class="meta">${p.last ? "책갈피 — 읽던 곳에서 이어서 펼칩니다" : p.s ? "" : "아직 펼쳐 보지 않은 책"}</div>
      <span class="stamp s${p.s}">${STATES[p.s]}</span>
      <div class="acts"><button data-act="open">펼치기 ▶</button><button class="ghost" data-act="prog">진도 → ${STATES[(p.s + 1) % 4]}</button></div>`;
    root.querySelectorAll(".book").forEach((b, i) => b.classList.toggle("on", i === sel));
    const on = root.querySelector(".book.on"), row = root.querySelector(".books");
    if (on && row && (on.offsetLeft < row.scrollLeft || on.offsetLeft + on.offsetWidth > row.scrollLeft + row.clientWidth))
      row.scrollLeft = on.offsetLeft - row.clientWidth / 2 + on.offsetWidth / 2;
  }
  function onShelfClick(e) {
    const b = e.target.closest(".book");
    if (b) { sel = +b.dataset.i; renderCard(); return; }
    const a = e.target.closest("[data-act]"); if (!a) return;
    if (a.dataset.act === "open") go(sys.key, sys.chapters[sel].id);
    else cycle(sys.chapters[sel].id);
  }
  function cycle(id) { setProg(sys.key, id, { s: (prog(sys.key, id).s + 1) % 4 }); cur ? bookTop() : renderShelf(); }

  /* ---------- 펼친 책 ---------- */
  function renderBook(ci, slug) {
    const c = sys.chapters[ci], page = $("#dvPage", root);
    cur = { i: ci, heads: [] };
    const slug_ = slugger();
    const r = new marked.Renderer();
    r.heading = (text, level, raw) => {
      const id = slug_(raw);
      if (level <= 3) cur.heads.push({ id, level, text: text.replace(/<[^>]+>/g, "") });
      return `<h${level} id="dv-${esc(id)}">${text}</h${level}>`;
    };
    page.innerHTML = marked.parse(c.md, { renderer: r, gfm: true }) + pager(ci);
    page.querySelectorAll("a[href]").forEach((a) => {
      const h = a.getAttribute("href");
      const yt = /youtube\.com\/watch\?v=([\w-]{11})/.exec(h);
      if (yt && a.querySelector("img")) { a.classList.add("ytc"); a.dataset.yt = yt[1]; }
      else if (/^https?:/.test(h)) { a.target = "_blank"; a.rel = "noopener"; }
    });
    page.querySelectorAll("img").forEach((im) => { im.loading = "lazy"; im.referrerPolicy = "no-referrer"; });
    $("#dvTocNav", root).innerHTML = cur.heads.filter((h) => h.level > 1)
      .map((h) => `<a href="#" data-to="${esc(h.id)}" class="h${h.level}">${esc(h.text)}</a>`).join("");
    if (prog(sys.key, c.id).s === 0) setProg(sys.key, c.id, { s: 1 });
    bookTop();
    keys(window.TOUCH_UI ? "위아래로 밀어 읽기 · 「목차」로 절 고르기 · 아래 단추로 앞뒤 장·진도 · 「책장으로」" : "<b>↑</b><b>↓</b> 읽기 · <b>PgUp</b><b>PgDn</b> 앞뒤 절 · <b>←</b><b>→</b> 앞뒤 장 · <b>Space</b> 진도 · <b>Esc</b> 책장으로");
    const to = slug || prog(sys.key, c.id).last;
    if (to) setTimeout(() => toSection(to, false), 0); else page.scrollTop = 0;
  }
  function bookTop() {
    const c = sys.chapters[cur.i], p = prog(sys.key, c.id);
    $("#dvTitle", root).textContent = `${sys.name} 개발실`;
    $("#dvSub", root).textContent = `${c.id === "A" ? "부록 A" : c.id + "장"} · ${c.title} — 진도: ${STATES[p.s]}`;
  }
  function pager(ci) {
    const a = sys.chapters[ci - 1], b = sys.chapters[ci + 1];
    return `<nav class="pager">${a ? `<button data-ch="${a.id}">◀ ${esc(a.id)} ${esc(a.title)}</button>` : "<span></span>"}
      <button data-act="prog">진도 바꾸기</button>${b ? `<button data-ch="${b.id}">${esc(b.id)} ${esc(b.title)} ▶</button>` : "<span></span>"}</nav>`;
  }
  function onPageClick(e) {
    const y = e.target.closest("a.ytc");
    if (y) {
      e.preventDefault();
      const d = document.createElement("div"); d.className = "ytv";
      d.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${y.dataset.yt}?autoplay=1&rel=0" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>`;
      y.replaceWith(d); return;
    }
    const ch = e.target.closest("[data-ch]"); if (ch) { go(sys.key, ch.dataset.ch); return; }
    if (e.target.closest("[data-act=prog]")) { cycle(sys.chapters[cur.i].id); return; }
    const a = e.target.closest('a[href^="#dev/"]');
    if (a) { e.preventDefault(); location.hash = a.getAttribute("href"); return; }
    const f = e.target.closest("a[href]");
    if (f && localFile(f.getAttribute("href"))) { e.preventDefault(); viewFile(f.getAttribute("href")); }
  }
  /* 책 속 「그림·보고서 파일」 링크(img/…png·txt 등): 그대로 따라가면 방 전체가 날 파일로 바뀌고 닫기도 돌아갈 길도 없다
     (타우리·휴대폰 앱). 책 위에 띄우고 「✕ 닫기」·바깥 누르기·Esc 로 닫는다(2026-12-10). */
  function localFile(h) {
    return !!h && !/^(?:[a-z][\w+.-]*:|#|\/\/)/i.test(h) && !docTarget(h);
  }
  function viewFile(h) {
    let v = document.getElementById("dvView");
    if (!v) {
      v = document.createElement("div"); v.id = "dvView"; v.setAttribute("role", "dialog"); v.setAttribute("aria-label", "파일 보기");
      document.body.appendChild(v);
      v.addEventListener("click", (e) => { if (e.target === v || e.target.tagName === "IMG" || e.target.closest("button")) hideFile(); });
    }
    const name = decodeURIComponent(h.split("/").filter(Boolean).pop() || h);
    v.innerHTML = '<button type="button" aria-label="닫기">✕ 닫기</button>';
    if (/\.(png|jpe?g|webp|gif|svg)$/i.test(h)) {
      const im = new Image(); im.alt = name; im.src = h; v.appendChild(im);
    } else if (/\/$/.test(h)) {
      v.insertAdjacentHTML("beforeend", `<p>「${esc(name)}」 폴더는 앱 안에서 열 수 없어요.<br>저장소의 <code>docs/arcade/${esc(h)}</code> 에 있습니다.</p>`);
    } else {
      const pre = document.createElement("pre"); pre.textContent = "불러오는 중…"; v.appendChild(pre);
      fetch(h).then((r) => r.ok ? r.text() : Promise.reject(r.status)).then((t) => { pre.textContent = t; })
        .catch(() => { pre.textContent = `「${name}」 파일을 열 수 없어요.`; });
    }
    v.classList.add("show");
  }
  function hideFile() { const v = document.getElementById("dvView"); if (v) { v.classList.remove("show"); v.innerHTML = ""; } }
  function fileOpen() { const v = document.getElementById("dvView"); return !!(v && v.classList.contains("show")); }
  function toSection(id, push) {
    const el = $("#dv-" + CSS.escape(decodeURIComponent(id)), root) || $(`[name="${CSS.escape(decodeURIComponent(id))}"]`, root);
    if (!el) return;
    $("#dvPage", root).scrollTop = el.offsetTop - 12;
    if (push) setHash(`#dev/${sys.key}/${sys.chapters[cur.i].id}/${id}`, true);
  }
  function spy() {
    if (!cur) return;
    const page = $("#dvPage", root), y = page.scrollTop + 20;
    let at = null;
    for (const h of cur.heads.filter((h) => h.level > 1)) { const el = $("#dv-" + CSS.escape(h.id), root); if (el && el.offsetTop <= y) at = h.id; else if (el) break; }
    root.querySelectorAll("#dvTocNav a").forEach((a) => a.classList.toggle("on", a.dataset.to === at));
    const on = $("#dvTocNav a.on", root), toc = $("#dvTocNav", root);   // scrollIntoView 는 본문 스크롤을 끊으므로 직접
    if (on && (on.offsetTop < toc.scrollTop || on.offsetTop > toc.scrollTop + toc.clientHeight - 30)) toc.scrollTop = on.offsetTop - toc.clientHeight / 3;
    const c = sys.chapters[cur.i];
    setProg(sys.key, c.id, { last: at || "" });
    setHash(`#dev/${sys.key}/${c.id}` + (at ? "/" + at : ""), false);
  }
  function stepSection(d) {
    if (!cur) return;
    const page = $("#dvPage", root), y = page.scrollTop + 20;
    const tops = cur.heads.filter((h) => h.level > 1).map((h) => ({ id: h.id, t: ($("#dv-" + CSS.escape(h.id), root) || {}).offsetTop || 0 }));
    const next = d > 0 ? tops.find((h) => h.t > y + 10) : [...tops].reverse().find((h) => h.t < y - 10);
    if (next) toSection(next.id, true);
  }

  /* ---------- 주소 ---------- */
  /* 이력(2026-12-03): 개발실 안에서 책장→책→절을 옮길 때마다 #dev/… 이력이 쌓이는데, 닫을 때는 주소만 바꿔(replaceState)
     그 이력이 그대로 남았다 → 닫은 뒤 브라우저 뒤로(Alt+←)를 누르면 개발실이 다시 열리고, 방을 나가려면 여러 번 갇혔다.
     → 쌓인 #dev 이력마다 깊이(dvD)와 바로 앞 주소(dvFrom)를 history.state 에 적어 두고, 닫을 때 그 깊이만큼 되돌아간다. */
  const depth = () => (history.state && +history.state.dvD) || 0;
  let lastD = 0, lastHash = location.hash, closing = false;
  function setHash(h, push) {
    if (location.hash === h) return;
    try {
      if (push) history.pushState({ dvD: depth() + 1, dvFrom: location.hash }, "", h);
      else history.replaceState(history.state, "", h);
    } catch (e) {}
    lastD = depth(); lastHash = location.hash;
  }
  function parse(h) { const m = /^#dev\/([a-z0-9]+)(?:\/([0-9A-Z]{1,2}))?(?:\/(.+))?$/.exec(h || ""); return m && { k: m[1], ch: m[2], slug: m[3] }; }
  function go(k, ch, slug) { location.hash = `#dev/${k}` + (ch ? "/" + ch : "") + (slug ? "/" + slug : ""); }
  // 책 → 책장: 바로 앞 이력이 그 책장이면 뒤로(이력을 더 쌓지 않음)
  function toShelf() {
    const s = history.state;
    if (s && s.dvD > 1 && s.dvFrom === `#dev/${sys.key}`) history.back(); else go(sys.key);
  }

  async function route() {
    if (closing) {   // 닫기(history.go)로 되돌아온 곳 — 그곳도 #dev 이면(#dev 주소로 처음 들어온 경우) 방 주소로 바꾼다
      closing = false;
      if (parse(location.hash)) try { history.replaceState(null, "", roomHash || location.pathname + location.search); } catch (e) {}
      if (root && root.classList.contains("show")) hide();
      lastD = 0; lastHash = location.hash;
      return;
    }
    const r = parse(location.hash);
    if (!r) { if (root && root.classList.contains("show")) hide(); return; }
    build();
    if (!root.classList.contains("show")) {
      root.classList.add("show");
      window.dispatchEvent(new Event("devroom:open"));
    }
    if (!sys || sys.key !== r.k) {
      $("#dvShelf", root).innerHTML = `<div class="dvErr">책장을 꺼내는 중…</div>`;
      root.classList.remove("reading"); cur = null;
      try { sys = Object.assign({ key: r.k }, await data(r.k)); sel = 0; }
      catch (e) {
        $("#dvShelf", root).innerHTML = `<div class="dvErr">이 기종의 개발실 문서를 아직 담지 않았습니다(<code>devroom/${esc(r.k)}.js</code>).<br>
          <code>python docs/arcade/tools/make_devroom.py ${esc(r.k)}</code> 로 만든 뒤 다시 열어 주세요.</div>`;
        sys = null; return;
      }
    }
    $("#dvTitle", root).textContent = `${sys.name} 개발실`;
    const ci = r.ch ? sys.chapters.findIndex((c) => c.id === r.ch) : -1;
    if (ci < 0) {
      cur = null; root.classList.remove("reading", "tocOpen");
      $("#dvShelfBtn", root).hidden = true;
      $("#dvSub", root).textContent = "책장 — 그 시절 로망, 이제 직접 만들기";
      renderShelf(); return;
    }
    sel = ci; root.classList.add("reading"); $("#dvShelfBtn", root).hidden = false;
    if (!cur || cur.i !== ci) {
      if (sys.chapters[ci].md == null) {
        $("#dvPage", root).innerHTML = `<div class="dvErr">책을 펼치는 중…</div>`;
        try { await chapterText(sys.key, sys.chapters[ci]); }
        catch (e) { $("#dvPage", root).innerHTML = `<div class="dvErr">이 장을 불러오지 못했습니다(<code>devroom/${esc(sys.key)}/${esc(sys.chapters[ci].id)}.js</code>).</div>`; return; }
        const now = parse(location.hash);   // 받는 사이 다른 장·책장으로 갔으면 그쪽이 그린다
        if (!now || now.k !== r.k || now.ch !== r.ch) return;
      }
      renderBook(ci, r.slug ? decodeURIComponent(r.slug) : "");
    }
    else if (r.slug) toSection(r.slug, false);
  }
  function hide() {
    hideFile();
    root.classList.remove("show", "reading", "tocOpen"); cur = null;
    $("#dvPage", root).innerHTML = "";               // 재생 중인 영상도 멈춘다
    window.dispatchEvent(new Event("devroom:close"));
  }

  function keys(h) { $("#dvKeys", root).innerHTML = h; }

  function onKey(e) {
    if (!root || !root.classList.contains("show")) return;
    if (e.target.closest && e.target.closest("input,textarea") || e.ctrlKey || e.metaKey || e.altKey) return;
    e.stopImmediatePropagation();                      // 방의 키(연도 넘기기 등)가 같이 움직이지 않게
    const k = e.key;
    if (k === "Escape") { e.preventDefault(); if (fileOpen()) hideFile(); else cur ? toShelf() : close(); return; }
    if (fileOpen()) return;
    if (!sys) return;
    if (!cur) {
      if (k === "ArrowRight" || k === "ArrowDown") { sel = (sel + 1) % sys.chapters.length; renderCard(); }
      else if (k === "ArrowLeft" || k === "ArrowUp") { sel = (sel - 1 + sys.chapters.length) % sys.chapters.length; renderCard(); }
      else if (k === "Enter") go(sys.key, sys.chapters[sel].id);
      else if (k === " ") cycle(sys.chapters[sel].id);
      else return;
      e.preventDefault(); return;
    }
    const page = $("#dvPage", root);
    if (k === "ArrowDown") page.scrollBy(0, 80);
    else if (k === "ArrowUp") page.scrollBy(0, -80);
    else if (k === "PageDown") stepSection(1);
    else if (k === "PageUp") stepSection(-1);
    else if (k === "ArrowRight" && sys.chapters[cur.i + 1]) go(sys.key, sys.chapters[cur.i + 1].id);
    else if (k === "ArrowLeft" && sys.chapters[cur.i - 1]) go(sys.key, sys.chapters[cur.i - 1].id);
    else if (k === " ") cycle(sys.chapters[cur.i].id);
    else if (k === "Home") page.scrollTop = 0;
    else if (k === "End") page.scrollTop = page.scrollHeight;
    else return;
    e.preventDefault();
  }

  function open(k, ch, slug) {
    if (!parse(location.hash)) roomHash = location.hash;
    go(k, ch, slug);
  }
  function close() {
    const d = depth();
    if (d > 0 && parse(location.hash)) {   // 개발실에서 쌓은 이력을 되감아 연 자리(방)로
      closing = true; hide();
      setTimeout(() => { closing = false; }, 1500);
      history.go(-d);
      return;
    }
    try { history.replaceState(null, "", roomHash || location.pathname + location.search); } catch (e) {}
    hide();
  }

  window.addEventListener("hashchange", () => {
    // 새로 쌓인 #dev 이력(go·방의 location.hash)에 깊이를 적는다 — 뒤로·앞으로 온 이력은 이미 적혀 있다
    if (!closing && parse(location.hash) && !depth()) try { history.replaceState({ dvD: lastD + 1, dvFrom: lastHash }, ""); } catch (e) {}
    lastD = parse(location.hash) ? depth() : 0; lastHash = location.hash;
    route();
  });
  /* ---------- 방 안 책상(책 세 권 + 개발 노트) ----------
   * DevRoom.desk(방 요소, {left, top, scale?, books:[세 권 이름], title, sub}) → 책상 요소(누르면 열기는 방이 붙인다) */
  const DESK_STYLE = `
.devDesk{position:absolute;width:330px;height:132px;z-index:5;cursor:pointer;transition:transform .25s,filter .25s}
.devDesk:hover{transform:translateY(-6px);filter:brightness(1.12)}
.devDesk .bk{position:absolute;left:0;height:26px;padding:0 10px;font:700 12px/26px "Noto Sans KR";font-style:normal;color:#fff;border-radius:2px;box-shadow:0 3px 0 #0005,inset 0 -3px 0 #0003;white-space:nowrap;overflow:hidden}
.devDesk .b1{top:84px;width:150px;background:#8a1c22}.devDesk .b2{top:58px;left:8px;width:136px;background:#1e4f8a}.devDesk .b3{top:32px;left:-4px;width:156px;background:#2f6b3a}
.devDesk .nb{position:absolute;left:150px;top:6px;width:168px;height:118px;padding:10px 12px 0 22px;box-sizing:border-box;transform:rotate(-4deg);
  background:repeating-linear-gradient(#0000 0 17px,#9fb4e866 17px 18px) 0 34px/100% calc(100% - 34px) no-repeat,#fbf7ec;box-shadow:4px 6px 0 #0005}
.devDesk .nb::before{content:"";position:absolute;left:6px;top:6px;bottom:6px;width:8px;background:radial-gradient(circle,#666 0 3px,#0000 3.5px) 0 0/8px 12px repeat-y}
.devDesk .nb b{display:block;font:400 16px/1.1 "Black Han Sans";color:#3a2410}
.devDesk .nb small{display:block;font:400 17px/1.1 "Nanum Pen Script";color:#7a4a26}
.devDesk .nb em{display:inline-block;margin-top:14px;padding:3px 8px;font:700 11px "Noto Sans KR";font-style:normal;color:#2b1d12;background:#f2c14e}
.devDesk .pen{position:absolute;left:150px;top:116px;width:120px;height:6px;border-radius:3px;background:linear-gradient(90deg,#222 0 80%,#c0262c 80%);transform:rotate(-14deg);box-shadow:0 2px 2px #0006}`;
  function desk(parent, o) {
    if (!document.getElementById("devDeskStyle")) {
      const st = document.createElement("style"); st.id = "devDeskStyle"; st.textContent = DESK_STYLE; document.head.appendChild(st);
    }
    const d = document.createElement("div");
    d.className = "devDesk"; d.id = "devDesk"; d.title = "개발실 — 이 기계로 게임 만들기 (D)";
    d.style.left = o.left + "px"; d.style.top = o.top + "px";
    if (o.scale) { d.style.scale = o.scale; d.style.transformOrigin = "0 0"; }   // 소품이 많은 방은 조금 작게
    const b = o.books || [];
    d.innerHTML = `<i class="bk b1">${esc(b[0] || "")}</i><i class="bk b2">${esc(b[1] || "")}</i><i class="bk b3">${esc(b[2] || "")}</i>
      <div class="nb"><b>${esc(o.title)}</b><small>${esc(o.sub || "개발 노트")}</small><em>펼쳐 보기 ▶</em></div><i class="pen"></i>`;
    parent.appendChild(d);
    return d;
  }

  /* ---------- 방·박물관 글 속 교육자료 링크(../msx-game/00-msx-history.md 등) → 개발실 해당 장 ----------
   * 실행 파일(타우리)에는 docs/arcade 만 들어 있고, 앱 서버는 없는 주소에도 오락실 첫 화면을 보내 준다.
   * 그대로 따라가면 /msx-game/ 아래에서 오락실이 열려 그림·스크립트 주소가 모두 어긋난다(앱을 다시 켤 때까지 깨진 화면).
   * 그래서 같은 문서를 담은 개발실로 연다: README → 책장, 00-… → 00장, appendix-a-… → 부록 A. 닫으면 보던 곳(박물관)으로 돌아온다. */
  function docTarget(href) {
    const m = /^(?:\.\.\/)+([a-z0-9]+)-game\/([\w.-]+)\.md(?:#(.*))?$/.exec(href || "");
    if (!m) return null;
    const ch = /^(\d\d)-/.exec(m[2]) ? m[2].slice(0, 2) : (/^appendix-([a-z])-/i.exec(m[2]) || [])[1];
    return { k: m[1], ch: ch ? ch.toUpperCase() : "", slug: m[3] || "" };
  }
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    const t = a && docTarget(a.getAttribute("href"));
    if (!t || e.button !== 0) return;
    e.preventDefault(); e.stopPropagation();
    open(t.k, t.ch, t.slug);
  }, true);

  window.DevRoom = { open, close, desk };
  // #dev/… 로 들어오면 바로 연다. 방 스크립트가 처음에 주소를 「#연도」로 바꾸므로 처음 주소를 붙잡아 둔다
  const start = parse(location.hash) ? location.hash : "";
  if (start) setTimeout(() => { roomHash = parse(location.hash) ? "" : location.hash; setHash(start, false); route(); }, 0);
})();
