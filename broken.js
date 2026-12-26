/* 고장난 기계 창고 — 「고장」 게임을 한 곳에서 관리하는 파일 (직접 고쳐도 됨)

   고장 = 눌러도 실행이 안 되는 게임. 오락실 홀·각 방·게임 찾기의 기본 목록에서 빠지고
          「수리 중 코너」(repair.html)에만 모인다.

   어떻게 정해지나
     ① 자동: 실행판도 영상도 없는 게임(보여 줄 것이 없음). 「영상만」 게임은 고장이 아니라 기본 목록에 남는다.
        찾기 스크립트(find_vizzed.py·find_play_more.py 등)가 판을 붙이면 저절로 기본 목록으로 돌아간다.
     ② 손으로: 판은 붙어 있는데 실제로 켜 보니 안 되는 게임 → 아래 BROKEN 에 「방: {영어 제목: 사유}」로 적는다.
     예외: 실행판이 없어도 기본 목록에 남길 게임 → 아래 KEEP 에 적는다(또는 MSX 의 「내 마일스톤」 처럼 pick 표시).

   고친 게임 되돌리기
     - BROKEN 에 적은 게임 → 그 줄을 지우면 기본 목록으로 돌아간다.
     - 자동으로 들어온 게임 → 실행판을 붙이거나(찾기 스크립트), KEEP 에 적는다.

   방 키: arcade(역전 전자 오락실) neogeo msx nes sms md pce sfc gb gbc gba gnw dos x68k ps1
   제목은 각 방 데이터 파일(games.js·nes.js …)의 "en" 값 그대로.

   이 파일은 방 데이터 + playable.js·play_more.js·play_vz.js 뒤, play_window.js 앞에 넣는다.
   읽히는 순간 이미 읽힌 방 데이터에서 고장 게임을 빼고(BROKEN_OUT 에 모아 둠),
   나중에 읽히는 방 데이터는 BrokenList.apply("방") 로 뺀다(게임 찾기·수리 코너가 부름). */
(() => {
  "use strict";
  if (window.BrokenList) return;

  // ② 판은 있는데 안 되는 게임 — {방: {"영어 제목": "사유"}}
  const BROKEN = {
    // 예) arcade: {"Some Game": "archive.org 판이 검은 화면에서 멈춤 (2026-11-15)"},
  };

  // 예외 — 실행판이 없어도 기본 목록에 남김 {방: {"영어 제목": "까닭"}}
  const KEEP = {
    // 예) nes: {"Some Game": "영상이라도 꼭 보여 줄 게임"},
  };

  // 오락실 홀은 해마다 기계 10 대 자리 — 되는 게임이 모자라면 고장 기계로 채우고 「고장」 종이를 붙인다
  const MIN = {arcade: 10};

  const VARS = {arcade: "ARCADE_YEARS", neogeo: "NEOGEO_YEARS", msx: "MSX_YEARS", nes: "NES_YEARS", sms: "SMS_YEARS", md: "MD_YEARS",
    pce: "PCE_YEARS", sfc: "SFC_YEARS", n64: "N64_YEARS", gb: "GB_YEARS", gbc: "GBC_YEARS", gba: "GBA_YEARS", gnw: "GNW_YEARS", dos: "DOS_YEARS",
    x68k: "X68K_YEARS", ps1: "PS1_YEARS"};

  // 실행판이 하나라도 있나 — play_window.js 의 options() 와 같은 기준
  function hasRun(room, g){
    if (room === "arcade"){ if ((window.ARCADE_PLAY || {})[g.en]) return true; }
    else if (room === "msx"){ if (g.cg) return true; }
    else if (g.ia) return true;
    const vz = ((window.PLAY_VZ || {})[room] || {})[g.en], more = ((window.PLAY_MORE || {})[room] || {})[g.en];
    return !!((vz && vz.length) || (more && more.length));
  }
  // 고장이면 사유, 아니면 ""
  function why(room, g){
    if (!g) return "";
    if ((KEEP[room] || {})[g.en] || g.pick) return "";
    const m = (BROKEN[room] || {})[g.en];
    if (m) return m;
    // 영상만 있는 게임은 고장이 아니다 — 홀·방에 그대로 둔다(사용자 결정 2026-11-15).
    // 실행판도 영상도 없어 보여 줄 것이 아무것도 없을 때만 자동으로 고장.
    return (hasRun(room, g) || (g.video && g.video.id)) ? "" : "실행판·영상 모두 없음";
  }

  const OUT = window.BROKEN_OUT = window.BROKEN_OUT || {};   // {방: [{year, g, why}]}
  function apply(room){
    const v = VARS[room], Y = v && window[v];
    if (!Array.isArray(Y) || Y._broken) return OUT[room] || [];
    // 실행판 데이터가 아직 없으면 「모두 고장」 으로 잘못 뺄 수 있어 기다린다
    if (room === "arcade" ? !window.ARCADE_PLAY : !(window.PLAY_VZ && window.PLAY_MORE)) return [];
    const out = OUT[room] = [], min = MIN[room] || 0;
    for (let i = Y.length - 1; i >= 0; i--){
      const y = Y[i], G = y.games || [], gone = [];
      for (const g of G){ const w = why(room, g); if (w) gone.push({year: y.year, g, why: w}); }
      // 자리를 채워야 하는 방: 원래 순서(인기순) 앞쪽 고장 기계를 모자란 만큼 남기고 g.broken 표시
      const fill = gone.slice(0, Math.max(0, min - (G.length - gone.length)));
      fill.forEach(b => { b.g.broken = b.why; b.inHall = true; });
      const keep = G.filter(g => !gone.some(b => b.g === g && !b.inHall));
      y.games = keep;
      out.push(...gone);
      if (!keep.length && !min) Y.splice(i, 1);   // 다 고장인 해는 그 방 연표에서 뺀다
    }
    out.sort((a, b) => a.year - b.year);
    Y._broken = true;
    return out;
  }
  // 고장 게임 수(한 게임이 여러 해에 있어도 한 편)
  const count = () => Object.values(OUT).reduce((n, l) => n + new Set(l.map(b => b.g.en)).size, 0);

  window.BrokenList = {apply, why, hasRun, count, BROKEN, KEEP, VARS, out: OUT};
  for (const k in VARS) apply(k);
})();
