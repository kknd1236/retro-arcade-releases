/* 내집 오락실(MSX 방) — 기타 두 대, 앰프, 카세트 데크, 달력의 달.
   그림 파일 없이 SVG·CSS 로 그린다. 노래는 모든 방 공용 길보드 엔진(gilboard.js, window.GIL)이 숨긴 유튜브로 튼다
   — 이 파일은 데크·앰프·달력·기타를 그 엔진의 단추로 쓰는 그림일 뿐. 곡 목록(테이프 속지)도 GIL 의 것.
   자료: music.js (tools/find_music.py) — 그달 가요 차트 열 곡(1983~2011 — KBS 가요톱10·SBS 인기가요), 「93~ 내 연습 테이프」.
   home.html 과는 이벤트(msx:year·msx:mute)로만 이어진다. TV 소리 줄이기(msxTv.duck)는 GIL 이 한다.
   노래가 나오는 동안 위 단추 줄에 「♪ 음악 끄기」, 앰프·▶ 를 다시 눌러도 멈춘다. */
(() => {
  "use strict";
  const MU = window.MSX_MUSIC;
  const room = document.getElementById("room"), cal = document.getElementById("cal");
  if (!MU || !room || !cal) return;
  const $ = s => document.querySelector(s);
  const pad = n => String(n).padStart(2, "0");

  /* ================= 그림 ================= */
  const css = `
/* 바닥 소품 자리 옮김: 기타·앰프가 들어갈 자리 */
.hapbox{left:8px;top:640px}
.disk{left:1262px;top:552px}
.mouse{left:902px;top:690px}
/* 달력: 달 넘기기 */
.cal .top::after{content:attr(data-m);font:400 20px/1 "Black Han Sans";right:7px;bottom:2px;color:#c0262c;text-shadow:0 0 3px #fff,0 0 6px #fff}
.cal .mflip{position:absolute;top:84px;width:30px;height:30px;border-radius:50%;border:0;padding:0;background:#c0262c;color:#fff;font:700 15px/30px "Noto Sans KR";cursor:pointer;box-shadow:0 2px 0 #0006;z-index:3}
.cal .mflip.p{left:-16px}.cal .mflip.n{right:-16px}
.cal .mflip:hover{filter:brightness(1.2)}
.cal .tapeTag{position:absolute;left:10px;right:10px;bottom:16px;font:400 17px/1 "Nanum Pen Script";color:#c0262c;pointer-events:none}
.cal.flip{animation:calflip .45s ease-out}
@keyframes calflip{0%{transform:rotate(-1.5deg) perspective(400px) rotateX(0)}40%{transform:rotate(-1.5deg) perspective(400px) rotateX(-70deg)}100%{transform:rotate(-1.5deg) perspective(400px) rotateX(0)}}

/* 기타 */
.gtr{position:absolute;z-index:5;cursor:pointer;filter:drop-shadow(5px 8px 5px #0008)}
.gtr svg{display:block;width:100%;height:100%;overflow:visible}
.gtr:hover{filter:drop-shadow(5px 8px 5px #0008) brightness(1.12)}
.gtr .tag{position:absolute;left:50%;top:-26px;transform:translateX(-50%);white-space:nowrap;padding:2px 8px;border-radius:10px;background:#000a;font:700 12px "Noto Sans KR";color:#fff;opacity:0;transition:opacity .2s;pointer-events:none}
.gtr:hover .tag{opacity:1}
.agtr{left:250px;top:766px;width:380px;height:130px;transform:rotate(-5deg)}
.egtr{left:1128px;top:505px;width:112px;height:350px;transform:rotate(9deg);transform-origin:50% 100%}
.gtr.vib .s{animation:vibY .07s linear infinite}
.egtr.vib .s{animation-name:vibX}
@keyframes vibY{50%{transform:translateY(.8px)}}
@keyframes vibX{50%{transform:translateX(.8px)}}
.cable{position:absolute;left:0;top:0;width:1600px;height:900px;z-index:4;pointer-events:none;overflow:visible}

/* 앰프 */
.amp{position:absolute;left:962px;top:744px;width:156px;height:142px;z-index:5;border-radius:9px;
  background:repeating-linear-gradient(45deg,#0000 0 2px,#ffffff06 2px 3px),linear-gradient(#2a2a2c,#121213);
  box-shadow:0 12px 16px #000a,inset 0 0 0 3px #3a3a3d,inset 0 2px 0 #ffffff22}
.amp::before{content:"";position:absolute;left:52px;top:-9px;width:52px;height:12px;border-radius:7px 7px 0 0;border:4px solid #1a1a1b;border-bottom:0}
.amp .pnl{position:absolute;left:8px;right:8px;top:8px;height:28px;border-radius:3px;background:linear-gradient(#d9d4c6,#a9a394);box-shadow:inset 0 1px 0 #fff8,inset 0 -1px 0 #0005}
.amp .pnl i{position:absolute;top:4px;width:14px;height:14px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#666,#111 70%);box-shadow:0 1px 0 #0008;font-style:normal}
.amp .pnl i::after{content:"";position:absolute;left:6px;top:1px;width:2px;height:5px;background:#f2c14e;border-radius:1px}
.amp .pnl em{position:absolute;bottom:1px;font:700 4.6px/1 Arial;color:#3a3a3a;font-style:normal;letter-spacing:.3px}
.amp .pnl .vol{left:10px;cursor:pointer}
.amp .pnl .vol::after{transform:rotate(var(--r,0deg));transform-origin:1px 6px}
.amp .pnl .lamp{left:94px;top:7px;width:9px;height:9px;background:radial-gradient(circle at 35% 30%,#ff9a9a,#5a0a0a 70%)}
.amp .pnl .lamp::after{display:none}
.amp.on .pnl .lamp{background:radial-gradient(circle at 35% 30%,#fff,#ff2a2a 50%,#a00);box-shadow:0 0 8px #ff3030}
.amp .pnl .jack{left:118px;top:6px;width:10px;height:10px;background:radial-gradient(#000 0 30%,#bbb 34% 60%,#555 64%)}
.amp .pnl .jack::after{display:none}
.amp .cloth{position:absolute;left:10px;right:10px;top:42px;bottom:10px;border-radius:4px;overflow:hidden;
  background:repeating-linear-gradient(90deg,#0000 0 1px,#0003 1px 2px),repeating-linear-gradient(#0000 0 1px,#0002 1px 2px),radial-gradient(circle at 50% 50%,#6b5a3c 0 26%,#a8936a 27% 30%,#c9b48a 31%);
  box-shadow:inset 0 0 0 2px #1a1a1b,inset 0 0 12px #0008}
.amp .cloth::after{content:"";position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,#0000 0 25%,#0003 40%,#0000 60%);opacity:0}
.amp.on .cloth{animation:thump .43s ease-in-out infinite}
.amp.on .cloth::after{animation:cone .43s ease-in-out infinite}
@keyframes thump{50%{transform:scale(1.012)}}
@keyframes cone{50%{opacity:1}}
.amp .logo{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);padding:2px 6px;border-radius:2px;background:#1a1a1b;color:#e9e1cf;font:italic 900 9px/1 "Arial Black",Arial;letter-spacing:1px;box-shadow:0 1px 0 #fff3}
.amp .tag,.deck .tag{position:absolute;left:50%;bottom:-24px;transform:translateX(-50%);white-space:nowrap;padding:2px 8px;border-radius:10px;background:#000a;font:700 12px "Noto Sans KR";color:#fff;opacity:0;transition:opacity .2s;pointer-events:none}
.amp:hover .tag{opacity:1}

/* 카세트 데크(앰프 위) */
.deck{position:absolute;left:968px;top:704px;width:144px;height:42px;z-index:6;border-radius:5px 5px 3px 3px;
  background:linear-gradient(#e8e9ec,#a9adb4);box-shadow:0 4px 6px #0008,inset 0 1px 0 #fff,inset 0 -2px 0 #0003}
.deck .win2{position:absolute;left:6px;top:5px;width:72px;height:32px;border-radius:3px;background:#1c1c1e;box-shadow:inset 0 0 0 2px #555;cursor:pointer;overflow:hidden}
.deck .cas{position:absolute;left:3px;right:3px;top:3px;bottom:3px;border-radius:2px;background:#e9e2cf}
.deck .cas b{position:absolute;left:2px;right:2px;top:1px;font:400 8.5px/1 "Nanum Pen Script";color:#1d3fa0;white-space:nowrap;overflow:hidden;text-align:center}
.deck .cas .rl{position:absolute;top:11px;width:13px;height:13px;border-radius:50%;background:repeating-conic-gradient(#fff 0 30deg,#333 30deg 60deg);box-shadow:0 0 0 2px #5b3a22}
.deck .cas .rl.a{left:12px}.deck .cas .rl.b{right:12px}
.deck .cas .rl::after{content:"";position:absolute;inset:4px;border-radius:50%;background:#e9e2cf}
.deck.on .rl{animation:reel 1s linear infinite}
@keyframes reel{to{transform:rotate(360deg)}}
.deck .cas.rock{background:#2a2a2a}
.deck .cas.rock b{color:#ffdf6a}
.deck .cas.rock .rl::after{background:#2a2a2a}
.deck .cas.pop{background:#cfe3f5}.deck .cas.pop b{color:#c0262c}.deck .cas.pop .rl::after{background:#cfe3f5}
.deck .cas.enka{background:#f3d6d9}.deck .cas.enka b{color:#7a1020}.deck .cas.enka .rl::after{background:#f3d6d9}
.deck .lcd{position:absolute;left:82px;top:5px;width:56px;height:12px;border-radius:2px;background:#1f2a14;color:#9dff6a;font:5.5px/12px "Press Start 2P";white-space:nowrap;overflow:hidden;text-align:center;box-shadow:inset 0 0 0 1px #000}
.deck .btns{position:absolute;left:82px;top:20px;display:flex;gap:2px}
.deck .btns button{width:13px;height:16px;padding:0;border:0;border-radius:2px;background:linear-gradient(#f4f4f6,#9a9ea6);box-shadow:0 2px 0 #4a4d52;font:700 7px/16px Arial;color:#222;cursor:pointer}
.deck .btns button:active,.deck .btns button.dn{transform:translateY(1px);box-shadow:0 1px 0 #4a4d52}
.deck:hover .tag{opacity:1}

/* 테이프 속지(곡 목록) */
  padding:16px 18px 14px;border-radius:6px;background:#f4ecd6;color:#2b1d12;box-shadow:0 18px 40px #000c,inset 0 0 0 1px #0002}
#ytMusicBox{position:fixed;left:0;bottom:0;width:200px;height:113px;opacity:0;pointer-events:none;z-index:-1;overflow:hidden}
@media (prefers-reduced-motion:reduce){.amp.on .cloth,.amp.on .cloth::after,.deck.on .rl,.gtr.vib .s,.cal.flip{animation:none !important}}
`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  // 일렉트릭 기타(스트랫 꼴, 선버스트) — 세로, 위가 헤드
  const fretsE = () => { let y = 66, h = 15, out = ""; for (let i = 0; i < 21; i++){ y += h; h *= .955; if (y > 250) break; out += `<line x1="55" x2="75" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}"/>`; } return out; };
  const stringsE = () => [0, 1, 2, 3, 4, 5].map(i => `<line class="s" x1="${57.5 + i * 3}" y1="64" x2="${56 + i * 3.6}" y2="350" stroke="${i < 3 ? "#cfc6b0" : "#eee"}" stroke-width="${(1.1 - i * .12).toFixed(2)}"/>`).join("");
  const EGTR = `<svg viewBox="0 0 130 400" aria-hidden="true">
    <defs><radialGradient id="sbE" cx="50%" cy="58%" r="60%"><stop offset="0" stop-color="#f4b63c"/><stop offset=".55" stop-color="#c2561a"/><stop offset=".85" stop-color="#4a1606"/><stop offset="1" stop-color="#1a0802"/></radialGradient>
      <linearGradient id="mpE" x1="0" x2="1"><stop offset="0" stop-color="#e2be7c"/><stop offset=".5" stop-color="#f3d9a2"/><stop offset="1" stop-color="#d4ac66"/></linearGradient></defs>
    <path d="M48 68 L45 12 Q45 0 58 0 L80 3 Q90 6 87 18 L81 40 Q79 52 81 68 Z" fill="url(#mpE)" stroke="#8a6a3a" stroke-width=".8"/>
    ${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="43" cy="${9 + i * 9.5}" r="3.3" fill="#d9dde2" stroke="#777" stroke-width=".6"/><circle cx="50" cy="${9 + i * 9.5}" r="1.6" fill="#b9bec5"/>`).join("")}
    <text x="68" y="40" font-family="Arial Black,Arial" font-size="6.5" font-style="italic" fill="#3a2a14" transform="rotate(-90 68 40)" text-anchor="middle">STRAT</text>
    <rect x="53" y="62" width="24" height="192" fill="url(#mpE)"/>
    <rect x="55" y="64" width="20" height="188" fill="#3b2414"/>
    <rect x="54" y="62" width="22" height="3" fill="#f4efe4"/>
    <g stroke="#cfd3d8" stroke-width="1.1">${fretsE()}</g>
    ${[96, 124, 146, 166, 200, 206].map(y => `<circle cx="${y === 200 ? 62 : y === 206 ? 68 : 65}" cy="${y === 206 ? 200 : y}" r="1.7" fill="#efe6d0"/>`).join("")}
    <path d="M40 240 Q30 222 18 230 Q4 240 10 270 Q16 296 8 320 Q0 352 22 378 Q48 400 82 394 Q120 388 124 352 Q128 322 112 300 Q104 286 114 262 Q122 240 108 226 Q98 220 92 240 Q86 252 65 252 Q46 252 40 240 Z" fill="url(#sbE)" stroke="#120602" stroke-width="1.2"/>
    <path d="M26 262 Q20 300 32 330 Q44 352 70 352 L98 346 Q108 322 94 302 L98 262 Q82 254 65 256 Q42 256 26 262 Z" fill="#f6f1e6" stroke="#bdb6a6" stroke-width=".8"/>
    ${[272, 296, 320].map((y, i) => `<rect x="53" y="${y}" width="24" height="9" rx="3" fill="#f3efe4" stroke="#aaa" stroke-width=".7" transform="rotate(${i === 2 ? -8 : 0} 65 ${y + 4})"/>${[0, 1, 2, 3, 4, 5].map(k => `<circle cx="${56.5 + k * 3.4}" cy="${y + 4.5}" r=".9" fill="#888" transform="rotate(${i === 2 ? -8 : 0} 65 ${y + 4})"/>`).join("")}`).join("")}
    <rect x="51" y="342" width="30" height="13" rx="2" fill="#cfd3d8" stroke="#888" stroke-width=".7"/>
    ${[[98, 334], [104, 350], [99, 366]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.4" fill="#f6f1e6" stroke="#999" stroke-width=".7"/><circle cx="${x}" cy="${y}" r="2" fill="#ddd"/>`).join("")}
    <line x1="84" y1="356" x2="94" y2="346" stroke="#eee" stroke-width="2.5" stroke-linecap="round"/>
    <ellipse cx="114" cy="372" rx="4" ry="3" fill="#cfd3d8" stroke="#555" stroke-width=".7"/>
    ${stringsE()}
  </svg><span class="tag">일렉트릭 기타 — 누르면 「93~ 내 연습 테이프」</span>`;

  // 어쿠스틱 기타 — 바닥에 눕혀 둠, 오른쪽이 헤드
  const fretsA = () => { let x = 330, w = 15, out = ""; for (let i = 0; i < 16; i++){ x -= w; w *= .955; if (x < 214) break; out += `<line y1="56" y2="74" x1="${x.toFixed(1)}" x2="${x.toFixed(1)}"/>`; } return out; };
  const stringsA = () => [0, 1, 2, 3, 4, 5].map(i => `<line class="s" x1="62" y1="${49.5 + i * 6.2}" x2="332" y2="${58 + i * 2.8}" stroke="${i > 2 ? "#d8b36a" : "#eee"}" stroke-width="${(.6 + i * .14).toFixed(2)}"/>`).join("");
  const AGTR = `<svg viewBox="0 0 380 130" aria-hidden="true">
    <defs><radialGradient id="wdA" cx="40%" cy="45%" r="70%"><stop offset="0" stop-color="#f6cf86"/><stop offset=".7" stop-color="#d79a4a"/><stop offset="1" stop-color="#8e5420"/></radialGradient></defs>
    <path d="M20 65 Q20 5 78 5 Q118 5 128 28 Q136 18 165 16 Q212 16 214 65 Q212 114 165 114 Q136 112 128 102 Q118 125 78 125 Q20 125 20 65 Z" fill="url(#wdA)" stroke="#5a3418" stroke-width="1.4"/>
    <path d="M24 65 Q24 9 78 9 Q116 9 126 32 Q136 22 165 20 Q208 20 210 65 Q208 110 165 110 Q136 108 126 98 Q116 121 78 121 Q24 121 24 65 Z" fill="none" stroke="#f4e2c0" stroke-width="2"/>
    <path d="M176 40 Q196 44 194 66 Q192 84 176 88 Q186 70 176 40 Z" fill="#3a1e0c" opacity=".85"/>
    <circle cx="150" cy="65" r="22" fill="none" stroke="#3a2212" stroke-width="3"/>
    <circle cx="150" cy="65" r="26" fill="none" stroke="#7a4a26" stroke-width="1.2" stroke-dasharray="2 2"/>
    <circle cx="150" cy="65" r="19" fill="#1a0f06"/>
    <rect x="54" y="40" width="14" height="50" rx="4" fill="#3a2212"/>
    <line x1="62" y1="46" x2="62" y2="84" stroke="#f4efe4" stroke-width="1.6"/>
    ${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="58" cy="${49.5 + i * 6.2}" r="1.3" fill="#f4efe4"/>`).join("")}
    <rect x="206" y="55" width="128" height="20" fill="#3b2414"/>
    <path d="M206 54 Q200 65 206 76 L214 76 L214 54 Z" fill="#8e5420"/>
    <g stroke="#cfd3d8" stroke-width="1">${fretsA()}</g>
    ${[300, 272, 250, 232].map(x => `<circle cx="${x}" cy="65" r="1.6" fill="#efe6d0"/>`).join("")}
    <rect x="331" y="54" width="3" height="22" fill="#f4efe4"/>
    <path d="M334 52 L372 46 Q378 46 378 52 L378 78 Q378 84 372 84 L334 78 Z" fill="#3a2212" stroke="#1a0f06" stroke-width="1"/>
    ${[0, 1, 2].map(i => `<rect x="${342 + i * 12}" y="40" width="5" height="9" rx="2" fill="#d9dde2"/><rect x="${342 + i * 12}" y="81" width="5" height="9" rx="2" fill="#d9dde2"/><circle cx="${344.5 + i * 12}" cy="55" r="1.5" fill="#bbb"/><circle cx="${344.5 + i * 12}" cy="75" r="1.5" fill="#bbb"/>`).join("")}
    ${stringsA()}
  </svg><span class="tag">어쿠스틱 기타 — 누르면 한 번 퉁겨 봄</span>`;

  const html = `
    <div class="gtr agtr" id="aGtr" title="어쿠스틱 기타">${AGTR}</div>
    <svg class="cable" viewBox="0 0 1600 900" aria-hidden="true"><path d="M1232 868 C1250 896 1196 902 1160 892 C1128 884 1134 830 1124 800 C1118 778 1100 772 1090 768" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round"/><path d="M1232 868 C1250 896 1196 902 1160 892 C1128 884 1134 830 1124 800 C1118 778 1100 772 1090 768" fill="none" stroke="#ffffff22" stroke-width="1.5" stroke-linecap="round" transform="translate(-1 -1)"/></svg>
    <div class="amp" id="amp" title="기타 앰프 — 음악 스피커">
      <div class="pnl"><i class="vol" id="ampVol" title="VOLUME — 누르면 음량 바꾸기"></i><em style="left:7px">VOLUME</em><i style="left:34px"></i><em style="left:35px">TREBLE</em><i style="left:58px"></i><em style="left:61px">BASS</em><i class="lamp"></i><em style="left:90px">POWER</em><i class="jack"></i><em style="left:116px">INPUT</em></div>
      <div class="cloth"></div><b class="logo">GUITAR AMP 30W</b><span class="tag">기타 앰프 — 노래가 여기서 나와요</span></div>
    <div class="deck" id="deck" title="카세트 데크">
      <div class="win2" id="deckWin" title="테이프 속지 보기(곡 목록)"><div class="cas" id="cas"><b id="casLbl"></b><i class="rl a"></i><i class="rl b"></i></div></div>
      <div class="lcd" id="deckLcd">STOP</div>
      <div class="btns"><button id="dPlay" aria-label="재생">▶</button><button id="dNext" aria-label="다음 곡">⏭</button><button id="dStop" aria-label="정지">■</button><button id="dEject" aria-label="테이프 바꾸기">⏏</button></div>
      <span class="tag">카세트 데크 — ▶ ⏭ ■ · ⏏ 테이프 바꾸기 · 창을 누르면 곡 목록</span></div>
    <div class="gtr egtr" id="eGtr" title="일렉트릭 기타">${EGTR}</div>`;
  const dim = room.querySelector(".dim");
  dim.insertAdjacentHTML("beforebegin", html);
  cal.insertAdjacentHTML("beforeend", `<button class="mflip p" id="mPrev" aria-label="지난달">‹</button><button class="mflip n" id="mNext" aria-label="다음 달">›</button><span class="tapeTag" id="calTape"></span>`);
  const hud = $(".hud");
  if (hud) hud.insertAdjacentHTML("beforeend", `<button id="musicOff" hidden title="카세트 음악 끄기 (P)">♪ 음악 끄기</button>`);
  document.body.insertAdjacentHTML("beforeend", ``);

  /* ================= 상태 — 노래는 공용 길보드 엔진(gilboard.js, window.GIL)이 튼다 ================= */
  const G = window.GIL;
  if (!G) return;
  const toast = t => G.toast(t);
  let year = 0, muted = false;
  const S = () => G.state;
  const hasChart = y => !!MU.months[`${y}-01`];

  function render(){
    const s = S();
    cal.querySelector(".top").setAttribute("data-m", `${s.month}월`);
    $("#calTape").textContent = s.tape === "chart" ? `♪ ${s.month}월 차트 테이프` : "";
    $("#casLbl").textContent = s.tape === "chart" ? `길보드 히트곡 ${G.short()}` : s.tape === "rock" ? "93~ 내 연습 테이프" : G.label();
    ["rock", "pop", "enka"].forEach(t => $("#cas").classList.toggle(t, s.tape === t));
    $("#amp").classList.toggle("on", s.playing);
    $("#deck").classList.toggle("on", s.playing);
    $("#dPlay").classList.toggle("dn", s.playing);
    $("#ampVol").style.setProperty("--r", `${-135 + s.vol * 27}deg`);
    const so = G.songs()[s.ti];
    $("#deckLcd").textContent = s.playing && so ? `${s.ti + 1} ${so.title}` : "STOP";
    if ($("#musicOff")) $("#musicOff").hidden = !s.playing;
  }
  G.on(render);
  const playAt = k => G.playAt(k), next = () => G.next(), stop = () => G.stop(), setTape = (t, p) => G.setTape(t, p);
  const showList = on => G.showList(on);
  function setMonth(m, flip){
    if (flip){ cal.classList.remove("flip"); void cal.offsetWidth; cal.classList.add("flip"); }
    G.setMonth(m);
  }


  /* ---- 소리(효과음): 기타 줄을 퉁기는 소리 — 카플러스-스트롱 ---- */
  let ac = null;
  function ctx(){ try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); return ac; } catch (e) { return null; } }
  function pluck(c, f, t, dur, out, bright){
    const sr = c.sampleRate, n = Math.floor(sr * dur), buf = c.createBuffer(1, n, sr), d = buf.getChannelData(0), N = Math.max(2, Math.round(sr / f));
    for (let i = 0; i < N; i++) d[i] = Math.random() * 2 - 1;
    const k = bright ? .4985 : .497;
    for (let i = N; i < n; i++) d[i] = k * (d[i - N] + d[i - N + 1 < i ? i - N + 1 : i - N]);
    const s = c.createBufferSource(); s.buffer = buf; s.connect(out); s.start(t);
  }
  function strum(freqs, electric){
    if (muted) return;
    const c = ctx(); if (!c) return;
    const t = c.currentTime + .02, g = c.createGain();
    g.gain.value = electric ? .5 : .35;
    let out = g;
    if (electric){
      const ws = c.createWaveShaper(), cv = new Float32Array(1024);
      for (let i = 0; i < 1024; i++){ const x = i / 512 - 1; cv[i] = Math.tanh(x * 6); }
      ws.curve = cv; const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2600;
      const post = c.createGain(); post.gain.value = .16;
      g.connect(ws).connect(lp).connect(post).connect(c.destination); out = g;
    } else g.connect(c.destination);
    freqs.forEach((f, i) => pluck(c, f, t + i * (electric ? .008 : .028), electric ? 1.8 : 2.2, out, electric));
  }
  function vibrate(el){ el.classList.add("vib"); clearTimeout(el.t); el.t = setTimeout(() => el.classList.remove("vib"), 1400); }

  /* ---- 단추 ---- */
  const stopProp = f => e => { e.stopPropagation(); f(e); };
  const toggle = msg => S().playing ? (stop(), toast(msg || "■ 음악을 멈췄어요")) : G.play();
  $("#mPrev").onclick = stopProp(() => setMonth(S().month - 1, true));
  $("#mNext").onclick = stopProp(() => setMonth(S().month + 1, true));
  $("#dPlay").onclick = () => toggle();
  $("#dNext").onclick = () => next();
  $("#dStop").onclick = () => { if (S().playing) stop(); };
  $("#dEject").onclick = () => G.eject();
  $("#deckWin").setAttribute("data-gil", "");
  $("#deckWin").onclick = e => { e.stopPropagation(); showList(true); };
  const setVol = v => { G.setVol(v); toast(`VOLUME ${S().vol}`); };
  $("#ampVol").onclick = e => { e.stopPropagation(); setVol(S().vol >= 10 ? 0 : S().vol + 2); };
  $("#amp").addEventListener("wheel", e => { e.preventDefault(); setVol(S().vol + (e.deltaY < 0 ? 1 : -1)); }, {passive: false});
  $("#amp").onclick = () => toggle("앰프를 껐어요 — 다시 누르면 켜져요");
  if ($("#musicOff")) $("#musicOff").onclick = () => { stop(); toast("■ 음악을 멈췄어요"); };
  $("#aGtr").onclick = () => { vibrate($("#aGtr")); strum([98, 123.47, 146.83, 196, 246.94, 392], false); if (!S().playing) toast("어쿠스틱 기타 — 벽에 기대 두고 심심하면 퉁기던 기타 (G 코드)"); };
  $("#eGtr").onclick = () => {
    vibrate($("#eGtr")); strum([82.41, 123.47, 164.81], true);
    if (S().tape !== "rock") setTape("rock", true);
    else if (!S().playing) G.play();
    else next();
  };
  document.addEventListener("keydown", e => {
    if (e.target.closest && e.target.closest("input,textarea") || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!window.msxTv || !msxTv.entered || $("#museum.show")) return;
    if (e.key === "p" || e.key === "P") toggle();
    else if (e.key === "n" || e.key === "N") next();
    else if (e.key === "[") setMonth(S().month - 1, true);
    else if (e.key === "]") setMonth(S().month + 1, true);
  });

  /* ---- home.html 과 이어지는 곳 (연도는 GIL 이 주소 #해 를 보고 따라가지만, 이벤트가 더 빠르다) ---- */
  addEventListener("msx:year", e => { year = e.detail; G.setYear(year); });
  addEventListener("msx:mute", e => { muted = e.detail; G.setMuted(muted); });
  muted = !!(window.msxTv && msxTv.muted); G.setMuted(muted);
  render();
})();
