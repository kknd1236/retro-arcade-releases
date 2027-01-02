/* 추억 이벤트 · 추억 사진첩 · 추억 보정 (2026-12-25)

   홀에 있으면 그 시절 오락실에서 겪던 일이 가끔 저절로 일어난다. 겪은 일은 도트 그림 사진 한 장으로 「추억 사진첩」에 남고,
   일곱 번 겪을 때마다 「추억 빅뱅」(bigbang.js)을 터뜨릴 동전이 나온다.

     EV    저절로 일어나는 일 — 해(from~to)마다 다르다. at 이 있으면 홀 시계가 그 시각일 때만
     DAY   오늘 날짜(진짜 달력)에 맞는 「그날」 — 용돈 · 문 여는 시각 · 구경꾼이 달라진다. 설 · 추석은 음력(dangi 달력)
     SCENE 사진 그림 — 72×48 도트. 이벤트 id 와 같은 이름

   홀의 속(기계 · 구경꾼 · 용돈 · 소리)은 index.html 이 Memories.init(H) 로 건네준 것만 쓴다. 기록은 arcade.album 한 칸(records.js 가 함께 남긴다).
   내용은 그 시절 동네 오락실에 흔하던 일을 바탕으로 꾸민 것이다 — 새로 넣을 때도 누구의 실제 경험처럼 적지 않는다. */
(() => {
  "use strict";
  let H = null, S = null;                       // H: index.html 이 준 홀, S: H.snd
  const $ = s => document.querySelector(s), pick = a => a[Math.random() * a.length | 0], wait = (f, ms) => setTimeout(f, ms);
  const FULL = 7;                                // 몇 번 겪으면 빅뱅 동전이 나오나
  const still = matchMedia("(prefers-reduced-motion: reduce)");

  /* ================= 사진 그림 (72×48 도트) ================= */
  const W = 72, HH = 48, INK = "#1d1426";
  let g = null;
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const FONT = {A:"25755",C:"74447",D:"65556",E:"74647",F:"74644",H:"55755",I:"72227",K:"55655",L:"44447",N:"65555",O:"75557",P:"75744",R:"65655",S:"74717",T:"72222",W:"55775",Y:"55222",
    0:"75557",1:"26227",2:"71747",3:"71317",4:"55711",5:"74717",6:"74757",7:"71122",8:"75757",9:"75717","!":"22202","?":"71302"};
  const text = (t, x, y, c, k = 1) => [...t].forEach((ch, i) => { const f = FONT[ch]; if (f) [...f].forEach((v, j) => { for (let b = 0; b < 3; b++) if (+v >> (2 - b) & 1) R(x + (i * 4 + b) * k, y + j * k, k, k, c); }); });
  const dots = (n, f) => { for (let i = 0; i < n; i++){ const a = Math.sin(i * 12.9898 + 4.1) * 43758.5453, b = Math.sin(i * 78.233 + 1.7) * 12543.123; f(a - Math.floor(a), b - Math.floor(b), i); } };
  // 사람: 발끝 (x, y). s 옷 · h 머리 · b 바지 · big 어른 · up 만세 · back 뒷모습 · lng 긴 머리
  const man = (x, y, {s = "#e0452e", h = "#2a1c18", k = "#f6c79a", b = "#2f4670", big = 0, up = 0, back = 0, lng = 0} = {}) => {
    const t = big ? 4 : 0;
    R(x + 1, y - 17 - t, 6, 3, h); R(x, y - 16 - t, 8, 3, h);
    if (back) R(x + 1, y - 14 - t, 6, 4, h); else { R(x + 1, y - 14 - t, 6, 4, k); R(x + 2, y - 13 - t, 1, 2, INK); R(x + 5, y - 13 - t, 1, 2, INK); }
    if (lng){ R(x, y - 14 - t, 1, 6, h); R(x + 7, y - 14 - t, 1, 6, h); }
    R(x + 1, y - 10 - t, 6, 5 + t / 2, s);
    if (up){ R(x - 1, y - 14 - t, 2, 6, s); R(x + 7, y - 14 - t, 2, 6, s); R(x - 1, y - 16 - t, 2, 2, k); R(x + 7, y - 16 - t, 2, 2, k); }
    else { R(x, y - 10 - t, 1, 4, s); R(x + 7, y - 10 - t, 1, 4, s); R(x, y - 6 - t, 1, 1, k); R(x + 7, y - 6 - t, 1, 1, k); }
    R(x + 1, y - 5 - t / 2, 6, 3 + t / 2, b); R(x + 1, y - 2, 2, 2, b); R(x + 5, y - 2, 2, 2, b); R(x + 1, y - 1, 2, 1, "#f4f0e6"); R(x + 5, y - 1, 2, 1, "#f4f0e6");
  };
  const cab = (x, y, c = "#e9e2d2", scr = "#2b6fd6", mq = "#ffd34d") => {
    R(x, y - 24, 14, 24, c); R(x + 13, y - 24, 1, 24, "#0004"); R(x + 1, y - 23, 12, 4, mq); R(x + 1, y - 18, 12, 9, "#17141f"); R(x + 2, y - 17, 10, 7, scr);
    if (scr !== "#0b0a10"){ R(x + 4, y - 14, 2, 2, "#fff"); R(x + 8, y - 12, 3, 1, "#ffe27a"); }
    R(x, y - 9, 14, 3, "#2a2633"); R(x + 3, y - 10, 1, 2, "#ff4a3a"); R(x + 7, y - 9, 1, 1, "#ffd34d"); R(x + 9, y - 9, 1, 1, "#4fd0ff"); R(x + 5, y - 5, 4, 3, "#17141f");
  };
  const hall = (w = "#4a3568", f = "#2b2338") => { R(0, 0, W, 32, w); R(0, 28, W, 4, "#6b4427"); R(0, 32, W, 16, f); for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) R(i * 8, 32 + j * 8, 8, 8, "#fff1"); };
  const bub = (x, y, t = "!", c = "#d3202e") => { R(x, y, 7, 9, "#fff"); R(x + 2, y + 9, 2, 2, "#fff"); text(t, x + 2, y + 2, c); };
  const coin = (x, y) => { R(x + 1, y, 4, 6, "#e9edf0"); R(x, y + 1, 6, 4, "#e9edf0"); R(x + 1, y + 1, 4, 4, "#aab4ba"); R(x + 2, y + 2, 1, 2, "#fff"); };
  const glow = (x, y, r, c) => { const v = g.createRadialGradient(x, y, 0, x, y, r); v.addColorStop(0, c); v.addColorStop(1, c.slice(0, 7) + "00"); g.fillStyle = v; g.fillRect(0, 0, W, HH); };
  const jajang = (x, y) => { R(x, y, 12, 5, "#f4f0e6"); R(x + 1, y + 5, 10, 1, "#cfc6b4"); R(x + 1, y - 2, 10, 3, "#3a1c10"); R(x + 3, y - 2, 4, 1, "#7a4a24"); R(x + 7, y - 2, 2, 1, "#5fae3c"); R(x + 3, y - 7, 1, 3, "#fff8"); R(x + 7, y - 8, 1, 4, "#fff8"); };
  const snow = n => dots(n, (a, b) => R(a * W | 0, b * HH | 0, 1, 1, "#fff"));

  const SCENE = {
    coin(){ hall("#3a2a52"); cab(4, 38); cab(20, 38, "#c9bfae", "#c23a5a", "#5fd0ff"); R(4, 36, 30, 3, "#0008"); R(40, 38, 15, 5, "#3f8cff"); R(55, 37, 8, 5, "#2f4670"); R(34, 36, 6, 6, "#f6c79a"); R(34, 35, 6, 3, "#2a1c18"); R(28, 40, 7, 2, "#f6c79a"); coin(20, 40); [[18, 38], [27, 39], [23, 47]].forEach(([x, y]) => R(x, y, 1, 1, "#fff")); },
    blackout(){ hall("#17121f", "#0e0b14"); [2, 18, 54].forEach(x => cab(x, 40, "#2c2734", "#0b0a10", "#25202c")); glow(43, 24, 26, "#ffb347aa"); man(34, 44, {s: "#8a6a4a", h: "#55504a", big: 1}); R(44, 27, 2, 6, "#f4efe0"); R(44, 24, 2, 3, "#ffd34d"); R(44, 23, 1, 1, "#fff"); },
    mom(){ hall(); R(48, 4, 22, 36, "#ffe9a8"); R(46, 2, 2, 38, "#6b4427"); R(70, 2, 2, 38, "#6b4427"); g.fillStyle = "#ffe9a855"; g.beginPath(); g.moveTo(48, 40); g.lineTo(70, 40); g.lineTo(60, 48); g.lineTo(24, 48); g.fill();
      R(53, 7, 12, 8, "#3a221c"); R(52, 9, 14, 5, "#3a221c"); R(55, 11, 8, 6, "#f6c79a"); R(56, 13, 2, 1, INK); R(60, 13, 2, 1, INK); R(53, 17, 12, 14, "#d9527a"); R(50, 18, 3, 9, "#d9527a"); R(65, 18, 3, 9, "#d9527a"); R(55, 21, 8, 10, "#fff3d8"); R(55, 31, 3, 8, "#f6c79a"); R(60, 31, 3, 8, "#f6c79a");
      cab(3, 40); man(20, 42, {s: "#3f8cff"}); bub(21, 13); },
    service(){ hall(); cab(26, 42, "#e9e2d2", "#1f9a5a"); R(29, 34, 8, 6, "#17141f"); R(30, 35, 6, 4, "#ffd34d"); man(43, 44, {s: "#7a8a5a", h: "#6a645c", big: 1}); R(40, 33, 4, 2, "#f6c79a"); man(13, 44, {s: "#e0452e", up: 1}); coin(4, 10); coin(56, 6); text("1", 12, 5, "#ffe27a", 2); text("P", 22, 5, "#ffe27a", 2); },
    boss(){ hall("#2a1c44"); glow(36, 14, 34, "#7fd0ffaa"); R(20, 3, 32, 22, "#17141f"); R(22, 5, 28, 18, "#12235c"); text("THE", 30, 7, "#ffe27a"); text("END", 30, 14, "#ffe27a"); [[2, "#e0452e"], [13, "#1f9a5a"], [25, "#ffd34d"], [37, "#3f8cff"], [49, "#c58bff"], [61, "#ff8a3a"]].forEach(([x, s], i) => man(x, 48 - i % 2 * 2, {s, back: 1, up: i === 2 || i === 4})); },
    duel(){ hall("#5a2036"); for (let i = 0; i < 14; i++) R(35 + (i % 4 < 2 ? 0 : 2), i * 3, 2, 3, "#ffe27a"); cab(12, 40, "#e9e2d2", "#d3202e"); cab(46, 40, "#e9e2d2", "#2b6fd6"); man(15, 46, {s: "#fff", back: 1}); man(49, 46, {s: "#1d1426", back: 1, h: "#5a3218"}); text("1P", 4, 5, "#ff8a7a"); text("2P", 60, 5, "#7fd0ff"); },
    lend(){ hall(); cab(29, 38); man(12, 44, {s: "#ff8a3a"}); man(52, 44, {s: "#1f9a5a"}); R(20, 33, 8, 2, "#ff8a3a"); R(28, 33, 2, 2, "#f6c79a"); R(43, 33, 9, 2, "#1f9a5a"); R(41, 33, 2, 2, "#f6c79a"); coin(33, 29); },
    jajang(){ hall("#6a4a3a"); cab(56, 38, "#c9bfae"); man(8, 44, {s: "#fff", h: "#c23a2a", big: 1}); R(18, 32, 12, 11, "#c8d0d6"); R(18, 32, 12, 2, "#e9edf0"); R(20, 36, 8, 5, "#d3202e"); R(22, 30, 4, 2, "#8e989d"); R(34, 40, 22, 3, "#8a5a34"); R(36, 43, 2, 5, "#5a3a20"); R(52, 43, 2, 5, "#5a3a20"); jajang(39, 35); },
    snack(){ R(0, 0, W, 34, "#1d2a4a"); R(0, 34, W, 14, "#3a3546"); glow(34, 20, 32, "#ffb34788"); for (let i = 0; i < 8; i++) R(12 + i * 6, 6, 6, 6, i % 2 ? "#fff3d8" : "#e0452e"); R(14, 12, 2, 24, "#6b4427"); R(56, 12, 2, 24, "#6b4427"); R(12, 26, 48, 10, "#b5402a"); R(18, 23, 10, 3, "#d98a3a"); R(32, 23, 6, 3, "#d3202e"); R(43, 21, 9, 5, "#8e989d"); R(46, 15, 1, 5, "#fff8"); R(49, 14, 1, 6, "#fff8"); man(20, 46, {s: "#3f8cff", back: 1}); man(33, 46, {s: "#ffd34d", back: 1}); man(46, 46, {s: "#c58bff", back: 1}); },
    rain(){ hall("#33405c", "#262b3c"); R(8, 3, 56, 27, "#6a7f9a"); R(35, 3, 2, 27, "#2a2438"); R(6, 1, 60, 2, "#2a2438"); R(6, 30, 60, 2, "#2a2438"); dots(46, (a, b) => R(8 + a * 55 | 0, 3 + b * 24 | 0, 1, 4, "#c8dcf0")); [[4, "#ffd34d"], [18, "#e0452e"], [31, "#1f9a5a"], [45, "#c58bff"], [59, "#3f8cff"]].forEach(([x, s], i) => man(x, 47 - i % 2, {s})); R(29, 26, 12, 3, "#2b6fd6"); },
    board(){ R(0, 0, W, 34, "#8fd0f0"); R(0, 34, W, 14, "#b9ac98"); R(4, 12, 36, 24, "#3f8cff"); R(8, 15, 9, 8, "#d8f0ff"); R(24, 14, 14, 18, "#1d2a4a"); [9, 29].forEach(x => { R(x, 33, 7, 7, INK); R(x + 2, 35, 3, 3, "#aab4ba"); }); R(42, 22, 15, 18, "#c99a5c"); R(48, 22, 3, 18, "#e8cc98"); R(44, 26, 11, 7, "#d3202e"); text("NEW", 44, 27, "#fff"); man(60, 44, {s: "#ffd34d", up: 1}); R(0, 44, W, 1, "#fff6"); },
    ttak(){ hall("#40305c"); cab(22, 44, "#e9e2d2", "#1f9a5a"); R(27, 39, 4, 3, "#ffd34d"); man(10, 46, {s: "#3f8cff"}); R(18, 38, 6, 2, "#e0452e"); [[25, 36], [26, 41], [24, 43], [28, 37]].forEach(([x, y]) => R(x, y, 1, 1, "#fff")); man(48, 46, {s: "#7a8a5a", h: "#6a645c", big: 1, up: 1}); bub(58, 6); },
    bully(){ R(0, 0, W, HH, "#2a2f4a"); R(0, 0, 18, 40, "#5a4a52"); R(56, 0, 16, 40, "#5a4a52"); for (let j = 0; j < 10; j++) for (let i = 0; i < 3; i++){ R(i * 7 + j % 2 * 3, j * 4, 5, 3, "#6e5a60"); R(57 + i * 6 + j % 2 * 2, j * 4, 4, 3, "#6e5a60"); } R(0, 40, W, 8, "#3f3a4a"); R(36, 2, 2, 38, "#8e989d"); glow(37, 6, 26, "#ffe27a99"); R(33, 2, 8, 4, "#ffe27a"); man(18, 46, {s: "#1d1426", big: 1}); man(29, 46, {s: "#4a2030", big: 1, h: "#7a4a24"}); man(48, 46, {s: "#ffd34d"}); R(47, 45, 3, 2, "#fff"); },
    flag(){ R(0, 0, W, 16, "#f0a04a"); R(0, 16, W, 10, "#f7c46a"); R(0, 26, W, 10, "#ffdf9a"); R(0, 36, W, 12, "#a8815a"); R(50, 24, 7, 7, "#fff3d0"); R(33, 2, 1, 36, "#e9edf0"); R(32, 1, 3, 2, "#ffd34d"); R(34, 9, 15, 10, "#fff"); R(39, 12, 5, 2, "#d3202e"); R(39, 14, 5, 2, "#1f4aa8"); [[36, 10], [45, 10], [36, 17], [45, 17]].forEach(([x, y]) => R(x, y, 2, 1, INK)); [[4, "#e0452e"], [16, "#3f8cff"], [52, "#1f9a5a"], [62, "#c58bff"]].forEach(([x, s]) => { man(x, 46, {s, back: 1}); }); },
    cartoon(){ R(0, 0, W, 34, "#d9a86a"); R(0, 34, W, 14, "#c98a4a"); R(4, 5, 14, 14, "#f08a3a"); R(10, 5, 1, 14, "#8a5a34"); R(4, 12, 14, 1, "#8a5a34"); glow(42, 20, 26, "#bfe8ff99"); R(26, 9, 32, 24, "#7a4a28"); R(28, 11, 22, 18, "#17141f"); R(30, 13, 18, 14, "#8fd8ff"); R(36, 16, 6, 7, "#ffd34d"); R(35, 18, 8, 3, "#e0452e"); R(37, 17, 1, 1, INK); R(40, 17, 1, 1, INK); R(52, 13, 4, 2, "#e8cc98"); R(52, 17, 4, 2, "#e8cc98"); R(38, 2, 1, 7, "#8e989d"); R(44, 1, 1, 8, "#8e989d"); R(24, 33, 36, 3, "#5a3a20"); man(33, 48, {s: "#ff8a3a", back: 1}); R(48, 42, 10, 4, "#fff3d8"); R(50, 41, 6, 2, "#d98a3a"); },
    pcbang(){ R(0, 0, W, 32, "#1c2440"); R(0, 32, W, 16, "#141828"); R(6, 3, 24, 9, "#2b6fd6"); text("2F PC", 9, 5, "#fff"); [3, 20, 37, 54].forEach((x, i) => { glow(x + 7, 24, 12, "#7fd0ff55"); R(x, 17, 15, 12, "#d8d0bc"); R(x + 2, 19, 11, 8, ["#0e3a2a", "#12235c", "#3a1230", "#0e3a2a"][i]); R(x + 4, 22, 2, 1, "#7cff4f"); R(x + 8, 24, 3, 1, "#ffd34d"); }); R(0, 31, W, 3, "#8a5a34"); ["#e0452e", "#ffd34d", "#1f9a5a", "#c58bff"].forEach((s, i) => man(6 + i * 17, 48, {s, back: 1})); },
    purikura(){ R(0, 0, W, HH, "#ffc6de"); dots(18, (a, b) => R(a * W | 0, b * HH | 0, 2, 2, "#fff")); R(4, 5, 34, 40, "#ff7ab0"); R(7, 9, 28, 18, "#fff"); R(9, 11, 24, 14, "#8fd8ff"); [[10, "#2a1c18"], [16, "#5a3218"], [22, "#2a1c18"], [27, "#3a221c"]].forEach(([x, h], i) => { R(x, 15 + i % 2, 6, 3, h); R(x, 17 + i % 2, 6, 5, "#f6c79a"); R(x + 1, 19 + i % 2, 1, 1, INK); R(x + 4, 19 + i % 2, 1, 1, INK); }); R(7, 29, 28, 16, "#e0457e"); for (let i = 0; i < 5; i++) R(9 + i * 6, 29, 2, 16, "#ff9ac4"); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++){ const x = 43 + i * 13, y = 8 + j * 17; R(x, y, 12, 15, "#fff"); R(x + 1, y + 1, 10, 9, ["#8fd8ff", "#ffe27a", "#b6f0a8", "#e0c0ff"][j * 2 + i]); R(x + 3, y + 3, 6, 2, "#2a1c18"); R(x + 3, y + 5, 6, 4, "#f6c79a"); R(x + 4, y + 6, 1, 1, INK); R(x + 7, y + 6, 1, 1, INK); } },
    raid(){ hall("#2a2140"); R(50, 4, 20, 36, "#cfe0f0"); g.fillStyle = "#fff3b066"; g.beginPath(); g.moveTo(53, 26); g.lineTo(0, 36); g.lineTo(0, 48); g.lineTo(53, 30); g.fill(); man(56, 42, {s: "#4a5a6a", big: 1, b: "#3a3a44"}); R(51, 27, 5, 3, "#ffe27a"); R(66, 18, 2, 18, "#a8814a"); cab(3, 42); cab(24, 42, "#c9bfae", "#c23a5a"); R(18, 42, 5, 5, "#f6c79a"); R(18, 41, 5, 2, "#2a1c18"); R(39, 42, 5, 5, "#f6c79a"); R(39, 41, 5, 2, "#2a1c18"); bub(42, 29); },
    initials(){ R(0, 0, W, HH, "#0a0a1e"); dots(26, (a, b) => R(a * W | 0, b * HH | 0, 1, 1, ["#fff", "#7fd0ff", "#ff8a7a"][a * 3 | 0])); text("1ST", 8, 6, "#ffe27a"); text("98760", 26, 6, "#fff"); text("AAA", 50, 6, "#7cff4f"); text("2ND", 8, 14, "#ffe27a"); text("65430", 26, 14, "#fff"); text("KIH", 50, 14, "#7cff4f"); R(18, 25, 36, 17, "#1c1c4a"); text("A", 22, 28, "#ff5a8a", 2); text("C", 33, 28, "#fff", 2); text("E", 44, 28, "#fff", 2); R(22, 40, 6, 1, "#ffe27a"); },
    closing(){ R(0, 0, W, 38, "#141a34"); R(0, 38, W, 10, "#2a2a3a"); snow(9); R(8, 4, 48, 8, "#7a6a3a"); R(10, 5, 44, 6, "#a8904a"); R(8, 12, 48, 26, "#6a7078"); for (let j = 0; j < 9; j++) R(8, 13 + j * 3, 48, 1, "#4a5058"); R(22, 17, 16, 12, "#fdf8ea"); [0, 1, 2].forEach(i => R(24, 20 + i * 3, 12 - i * 3, 1, "#4a4458")); R(22, 16, 4, 2, "#e8cc9888"); glow(64, 6, 22, "#ffe27a66"); R(63, 4, 4, 3, "#ffe27a"); R(64, 7, 1, 33, "#8e989d"); man(43, 46, {s: "#5a4a6a", big: 1, back: 1}); },
    seol(){ R(0, 0, W, 30, "#f3e4c4"); R(0, 30, W, 18, "#d9b98a"); R(4, 3, 26, 22, "#b98a54"); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) R(6 + i * 6, 5 + j * 7, 5, 6, "#fff8e8"); man(50, 40, {s: "#5a7a9a", h: "#c8c4bc", big: 1, b: "#e9e2d2"}); R(16, 36, 16, 6, "#e0457e"); R(16, 39, 20, 5, "#ffd34d"); R(32, 34, 6, 6, "#f6c79a"); R(32, 33, 6, 3, "#2a1c18"); R(38, 40, 5, 2, "#f6c79a"); R(43, 27, 8, 6, "#fff"); R(44, 28, 6, 4, "#1f9a5a"); R(46, 29, 2, 2, "#e8f8d8"); },
    grad(){ R(0, 0, W, 30, "#a8d0e8"); R(0, 30, W, 18, "#c8b89a"); R(4, 8, 40, 22, "#d98a6a"); for (let i = 0; i < 5; i++) R(7 + i * 7, 12, 5, 5, "#e8f4ff"); R(18, 21, 12, 9, "#5a3a20"); man(12, 44, {s: "#1d1426"}); R(14, 34, 5, 5, "#ff7ab0"); R(15, 33, 3, 2, "#ffd34d"); R(15, 39, 3, 3, "#1f9a5a"); man(2, 44, {s: "#d9527a", big: 1, lng: 1}); man(24, 44, {s: "#4a5a6a", big: 1}); R(38, 38, 32, 3, "#8a5a34"); jajang(40, 33); jajang(56, 33); },
    kids(){ R(0, 0, W, 34, "#8fd8ff"); R(0, 34, W, 14, "#7ccf5a"); R(48, 5, 14, 5, "#fff"); R(52, 3, 7, 9, "#fff"); [[14, 6, "#e0452e"], [22, 3, "#ffd34d"], [30, 8, "#c58bff"]].forEach(([x, y, c]) => { R(x, y + 1, 7, 6, c); R(x + 1, y, 5, 8, c); R(x + 1, y + 2, 1, 2, "#fff"); R(x + 3, y + 8, 1, 16, "#fff9"); }); man(20, 44, {s: "#ffd34d", up: 1}); man(40, 44, {s: "#e0452e", up: 1, lng: 1}); R(56, 34, 12, 9, "#ff7ab0"); R(61, 34, 2, 9, "#ffe27a"); R(56, 37, 12, 2, "#ffe27a"); },
    summer(){ R(0, 0, W, 34, "#5fc8f0"); R(0, 34, W, 14, "#d8c08a"); R(54, 3, 10, 10, "#ffe27a"); R(56, 1, 6, 14, "#ffe27a"); R(52, 5, 14, 6, "#ffe27a"); R(8, 12, 5, 26, "#7a4a28"); R(0, 2, 24, 12, "#2f9a4a"); R(4, 0, 16, 16, "#3fb85a"); R(11, 20, 3, 4, "#3a2a20"); R(10, 21, 1, 4, "#c8dcf0"); man(28, 46, {s: "#fff", b: "#3f8cff"}); man(40, 46, {s: "#ffd34d", b: "#e0452e", up: 1}); R(52, 38, 15, 3, "#1f7a3a"); R(53, 34, 13, 4, "#e0344a"); [55, 59, 63].forEach(x => R(x, 36, 1, 1, INK)); },
    chuseok(){ R(0, 0, W, HH, "#1c2450"); R(43, 4, 16, 20, "#ffe9a0"); R(41, 6, 20, 16, "#ffe9a0"); R(46, 9, 4, 3, "#f0d070"); R(53, 14, 3, 3, "#f0d070"); dots(16, (a, b) => R(a * W | 0, b * 26 | 0, 1, 1, "#fff9")); R(0, 36, W, 12, "#26304a"); R(0, 24, 20, 14, "#3a2a34"); R(0, 20, 24, 5, "#54606e"); R(5, 28, 7, 8, "#ffcf6a"); man(24, 45, {s: "#3f8cff"}); man(34, 45, {s: "#e0457e", lng: 1}); man(44, 45, {s: "#1f9a5a"}); R(56, 42, 14, 3, "#f4f0e6"); [["#fff", 57], ["#b6e08a", 61], ["#ffb0c8", 65]].forEach(([c, x]) => R(x, 39, 4, 3, c)); },
    xmas(){ hall("#23304e", "#1c1a2c"); snow(20); R(10, 38, 4, 6, "#7a4a28"); [[10, 4, 6], [7, 10, 9], [4, 17, 12], [1, 25, 14]].forEach(([x, w, y]) => R(12 - w / 2 | 0, y * 2, w, 8, "#1f8a4a")); [[12, 12, "#ff4a3a"], [9, 20, "#ffd34d"], [15, 26, "#4fd0ff"], [7, 32, "#ff7ab0"], [16, 34, "#ffd34d"]].forEach(([x, y, c]) => R(x, y, 2, 2, c)); R(10, 8, 4, 4, "#ffe27a"); for (let i = 0; i < 12; i++) R(i * 6 + 2, 2 + (i % 3 === 1 ? 1 : 0), 2, 2, ["#ff4a3a", "#ffd34d", "#4fd0ff", "#7cff4f"][i % 4]); cab(28, 42); cab(56, 42, "#c9bfae", "#c23a5a"); man(45, 46, {s: "#e0452e"}); R(44, 28, 9, 3, "#e0452e"); R(46, 26, 5, 2, "#e0452e"); R(44, 31, 9, 1, "#fff"); },
    winter(){ R(0, 0, W, 34, "#b8d4e8"); R(0, 32, W, 16, "#f4f8fc"); snow(24); R(48, 6, 22, 26, "#c98a6a"); R(46, 4, 26, 4, "#fff"); R(52, 13, 7, 7, "#ffe27a"); R(8, 30, 14, 13, "#fff"); R(10, 21, 10, 10, "#fff"); R(8, 42, 14, 1, "#c8dcf0"); R(12, 24, 1, 2, INK); R(17, 24, 1, 2, INK); R(14, 27, 3, 1, "#ff8a3a"); R(10, 19, 10, 2, "#d3202e"); R(12, 15, 6, 4, "#d3202e"); R(4, 33, 5, 1, "#7a4a28"); R(21, 33, 5, 1, "#7a4a28"); man(32, 46, {s: "#e0452e"}); R(31, 35, 10, 2, "#ffd34d"); man(46, 46, {s: "#3f8cff", up: 1}); },
    sat(){ R(0, 0, W, 32, "#a8dcf4"); R(0, 32, W, 16, "#d8c8a4"); R(8, 6, 46, 26, "#e8dcc0"); R(26, 1, 12, 31, "#d8c8a4"); R(28, 4, 8, 8, "#fff"); R(31, 5, 1, 4, INK); R(32, 8, 3, 1, INK); for (let j = 0; j < 2; j++) [10, 17, 41, 47].forEach(x => R(x, 10 + j * 9, 5, 5, "#8fc8e8")); R(28, 22, 8, 10, "#5a3a20"); R(58, 12, 4, 26, "#8a7a6a"); [[6, "#ffd34d"], [22, "#e0452e"], [40, "#3f8cff"]].forEach(([x, s], i) => { man(x, 46, {s, up: i === 1}); R(x - 2, 36, 3, 6, "#7a4a28"); }); },
    bang(){ R(0, 0, W, HH, "#07060f"); dots(70, (a, b, i) => R(a * W | 0, b * HH | 0, 1, 1, ["#fff", "#ffd34d", "#4fd0ff", "#ff7ab0"][i % 4])); glow(36, 24, 30, "#ff7a3acc"); glow(36, 24, 14, "#ffffffff"); for (let i = 0; i < 22; i++){ const a = i * 2.4, d = 8 + i * 1.25; R(36 + Math.cos(a) * d | 0, 24 + Math.sin(a) * d * .62 | 0, 5, 2, ["#ff4a3a", "#ffd34d", "#4fd0ff", "#7cff4f", "#c58bff"][i % 5]); } coin(33, 21); }
  };
  function photo(cv, id){ cv.width = W; cv.height = HH; g = cv.getContext("2d"); (SCENE[id] || SCENE.bang)(); g = null; return cv; }

  /* ================= 겪은 일 적어 두기 ================= */
  const blank = () => ({got: {}, gauge: 0, bangs: 0});
  let album = blank();
  const loadAlbum = () => { const a = H.store.get("album", null); album = Object.assign(blank(), a && typeof a === "object" ? a : {}); if (!album.got || typeof album.got !== "object") album.got = {}; };
  const saveAlbum = () => H.store.set("album", album);
  const have = () => ALL.filter(e => album.got[e.id]).length;
  function got(id, quiet){   // 사진 한 장. 처음이면 사진첩에 붙고, 겪을 때마다 빅뱅에 한 걸음 가까워진다
    if (!H || !BY[id]) return;
    const t = new Date(), d = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`, a = album.got[id], first = !a;
    if (a && DAY.includes(BY[id]) && a.l === d) return;        // 「그날」은 하루에 한 번만 센다(들락날락해도)
    if (a){ a.n++; a.l = d; } else album.got[id] = {n: 1, y: H.year(), d, l: d};
    if (id !== "bang" && (first || !BY[id].hook)) album.gauge = Math.min(FULL, album.gauge + 1);   // 저절로 되풀이되는 단속 · 이니셜은 처음만 보탠다
    saveAlbum(); badge();
    if (first && !quiet) wait(() => { const s = `사진첩에 새 사진 ${have()}/${ALL.length}`; if (cardOpen()) cardEl.querySelector("small").textContent = s; else H.toast(`${s} — 「${BY[id].n}」`); }, 700);
  }
  function badge(){ const el = $("#bangCnt"); if (el) el.textContent = album.gauge >= FULL ? "준비됨" : `${album.gauge}/${FULL}`; }

  /* ================= 이벤트 쪽지(사진 + 한 줄 + 고르기) ================= */
  let cardT = 0, cardEl = null, cardDone = null;
  function buildCard(){
    cardEl = document.createElement("section"); cardEl.id = "memEv"; cardEl.className = "mev"; cardEl.setAttribute("role", "status");
    cardEl.innerHTML = `<canvas width="${W}" height="${HH}" aria-hidden="true"></canvas><div class="mt"><b></b><p></p><small></small><div class="mb"></div></div><button type="button" class="mx" aria-label="닫기">✕</button>`;
    cardEl.addEventListener("click", e => e.stopPropagation());
    cardEl.querySelector(".mx").onclick = () => hideCard(true);
    document.body.appendChild(cardEl);
  }
  // acts: [[글, 할 일], …] — 고르지 않고 두면(ms 뒤) other() 를 한다
  function card(id, title, line, acts, ms, other){
    clearTimeout(cardT);
    if (cardEl.dataset.id !== id){ photo(cardEl.querySelector("canvas"), id); cardEl.dataset.id = id; }
    cardEl.querySelector("b").textContent = title; cardEl.querySelector("p").textContent = line;
    cardEl.querySelector("small").textContent = "";
    const box = cardEl.querySelector(".mb"); box.textContent = "";
    (acts || []).forEach(([t, f], i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; if (!i) b.className = "pri"; b.onclick = () => { cardDone = null; clearTimeout(cardT); f(); }; box.appendChild(b); });
    cardDone = other || null;
    cardEl.classList.add("show");
    cardT = wait(() => hideCard(true), ms || (acts && acts.length ? 20000 : 9000));
  }
  function hideCard(run){ clearTimeout(cardT); if (cardEl) cardEl.classList.remove("show"); const f = cardDone; cardDone = null; if (run && f) f(); }
  const cardOpen = () => !!cardEl && cardEl.classList.contains("show");

  /* ================= 소리 ================= */
  const now = () => S.ac().currentTime;
  const tick = (t, f = 1800, v = .06, d = .02) => S.burst(t, d, v, "highpass", f, S.out());
  const step = (t, v = .16) => S.burst(t, .09, v, "lowpass", 180, S.out());
  const run = (fs, gap, dur, v, type = "square") => { if (!S.A()) return; const t = now(); fs.forEach((f, i) => S.tone(type, f, t + i * gap, dur, v)); };
  const clap = sec => { if (!S.A()) return; const t = now(); for (let i = 0; i < sec * 26; i++) S.burst(t + Math.random() * sec, .03, .035 + Math.random() * .03, "bandpass", 1100 + Math.random() * 900, S.out()); };
  const down = () => { if (!S.A()) return; const t = now(); S.tone("sawtooth", 420, t, .7, .07, null, 40); S.burst(t, .25, .2, "lowpass", 300, S.out()); };

  /* ================= 홀을 잠깐 바꾸는 것 ================= */
  // 조금 뒤에 이어질 일(「끝판이다!!」 4초 뒤의 쪽지 등) — 그 사이 집으로 가거나 해를 바꾸면 하지 않는다. 그냥 wait 로 두었더니 입구에 쪽지가 떴다(2026-12-26)
  let scene = 0;
  const later = (f, ms) => { const n = scene; wait(() => { if (n === scene && H.entered()) f(); }, ms); };
  let hold = false, dimT = 0, full = 0, emptyN = 0, emptyT = 0;
  const M = window.Memories = {};
  Object.defineProperty(M, "hold", {get: () => hold});   // 아래 Object.assign 에 넣으면 그때 값으로 굳는다
  function dim(cls, ms, end){   // 화면 · 소리를 멈추고 어둡게(정전) 또는 노을빛으로(국기 하강식)
    clearTimeout(dimT); hold = true; H.applyHold(); H.hush(true); document.body.classList.add("memStill", cls);
    dimT = wait(() => undim(end), ms);
  }
  function undim(end){ clearTimeout(dimT); if (!hold) return; hold = false; document.body.classList.remove("memStill", "memDark", "memDusk"); H.applyHold(); H.hush(false); if (end) end(); }
  const crowdFull = ms => { full = performance.now() + ms; H.crowdLevel(); wait(() => H.crowdLevel(), ms + 50); };
  const crowdLess = (n, ms) => { emptyN = n; clearTimeout(emptyT); H.crowdLevel(); emptyT = wait(() => { emptyN = 0; H.crowdLevel(); }, ms); };
  const chat = (lines, gap = 900, shout) => { const ks = H.kids().sort(() => Math.random() - .5); lines.forEach((t, i) => { if (ks.length) later(() => H.say(ks[i % ks.length], t, 2400, shout), i * gap); }); };
  const won = () => H.won(H.price(H.year())) + "원";
  const coins = n => H.coins(n);

  /* ================= 저절로 일어나는 일 ================= */
  const EV = [
    {id: "coin", n: "기계 밑 동전", from: 1980, to: 2011, w: 3, line: () => `바닥에 엎드려 기계 밑을 훑으면, 먼지 묻은 ${won()}이 나오는 날이 있었다.`,
      run(e){
        const take = () => { coins(1); S.coinSfx(); show(e, `${won()} 하나. 털어서 바로 넣었다.`); };
        if (H.phone() || H.focus() >= 0){ card(e.id, e.n, "기계 밑에서 뭔가 반짝인다.", [["엎드려 줍는다", take]], 14000); return; }
        const b = document.createElement("button"); b.type = "button"; b.className = "memCoin"; b.setAttribute("aria-label", "바닥에서 반짝이는 동전 줍기"); b.style.left = pick([300, 640, 960, 1290]) + "px";
        b.onclick = x => { x.stopPropagation(); b.remove(); take(); }; H.world.appendChild(b); wait(() => b.remove(), 16000); chat(["어? 저기 뭐 반짝인다"]);
      }},
    {id: "blackout", n: "정전", from: 1980, to: 1998, w: 2, line: () => "두꺼비집이 내려갔다. 끝판까지 간 사람의 비명이 제일 컸다.",
      run(e){ down(); dim("memDark", 6500, () => { if (S.A()) S.zap(); coins(1); H.toast(`불이 들어왔다 — 사장님이 하던 판 값 ${won()}을 돌려줬다`); }); chat(["아악!!", "내 판!!!", "사장님~!"], 700, true); show(e); }},
    {id: "mom", n: "엄마가 왔다", from: 1980, to: 1999, w: 3, line: () => "귀를 잡혀 나가면서도 눈은 화면에 가 있었다.",
      run(e){ if (S.A()){ const t = now(); for (let i = 0; i < 6; i++) step(t + i * .28); } chat(["야, 너네 엄마…"]); later(() => { H.banner("「너 여기 있을 줄 알았다!!」", 3200); S.thud(); crowdLess(1, 45000); show(e); }, 1700); }},
    {id: "service", n: "사장님 서비스", from: 1980, to: 2011, w: 2, line: () => "사장님이 열쇠로 문을 열고 안쪽을 톡톡. 크레딧이 저절로 올라갔다.",
      run(e){ S.clunk(); [500, 800, 1100].forEach(t => later(S.coinSfx, t)); coins(3); show(e); }},
    {id: "boss", n: "끝판 깨는 형", from: 1983, to: 2003, w: 3, line: () => "누가 끝판을 깨면 온 오락실이 그 뒤에 섰다. 엔딩은 다 같이 봤다.",
      run(e){ crowdFull(16000); chat(["끝판이다!!", "야 비켜 봐, 안 보여", "한 칸 남았다…", "깼다아아!!!"], 1300, true); later(() => { run([523, 659, 784, 1047, 784, 1047], .13, .3, .06); clap(3.2); show(e); }, 4300); }},
    {id: "duel", n: "옆 동네 고수", from: 1991, to: 2008, w: 3, line: () => "말 한마디 없이 옆자리에 동전을 올리면, 그게 도전장이었다.",
      run(e){ run([880, 440, 880, 440], .22, .2, .035, "sawtooth"); card(e.id, e.n, `못 보던 애가 옆자리에 앉아 ${won()}을 넣었다.`, [["한 판 붙는다", () => duel(e)], ["구경만 한다", () => show(e)]], 20000, () => got(e.id)); }},
    {id: "lend", n: "100원만", from: 1980, to: 2011, w: 2, title: () => won().replace("원", "원만…"), line: () => `「${won()}만. 내일 꼭 갚을게.」`,
      run(e){ card(e.id, e.title(), e.line(), [["빌려준다", () => { if (H.wallet() < H.price(H.year())){ show(e, "주머니를 뒤집어 보였다. 나도 빈털터리였다."); return; } coins(-1); S.coinSfx(); show(e, "동전을 받자마자 기계로 뛰어갔다."); debt = true; debtT = wait(payBack, 45000); }], ["나도 없다", () => show(e, "거짓말인 걸 서로 알고 있었다.")]], 20000, () => got(e.id)); }},
    {id: "jajang", n: "짜장면 왔습니다", from: 1980, to: 2011, w: 2, line: () => "40년 정통의 평화반점 철가방이 들어오면, 버튼 소리 사이로 짜장 냄새가 났다.",
      run(e){ S.bell(); chat(["와 냄새…", "사장님 한 입만요"], 1200); card(e.id, e.n, e.line(), [["한 젓가락 얻어먹는다", () => show(e, "신문지 깔고 쪼그려 앉아 단무지까지. 그날 제일 맛있는 한 입이었다.")]], 14000, () => got(e.id)); }},
    {id: "snack", n: "오락실 앞 군것질", from: 1980, to: 2005, w: 2, line: () => "한 판이냐 군것질이냐. 늘 어려운 문제였다.",
      run(e){ const [what, how] = {spring: ["떡볶이 한 컵", "이쑤시개로 마지막 국물까지."], summer: ["쭈쭈바 하나", "꼭지를 뜯어 한 손에 물고, 남은 손으로 레버를 잡았다."], autumn: ["번데기 한 컵", "고깔 봉지에서 김이 났다."], winter: ["붕어빵 셋", "꼬리부터 먹느냐 머리부터 먹느냐로 다퉜다."]}[H.season()];
        card(e.id, e.n, `문 앞에 리어카가 왔다. ${what}, ${won()}.`, [["사 먹는다", () => { if (H.wallet() < H.price(H.year())){ show(e, "주머니가 비어 냄새만 맡았다."); return; } coins(-1); show(e, how); }], ["한 판 더 한다", () => show(e, e.line())]], 20000, () => got(e.id)); }},
    {id: "rain", n: "소나기", from: 1980, to: 2011, w: 2, when: () => H.season() !== "winter", line: () => "비 오는 날 오락실은 만원이었다. 젖은 운동화와 김 서린 유리창.",
      run(e){ crowdFull(26000); chat(["비 온다!!", "우산 있어?", "그칠 때까지만 하자"], 1500); rain(24); show(e); }},
    {id: "board", n: "새 기계 들어오는 날", from: 1980, to: 2011, w: 2, line: () => "봉고차가 서면 다들 뛰어나갔다. 포장을 뜯는 동안 벌써 줄이 섰다.",
      run(e){ S.thud(); const k = [0, 1, 2, 3, 4].find(s => H.game(s) && H.game(s).fresh > 0), x = k === undefined ? null : H.game(k); crowdFull(15000); chat(["새 기계 왔다!!", "나 일등!"], 900, true); coins(1); show(e, x ? `포장을 뜯자 「${x.ko}」. 첫 판은 사장님이 그냥 시켜 줬다.` : e.line()); }},
    {id: "ttak", n: "딱딱이", from: 1982, to: 1994, w: 2, line: () => "동전구에 대고 딱, 딱. 크레딧보다 사장님이 먼저 올라왔다.",
      run(e){ if (S.A()){ const t = now(); [0, .35, .7, .95].forEach(d => { tick(t + d, 4200, .12, .012); tick(t + d + .03, 5200, .07, .01); }); } chat(["야 걸린다니까…"]); later(() => { H.banner("「이노옴!! 거기 서!!」", 2800); S.thud(); crowdLess(1, 25000); show(e); }, 1600); }},
    {id: "bully", n: "골목 형들", from: 1983, to: 1999, w: 2, line: () => "「야, 너 이리 와 봐. 뒤져서 나오면 10원에 한 대다.」",
      run(e){ if (S.A()){ const t = now(); for (let i = 0; i < 4; i++) step(t + i * .5, .2); } card(e.id, e.n, e.line(), [["양말 속에 숨긴다", () => { S.clunk(); show(e, "주머니는 털렸지만 양말 속 동전은 못 찾았다. 발바닥이 배겼다."); }], ["냅다 뛴다", () => { if (S.A()){ const t = now(); for (let i = 0; i < 9; i++) step(t + i * .13); } show(e, "오락실 뒷문으로 뛰어들어 사장님 뒤에 숨었다. 형들은 문 앞에서 돌아갔다."); }]], 20000, () => got(e.id)); }},
    {id: "flag", n: "국기 하강식", from: 1980, to: 1988, at: () => H.season() === "winter" ? 1020 : 1080, hint: "저녁 어스름", line: () => "애국가가 들리면 길 가던 사람이 모두 멈춰 섰다. 1989년에 없어질 때까지.",
      run(e){ dim("memDusk", 7000, () => chat(["야 이제 해도 돼"])); if (S.A()){ const t = now(); [392, 523, 659, 523, 784].forEach((f, i) => S.tone("sine", f, t + .3 + i * .8, 1.4, .03)); } show(e); }},
    {id: "cartoon", n: "만화 할 시간", from: 1980, to: 1998, at: () => 1050, hint: "오후 5시 반", line: () => "5시 반이면 썰물처럼 빠져나갔다. 만화는 기다려 주지 않으니까.",
      run(e){ chat(["야 만화 시작한다!!", "뛰어!!"], 700, true); later(() => crowdLess(4, 40000), 1500); show(e); }},
    {id: "pcbang", n: "게임방으로", from: 1998, to: 2011, w: 4, line: () => "「블리자드 가자.」 한 명이 일어서면 셋이 따라 일어섰다. 오락실이 조금씩 조용해졌다.",
      run(e){ chat(["블리자드 가자", "자리 있대?", "나도 갈래"], 1000); later(() => crowdLess(3, 50000), 3200); show(e); }},
    {id: "purikura", n: "스티커 사진", from: 1997, to: 2003, w: 4, line: () => "넷이서 얼굴을 밀어 넣고 찍어, 가위로 나눠 필통에 붙였다.",
      run(e){ card(e.id, e.n, "오락실 한쪽에 커튼 달린 기계가 들어왔다. 「하나, 둘…」", [["같이 찍는다", () => { [0, 900, 1800].forEach(t => later(() => { flash(.5); S.clunk(); }, t)); later(() => show(e), 2300); }]], 14000, () => got(e.id)); }},
    {id: "raid", n: "선생님이다!", from: 1980, to: 2011, hook: 1, line: () => "의자 밑으로, 기계 뒤로. 다 숨어도 발은 보였다.", go: () => H.raid()},
    {id: "initials", n: "이름 세 글자", from: 1980, to: 2011, hook: 1, hint: "CONTINUE 가 끝난 뒤 5위 안에 들어 이니셜 새기기", line: () => "이름 대신 남긴 영어 세 글자. 다음 날이면 전원과 함께 지워져 있었다."},
    {id: "closing", n: "마지막 영업일", from: 2004, to: 2011, w: 3, line: () => "셔터에 종이 한 장이 붙었다. 「그동안 감사했습니다.」",
      run(e){ S.shutter(); crowdLess(5, 40000); card(e.id, e.n, "사장님이 말없이 기계를 닦고 있다. 오늘까지만 한다고 했다.", [["마지막 동전을 넣는다", () => { if (S.A()){ const t = now(); [988, 1319].forEach((f, i) => { S.tone("sine", f, t + i * .12, 2.6, .07); S.tone("sine", f / 2, t + i * .12 + .05, 3.2, .03); }); } show(e, "동전 떨어지는 소리가 유난히 길었다. 그 소리를 아직 기억한다."); }]], 20000, () => got(e.id)); }}
  ];
  /* 그날 — 앞에 있는 것이 이긴다. mul 용돈 배수 · open 문 여는(하루가 시작되는) 분 · say 구경꾼 말 · memo 벽 쪽지 */
  const DAY = [
    {id: "seol", n: "세뱃돈 받은 설날", mul: 5, hint: "설날 사흘", is: (d, l) => l && (l.m === 1 && l.d <= 2 || l.m === 12 && l.d >= 30 || l.m === 12 && l.last), say: ["세뱃돈 얼마 받았어?", "나 부자다", "오늘은 다 해 볼 거야"], memo: "설날 정상 영업", line: () => "주머니에 세뱃돈이 있는 설날 오후. 오늘만은 동전을 세지 않는다."},
    {id: "chuseok", n: "추석", mul: 4, hint: "추석 사흘", is: (d, l) => l && l.m === 8 && l.d >= 14 && l.d <= 16, say: ["사촌 형이랑 왔어", "송편 먹을래?", "너 어디서 왔어?"], memo: "추석에도 문 엽니다", line: () => "사촌들과 처음 가 보는 동네 오락실. 기계는 같은데 등수판의 이름이 달랐다."},
    {id: "kids", n: "어린이날", mul: 3, hint: "5월 5일", is: d => d.m === 5 && d.d === 5, say: ["오늘은 안 혼난대!", "선물로 용돈 받았다"], memo: "어린이날 — 어린이 한 판 더!", line: () => "일 년에 하루, 오락실에 간다고 당당히 말하던 날."},
    {id: "xmas", n: "크리스마스", mul: 3, hint: "12월 24 · 25일", is: d => d.m === 12 && (d.d === 24 || d.d === 25), say: ["메리 크리스마스!", "산타한테 뭐 받았어?", "밖에 눈 와!"], memo: "성탄절 — 밤 늦게까지 합니다", line: () => "캐럴이 나오는 거리를 지나 오락실로. 천장에는 반짝이 줄이 걸려 있었다."},
    {id: "grad", n: "졸업식 날", mul: 2, hint: "2월 10일 ~ 20일", is: d => d.m === 2 && d.d >= 10 && d.d <= 20, say: ["졸업 축하해!", "우리 이제 다른 학교네", "짜장면 먹고 왔어"], memo: "졸업을 축하합니다", line: () => "꽃다발 들고 사진 찍고, 짜장면 먹고, 그리고 오락실."},
    {id: "summer", n: "여름방학", mul: 1, open: 600, hint: "7월 21일 ~ 8월 25일", is: d => d.m === 7 && d.d >= 21 || d.m === 8 && d.d <= 25, say: ["방학 숙제 했어?", "선풍기 이쪽으로 좀", "아침부터 있었어"], memo: "방학 — 아침 10시 문 엽니다", line: () => "아침부터 나와 선풍기 앞자리를 잡았다. 매미 소리가 문틈으로 들어왔다."},
    {id: "winter", n: "겨울방학", mul: 1, open: 600, hint: "12월 26일 ~ 1월 31일", is: d => d.m === 12 && d.d >= 26 || d.m === 1, say: ["손 시려…", "난로 옆자리 맡아 놨어", "일기 밀렸다"], memo: "방학 — 아침 10시 문 엽니다", line: () => "난로 위 주전자에서 김이 올랐다. 언 손을 녹여야 버튼이 눌렸다."},
    {id: "sat", n: "토요일 오전 수업", mul: 1, open: 780, hint: "토요일", is: d => d.w === 6, say: ["오늘 네 시간만 했어", "점심 안 먹고 왔다", "토요일이다!!"], memo: "토요일 — 1시부터 북적북적", line: () => "네 시간만 하고 끝나는 토요일. 가방을 멘 채로 곧장 왔다."}
  ];
  const BANG = {id: "bang", n: "추억 빅뱅", hint: `추억 ${FULL}번을 겪으면 나오는 동전`, line: () => "동전 하나가 터지면서 1980년부터 2011년까지가 한꺼번에 펼쳐졌다."};
  const ALL = [...EV, ...DAY, BANG], BY = Object.fromEntries(ALL.map(e => [e.id, e]));

  function show(e, line){ got(e.id); card(e.id, e.title ? e.title() : e.n, line || e.line()); }

  /* 빌려 간 동전은 두 배로 돌아온다 */
  let debt = false, debtT = 0;
  function payBack(){
    if (!debt) return;
    if (!H.entered()){ debt = false; return; }
    if (!free()){ debtT = wait(payBack, 6000); return; }
    debt = false; coins(2); S.coinSfx(); card("lend", "빌린 거 갚는 날", `「어제 고마웠다.」 ${won()}짜리 둘을 손에 쥐여 주고 갔다.`);
  }
  /* 한 판 붙기: 치기 → 잡기 → 막기 → 치기 로 물리는 가위바위보. 두 번 먼저 이기면 끝 */
  function duel(e){
    const HAND = ["장풍", "잡기", "막기"], beat = (a, b) => (b - a + 3) % 3 === 1;   // 장풍 > 잡기 > 막기 > 장풍
    let me = 0, you = 0;
    const ask = t => card(e.id, `나 ${me} : ${you} 상대`, t, HAND.map((h, i) => [h, () => hit(i)]), 25000, () => { got(e.id); });
    const hit = i => {
      const y = Math.random() * 3 | 0;
      if (S.A()){ S.burst(now(), .16, .22, "lowpass", 500, S.out()); S.tone("square", 180, now(), .15, .06, null, 70); }
      if (i === y){ ask(`둘 다 ${HAND[i]}! 화면이 번쩍했다.`); return; }
      const w = beat(i, y); w ? me++ : you++;
      const t = `내 ${HAND[i]}, 상대 ${HAND[y]} — ${w ? "들어갔다!" : "당했다…"}`;
      if (me === 2){ run([523, 659, 784, 1047], .12, .3, .06); clap(1.6); coins(2); chat(["이겼다!!", "와 잘한다"], 700, true); got(e.id); card(e.id, "YOU WIN", "그 애는 고개를 한 번 끄덕이고 갔다. 다음 주에 또 왔다."); }
      else if (you === 2){ run([392, 330, 262], .22, .4, .05); got(e.id); card(e.id, "YOU LOSE", "의자에서 일어나 뒤에 섰다. 그 애 손을 보고 콤보를 외웠다."); }
      else ask(t);
    };
    ask("장풍은 잡기를, 잡기는 막기를, 막기는 장풍을 이긴다. 두 번 먼저!");
  }
  let rainG = null;   // 빗소리는 24초를 한꺼번에 걸어 둔다 — 집으로 가면 줄여 끈다
  function rain(sec){
    if (!S.A()) return; rainOff();
    const t = now(), g = rainG = S.ac().createGain(); g.connect(S.out());
    for (let i = 0; i < sec * 2; i++) S.burst(t + i * .5, 1.1, .035, "bandpass", 1500 + Math.random() * 1200, g); S.burst(t + 5, 1.8, .16, "lowpass", 120, g);
    wait(() => { g.disconnect(); if (rainG === g) rainG = null; }, sec * 1000 + 2000);
  }
  function rainOff(){ if (rainG) rainG.gain.setTargetAtTime(0, now(), .15); rainG = null; }
  function flash(a){ if (still.matches) return; const f = document.createElement("i"); f.className = "memFlash"; f.style.setProperty("--a", a); document.body.appendChild(f); wait(() => f.remove(), 700); }

  /* ================= 언제 일어나나 ================= */
  let evT = 0, wanted = null, last = "", evOn = true, shownAt = {}, dayPick = null, due = null, atPick = "";   // due: 시각은 됐는데 홀이 바빠 기다리는 일 · atPick: 사진첩에서 고른 시각 있는 일(이벤트를 꺼 두어도 한다)
  const free = () => H.entered() && !H.busy() && !cardOpen() && !hold && !document.documentElement.classList.contains("bb-on");
  const fits = (e, y) => y >= e.from && y <= e.to && (!e.when || e.when());
  function draw(){   // 안 겪은 일일수록 잘 나온다. 방금 나온 것은 빼고
    const y = H.year(), c = EV.filter(e => e.run && !e.at && e.id !== last && fits(e, y)).map(e => [e, e.w * (album.got[e.id] ? 1 : 3)]);
    let r = Math.random() * c.reduce((a, [, w]) => a + w, 0);
    for (const [e, w] of c) if ((r -= w) <= 0) return e;
    return c.length ? c[0][0] : null;
  }
  function plan(ms){ clearTimeout(evT); evT = wait(fire, ms); }
  function fire(){
    if (!H.entered()) return;
    if (!evOn && !wanted){ return; }
    if (!free()){ plan(wanted ? 1200 : 5000); return; }
    if (album.gauge >= FULL && !wanted){ goldCoin(); plan(60000); return; }
    const e = wanted && BY[wanted] || draw(); wanted = null;
    if (e){ last = e.id; play(e); }
    plan(55000 + Math.random() * 50000);
  }
  function play(e){ if (e.go) e.go(); else if (e.run) e.run(e); }
  let goldAt = -1e9;
  function goldCoin(){
    if (performance.now() - goldAt < 240000) return;   // 「나중에」 했으면 한동안 다시 묻지 않는다
    goldAt = performance.now(); S.coinSfx();
    card("bang", "주머니에서 나온 동전", "추억이 가득 찼다. 「1980」이라고 찍힌 100원이 따뜻하다.", [["넣는다", () => { hideCard(); M.bang(); }], ["나중에", () => { hideCard(); H.toast("「⋯ 더 보기 → 추억 빅뱅」에 넣어 두었습니다"); }]], 30000);
  }

  /* 오늘이 어떤 날인지 — 음력은 브라우저의 단기(dangi) 달력으로. 못 쓰는 브라우저에서는 설 · 추석만 건너뛴다 */
  const lunar = t => { try { const p = new Intl.DateTimeFormat("en-u-ca-dangi", {month: "numeric", day: "numeric"}).formatToParts(t), v = k => p.find(x => x.type === k).value, m = v("month"); return /^\d+$/.test(m) ? {m: +m, d: +v("day")} : null; } catch (e) { return null; } };   // 윤달은 「8bis」 — 명절이 아니다
  function dayOf(t){
    const l = lunar(t), n = l && lunar(new Date(t.getTime() + 864e5)); if (l) l.last = !!n && n.m === 1 && n.d === 1;
    const d = {m: t.getMonth() + 1, d: t.getDate(), w: t.getDay()};
    return DAY.find(x => x.is(d, l)) || null;
  }
  let dayKey = "", dayVal = null;   // 달력 셈은 하루 한 번만
  const today = () => { if (dayPick) return dayPick; if (!evOn) return null; const t = new Date(), k = t.toDateString(); if (k !== dayKey){ dayKey = k; dayVal = dayOf(t); } return dayVal; };

  /* ================= 추억 보정 ================= */
  let rose = true;
  function setRose(on, quiet){ rose = on; document.body.classList.toggle("rose", on); const b = $("#roseBtn"); if (b) b.setAttribute("aria-pressed", on); if (!quiet){ H.store.set("rose", on); H.toast(on ? "추억 보정 켜짐 — 기억 속 오락실은 조금 더 따뜻하다" : "추억 보정 꺼짐 — 있는 그대로"); } }
  function setEv(on, quiet){ evOn = on; const b = $("#memEvBtn"); if (b) b.setAttribute("aria-pressed", on); if (!quiet){ H.store.set("memEv", on); H.toast(on ? "추억 이벤트 켜짐 — 가끔 그 시절 일이 일어나요" : "추억 이벤트 꺼짐"); if (on && H.entered()) plan(12000); else { clearTimeout(evT); clearTimeout(dayT); due = null; } } }
  const TALK = [[1980, 1986, ["50원만 더 있으면…", "외계인 내려온다!", "우주선 하나 더 줘!", "숙제 하고 왔어?"]], [1985, 1992, ["너네 엄마 온다", "긴 거 나와라, 긴 거!", "2인용 할 사람?", "물방울 터뜨려!"]],
    [1991, 2000, ["얍삽이 쓰지 마!", "커맨드 좀 알려 줘", "학원 빠지고 왔어", "이 판만 하고 가자"]], [1999, 2011, ["삐삐 말고 핸드폰 샀어?", "펌프 더블로 한대", "문자 왔다", "스타 한 판 하러 갈래?"]]];

  /* ================= 사진첩 ================= */
  function yearFor(e){ const y = H.year(); return y < e.from ? e.from : y > e.to ? e.to : y; }
  function visit(e){   // 사진을 누르면 그 일을 다시(아직이면 그해로 가서 곧 만나게)
    M.open(false);
    if (e === BANG){ M.bang(); return; }
    H.settle(); hideCard(); undim(); due = null; atPick = "";   // 떠 있던 이어하기 · 하이스코어 창이 고른 추억을 막지 않게
    if (DAY.includes(e)){ dayPick = e; H.enter(); wait(() => { if (!H.entered()) return; H.newDay(); dayCard(); }, 900); return; }
    const y = yearFor(e), moved = H.entered() && y !== H.year();
    H.visit(y);
    if (!e.run && !e.go){ H.toast(`「${e.n}」 — ${e.hint}`); return; }
    if (e.at){ wanted = null; wait(() => { if (!H.entered()) return; atPick = e.id; H.setMinute(e.at() - 4); H.toast(`시계를 ${e.hint}로 돌렸습니다`); }, moved ? 1600 : 1000); return; }
    wanted = e.id; plan(album.got[e.id] ? 2600 : 5000);
  }
  function renderAlbum(){
    const n = have(), left = FULL - album.gauge, y = H.year();
    const cell = e => {
      const a = album.got[e.id], span = e.from ? (e.from === 1980 && e.to === 2011 ? "모든 해" : `${e.from}~${e.to}년`) : "", how = [span, e.hint].filter(Boolean).join(" · ");
      return `<button type="button" class="ph${a ? "" : " no"}" data-id="${e.id}" aria-label="${H.esc(a ? `${e.n} — 다시 보기` : `아직 못 겪은 일 — ${how}`)}"><canvas data-s="${e.id}"></canvas><b>${a ? H.esc(e.n) : "?"}</b><small>${H.esc(a ? (e.from ? `${a.y}년에서` : a.d.replace(/-/g, ". ")) + (a.n > 1 ? ` · ${a.n}번` : "") : how)}</small></button>`;
    };
    $("#albumBook").innerHTML = `<button class="x" id="albumX">✕ 닫기</button>
      <h2>추억 사진첩</h2><p>${n ? `${ALL.length}장 가운데 ${n}장을 모았습니다. 사진을 누르면 그 일을 다시 겪습니다.` : "홀에 있으면 그 시절 일이 가끔 저절로 일어나고, 겪은 일이 사진으로 남습니다."}${n < ALL.length ? " 어두운 사진을 누르면 그해로 찾아갑니다." : ""}</p>
      <div class="bangBar"><div class="gz" role="img" aria-label="빅뱅까지 ${left > 0 ? left + "번" : "준비됨"}">${Array.from({length: FULL}, (_, i) => `<i${i < album.gauge ? ' class="on"' : ""}></i>`).join("")}</div>
        <span>${left > 0 ? `추억 ${left}번이면 홀에서 빅뱅 동전이 나옵니다${album.bangs ? ` · 지금까지 ${album.bangs}번 터짐` : ""}` : "동전이 준비됐습니다"}</span><button type="button" class="pri" id="albumBang">추억 빅뱅 ${left > 0 ? "먼저 보기" : "터뜨리기"}</button></div>
      <h3>오락실에서 있던 일</h3><div class="phs">${EV.map(cell).join("")}</div>
      <h3>그날</h3><p>오늘 날짜에 맞춰 저절로 찾아옵니다${today() ? ` — 오늘은 「${today().n}」` : ""}. 누르면 달력을 그날로 넘깁니다.</p><div class="phs">${DAY.map(cell).join("")}</div>
      <h3>모두 한꺼번에</h3><div class="phs">${cell(BANG)}</div>
      <p style="font-size:12px;color:#777;margin-top:12px">그 시절 동네 오락실에 흔하던 일을 바탕으로 꾸민 이야기입니다. 사진첩은 이 기기에만 있고, 사장님 장부의 「내 기록」으로 함께 남길 수 있습니다.</p>`;
    $("#albumBook").querySelectorAll("canvas[data-s]").forEach(c => photo(c, c.dataset.s));
    $("#albumX").onclick = () => M.open(false);
    $("#albumBang").onclick = () => { M.open(false); M.bang(); };
    $("#albumBook").querySelectorAll(".ph").forEach(b => b.onclick = () => visit(BY[b.dataset.id]));
  }

  /* ================= 그날 · 빅뱅 타임 ================= */
  function dayCard(){
    const d = today(); if (!d) return;
    shownAt.day = d.id;
    const how = d.mul > 1 ? ` 용돈 ${d.mul}배!` : "";
    got(d.id); card(d.id, d.n + how, d.line());
    if (d.id === "xmas") run([784, 880, 1047, 880, 1047, 1319], .2, .7, .04, "sine"); else S.bell();
  }
  let dayT = 0;
  function tryDay(){ const d = today(); if (!H.entered() || !d || shownAt.day === d.id) return; if (!free() || wanted) dayT = wait(tryDay, 4000); else dayCard(); }   // 다른 일이 벌어지는 중이면 조금 뒤에
  let freeEnd = 0, freeI = 0;
  const freeLeft = () => Math.max(0, Math.ceil((freeEnd - performance.now()) / 1000));
  function bangTime(){   // 빅뱅 뒤 3분: 모든 기계가 공짜, 구경꾼 가득, 동전 비
    freeEnd = performance.now() + 180000; document.body.classList.add("bangTime"); crowdFull(180000); H.showWallet();
    chat(["오늘 공짜래!!", "진짜?!", "다 해 보자!!"], 900, true); S.coinRain(40); shower(5200);
    clearInterval(freeI); freeI = setInterval(() => { if (freeLeft() && H.entered()){ H.showWallet(); return; } endFree(); if (H.entered()) H.toast("빅뱅 타임 끝 — 용돈은 그대로 남았습니다"); }, 1000);
  }
  function endFree(){ clearInterval(freeI); freeEnd = 0; full = 0; document.body.classList.remove("bangTime"); H.showWallet(); H.crowdLevel(); }
  function shower(ms){
    if (still.matches) return;
    const cv = document.createElement("canvas"), k = 4, w = cv.width = Math.ceil(innerWidth / k), h = cv.height = Math.ceil(innerHeight / k), n = H.weak ? 40 : 90; cv.className = "memRain"; document.body.appendChild(cv);
    const c = cv.getContext("2d"), t0 = performance.now(), ds = Array.from({length: n}, () => ({x: Math.random() * w, y: -Math.random() * h * 1.4, v: h * (.5 + Math.random() * .5), p: Math.random() * 6})); let was = t0;
    (function f(t){ const dt = Math.min(.05, (t - was) / 1000); was = t; c.clearRect(0, 0, w, h);
      ds.forEach(d => { d.y += d.v * dt; if (d.y > h && t - t0 < ms - 1500) d.y = -6; const s = Math.max(1, Math.round(Math.abs(Math.cos(t / 130 + d.p)) * 5)), x = d.x - s / 2 | 0, y = d.y | 0; c.fillStyle = "#7a5600"; c.fillRect(x, y + 1, s, 5); c.fillStyle = "#ffd34d"; c.fillRect(x, y, s, 5); c.fillStyle = "#fff6c0"; c.fillRect(x, y + 1, 1, 2); });
      if (t - t0 < ms) requestAnimationFrame(f); else cv.remove(); })(t0);
  }

  /* ================= 바깥(index.html)에서 부르는 것 ================= */
  Object.assign(M, {
    init(h){
      H = h; S = h.snd; loadAlbum(); buildCard();
      rose = H.store.get("rose", true) !== false; evOn = H.store.get("memEv", true) !== false; setRose(rose, true); setEv(evOn, true); badge();
      const dlg = $("#album");
      dlg.onclick = e => { if (e.target === dlg) M.open(false); };
      $("#albumBtn").onclick = () => M.open(true); $("#bangBtn").onclick = () => M.bang();
      $("#roseBtn").onclick = () => setRose(!rose); $("#memEvBtn").onclick = () => setEv(!evOn);
      const lb = $("#ebAlbum"); if (lb) lb.onclick = () => M.open(true);
    },
    entered(){ clearTimeout(dayT); if (evOn) dayT = wait(tryDay, H.phone() ? 9600 : 4200); if (evOn) plan(26000 + Math.random() * 12000); },
    left(){ scene++; due = null; atPick = ""; rainOff(); clearTimeout(evT); clearTimeout(debtT); clearTimeout(dayT); debt = false; wanted = null; dayPick = null; shownAt = {}; hideCard(); undim(); endFree(); emptyN = 0; document.querySelectorAll(".memCoin").forEach(b => b.remove()); },
    calm(){ scene++; due = null; atPick = ""; rainOff(); hideCard(); undim(); document.querySelectorAll(".memCoin").forEach(b => b.remove()); },   // 해를 바꾸거나 투어 · 마감이 시작될 때
    // 시각이 정해진 일. 「CONTINUE?」 초읽기 · 단속 · 메뉴가 떠 있으면 끝날 때까지 미루고(QA 25회차 P3), 45분이 지나도록 틈이 없으면 그날은 넘어간다
    minute(m){
      const e = EV.find(x => x.at && x.at() === m && fits(x, H.year())); if (e && (evOn || atPick === e.id)) due = {e, m};
      if (!due) return;
      if (m < due.m || m > due.m + 45 || !fits(due.e, H.year())){ due = null; return; }
      if (cardOpen() && !cardEl.querySelector(".mb button")) hideCard(true);   // 고를 것 없는 쪽지는 접고 바로
      if (!free()) return;
      const d = due.e; due = null; atPick = ""; play(d);
    },
    got, refresh(){ loadAlbum(); badge(); },
    mul: () => { const d = today(); return d ? d.mul : 1; },
    dayStart: () => { const d = today(); return d && d.open || 900; },
    memo: () => { const d = today(); return d ? d.memo : ""; },
    deco: () => { const d = today(); return d ? d.id : ""; },
    crowd(f, m){ const d = today(); if (performance.now() < full) return 1; return d && d.open === 600 && m < 1080 ? 1 : f; },
    away: () => emptyN, packed: () => performance.now() < full,
    lines(y){ const d = today(), a = d ? d.say.concat(d.say) : []; if (rose) TALK.forEach(([p, q, s]) => { if (y >= p && y <= q) a.push(...s); }); return a; },
    free: () => { const n = freeLeft(); return n ? `${n / 60 | 0}:${String(n % 60).padStart(2, "0")}` : ""; },
    card: () => cardOpen(),
    // 쪽지와 구경꾼 말풍선(chat)에 쓸 글자의 글꼴 조각을 미리 받는다. 홀에서 처음 받으면 올 때마다 홀 전체를 다시 배치하고 칠해 0.3초 멈췄다(QA 28회차 P3)
    // 함수를 글로 바꾸면 그 안의 글이 다 들어 있다 — 이벤트를 더해도 여기는 그대로. 해를 가리지 않고 다 받는다(해를 돌리고 바로 들어가도 새로 올 것이 없게)
    fonts(chat){
      if (!document.fonts) return Promise.resolve();
      const d = today(), uniq = t => [...new Set(t)].join("");
      const s = evOn ? uniq(EV.concat(d || []).map(e => `${e.n}${e.title || ""}${e.line}${e.run || ""}`).join("") + goldCoin + "용돈 배!백원0123456789") : "", all = uniq(s + chat + (rose ? TALK.map(t => t[2].join("")).join("") : "") + (d ? d.say.join("") : "") + "사진첩에 새 사진 닫기");
      return Promise.all([['22px "Nanum Pen Script"', s], ['21px "Black Han Sans"', s], ['14px "Noto Sans KR"', all], ['700 14px "Noto Sans KR"', all]].map(([f, t]) => t && document.fonts.load(f, t))).catch(() => {});
    },
    dismiss(){ if (!cardOpen()) return false; hideCard(true); return true; },   // Esc · 뒤로: 쪽지만 닫는다
    isOpen: () => $("#album").classList.contains("show"),
    open(on){ const el = $("#album"); if (on){ H.closeOthers("#album"); renderAlbum(); el.scrollTop = 0; } if (on === el.classList.contains("show")) return; el.classList.toggle("show", on); H.dlgFocus(el, on); },
    bang(){
      if (!window.BigBang || BigBang.isOpen()) return;
      M.calm(); H.closeOthers(""); H.settle();
      BigBang.open({H, stat: () => ({have: have(), all: ALL.length}), done(){ album.gauge = 0; album.bangs++; got("bang", true); saveAlbum(); }, time(){ H.enter(); wait(() => { if (H.entered()) bangTime(); }, 900); }});
    }
  });
})();
