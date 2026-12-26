/* 안드로이드 앱(Capacitor)의 새 판 알림 — 웹·타우리에서는 아무것도 하지 않는다.
   (타우리 데스크톱판은 앱이 직접 내려받아 설치한다: tauri/src-tauri/src/main.rs 의 check_update)
   mobile/copy-www.js 가 www/ 에 복사할 때 끝에 window.ARCADE_APP_VERSION = "<버전>" 을 붙인다.
   켤 때 깃허브 최신 릴리스를 보고, 더 새 판에 .apk 가 있으면 화면 위 띠에 「내려받기」를 띄운다.
   내려받기는 바깥 주소라 Capacitor 가 기본 브라우저로 넘기고, 받은 APK 를 누르면 예전 판 위에 덮어 설치된다(같은 서명). */
(() => {
  if (window.top !== window) return;   // 바깥 틀(shell.html) 안의 방이면 바깥 틀이 한 번만 띄운다
  const C = window.Capacitor;
  if (!C || !(C.isNativePlatform ? C.isNativePlatform() : C.platform !== "web")) return;
  const KEY = "arcadeUpdSkip";
  const newer = (a, b) => {   // a 가 b 보다 새 판인가(0.27.0 꼴)
    const x = a.split(".").map(Number), y = b.split(".").map(Number);
    for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); }
    return false;
  };
  const show = (v, url) => {
    const b = document.createElement("div");
    b.style.cssText = "position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:2147483647;background:#1d1530;color:#ffe9a8;border:2px solid #ffcc33;border-radius:8px;padding:8px 14px;font:14px/1.4 sans-serif;box-shadow:0 4px 18px #000a;display:flex;gap:10px;align-items:center;max-width:92vw";
    const msg = document.createElement("span");
    msg.textContent = "새 버전 v" + v + " 이 나왔어요";
    const btn = (t, f) => { const x = document.createElement("button"); x.textContent = t; x.style.cssText = "background:#ffcc33;color:#1d1530;border:0;border-radius:5px;padding:4px 10px;font:bold 13px sans-serif"; x.onclick = f; return x; };
    b.append(msg,
      btn("내려받기", () => { location.href = url; b.remove(); }),
      btn("나중에", () => { try { sessionStorage.setItem(KEY, v); } catch (e) {} b.remove(); }));
    document.body.appendChild(b);
  };
  const run = () => {
    const mine = window.ARCADE_APP_VERSION;
    if (!mine) return;
    fetch("https://api.github.com/repos/kknd1236/retro-arcade-releases/releases/latest", { headers: { Accept: "application/vnd.github+json" } })
      .then(r => r.ok ? r.json() : null)
      .then(rel => {
        if (!rel || !rel.tag_name) return;
        const v = rel.tag_name.replace(/^v/, "");
        let skipped = null; try { skipped = sessionStorage.getItem(KEY); } catch (e) {}
        const apk = (rel.assets || []).find(a => /\.apk$/i.test(a.name));
        if (apk && newer(v, mine) && skipped !== v) show(v, apk.browser_download_url);
      })
      .catch(() => {});
  };
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", () => setTimeout(run, 2000));
  else setTimeout(run, 2000);
})();
