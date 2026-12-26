/* 스트리트 파이터 방 — 박물관 칸마다 그림 붙이기 (2026-11-26 사진 보강)
   글자만 있던 칸(연표·캐릭터 도감·뉴스·시스템 변천·대회·이식판·기판 사양·기술집)에 그림을 붙이는 도구.
     - 캐릭터: ① 위키미디어 공용 코스프레 사진(「코스프레」 꼬리표 + 작가·라이선스) ② 처음 나온 편의 상자 그림·마키 위에
               시리즈 색 실루엣·이니셜 카드. 공식 일러스트는 저작권 때문에 받지 않는다.
     - 연표·뉴스·시스템: 같은 해 작품의 상자 그림·마키, 기판·행사 사진, 없으면 글자 카드.
   사진은 img/sf/ 안(museum_photos.js 에 있는 것만 — 못 받은 것은 그림으로 대신), 앱 밖 주소·롬 없음. */
(() => {
  "use strict";
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  const css = `
.sfpic{display:inline-block;position:relative;width:84px;height:84px;border-radius:10px;overflow:hidden;border:2px solid #4a3018;background:#1b1209;vertical-align:middle;flex:0 0 auto;box-shadow:0 2px 8px #0008}
.sfpic>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;cursor:zoom-in}
.sfpic.cardp>img{filter:brightness(.42) saturate(1.1);cursor:default}
.sfpic.cardp>svg{position:absolute;left:0;bottom:0;width:100%;height:100%}
.sfpic .ini{position:absolute;left:0;right:0;bottom:3px;text-align:center;font:700 13px/1 system-ui,sans-serif;color:#fff;text-shadow:0 1px 3px #000;letter-spacing:.5px}
.sfpic .tag{position:absolute;left:3px;top:3px;background:#b42a1a;color:#fff;border-radius:999px;padding:1px 6px;font:700 10px/1.3 system-ui,sans-serif}
.sfpic.big{width:104px;height:72px}
.sfpic.news{width:120px;height:84px}
.sfpic.news.fit>img{object-fit:contain;background:#f4f1ea}
.sfnc{display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;height:100%;background:repeating-linear-gradient(0deg,#e9dfc6 0 3px,#e2d6b8 3px 4px);color:#2b1d0d;font-family:serif;text-align:center}
.sfnc b{font-size:26px;line-height:1}.sfnc i{font-size:11px;font-style:normal;letter-spacing:1px;margin-top:3px;border-top:2px solid #2b1d0d;padding-top:2px}
.sfrow{display:flex;gap:14px;align-items:flex-start}
.sfrow>div:last-child{flex:1;min-width:0}
.sfcr{display:block;font-size:10px;color:#a89472;margin-top:2px;line-height:1.3}
.sfcr a{color:#c8b48f}
.sfgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-top:8px}
.sfgrid button{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;background:#2a1a0c;border:1px solid #4a3018;color:#f2e6c8;border-radius:10px;padding:8px;cursor:pointer;font:inherit;font-size:13px}
.sfgrid button:hover{border-color:#f2c14e}
.sfgrid .sfpic{width:100%;height:84px}
.sfw td>.sfpic{width:64px;height:64px}
@media(max-width:600px){.sfrow{flex-direction:column}.sfpic.news{width:100%;height:120px}}`;
  document.head.insertAdjacentHTML("beforeend", `<style>${css}</style>`);

  const hue = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
  // 격투 자세 실루엣(가드 자세) — 머리·몸통·굽힌 팔·벌린 다리
  const sil = (h, o) => `<svg viewBox="0 0 84 84" aria-hidden="true"><defs><linearGradient id="g${h}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${h},70%,${o ? 62 : 52}%)"/><stop offset="1" stop-color="hsl(${h},70%,28%)"/></linearGradient></defs>
<g fill="url(#g${h})" opacity="${o ? .78 : .95}"><circle cx="40" cy="22" r="8"/><path d="M30 33h22l5 20-6 3-2-12v22H35V44l-2 12-7-3z"/><path d="M52 36l14 7-3 6-14-5zM30 36l-12 8 3 5 13-6z"/><path d="M35 66l-8 14h9l6-12 6 12h9l-8-14z"/></g></svg>`;
  const initials = en => { const w = String(en).replace(/[^A-Za-z .]/g, " ").split(/\s+/).filter(x => x && x !== ".").map(x => x.replace(/\./g, "")).filter(Boolean); if (!w.length) return ""; return (w.length > 1 ? w[0][0] + w[1][0] : w[0].slice(0, 2)).toUpperCase(); };

  window.SF_PICS = {
    // ctx: {M, has, EX, games: [{g, y}]}
    ctx: null,
    init(ctx) { this.ctx = ctx; return this; },
    src(f) { return this.ctx.M.src(f); },
    // 칸의 상자 그림·마키(주소) — 없으면 ""
    cover(en) {
      const c = (window.SF_COVERS || {})[en]; if (c) return c;
      const x = this.ctx && this.ctx.games.find(x => x.g.en === en);   // 상자 그림이 없는 칸(영화판 등)은 영상 장면으로
      return x && x.g.video ? `https://i.ytimg.com/vi/${x.g.video.id}/mqdefault.jpg` : "";
    },
    coverOfYear(y) { const x = this.ctx.games.find(x => x.y === y && this.cover(x.g.en)); return x ? x.g.en : ""; },
    img(src, o) {
      o = o || {};
      return `<span class="sfpic ${o.cls || ""}${o.fit ? " fit" : ""}" title="${esc(o.alt || "")}"><img src="${src}" alt="${esc(o.alt || "")}" loading="lazy" referrerpolicy="no-referrer" data-big="${src}">${o.tag ? `<span class="tag">${o.tag}</span>` : ""}</span>`;
    },
    // 그림을 못 구한 항목: 신문 조각 같은 글자 카드
    card(top, bottom, cls) { return `<span class="sfpic ${cls || ""}"><span class="sfnc"><b>${esc(top)}</b><i>${esc(bottom)}</i></span></span>`; },
    // 칸(영어 제목)의 그림
    gameThumb(en, o) { const c = this.cover(en); if (!c) return ""; return this.img(c, {...o, fit: !/^img\/marquee\//.test(c), alt: en}); },

    // ── 캐릭터 도감 ──
    firstGame(label) {
      const m = String(label).match(/^(.*?)\((\d{4}|[^)]*)\)/); const name = (m ? m[1] : label).trim(), yr = m && /^\d{4}$/.test(m[2]) ? +m[2] : 0;
      const gs = this.ctx.games.filter(x => !yr || x.y === yr);
      return (gs.find(x => x.g.ko === name) || gs.find(x => x.g.ko.startsWith(name)) || this.ctx.games.find(x => x.g.ko === name) || {}).g;
    },
    charTile(c) {
      const {M, has, EX} = this.ctx, cp = (EX.charPic || {})[c[0]];
      if (cp && has(cp[0])) return `<div>${this.img(M.src(cp[0]), {tag: "코스프레", alt: cp[1] + " 코스프레"})}<span class="sfcr">${M.cr(cp[0])}</span></div>`;
      const g = this.firstGame(c[2]), cov = g ? this.cover(g.en) : "", h = hue(c[1] || c[0]);
      return `<div><span class="sfpic cardp" style="background:linear-gradient(160deg,hsl(${h},45%,24%),#14100c)" title="${esc(c[0])} — ${esc(c[2])} 의 그림 위에 그린 카드">${cov ? `<img src="${cov}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ""}${sil(h, !!cov)}<span class="ini">${initials(c[1])}</span></span></div>`;
    },
    charTable() {
      const {EX} = this.ctx;
      return `<p>시리즈를 대표하는 얼굴들 — 처음 나온 편과 국적(공식 소개가 모호하면 비움). 그림은 위키미디어 공용의 <b>코스프레 사진</b>(꼬리표 표시)이거나, 없으면 그 캐릭터가 처음 나온 편의 상자 그림 위에 이 방이 그린 실루엣·이니셜 카드입니다(공식 일러스트는 저작권 때문에 쓰지 않았습니다).</p>
        <div class="sfw"><table><tr><th>그림</th><th>이름</th><th>처음 나온 편</th><th>국적</th><th>한 줄</th></tr>${(EX.chars || []).map(c => `<tr><td>${this.charTile(c)}</td><td><b>${c[0]}</b><br><small>${c[1]}</small></td><td>${c[2]}</td><td>${c[3] || ""}</td><td>${c[4]}</td></tr>`).join("")}</table></div>`;
    },

    // ── 뉴스·대회·시스템에 붙이는 그림 ──
    byRef(ref, cap, n, cls) {
      const {M, has} = this.ctx; cls = cls || "news";
      if (ref && ref.startsWith("cover:")) { const en = ref.slice(6), c = this.cover(en); if (c) return this.img(c, {cls, fit: !/^img\/marquee\//.test(c), alt: cap || en}); }
      if (ref && ref.startsWith("img:") && has(ref.slice(4))) { const f = ref.slice(4); return this.img(M.src(f), {cls, alt: cap}); }
      return this.card(n ? n[0] : "", n ? n[1] : "", cls);
    },
    newsBlock(n, i) {
      const {M, has, EX} = this.ctx, p = (EX.newsPic || [])[i] || ["card", ""], pic = this.byRef(p[0], p[1], n);
      let cr = ""; if (p[0] && p[0].startsWith("img:") && has(p[0].slice(4))) cr = M.cr(p[0].slice(4));
      const cap = p[0] === "card" ? "" : (p[1] || (p[0].startsWith("cover:") ? "게임 상자 그림·마키" : ""));
      return `<div class="sfcard sfrow"><div>${pic}${cap || cr ? `<span class="sfcr">${cap}${cap && cr ? " · " : ""}${cr}</span>` : ""}</div><div><b>${n[0]}</b> <span style="background:#3a2614;color:#f2c14e;border-radius:999px;padding:1px 9px;font-size:12px">${n[1]}</span> <b>${n[2]}</b><br><i>${n[3]}</i><br>${n[4]}<br><small style="color:#c8b48f">출처: ${n[5]}</small></div></div>`;
    },
    // 시스템 변천: 그 해 작품의 상자 그림
    sysBlock(s) {
      const y = +String(s[0]).slice(0, 4), ens = {1987: "Street Fighter", 1991: "Street Fighter II", 1992: "Street Fighter II': Hyper Fighting", 1994: "Super Street Fighter II Turbo", 1995: "Street Fighter Alpha", 1996: "Street Fighter Alpha 2", 1997: "Street Fighter III", 2008: "Street Fighter IV", 2016: "Street Fighter V", 2023: "Street Fighter 6"};
      const pic = this.gameThumb(ens[y] || this.coverOfYear(y), {cls: "news", alt: s[0]}) || this.card(String(y), "시스템");
      return `<div class="sfcard sfrow"><div>${pic}</div><div><b>${s[0]} · ${s[1]}</b><br>${s[2]}</div></div>`;
    },
    tourBlock(t) {
      const m = {"2002": "evo2008.jpg", "2004": "evo2009.jpg", "2013": "capcom-cup.jpg", "2018": "evo2017.jpg"}, f = m[String(t[0]).slice(0, 4)], {M, has} = this.ctx;
      const pic = f && has(f) ? this.img(M.src(f), {cls: "news", alt: t[0]}) : this.card(String(t[0]).slice(0, 4), "대회");
      return `<div class="sfcard sfrow"><div>${pic}${f && has(f) ? `<span class="sfcr">${M.cr(f)}</span>` : ""}</div><div><b>${t[0]} · ${t[1]}</b><br>${t[2]}</div></div>`;
    },

    // ── 연표(사진 붙은 줄) ──
    timeline(rows) {   // rows: [[해, 글, 그림 html]]
      return `<ul class="timeline tlp" data-tlp="1">${rows.map(([y, t, pic]) => `<li>${pic || ""}<div class="tx"><b>${y}</b>${t}</div></li>`).join("")}</ul>`;
    },
    tlImg(src, alt, fit) { return `<img src="${src}" alt="${esc(alt)}" title="${esc(alt)}" loading="lazy" referrerpolicy="no-referrer" data-big="${src}"${fit ? ' class="fit"' : ""}>`; },
    gameTimeline() {
      const {games} = this.ctx;
      return this.timeline(games.map(x => {
        const c = this.cover(x.g.en);
        return [x.g.day || x.y, `${x.g.ko}${x.g.media === "col" ? " (모음집)" : ""}`, c ? this.tlImg(c, x.g.ko, !/^img\/marquee\//.test(c)) : ""];
      }));
    },
    boardTimeline(rows, svgOf) {
      const {M, has} = this.ctx, ph = f => has(f) ? M.src(f) : "";
      const pick = t => {
        if (/JAMMA/.test(t)) return ph("jamma.jpg") || svgOf("cps1");
        if (/체인저/.test(t)) return ph("cps-changer.jpg") || svgOf("cps1");
        if (/Type X|NESiCA/.test(t)) return ph("typex2-cabinet.jpg") || svgOf("tx");
        if (/NAOMI/.test(t)) return ph("vf/naomi2.jpg") || svgOf("naomi");
        if (/CPS-3|레드 어스|SF V 타입|SF 6 타입/.test(t) && !/ZN/.test(t)) return /타입 아케이드/.test(t) ? (ph("typex2-cabinet.jpg") || svgOf("tx")) : svgOf("cps3");
        if (/ZN|EX2/.test(t)) return svgOf("zn");
        if (/CPS-2|하이퍼|슈퍼 스트리트 파이터 II|암호 해독/.test(t)) return svgOf("cps2");
        if (/전용 기판/.test(t)) return ph("sf1-console.jpg") || svgOf("sf1");
        if (/스트리트 파이터 III/.test(t)) return svgOf("cps3");
        if (/CPS|스트리트 파이터 II|포가튼/.test(t)) return ph("sf2-pcb.jpg") || svgOf("cps1");
        if (/종료/.test(t)) return svgOf("cps2");
        return svgOf("cps1");
      };
      return this.timeline(rows.map(([y, t]) => { const s = pick(t); return [y, t, this.tlImg(s, t, /^data:/.test(s))]; }));
    },
    // 기술집·이식판: 칸 상자 그림 타일
    moveGrid(list) {
      return `<div class="sfgrid">${list.map(x => `<button class="sfbtn" data-mv="${esc(x.g.en)}">${this.gameThumb(x.g.en, {alt: x.g.ko}) || this.card(String(x.y), "기술집")}<span>${x.g.ko} <small style="opacity:.7">${x.y}</small></span></button>`).join("")}</div>`;
    },
  };
})();
