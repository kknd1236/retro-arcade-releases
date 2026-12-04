/* 박물관 「연표」 사진 붙이기 — 모든 방 공용.
   연표(.timeline li)는 글자뿐이라 허전하다. 같은 박물관 안에 이미 있는 사진(기계·칩·주변기기 진열장, 상자 그림 벽 등)에서
   그 줄과 가장 관련 있는 것을 골라 왼쪽에 작은 사진으로 붙인다.
     1) 사진 제목(진열장 <b>·alt)의 낱말이 연표 글에 나오면 점수(긴 낱말일수록 높게, 「」 안 이름은 더 높게)
        한 줄에 「·」로 여러 항목이 있으면 항목마다 사진을 찾아 서로 다른 사진을 최대 3장까지
     2) 맞는 낱말이 없으면 같은 해(없으면 가장 가까운 해)의 사진 — 같은 사진이 연달아 나오지 않게 덜 쓴 것부터
   이미 사진이 있는 줄(MSX 방의 TL_IMG)은 그대로 둔다. 사진을 누르면 박물관 TV(data-big)로 크게 본다. */
(() => {
  "use strict";
  const css = `.timeline.tlp li{display:flex;align-items:center;gap:14px;flex-wrap:nowrap;min-height:78px;padding:8px 6px 8px 18px;border-bottom:1px dashed #3a2614}
.timeline.tlp li > img{flex:0 0 auto;width:104px;height:72px;margin-right:-6px;object-fit:cover;border-radius:6px;border:2px solid #4a3018;background:#14100c;cursor:zoom-in;box-shadow:0 3px 8px #0008;transition:transform .2s}
.timeline.tlp li > img.fit{object-fit:contain;background:#f4f1ea}
.timeline.tlp li > img:hover{transform:scale(1.06)}
.timeline.tlp li::before{top:50%;margin-top:-7px}
.timeline.tlp li > .tx{flex:1;min-width:0;line-height:1.5}
.timeline.tlp li > .tx > b:first-child{display:block;font-size:17px}
@media (max-width:600px){.timeline.tlp li > img{width:64px;height:48px}.timeline.tlp li{flex-wrap:wrap}}`;
  document.head.insertAdjacentHTML("beforeend", `<style>${css}</style>`);

  const STOP = new Set("the and for with of to in on a an 게임 게임기 시리즈 사진 본체 발매 출시 일본 한국 미국 판 그해로 처음 첫 새 등 년 월".split(" "));
  const yearOf = s => { const m = String(s || "").match(/(19[5-9]\d|20[0-2]\d)/); return m ? +m[1] : null; };
  const words = s => String(s || "").toLowerCase().replace(/<[^>]*>/g, " ").split(/[\s·,()\[\]「」『』"'“”‘’:;/!?…~—–\-+&|.]+/)
    .filter(w => w.length >= 2 && !STOP.has(w) && !/^\d{1,4}$/.test(w));

  function pool(root){
    const out = [], seen = new Set();
    root.querySelectorAll("img").forEach(im => {
      if (im.closest(".timeline")) return;
      const src = im.getAttribute("data-big") || im.getAttribute("src");
      if (!src || seen.has(src) || /ytimg|youtube/.test(src)) return;   // 영상 썸네일은 빼고 사진만
      seen.add(src);
      const card = im.closest(".case,figure,.card,.cart,.box,li,div") || im.parentElement;
      const title = (card && card.querySelector("b,h4,figcaption b")?.textContent) || im.alt || "";
      const sub = (card && card.querySelector("small")?.textContent) || "";
      // 해: 진열장 해 딱지 → 부제 → 상자 그림 벽의 바로 위 제목(h3)
      let y = yearOf(card && card.querySelector(".yr")?.textContent) || yearOf(sub) || yearOf(title);
      if (!y){ let h = im.closest("section") && [...im.closest("section").querySelectorAll("h3")].filter(h => h.compareDocumentPosition(im) & Node.DOCUMENT_POSITION_FOLLOWING).pop(); y = h ? yearOf(h.textContent) : null; }
      out.push({src, title: title.trim(), tw: words(title + " " + im.alt), sw: words(sub), y, used: 0, contain: /\.png$/i.test(src)});
    });
    return out;
  }

  function score(c, text, names){
    let s = 0;
    for (const w of c.tw) if (text.includes(w)) s += w.length * (names.some(n => n.includes(w)) ? 2 : 1);
    for (const w of c.sw) if (w.length >= 3 && text.includes(w)) s += w.length * .3;
    return s;
  }

  function decorate(ul){
    if (ul.dataset.tlp) return;
    const root = ul.closest("#muBody,#museum,.mu") || document;
    const P = pool(root);
    ul.dataset.tlp = "1"; ul.classList.add("tlp");
    if (!P.length) return;
    let prev = "";
    ul.querySelectorAll(":scope > li").forEach(li => {
      // 글자 부분을 .tx 로 감싼다(사진 옆에 줄바꿈되게)
      const hasImg = li.querySelector(":scope > img");
      const tx = document.createElement("div"); tx.className = "tx";
      [...li.childNodes].forEach(n => { if (n !== hasImg) tx.appendChild(n); });
      li.appendChild(tx);
      if (hasImg){ hasImg.dataset.big = hasImg.dataset.big || hasImg.src; li.insertBefore(hasImg, tx); prev = hasImg.src; return; }
      const full = li.textContent, y = yearOf(li.querySelector("b")?.textContent) || yearOf(full);
      // 「·」「,」로 나뉜 항목마다 가장 맞는 사진 하나 → 서로 다른 사진 최대 3장
      const segs = tx.textContent.replace(/^\s*[\d.]+\s*(무렵)?/, "").split(/[·,]| — /).map(x => x.trim()).filter(Boolean);
      const picks = [];
      const pickFor = seg => {
        const text = seg.toLowerCase(), names = [...seg.matchAll(/[「『"]([^」』"]+)[」』"]/g)].map(m => m[1].toLowerCase());
        let best = null, bs = 1.5;
        for (const c of P){
          if (picks.includes(c)) continue;
          let s = score(c, text, names);
          if (s <= 0) continue;
          if (y && c.y) s += Math.max(0, 3 - Math.abs(c.y - y)) * .5;   // 같은 해 사진에 조금 더
          s -= c.used * 1.2 + (c.src === prev ? 3 : 0);
          if (s > bs){ bs = s; best = c; }
        }
        return best;
      };
      for (const seg of segs){ if (picks.length >= 3) break; const c = pickFor(seg); if (c) picks.push(c); }
      if (!picks.length){ const c = pickFor(full); if (c) picks.push(c); }
      if (!picks.length && y){   // 맞는 낱말이 없으면 가장 가까운 해의 덜 쓴 사진
        let best = null, bd = 1e9;
        for (const c of P){ if (!c.y || c.src === prev) continue; const d = Math.abs(c.y - y) * 3 + c.used * 4; if (d < bd){ bd = d; best = c; } }
        if (best && Math.abs(best.y - y) <= 4) picks.push(best);
      }
      picks.forEach(c => {
        c.used++;
        const im = document.createElement("img");
        im.src = c.src; im.alt = c.title; im.title = c.title; im.loading = "lazy"; im.referrerPolicy = "no-referrer"; im.dataset.big = c.src;
        if (c.contain) im.className = "fit";
        li.insertBefore(im, tx);
      });
      if (picks.length) prev = picks[picks.length - 1].src;
    });
  }

  const run = () => document.querySelectorAll("ul.timeline:not([data-tlp])").forEach(decorate);
  let t = 0;
  new MutationObserver(() => { clearTimeout(t); t = setTimeout(run, 60); }).observe(document.documentElement, {childList: true, subtree: true});
  addEventListener("load", run);
})();
