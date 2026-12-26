/* 추억 빅뱅 (2026-12-25) — 100원 하나가 투입구로 떨어지고, 그 자리에서 1980~2011년 오락실이 한꺼번에 터져 나온다

   차례: 동전이 떨어짐 → 작은 점 하나 → 쾅 → 한 해에 0.8초씩 그해 간판 열 장이 튀어나와 나선 은하의 팔이 됨 → 은하 전체. 별(간판)을 고르면 그해 그 기계 앞으로 간다.
   그림은 캔버스 한 장(2D). 간판은 저장소 안 작은 그림(img/marquee)을 작게 줄여 들고 있고, 없는 것은 이름을 쓴 간판으로 대신한다.
   도는 동안 홀은 html.bb-on 으로 숨기고 영상도 멈춘다(index.html 의 held · away). 길보드 노래가 나오고 있으면 그 노래를 그대로 두고, 아니면 아래 가락을 낸다(이 파일에서 지은 것).
   움직임 줄이기(prefers-reduced-motion)에서는 번쩍임 · 흔들림 · 돌기 없이 은하를 바로 보여 준다.

     BigBang.open({H, stat(), done(), time()})   H: memories.js 가 받은 홀 · done: 다 봤을 때 한 번 · time: 「빅뱅 타임」 */
(() => {
  "use strict";
  const T0 = 2.7, T1 = 4.5, STEP = .8;          // 동전이 닿는 때 · 터지는 때 · 한 해의 길이(초)
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const COL = ["#ff4a3a", "#ffd34d", "#4fd0ff", "#7cff4f", "#c58bff", "#ff7ab0", "#ff9a3a", "#8fd8ff"];
  const noise = n => { const s = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return s - Math.floor(s); };
  let el = null, cv, c, o = null, H, raf = 0, on = false, still = false, w, h, dpr, Rx, Ry, cx, cy;
  let t = 0, was = 0, zoom = 6, spin = 0, year = -1, ended = false, finished = false, stars = [], dust = [], picked = -1, hot = -1, back = null, gen = 0, gain = null, lastDraw = 0;

  function build(){
    el = document.createElement("div"); el.id = "bang"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "추억 빅뱅");
    el.innerHTML = `<canvas></canvas><div class="bbNow" aria-hidden="true"><b></b><span></span></div><p class="bbSay" aria-live="polite"></p>
      <button type="button" class="bbSkip">건너뛰기</button>
      <div class="bbPick" aria-live="polite"><b></b><small></small><p></p><button type="button" class="pri">이 기계 앞으로</button></div>
      <div class="bbEnd"><h2>그 많던 오락실은 전부 여기 있었다</h2><p></p>
        <div><button type="button" class="pri" data-a="time">빅뱅 타임 — 3분 공짜</button><button type="button" data-a="any">아무 별에나 떨어지기</button><button type="button" data-a="again">다시 터뜨리기</button><button type="button" data-a="x">닫기</button></div></div>`;
    document.body.appendChild(el);
    cv = el.querySelector("canvas"); c = cv.getContext("2d", {alpha: false});
    el.querySelector(".bbSkip").onclick = () => skip();
    el.querySelector(".bbPick .pri").onclick = () => { const s = stars[picked]; if (s) leave(() => window.ArcadeGoto({year: s.y, en: s.g.en})); };
    el.querySelector(".bbEnd").onclick = e => { const a = e.target.dataset && e.target.dataset.a; if (a === "x") close(); else if (a === "again") start(); else if (a === "time") leave(o.time); else if (a === "any"){ const s = stars[Math.random() * stars.length | 0]; leave(() => window.ArcadeGoto({year: s.y, en: s.g.en})); } };
    const at = e => { const r = cv.getBoundingClientRect(); return near(e.clientX - r.left, e.clientY - r.top, e.pointerType === "touch" ? 34 : 24); };
    cv.addEventListener("pointermove", e => { if (ended && e.pointerType !== "touch"){ hot = at(e); cv.style.cursor = hot >= 0 ? "pointer" : ""; } });
    cv.addEventListener("click", e => { if (!ended) return; choose(at(e)); });
  }

  /* ---------- 간판(별) ---------- */
  function cast(){
    const Y = H.YEARS, per = H.weak ? 6 : 10; stars = [];
    Y.forEach((y, i) => (y.chart || y.games.map((_, k) => k)).slice(0, per).forEach((gi, k) => {
      const gm = y.games[gi], n = i * 16 + k, r = .13 + .87 * Math.pow((i + (k % 2) * .5 + noise(n) * .5) / Y.length, .86), key = y.year + "|" + gm.en;
      stars.push({g: gm, y: y.year, i, born: T1 + i * STEP + k * .035, r, a: k * TAU / per + r * 3.9 + (noise(n + 99) - .5) * .16, col: COL[(n * 7) % COL.length], im: null, gold: !!H.mem[key] || H.isMs(gm, y.year), key, x: 0, yy: 0, s: 0});
    }));
    dust = Array.from({length: H.weak ? 260 : 900}, (_, i) => ({r: .03 + Math.pow(noise(i + 500), .7) * 1.25, a: i % 3 ? i % per * TAU / per + (noise(i + 900) - .5) * .34 : noise(i + 900) * TAU, s: noise(i + 1300) < .7 ? 1 : 2, col: ["#ffffff", "#ffe2b0", "#bfe4ff", "#ffc6de"][i % 4], v: .3 + noise(i + 1700) * .7}));
  }
  // 그림은 해 차례로 여섯 줄에서 받는다 — 터지기 전에 앞 해부터. 작게 줄여 들고 있는다
  function fetchAll(id){
    const seen = new Map(); let k = 0;
    const one = async s => {
      if (s.im) return;
      const m = H.mqOf(s.g.en); if (!m.src) return;
      if (!seen.has(m.src)) seen.set(m.src, new Promise(r => { const im = new Image(); im.decoding = "async"; im.onload = () => {
        const q = document.createElement("canvas"), f = Math.min(1, 150 / im.naturalWidth, 60 / im.naturalHeight); q.width = Math.max(1, im.naturalWidth * f | 0); q.height = Math.max(1, im.naturalHeight * f | 0);
        const d = q.getContext("2d"); if (m.logo){ d.fillStyle = m.light ? "#eef0f6" : "#14122a"; d.fillRect(0, 0, q.width, q.height); } d.drawImage(im, 0, 0, q.width, q.height); r(q); }; im.onerror = () => r(null); im.src = m.src; }));
      const q = await seen.get(m.src); if (id === gen) s.im = q;
    };
    const lane = async () => { while (k < stars.length && id === gen && on) await one(stars[k++]); };
    for (let i = 0; i < 6; i++) lane();
  }
  const sign = s => { if (!s.tx){ const q = s.tx = document.createElement("canvas"); q.width = 120; q.height = 30; const d = q.getContext("2d"); d.fillStyle = "#14101f"; d.fillRect(0, 0, 120, 30); d.fillStyle = s.col; d.fillRect(0, 0, 120, 2); d.fillRect(0, 28, 120, 2); d.font = "16px 'Black Han Sans','Noto Sans KR',sans-serif"; d.textAlign = "center"; d.textBaseline = "middle"; d.fillText(s.g.ko, 60, 16, 112); } return s.tx; };

  function size(){
    if (!on) return;
    w = innerWidth; h = innerHeight; dpr = H.weak ? 1 : Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    const tall = h > w, foot = tall ? 250 : h < 520 ? 118 : 150;        // 아래 단추 · 글 자리
    cx = w / 2; cy = (h - foot) / 2 + (tall ? 10 : 4); Rx = w * (tall ? .45 : .46); Ry = Math.min(tall ? Rx * 1.45 : Rx * .6, (h - foot) * .47);
  }

  /* ---------- 한 장 그리기 ---------- */
  function draw(){
    const full = t - T1, end = T1 + H.YEARS.length * STEP;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    c.fillStyle = "#05040c"; c.fillRect(0, 0, w, h);
    if (t < T1){ before(); return; }
    const shake = still ? 0 : Math.max(0, 1 - full / .9) * 14; if (shake) c.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);
    // 가운데 빛
    const beat = still ? 0 : Math.max(0, 1 - (full % (STEP / 2)) / (STEP / 2)) * (t < end ? .16 : .05), gr = Math.min(Rx, Ry) * (.5 + beat) * (1 + Math.max(0, 1.2 - full) * 2.4), v = c.createRadialGradient(cx, cy, 0, cx, cy, gr);
    v.addColorStop(0, "#fff6d8"); v.addColorStop(.16, "#ffc46a"); v.addColorStop(.45, "#c2407a66"); v.addColorStop(1, "#3a1a6a00"); c.globalAlpha = ended ? .75 : .9; c.fillStyle = v; c.fillRect(cx - gr, cy - gr, gr * 2, gr * 2);
    // 먼지
    const grow = ease(full / 1.6);
    for (const d of dust){ const q = Math.pow(d.r, .9) * zoom * grow, a = d.a + spin * (1.4 - d.r * .7) + d.r * 3.9, x = cx + Math.cos(a) * q * Rx, y = cy + Math.sin(a) * q * Ry; if (x < 0 || y < 0 || x > w || y > h) continue; c.globalAlpha = d.v * .8; c.fillStyle = d.col; c.fillRect(x | 0, y | 0, d.s, d.s); }
    // 충격파
    if (!still && full < 2.4) for (let i = 0; i < 3; i++){ const q = (full - i * .16) / 1.7; if (q <= 0 || q >= 1) continue; c.globalAlpha = (1 - q) * .8; c.strokeStyle = ["#fff", "#ffd34d", "#4fd0ff"][i]; c.lineWidth = 10 * (1 - q) + 1; c.beginPath(); c.ellipse(cx, cy, Rx * 2.2 * ease(q), Ry * 2.2 * ease(q), 0, 0, TAU); c.stroke(); }
    // 간판
    const base = clamp(Math.min(w, h * 1.5) * .034, 22, 54);
    for (let i = 0; i < stars.length; i++){
      const s = stars[i], age = t - s.born; if (age < 0){ s.s = 0; continue; }
      const p = still ? 1 : ease(age / 1.15), q = s.r * zoom * p, a = s.a + spin - (1 - p) * 1.3, x = cx + Math.cos(a) * q * Rx, y = cy + Math.sin(a) * q * Ry;
      const big = i === picked || i === hot, sz = base * (.55 + .45 * Math.pow(zoom, .85)) * (1 + (1 - p) * .9) * (big ? 1.9 : 1), im = s.im || sign(s), ih = sz * im.height / im.width;
      s.x = x; s.yy = y; s.s = sz;
      if (big || x < -sz || y < -sz || x > w + sz || y > h + sz) continue;
      if (!still && p < .92){ c.globalAlpha = (1 - p) * .7; c.strokeStyle = s.col; c.lineWidth = 2; c.beginPath(); c.moveTo(cx + (x - cx) * .72, cy + (y - cy) * .72); c.lineTo(x, y); c.stroke(); }
      c.globalAlpha = Math.min(1, age * 6) * (ended && picked >= 0 ? .55 : 1);
      if (s.gold){ c.fillStyle = "#ffd34d"; c.fillRect(x - sz / 2 - 2, y - ih / 2 - 2, sz + 4, ih + 4); }
      c.drawImage(im, x - sz / 2, y - ih / 2, sz, ih);
    }
    for (const i of new Set([hot, picked])) if (i >= 0 && stars[i].s){ const s = stars[i], im = s.im || sign(s), ih = s.s * im.height / im.width; c.globalAlpha = 1; c.fillStyle = "#fff"; c.fillRect(s.x - s.s / 2 - 3, s.yy - ih / 2 - 3, s.s + 6, ih + 6); c.drawImage(im, s.x - s.s / 2, s.yy - ih / 2, s.s, ih); }
    // 번쩍 — 딱 한 번
    if (!still && full < .8){ c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalAlpha = Math.pow(1 - full / .8, 1.6) * .85; c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); }
  }
  function before(){   // 동전 → 투입구 → 점 하나
    const k = Math.max(2, Math.round(Math.min(w, h) / 150)), slot = cy + k * 6;
    if (t < T0){
      const q = clamp((t - .5) / (T0 - .5), 0, 1), y = -20 * k + (slot + 14 * k) * q * q, s = Math.max(.12, Math.abs(Math.cos(t * 5.2))), r = 9 * k;
      c.fillStyle = "#1d1a28"; c.fillRect(cx - 16 * k, slot - 7 * k, 32 * k, 15 * k); c.fillStyle = "#3a3548"; c.fillRect(cx - 14 * k, slot - 5 * k, 28 * k, 11 * k); c.fillStyle = "#05040c"; c.fillRect(cx - 10 * k, slot - k, 20 * k, 2 * k);
      c.save(); c.beginPath(); c.rect(0, 0, w, slot); c.clip();
      c.fillStyle = "#7c868b"; c.beginPath(); c.ellipse(cx, y, r * s + 1, r, 0, 0, TAU); c.fill(); c.fillStyle = "#dfe5e8"; c.beginPath(); c.ellipse(cx, y, r * s * .86, r * .86, 0, 0, TAU); c.fill();
      if (s > .45){ c.fillStyle = "#5a666c"; c.font = `700 ${7 * k}px 'Noto Sans KR',sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.save(); c.translate(cx, y); c.scale(s, 1); c.fillText("100", 0, k * .4); c.restore(); }
      c.restore();
    } else {
      const q = (t - T0) / (T1 - T0), r = (3 + Math.sin(t * 9) * 1.2) * (1 - q * .55) * k * .5; const v = c.createRadialGradient(cx, cy, 0, cx, cy, r * 9); v.addColorStop(0, "#fff"); v.addColorStop(.12, "#ffe9b0"); v.addColorStop(1, "#ff7a3a00"); c.fillStyle = v; c.fillRect(cx - r * 9, cy - r * 9, r * 18, r * 18);
    }
  }

  function frame(at){
    if (!on) return;
    raf = requestAnimationFrame(frame);
    if (H.weak && at - lastDraw < 30) return;          // 약한 기기는 1초 30장
    lastDraw = at;
    const dt = Math.min(.25, (at - was) / 1000); was = at; t += dt;   // 느린 기기에서 장이 밀려도 소리와 같이 간다(숨었다 돌아오면 was 를 새로 잡는다)
    const n = H.YEARS.length, end = T1 + n * STEP, i = clamp(Math.floor((t - T1) / STEP), -1, n - 1);
    if (t >= T1){
      const seen = .13 + .87 * Math.pow(clamp((t - T1) / STEP + .8, 0, n) / n, .86), want = ended ? 1 : clamp(.94 / seen, 1, 5.2);
      zoom += (want - zoom) * (still ? 1 : Math.min(1, dt * 3)); if (!still) spin += dt * (t < end ? .11 : .028) * (picked >= 0 ? .15 : 1);
    }
    if (i !== year && t < end){ year = i; if (i >= 0) showYear(i); }
    if (t < T0) say("주머니 속에 남은 100원."); else if (t < T1) say("작은 점 하나."); else if (!ended) say("");
    if (!ended && t >= end + .9) finish();
    draw();
  }
  let said = "";
  const say = s => { if (s !== said){ said = s; el.querySelector(".bbSay").textContent = s; } };
  function showYear(i){ const y = H.YEARS[i], b = el.querySelector(".bbNow"); b.classList.add("show"); b.querySelector("b").textContent = y.year; b.querySelector("span").textContent = y.theme; }

  function finish(){
    ended = true; el.classList.add("end"); el.querySelector(".bbNow").classList.remove("show"); say("");
    if (!finished){ finished = true; o.done(); }
    const st = o.stat(), notes = Object.entries(H.mem).filter(([, v]) => v), n = notes.length && notes[Math.random() * notes.length | 0];
    el.querySelector(".bbEnd p").textContent = n ? `「${n[1].length > 46 ? n[1].slice(0, 45) + "…" : n[1]}」 — ${n[0].split("|")[0]}년의 내 쪽지` : `1980~2011년 기계 ${stars.length}대 · 추억 사진 ${st.have}/${st.all}장 · 금테는 내 마일스톤과 쪽지를 붙인 기계`;
    const f = el.querySelector(".bbEnd .pri"); try { f.focus({preventScroll: true}); } catch (e) {}
  }
  function skip(){ if (ended) return; t = T1 + H.YEARS.length * STEP + 1; zoom = 1; quiet(.4); finish(); }

  /* ---------- 별 고르기 ---------- */
  function near(x, y, r){ let b = -1, bd = r; for (let i = 0; i < stars.length; i++){ const s = stars[i]; if (!s.s) continue; const d = Math.hypot((s.x - x) * .6, s.yy - y); if (d < bd){ bd = d; b = i; } } return b; }
  function choose(i){
    picked = i; const p = el.querySelector(".bbPick"); p.classList.toggle("show", i >= 0); if (i < 0) return;
    const s = stars[i], m = H.mem[s.key];
    p.querySelector("b").textContent = s.g.ko; p.querySelector("small").textContent = `${s.y}년 · ${s.g.maker}`; p.querySelector("p").textContent = m ? `내 기억: ${m}` : s.g.memo || "";
    if (H.snd.A()) H.snd.tone("square", 660 + (s.y - 1980) * 18, H.snd.ac().currentTime, .12, .03);
  }

  /* ---------- 소리: 동전 · 쾅 · 칩튠 가락 ---------- */
  function score(){
    const S = H.snd; if (!S.A()) return;
    const ac = S.ac(), z = ac.currentTime + .05; gain = ac.createGain(); gain.connect(S.out());
    const out = gain, N = (type, m, at, d, v, m2) => S.tone(type, 440 * Math.pow(2, (m - 69) / 12), z + at, d, v, out, m2 ? 440 * Math.pow(2, (m2 - 69) / 12) : 0);
    // 동전: 투입구에 닿는 때
    [[88, 0], [93, .09]].forEach(([m, d]) => N("square", m, T0 + d, .35, .05)); S.burst(z + T0, .06, .1, "highpass", 2400, out);
    // 숨죽임 → 쾅
    N("sine", 33, T0 + .3, 1.5, .1); for (let i = 0; i < 9; i++) S.burst(z + T1 - .9 + i * .1, .1, .012 + i * .008, "bandpass", 300 + i * 260, out);
    S.burst(z + T1, 1.9, .5, "lowpass", 420, out); S.burst(z + T1, .5, .2, "highpass", 900, out); N("sine", 45, T1, 1.6, .4, 26);
    let song = false; try { song = !!(window.GIL && GIL.state && GIL.state.playing); } catch (e) {}
    if (song) return;   // 길보드 노래가 나오는 중이면 그 노래로
    const bar = STEP * 2, s16 = bar / 16, chords = [[57, 60, 64, 71], [53, 57, 60, 67], [60, 64, 67, 74], [55, 59, 62, 69], [57, 60, 64, 67], [50, 57, 60, 65], [52, 56, 59, 64], [52, 56, 62, 68]], tune = [0, 2, 1, 3, 2, 1, 3, 2, 0, 2, 3, 1, 2, 3, 1, 2];
    const bars = H.YEARS.length / 2;
    for (let b = 0; b < bars; b++){
      const ch = chords[b % chords.length], at = T1 + .1 + b * bar, up = b >= 8 ? 12 : 0, thick = b >= 4;
      for (let k = 0; k < 16; k++){
        N("square", ch[tune[k]] + 12 + (k % 8 === 7 ? 12 : 0) + (up && k % 2 ? 12 : 0), at + k * s16, s16 * 1.5, .024);
        if (k % 4 === 0) N("triangle", ch[0] - 24 + (k === 12 ? 7 : 0), at + k * s16, s16 * 3.4, .1);
        if (thick && k % 4 === 0){ N("sine", 50, at + k * s16, .14, .22, 30); } if (thick && k % 8 === 4) S.burst(z + at + k * s16, .1, .09, "bandpass", 1700, out); if (k % 2) S.burst(z + at + k * s16, .025, .022, "highpass", 6500, out);
      }
      if (b >= 8) [0, 6, 10].forEach((k, i) => N("sawtooth", ch[[3, 2, 1][i]] + 12, at + k * s16, s16 * 5, .016));
    }
    // 은하가 다 펼쳐진 뒤: 오르골처럼 천천히
    const tail = T1 + bars * bar + .5;
    for (let r = 0; r < 2; r++) chords.forEach((ch, b) => [0, 2, 1, 3].forEach((n, k) => N("sine", ch[n] + 24, tail + (r * 8 + b) * 2 + k * .5, 1.8, .035)));
  }
  function quiet(sec){ if (!gain) return; const k = gain, ac = H.snd.ac(); gain = null; try { k.gain.setTargetAtTime(0, ac.currentTime, sec / 3); setTimeout(() => k.disconnect(), sec * 1000 + 400); } catch (e) {} }

  /* ---------- 열고 닫기 ---------- */
  function start(){
    quiet(.2); gen++; t = 0; zoom = 5.2; spin = 0; year = -1; ended = false; picked = hot = -1; said = ""; was = performance.now(); lastDraw = 0;
    el.classList.remove("end"); el.querySelector(".bbNow").classList.remove("show"); el.querySelector(".bbPick").classList.remove("show"); cv.style.cursor = "";
    stars.forEach(s => { s.s = 0; });
    if (still){ t = T1 + H.YEARS.length * STEP + 1; zoom = 1; finish(); }
    else { score(); try { el.querySelector(".bbSkip").focus({preventScroll: true}); } catch (e) {} }
    fetchAll(gen);   // 「다시 터뜨리기」도 — 열 때 한 번만 부르던 때는 gen 이 바뀌어 받던 그림이 버려지고, 남은 간판이 글자로만 나왔다(2026-12-26)
  }
  // 바깥 틀(shell.html)이 이 화면 위에 그리는 길보드 단추 · 시계를 잠깐 감춘다
  function outer(hide){ for (const d of new Set([document, (() => { try { return parent.document; } catch (e) { return document; } })()])) for (const id of ["gilPill", "gilList", "ledClock"]){ const x = d.getElementById(id); if (x) x.style.visibility = hide ? "hidden" : ""; } }
  function open(opt){
    if (on) return;
    o = opt; H = o.H; finished = false; still = matchMedia("(prefers-reduced-motion: reduce)").matches; if (!el) build();
    back = document.activeElement; on = true; el.classList.add("show"); document.documentElement.classList.add("bb-on"); outer(true); H.applyHold(); H.hush(true);
    size(); cast(); start(); addEventListener("resize", size); raf = requestAnimationFrame(x => { was = x; frame(x); });
  }
  function close(){
    if (!on) return;
    on = false; gen++; cancelAnimationFrame(raf); quiet(.6); removeEventListener("resize", size);
    el.classList.remove("show", "end"); document.documentElement.classList.remove("bb-on"); outer(false); H.hush(false); H.applyHold();
    stars = []; dust = []; cv.width = cv.height = 1;       // 그림 메모리를 돌려준다
    if (back && document.contains(back)) try { back.focus({preventScroll: true}); } catch (e) {}
  }
  function leave(f){ close(); setTimeout(f, 60); }

  // 열려 있는 동안 홀 단축키가 듣지 않게 — Esc 는 건너뛰기 → 닫기, ← → 는 별을 차례로
  addEventListener("keydown", e => {
    if (!on) return;
    if (e.key === "Tab"){ const f = [...el.querySelectorAll("button")].filter(b => b.offsetParent && getComputedStyle(b).visibility !== "hidden"), i = f.indexOf(document.activeElement); if (f.length){ e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } e.stopImmediatePropagation(); return; }
    if (e.key === "Enter" || e.key === " "){ if (el.contains(document.activeElement)){ e.stopImmediatePropagation(); return; } }
    if (e.key === "Escape"){ if (!ended) skip(); else if (picked >= 0) choose(-1); else close(); }
    else if (ended && (e.key === "ArrowRight" || e.key === "ArrowLeft")) choose(e.key === "ArrowRight" ? (picked + 1) % stars.length : picked > 0 ? picked - 1 : stars.length - 1);
    if (!e.ctrlKey && !e.metaKey && !/^F\d+$/.test(e.key) || /^[kK]$/.test(e.key)){ e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  document.addEventListener("visibilitychange", () => { was = performance.now(); });

  window.BigBang = {open, close, isOpen: () => on, get state(){ return {t, year, ended, stars: stars.length, withArt: stars.filter(s => s.im).length, picked}; }, choose, skip, at: i => stars[i] && {x: stars[i].x, y: stars[i].yy, en: stars[i].g.en, year: stars[i].y}};
})();
