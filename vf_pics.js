/* 버추어 파이터 방 박물관 — 항목마다 그림을 붙이는 도구 (2026-11-26 사진 보강)
   VF_PICS.make(M, COV) → {pic(spec), card(o), charCard(c), thumb(en)}
   spec: "cover:원제"(칸의 상자 그림·마키) · "photo:방/파일|설명"(img/ 사진 — 위키미디어 공용은 museum_photos.js 에 작가·라이선스) · 없으면 시리즈 색 카드(SVG)
   내려받지 못한 사진(img/vf/ 에 없는 것)은 조용히 상자 그림·색 카드로 바꾼다. 공식 일러스트는 받지 않는다. */
(() => {
  "use strict";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  // 편마다 대표 색(시리즈 그림 카드·도감 카드)
  const COLOR = {"VF1": ["#2a5ad8", "#0b1c5a"], "VF2": ["#4a3fd0", "#16104f"], "VF3": ["#6c7078", "#23252b"], "VF4": ["#7a3fb8", "#241040"],
    "VF5": ["#e0782a", "#4a1e08"], "KIDS": ["#e0508a", "#4a0f2a"], "NEW": ["#1fb59a", "#06362e"], "HOME": ["#c43a30", "#4a0f0a"]};
  // 캐릭터 「처음 나온 편」 칸 → 그 편의 상자 그림·마키를 가진 원제, 색 키
  const FIRST = {"VF1": ["Virtua Fighter", "VF1"], "VF1 개발 중": ["Virtua Fighter", "VF1"], "VF2": ["Virtua Fighter 2", "VF2"], "VF3": ["Virtua Fighter 3", "VF3"],
    "VF4": ["Virtua Fighter 4", "VF4"], "VF4 에볼루션": ["Virtua Fighter 4 Evolution", "VF4"], "VF5": ["Virtua Fighter 5", "VF5"], "VF5 R": ["Virtua Fighter 5 R", "VF5"],
    "크로스로즈": ["Virtua Fighter Crossroads", "NEW"]};
  const svgCard = (title, sub, key) => {
    const [a, b] = COLOR[key] || COLOR.HOME;
    const t = esc(title).slice(0, 18);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
      <rect width="320" height="200" fill="url(#g)"/><path d="M0 150l80-60 60 40 70-70 110 90v50H0z" fill="#000" opacity=".22"/><text x="160" y="104" text-anchor="middle" font-family="Arial Black,Arial" font-size="64" font-weight="900" fill="#fff" opacity=".9">VF</text>
      <text x="160" y="140" text-anchor="middle" font-family="Malgun Gothic,Arial" font-size="17" font-weight="700" fill="#ffe27a">${t}</text><text x="160" y="164" text-anchor="middle" font-family="Malgun Gothic,Arial" font-size="12" fill="#fff" opacity=".8">${esc(sub || "")}</text></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  };

  function make(M, COV, PH, cfg){
    const has = f => { const [room, file] = f.includes("/") ? f.split("/") : ["vf", f]; if (room !== "vf") return true; return !!PH[file]; };
    const thumb = en => COV[en] || "";
    // spec → {src|img, cr, note}  (fallback 에는 fb = {title, sub, key})
    function pic(spec, fb){
      const [kind, rest] = String(spec || "").split(/:(.*)/s);
      const [val, note] = (rest || "").split("|");
      if (kind === "cover" && COV[val]) return {src: COV[val], cr: M.BOXCR, note: note || ""};
      if (kind === "photo" && has(val)) return {img: val.startsWith("vf/") ? val.slice(3) : val, cr: M.cr(val.startsWith("vf/") ? val.slice(3) : val), note: note || "", photo: true};
      const f = fb || {};
      return {src: svgCard(f.title || "버추어 파이터", f.sub || "", f.key || "HOME"), cr: "", note: "", card: true};
    }
    // 연표·뉴스·시스템·한국 이야기 칸 — 그림 + 제목 + 설명 한 장
    function card(o){
      const p = pic(o.spec, {title: o.fbTitle || o.t, sub: o.fbSub || "", key: o.key});
      return M.caseHtml({y: o.y, go: o.go, t: o.t, s: [o.s, p.note && `사진: ${p.note}`].filter(Boolean).join(" · "), ...(p.img ? {img: p.img} : {src: p.src}), cr: p.cr || undefined, p: o.p, li: o.li}, o.extra);
    }
    // 캐릭터 도감 카드 — 공식 일러스트는 받지 않는다: 처음 나온 편의 상자 그림(마키)을 흐리게 깔고 이니셜
    function charCard(c){
      const f = FIRST[c[1]] || ["Virtua Fighter", "VF1"], cv = COV[f[0]], [a, b] = COLOR[f[1]] || COLOR.VF1;
      let hs = 0; for (const ch of String(c[0])) hs = (hs * 31 + ch.charCodeAt(0)) >>> 0;   // 이름마다 다른 색조·다른 자리를 비춘다(같은 편 얼굴이 한 장으로 겹쳐 보이지 않게)
      const hue = hs % 360, px = 10 + (hs % 80), py = 10 + ((hs >> 3) % 80);
      const bg = cv ? `linear-gradient(hsla(${hue},75%,45%,.55),rgba(0,0,0,.72)),url('${cv}') ${px}% ${py}% / 330%` : `linear-gradient(160deg,${a},${b})`;
      const init = esc(String(c[0]).replace(/\(.*$/, "").trim().charAt(0));
      return `<div class="vfch"><div class="pic" style="background:${bg}"><i style="background:linear-gradient(160deg,${a},${b})">${init}</i><em>${esc(c[1])}</em></div>
        <div class="tx"><b>${esc(c[0])}</b><small>${esc([c[2], c[3]].filter(Boolean).join(" · ") || "공식 소개가 모호해 비움")}</small><p>${esc(c[4])}</p></div></div>`;
    }
    return {pic, card, charCard, thumb, svgCard, FIRST};
  }
  window.VF_PICS = {make, svgCard, COLOR};
})();
