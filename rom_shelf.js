/* 롬팩 꽂이 공통(모든 방): 한 줄에 4개(101×124), 넘치면 위아래로 굴리는 선반,
   마우스를 올리면 그 롬팩이 2배로 커지며 부드럽게 떠오른다.
   - 방마다 롬팩을 #rack 에 붙이든 #shelf 에 붙이든 상관없다 — #rack 에 붙은 .rom 은 여기서 #shelf 로 옮긴다
     (#rack .rom 으로 찾는 방 코드는 그대로 동작).
   - 선반은 스크롤이라 넘치면 잘리므로, 커진 롬팩은 방(#room) 위에 띄운 복제본(클릭은 밑의 진짜 롬팩이 받음).
   - 고른 롬팩(.cur)이 선반 밖에 있으면 그쪽으로 굴러간다. */
(() => {
  const CSS = `
#rack > .shelf{position:absolute;left:12px;right:12px;top:12px;bottom:12px;display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:auto;
  align-content:start;gap:10px 8px;overflow-y:auto;overflow-x:hidden;padding:12px 6px 4px 2px;flex-wrap:nowrap;scrollbar-width:thin;scrollbar-color:#3a200c #0000;
  overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y}
#rack .shelf .rom{width:auto;height:auto;aspect-ratio:101/124;margin:0;touch-action:pan-y}
#rack .shelf[style*="grid-auto-rows"] .rom{height:100%}
#rack .shelf .rom:hover:not(.cur){transform:none}
#rack .shelf .rom .t{bottom:28px;font-size:14px}
#rack .shelf .rom.scan img{height:77%}
#rack .shelf .rom.case .b{font-size:6px;padding:2px 0}
.romPop{position:absolute;z-index:30;pointer-events:none;transform-origin:50% 100%;opacity:0;margin:0;
  transform:translate(var(--sx,0px),0) scale(1);box-shadow:0 2px 4px #0006;
  transition:transform .42s cubic-bezier(.22,1,.36,1),box-shadow .42s cubic-bezier(.22,1,.36,1),opacity .28s ease}
.romPop.show{opacity:1;transform:translate(var(--sx,0px),-30px) scale(2);box-shadow:0 14px 22px #0009,0 0 0 1px #0006}
.romPop.glide{transition:transform .42s cubic-bezier(.22,1,.36,1),box-shadow .42s,opacity .28s ease,left .3s cubic-bezier(.22,1,.36,1),top .3s cubic-bezier(.22,1,.36,1)}
.romPop .t{bottom:28px;font-size:14px}
.romPop.scan img{height:77%}
.romPop.case .b{font-size:6px;padding:2px 0}
@media (prefers-reduced-motion:reduce){.romPop,.romPop.glide{transition:opacity .1s}}`;

  function init(rack){
    if (rack.dataset.shelf) return;
    rack.dataset.shelf = "1";
    document.head.insertAdjacentHTML("beforeend", `<style id="romShelfCss">${CSS}</style>`);
    let shelf = rack.querySelector(".shelf");
    if (!shelf){ shelf = document.createElement("div"); shelf.className = "shelf"; shelf.id = "shelf"; rack.appendChild(shelf); }
    const room = document.getElementById("room") || rack.parentElement;
    const pop = document.createElement("div"); pop.className = "romPop"; room.appendChild(pop);

    // 꽂이에 바로 붙은 롬팩은 선반으로, 새로 채워지면 맨 위로, 고른 롬팩은 보이게
    const adopt = () => {
      const loose = [...rack.children].filter(e => e.classList.contains("rom"));
      if (!loose.length) return;
      loose.forEach(e => shelf.appendChild(e));
      shelf.scrollTop = 0;
    };
    const showCur = () => {
      const b = shelf.querySelector(".rom.cur"); if (!b) return;
      const y = b.offsetTop - 12;
      if (y < shelf.scrollTop || y + b.offsetHeight + 16 > shelf.scrollTop + shelf.clientHeight) shelf.scrollTop = y;
    };
    // 방 코드가 붙이는 「많음(many)·빽빽(dense)」 작은 롬팩 표시는 쓰지 않는다(선반이 굴러가므로 늘 같은 크기)
    const plain = () => { if (rack.classList.contains("many") || rack.classList.contains("dense")) rack.classList.remove("many", "dense"); };
    // 줄 높이를 롬팩 너비에 맞춰 못 박는다. 칸(grid) 이 aspect-ratio 를 줄 높이에 반영하지 않는 브라우저가 있어
    // 롬팩이 많으면 줄이 찌그러져 롬팩끼리 겹치고 스크롤 거리도 없어졌다.
    const fitRows = () => {
      const cs = getComputedStyle(shelf);
      const inner = shelf.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      if (!(inner > 0)) return;
      const n = cs.gridTemplateColumns.split(" ").filter(Boolean).length || 4;
      const w = (inner - (n - 1) * (parseFloat(cs.columnGap) || 0)) / n;
      const h = Math.round(w * 124 / 101 * 10) / 10 + "px";
      if (shelf.style.gridAutoRows !== h) shelf.style.gridAutoRows = h;
    };
    if (window.ResizeObserver) new ResizeObserver(fitRows).observe(shelf);
    plain(); adopt(); fitRows(); showCur();
    new MutationObserver(recs => {
      plain();
      if (recs.some(r => r.type === "childList" && r.target === rack)) adopt();
      if (recs.some(r => r.type === "childList" && r.target === shelf && r.removedNodes.length)) hide();
      if (recs.some(r => r.type === "attributes" && r.target.classList.contains("cur"))) showCur();
    }).observe(rack, {childList: true, subtree: true, attributes: true, attributeFilter: ["class"]});

    let of = null;
    function hide(){ of = null; pop.classList.remove("show", "glide"); }
    function show(b){
      if (of === b) return;
      const was = of && pop.classList.contains("show");
      of = b;
      const rr = room.getBoundingClientRect(), k = rr.width / (room.offsetWidth || rr.width) || 1;
      const br = b.getBoundingClientRect();
      const x = (br.left - rr.left) / k, y = (br.top - rr.top) / k, w = br.width / k, h = br.height / k;
      const sx = Math.max(0, 8 - (x - w / 2));   // 2배가 되어도 방 왼쪽 끝을 넘지 않게
      pop.className = "romPop " + [...b.classList].filter(c => c !== "cur" && c !== "seen").join(" ") + (was ? " show glide" : "");
      pop.innerHTML = b.innerHTML;
      pop.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;--sx:${sx}px`;
      if (!was){ void pop.offsetWidth; pop.classList.add("show"); }   // 처음엔 제자리 크기에서 떠오르고, 옆 롬팩으로 옮길 땐 미끄러진다
    }
    // 2배 띄우기는 진짜 마우스일 때만(태블릿 손가락으로 누르면 띄울 필요 없이 바로 고르고, 그리는 일도 줄인다)
    const hoverOK = !window.matchMedia || matchMedia("(hover:hover) and (pointer:fine)").matches;
    shelf.addEventListener(window.PointerEvent ? "pointerover" : "mouseover", e => {
      if (e.pointerType ? e.pointerType !== "mouse" : !hoverOK) return;
      const b = e.target.closest(".rom"); if (b && shelf.contains(b)) show(b);
    });
    shelf.addEventListener("mouseleave", hide);
    shelf.addEventListener("scroll", hide, {passive: true});
    shelf.addEventListener("click", hide);
  }

  const find = () => { const r = document.getElementById("rack"); if (r){ init(r); return true; } return false; };
  if (!find()){
    const mo = new MutationObserver(() => { if (find()) mo.disconnect(); });
    mo.observe(document.documentElement, {childList: true, subtree: true});
    addEventListener("DOMContentLoaded", () => { if (find()) mo.disconnect(); });
  }
})();
