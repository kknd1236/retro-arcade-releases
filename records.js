/* 내 기록 옮기기 — 간판 · 배치 · 장부 · 기억 쪽지 · 오락실 쪽지 · 목포 명부 · 하이스코어 · 추억 사진첩을 파일 하나로 남기고 다시 가져온다(QA P3-11, 2026-12-24)

   기록은 이 기기의 localStorage(arcade.*)에만 있어, 앱을 지우거나 브라우저 기록을 지우면 경고 없이 사라졌다.
   화면(단추 · 물음)은 index.html 의 사장님 장부 맨 아래에 있고, 이 파일은 묶기 · 살피기 · 저장만 한다.

     ArcadeRecords.pack()        지금 기록을 파일에 넣을 글(JSON)로
     ArcadeRecords.read(글)      파일을 살펴 쓸 수 있는 것만 골라 {rec, 요약} 으로. 우리 파일이 아니면 Error
     ArcadeRecords.apply(rec)    골라 둔 기록으로 바꾼다(파일에 없는 갈래는 비운다)
     ArcadeRecords.clear()       기록을 모두 지운다
     ArcadeRecords.save(글)      파일로 저장하고 어디에 저장했는지 알려 줄 글을 돌려준다

   파일은 남이 고쳤을 수도 있다 — 화면에 그대로 끼워 넣는 값(숫자 자리 · id)이 섞여 들어오지 않게 꼴과 길이를 하나하나 맞춘다. */
(() => {
  "use strict";
  const SCHEMA = "arcade-record/1", MAX = 2e6;
  const KEYS = ["owner", "memory", "shopmem", "town", "hi", "album"];
  const isObj = o => !!o && typeof o === "object" && !Array.isArray(o);
  const get = k => { try { const v = localStorage.getItem("arcade." + k); return v ? JSON.parse(v) : null; } catch (e) { return null; } };
  const str = (v, n) => typeof v === "string" ? v.slice(0, n) : "";
  const num = (v, lo, hi) => typeof v === "number" && isFinite(v) ? Math.max(lo, Math.min(hi, v)) : null;
  const id = v => typeof v === "string" && /^[\w-]{1,40}$/.test(v) ? v : "";
  const BAD = new Set(["__proto__", "constructor", "prototype"]);
  const pairs = (o, n) => isObj(o) ? Object.entries(o).filter(([k]) => k.length <= 160 && !BAD.has(k)).slice(0, n) : [];
  const YEAR = k => /^(19|20)\d\d$/.test(k);

  const CLEAN = {
    owner(o){
      if (!isObj(o)) return null;
      const l = isObj(o.ledger) ? o.ledger : {}, r = {shop: str(o.shop, 12), lineups: {}, ledger: {days: Math.round(num(l.days, 0, 1e6) || 0), total: Math.round(num(l.total, -1e13, 1e13) || 0)}};
      if (num(l.bestNet, -1e13, 1e13) !== null && typeof l.best === "string"){ r.ledger.bestNet = l.bestNet; r.ledger.best = str(l.best, 40); }
      for (const [y, a] of pairs(o.lineups, 100)) if (YEAR(y) && Array.isArray(a) && a.length === 10 && a.every(i => Number.isInteger(i) && i >= 0 && i < 1000)) r.lineups[y] = a.slice();
      return r;
    },
    memory(o){ return isObj(o) ? Object.fromEntries(pairs(o, 5000).filter(([, v]) => typeof v === "string" && v).map(([k, v]) => [k, v.slice(0, 400)])) : null; },
    shopmem(o){ return isObj(o) ? Object.fromEntries(pairs(o, 500).filter(([k, v]) => id(k) && typeof v === "string" && v).map(([k, v]) => [k, v.slice(0, 400)])) : null; },
    town(o){
      if (!isObj(o)) return null;
      const r = {}, xy = (s, d) => { const x = num(s.x, 0, 100), y = num(s.y, 0, 100); if (x !== null && y !== null){ d.x = x; d.y = y; } return d; };
      for (const k of ["title", "area", "machines", "day", "holiday"]) if (typeof o[k] === "string") r[k] = str(o[k], 400);
      for (const k of ["from", "to"]) { const v = num(o[k], 1970, 2030); if (v !== null) r[k] = Math.round(v); }
      r.school = Math.round(num(o.school, 0, 2030) || 0);
      if (Array.isArray(o.shops)) r.shops = o.shops.slice(0, 60).filter(s => isObj(s) && id(s.id)).map(s => {
        const d = {id: s.id, name: str(s.name, 40) || "이름 모를 오락실", cabs: Math.round(num(s.cabs, 0, 999) || 0)};
        for (const k of ["where", "memo", "when", "floor", "sound"]) d[k] = str(s[k], 200);
        return xy(s, d);
      });
      if (Array.isArray(o.marks)) r.marks = o.marks.slice(0, 60).filter(m => isObj(m) && id(m.id)).map(m => xy(m, {id: m.id, name: str(m.name, 40) || "표시"}));
      if (isObj(o.years)){
        r.years = {};
        for (const [y, v] of pairs(o.years, 100)) if (YEAR(y) && isObj(v)) r.years[y] = {shop: id(v.shop), also: Array.isArray(v.also) ? v.also.filter(id).slice(0, 60) : [], game: str(v.game, 120), line: str(v.line, 160)};
      }
      return r;
    },
    hi(o){
      if (!isObj(o)) return null;
      const r = {};
      for (const [k, a] of pairs(o, 5000)){
        if (!Array.isArray(a)) continue;
        const b = a.filter(e => isObj(e) && typeof e.s === "number" && e.s >= 0 && e.s <= 1e12).slice(0, 5).map(e => ({n: str(e.n, 3) || "AAA", s: Math.round(e.s), ...(e.me ? {me: 1} : {})}));
        if (b.length) r[k] = b;
      }
      return r;
    },
    album(o){   // 추억 사진첩(memories.js)
      if (!isObj(o)) return null;
      const day = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) ? v : "", r = {got: {}, gauge: Math.round(num(o.gauge, 0, 7) || 0), bangs: Math.round(num(o.bangs, 0, 1e6) || 0)};
      for (const [k, a] of pairs(o.got, 200)) if (id(k) && isObj(a) && day(a.d) && num(a.n, 1, 1e6) !== null) r.got[k] = {n: Math.round(num(a.n, 1, 1e6)), y: Math.round(num(a.y, 1980, 2011) || 1980), d: a.d, l: day(a.l) || a.d};
      return Object.keys(r.got).length ? r : null;
    }
  };

  function tidy(src){ const rec = {}; for (const k of KEYS){ const v = CLEAN[k](src[k]); if (v) rec[k] = v; } return rec; }
  function sum(rec){   // 「무엇이 들어 있나」 한 줄
    const n = o => o ? Object.keys(o).length : 0, w = rec.owner, a = [];
    if (w && w.shop) a.push(`간판 「${w.shop}」`);
    if (w && n(w.lineups)) a.push(`기계 배치 ${n(w.lineups)}해`);
    if (w && w.ledger.days) a.push(`장부 ${w.ledger.days}일`);
    if (n(rec.memory)) a.push(`기억 쪽지 ${n(rec.memory)}장`);
    if (n(rec.shopmem)) a.push(`오락실 쪽지 ${n(rec.shopmem)}장`);
    if (rec.town) a.push("고친 오락실 명부");
    if (n(rec.hi)) a.push(`하이스코어 ${n(rec.hi)}대`);
    if (rec.album) a.push(`추억 사진 ${n(rec.album.got)}장`);
    return a.join(" · ");
  }
  const now = () => tidy(Object.fromEntries(KEYS.map(k => [k, get(k)])));

  function pack(){
    return JSON.stringify({schema: SCHEMA, savedAt: new Date().toISOString(), records: now()}, null, 1);
  }
  // 파일에는 세계 표준시로 적혀 있다 → 이 기기의 날짜로(앞 열 글자를 그대로 쓰면 한국 0~9시에 내보낸 것이 전날로 보였다, QA 24회차)
  function day(s){
    const d = /^\d{4}-\d\d-\d\dT/.test(s) ? new Date(s) : NaN;
    return isNaN(d) ? "" : [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, "0")).join("-");
  }
  function read(text){
    if (typeof text !== "string" || text.length > MAX) throw new Error("파일이 너무 큽니다.");
    let d; try { d = JSON.parse(text.replace(/^\uFEFF/, "")); } catch (e) { throw new Error("읽을 수 없는 파일입니다."); }
    if (!isObj(d) || d.schema !== SCHEMA || !isObj(d.records)) throw new Error("오락실 기록 파일이 아닙니다.");
    const rec = tidy(d.records), s = sum(rec);
    if (!s) throw new Error("파일에 담긴 기록이 없습니다.");
    return {rec, sum: s, savedAt: day(d.savedAt)};
  }
  function apply(rec){   // 다 쓰지 못하면(저장소가 참) 옛 기록으로 되돌린다
    const old = KEYS.map(k => [k, localStorage.getItem("arcade." + k)]);
    const put = (k, v) => v === null ? localStorage.removeItem("arcade." + k) : localStorage.setItem("arcade." + k, v);
    try { KEYS.forEach(k => put(k, rec[k] ? JSON.stringify(rec[k]) : null)); }
    catch (e) { old.forEach(([k]) => put(k, null)); old.forEach(([k, v]) => put(k, v)); throw new Error("저장할 자리가 모자라 그대로 두었습니다."); }
  }
  const clear = () => apply({});

  // 저장: 앱(윈도 · 안드로이드)은 바깥 틀(diag.js)이 문서 폴더에 쓰고, 브라우저는 내려받기
  async function save(text){
    const d = new Date(), p = n => String(n).padStart(2, "0");
    const name = `record-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}.json`;
    let host = null; try { host = [window, parent].map(w => w.ArcadeDiag).find(a => a && a.saveText); } catch (e) {}
    const where = host ? await host.saveText(name, text) : "";
    if (where) return `저장했습니다 — ${where}`;
    const a = document.createElement("a"), url = URL.createObjectURL(new Blob([text], {type: "application/json"}));
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    return `내려받기 폴더에 ${name} 을 저장했습니다`;
  }

  window.ArcadeRecords = {pack, read, apply, clear, save, now: () => sum(now())};
})();
