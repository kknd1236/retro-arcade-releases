/* 내집 오락실 — 자기 페이지 코드로 그리는 방(nes·md·pce·sfc)의 바깥 상자 그림이 안 열릴 때 대신 보여 주기.
   home_room.js 를 쓰는 방에는 같은 일이 그 안에 들어 있다. cover_snap.js 다음에 부른다:
     <script src="cover_fallback.js" data-covers="NES_COVERS"></script>
   - 깨진 그림 대신: 꽂이 롬팩은 제목 글자 롬팩, 기계에 꽂힌 롬팩 라벨은 제목, 쪽지 상자 그림은 숨김, 박물관 진열장은 그림만 뺌.
   - 한 번 실패한 주소는 기억해(상자 그림 표를 Proxy 로 감쌈) 해를 바꿔 다시 그릴 때부터는 처음부터 글자 롬팩으로 나온다.
   (2026-11 thumbnails.libretro.com 이 통째로 비어 모든 방 롬팩 그림이 빈칸이 된 일이 있었다) */
(() => {
  "use strict";
  const me = document.currentScript, name = me && me.dataset.covers;
  const bad = window.COVER_BAD = window.COVER_BAD || new Set();
  if (name && window[name]) window[name] = new Proxy(window[name], {
    get(t, k){ const v = t[k]; return typeof v === "string" && bad.has(v) ? undefined : v; }
  });
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  const title = () => { const t = document.getElementById("nTitle"); return t ? t.textContent : ""; };
  document.addEventListener("error", e => {
    const im = e.target;
    if (!im || im.tagName !== "IMG") return;
    const src = im.getAttribute("src") || "";
    if (!/^https?:/.test(src) || /ytimg\.com/.test(src)) return;   // 로컬 사진은 img_host.js, 유튜브 썸네일은 각자 onerror
    // 그림 서버가 한꺼번에 부를 때 몇 장을 끊는 일이 있어 조금 기다렸다 한 번만 다시(2026-11-23 재점검)
    if (!im.dataset.retry){
      im.dataset.retry = "1";
      setTimeout(() => { if (im.isConnected) im.src = src + (src.includes("?") ? "&" : "?") + "r=1"; }, 400 + Math.random() * 1200);
      return;
    }
    bad.add(src.replace(/[?&]r=1$/, ""));
    const rom = im.closest(".rom");
    if (rom){ rom.querySelectorAll("img,.hg,.gl,.chip").forEach(x => x.remove()); rom.classList.remove("case", "jewel"); return; }
    if (im.id === "nBox"){   // 쪽지 상자 그림: 자리를 감추고 출처 줄에 짧게 알림
      im.style.display = "none";
      const s = document.getElementById("nSrc");
      if (s && !/상자 그림을 못/.test(s.textContent)) s.textContent = s.textContent.replace(/ · (상자 그림|롬팩·상자 스캔|테이프 스캔)[^·]*$/, "") + " · 상자 그림을 못 불러왔어요";
      return;
    }
    if (im.closest("#cart,#cartF,#cartWrap")){
      const sp = document.createElement("span");
      if (!im.parentElement.classList.contains("lb")) sp.className = "lab";
      sp.innerHTML = esc(title());
      im.replaceWith(sp); return;
    }
    if (im.closest(".glass")){ im.remove(); return; }
    const fig = im.closest("figure.photo");
    if (fig) fig.remove();
  }, true);
})();
