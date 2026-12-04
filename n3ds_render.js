/* 내집 오락실 · 닌텐도 3DS — 기계·소품을 실물처럼 그리는 SVG (그림 파일 없이 코드로)
   이 방도 게임보이 어드밴스 방처럼 TV 대신 커다랗게 펼친 3DS(CSS, n3ds.html 의 .tv)가 화면이다 — 위 화면(입체)에 영상, 아래 터치 화면에 HOME 메뉴.
   카드는 몸 뒤쪽에 꽂혀 보이지 않으므로 N3DS_RENDER.console(kind) 는 빈 그림이다(꽂으면 아래 화면 HOME 메뉴에 카드 아이콘이 뜬다).
   N3DS_RENDER.hand(kind, art) → 실물 비율의 작은 3DS(진열장·인트로용, 200×130)
   kind: 3ds(2011 · 코발트 블루) · ll(2012 3DS XL · 레드×블랙) · new(2014 New 3DS XL · 메탈릭 블루) · new2dsll(2017 New 2DS XL · 블랙×터쿼이즈)
   (같은 때 만드는 닌텐도 DS 방 nds_render.js 와 겹치지 않게 전역 이름은 N3DS_RENDER, 그라디언트 id 는 「n3」 머리글자) */
(() => {
  "use strict";
  let uid = 0;
  const BODY = {"3ds": ["#2f7ad6", "#123f86", "#0d1830"], ll: ["#d3242e", "#7a0d14", "#141416"], new: ["#4d62c4", "#26307a", "#15172a"], new2dsll: ["#2b2d33", "#111214", "#36c6bd"]};
  const strip = s => s.replace(/^<svg[^>]*>|<\/svg>$/g, "");

  // 카드는 뒤쪽 틈 — 큰 3DS 에서는 보이지 않는다
  function console_(){
    return {svg: `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"></svg>`, slot: {x: 168, y: 160, w: 64}};
  }

  // 작은 3DS(펼친 모습) — 200×130 · 위 뚜껑에 입체 화면, 아래 몸에 터치 화면·슬라이드 패드·십자·ABXY
  function hand(kind, art){
    const id = "n3" + (++uid), k = BODY[kind] ? kind : "3ds", [a, b, c] = BODY[k];
    const two = k === "new2dsll", inner = k === "3ds" ? "#1d2230" : k === "new" ? "#1a1c2c" : "#151517";
    const grad = `<defs><linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
      <clipPath id="c${id}"><rect x="65" y="12" width="70" height="42"/></clipPath><clipPath id="d${id}"><rect x="76" y="73" width="48" height="36"/></clipPath></defs>`;
    const pic = (cl, x, y, w, h) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${cl}${id})"/>` : "";
    const pad = (x, y, s) => `<path d="M${x - s} ${y - s / 3}h${s * 2 / 3}v${-s * 2 / 3}h${s * 2 / 3}v${s * 2 / 3}h${s * 2 / 3}v${s * 2 / 3}h${-s * 2 / 3}v${s * 2 / 3}h${-s * 2 / 3}v${-s * 2 / 3}h${-s * 2 / 3}z" fill="#222"/>`;
    const abxy = k === "new" ? ["#3a7bd5", "#2bb34a", "#e03a3a", "#f2c21b"] : ["#333", "#333", "#333", "#333"];
    return `<svg viewBox="0 0 200 130" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${grad}
      <rect x="52" y="3" width="96" height="60" rx="8" fill="url(#g${id})" stroke="#0005"/><rect x="56" y="7" width="88" height="52" rx="5" fill="${two ? "#18191c" : inner}"/>
      <rect x="65" y="12" width="70" height="42" fill="#0a0c12"/>${pic("c", 65, 12, 70, 42)}
      <rect x="65" y="12" width="70" height="42" fill="url(#g${id})" opacity=".08"/>
      ${two ? "" : `<rect x="138" y="18" width="3" height="18" rx="1.5" fill="#555"/><rect x="138" y="22" width="3" height="5" fill="#ccc"/>`}
      <circle cx="100" cy="9" r="1.2" fill="#000"/>
      <rect x="54" y="61" width="92" height="5" rx="2" fill="${b}"/>
      <rect x="52" y="64" width="96" height="62" rx="8" fill="url(#g${id})" stroke="#0005"/>
      <rect x="74" y="71" width="52" height="40" rx="2" fill="#16181d"/><rect x="76" y="73" width="48" height="36" fill="#dfe8f2"/>${pic("d", 76, 73, 48, 36)}
      <circle cx="63" cy="80" r="6.5" fill="#2a2b30"/><circle cx="63" cy="80" r="4.5" fill="#4a4c52"/>${pad(63, 103, 7)}
      <circle cx="139" cy="85" r="3.6" fill="${abxy[2]}"/><circle cx="133" cy="91" r="3.6" fill="${abxy[3]}"/><circle cx="145" cy="91" r="3.6" fill="${abxy[0]}"/><circle cx="139" cy="97" r="3.6" fill="${abxy[1]}"/>
      ${k === "new" ? `<circle cx="133" cy="78" r="1.6" fill="#333"/>` : ""}
      <rect x="86" y="115" width="28" height="5" rx="2.5" fill="#0003"/><rect x="96" y="115.5" width="8" height="4" rx="2" fill="#ddd"/>
      <circle cx="140" cy="118" r="1.8" fill="${c === "#36c6bd" ? c : "#4af"}"/></svg>`;
  }
  // 닫힌 3DS XL — 진열장용
  function closed(kind){
    const id = "n3" + (++uid), [a, b] = BODY[kind] || BODY.ll;
    return `<svg viewBox="0 0 200 130" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="g${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
      <rect x="40" y="30" width="120" height="76" rx="12" fill="#141416"/><rect x="40" y="24" width="120" height="76" rx="12" fill="url(#g${id})" stroke="#0005"/>
      <path d="M52 30h96" stroke="#fff5" stroke-width="2"/><text x="100" y="68" text-anchor="middle" font-family="Arial" font-weight="700" font-size="9" fill="#fff9">Nintendo 3DS XL</text></svg>`;
  }
  // 진열장(400×170): 3DS(2011)·3DS XL(닫힘)·New 2DS XL(2017)
  function showcase(){
    return `<svg viewBox="0 0 400 170" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="200" cy="160" rx="170" ry="8" fill="#000" opacity=".4"/>
      <g transform="translate(-38 30)">${strip(hand("3ds"))}</g>
      <g transform="translate(108 52) scale(.82)">${strip(closed("ll"))}</g>
      <g transform="translate(214 30)">${strip(hand("new2dsll"))}</g></svg>`;
  }
  // 앞에 놓인 다른 3DS 와 엇갈림 통신(초록 불) — 240×110
  function pad(kind){
    const other = kind === "ll" ? "3ds" : "ll";
    return `<svg viewBox="0 0 240 110" xmlns="http://www.w3.org/2000/svg"><g transform="translate(0 8) scale(.8)">${strip(closed(other))}</g>
      <circle cx="122" cy="40" r="4" fill="#3f6"><animate attributeName="opacity" values="1;.2;1" dur="1.6s" repeatCount="indefinite"/></circle>
      <path d="M140 40q14 -10 0 -20M150 46q24 -16 0 -32" stroke="#3f6" stroke-width="3" fill="none" opacity=".7"/>
      <g transform="translate(176 22)"><rect x="-22" y="-14" width="58" height="30" rx="8" fill="#fff" stroke="#999"/><path d="M-4 16l-6 10l12 -10z" fill="#fff" stroke="#999"/>
        <circle cx="6" cy="0" r="7" fill="#f3d2b0"/><rect x="-1" y="6" width="14" height="8" rx="3" fill="#3a8be0"/><text x="22" y="5" font-family="Noto Sans KR,Arial" font-weight="700" font-size="9" fill="#333">엇갈림!</text></g></svg>`;
  }

  const img = (art, x, y, w, h, extra) => art ? `<image href="${art}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" ${extra || ""}/>` : "";
  function prop(k, art){
    switch (k){
      case "stylus":   // 터치 펜(늘어나는 펜)
        return `<svg viewBox="0 0 110 60"><g transform="rotate(-14 55 30)"><rect x="8" y="27" width="86" height="6" rx="3" fill="#2b2d33"/><rect x="60" y="27" width="34" height="6" rx="3" fill="#9ea4ad"/><path d="M94 27l10 3l-10 3z" fill="#555"/><circle cx="12" cy="30" r="3" fill="#2f7ad6"/></g></svg>`;
      case "cradle":   // 충전 받침대(올려 두면 충전)
        return `<svg viewBox="0 0 110 60"><path d="M10 50h90l-8 -22h-74z" fill="#e8e8ea" stroke="#999"/><rect x="24" y="24" width="62" height="8" rx="3" fill="#bbb"/><circle cx="90" cy="44" r="2.5" fill="#f80"/><path d="M100 50q8 0 8 -10" stroke="#555" stroke-width="3" fill="none"/></svg>`;
      case "cardcase": // 카드 케이스(그해 상자 그림) — 흰 케이스 위에 「NINTENDO 3DS」 띠
        return `<svg viewBox="0 0 100 110"><path d="M10 10l8 -6h76l-8 6z" fill="#ddd"/><path d="M86 10l8 -6v96l-8 6z" fill="#aaa"/><rect x="10" y="10" width="76" height="96" fill="#fff"/>${img(art, 12, 22, 72, 82)}<rect x="10" y="10" width="76" height="12" fill="#fff"/><rect x="10" y="20" width="76" height="2" fill="#d4002a"/><text x="48" y="19" text-anchor="middle" font-family="Arial" font-weight="700" font-size="6.5" fill="#d4002a">NINTENDO 3DS</text></svg>`;
      case "card":     // 작은 카드 두 장(모서리 한쪽이 비스듬)
        return `<svg viewBox="0 0 110 70">${[0, 1].map(i => `<g transform="translate(${10 + i * 48} ${10 + i * 6}) rotate(${-10 + i * 18} 18 20)"><path d="M0 0h32l4 4v36h-36z" fill="#8d8e94"/><rect x="4" y="4" width="28" height="24" fill="#fff"/>${img(art, 4, 4, 28, 24)}<rect x="4" y="32" width="28" height="4" fill="#666"/></g>`).join("")}</svg>`;
      case "ar":       // AR 카드 — 카메라로 비추면 탁자 위에 캐릭터가 서 있다
        return `<svg viewBox="0 0 100 80"><rect x="14" y="8" width="58" height="66" rx="4" fill="#fff" stroke="#aaa"/><rect x="22" y="16" width="42" height="42" fill="#111"/><rect x="30" y="24" width="26" height="26" fill="#f2c21b"/><text x="43" y="45" text-anchor="middle" font-family="Arial Black" font-size="20" fill="#7a4a00">?</text><text x="43" y="68" text-anchor="middle" font-family="Arial" font-weight="700" font-size="6" fill="#555">AR CARD</text></svg>`;
      case "cpp":      // 확장 슬라이드 패드 — 왼손잡이용이 아니라 두 번째 슬라이드 패드
        return `<svg viewBox="0 0 130 80"><path d="M10 20q0 -10 10 -10h90q10 0 10 10v34q0 16 -18 16h-74q-18 0 -18 -16z" fill="#2b2d33"/><rect x="30" y="16" width="70" height="30" rx="4" fill="#111"/><circle cx="108" cy="36" r="9" fill="#4a4c52"/><circle cx="108" cy="36" r="6" fill="#6a6c72"/><rect x="20" y="8" width="18" height="6" rx="3" fill="#555"/><rect x="92" y="8" width="18" height="6" rx="3" fill="#555"/></svg>`;
      case "amiibo":   // 아미보(받침대에 선 피규어 — NFC)
        return `<svg viewBox="0 0 70 90"><ellipse cx="35" cy="80" rx="26" ry="7" fill="#1a1a1c"/><ellipse cx="35" cy="77" rx="26" ry="7" fill="#d4002a"/><path d="M35 14l7 16h17l-14 10l6 17l-16 -10l-16 10l6 -17l-14 -10h17z" fill="#f2c21b" stroke="#a07000"/><rect x="31" y="56" width="8" height="18" fill="#c89000"/></svg>`;
      case "mag":
        return `<svg viewBox="0 0 110 140"><rect x="6" y="6" width="96" height="128" fill="#fffbe6" stroke="#999"/>${img(art, 12, 34, 84, 76)}<rect x="6" y="6" width="96" height="28" fill="#d4002a"/>
          <text x="54" y="27" text-anchor="middle" font-family="Black Han Sans,Arial Black" font-size="16" fill="#fff">게임 잡지</text><text x="54" y="124" text-anchor="middle" font-family="Noto Sans KR,Arial" font-weight="700" font-size="8" fill="#d4002a">3DS 한글판 소식</text></svg>`;
    }
    return "";
  }

  window.N3DS_RENDER = {console: console_, pad, prop, showcase, hand, closed};
})();
