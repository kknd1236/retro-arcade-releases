/* 디지털 시계: 모든 페이지 오른쪽 아래 구석에 7세그먼트 LED 시·분 표시. 클릭 방해 없음(pointer-events:none). */
(function () {
  if (window.__ledClock || window.top !== window) return;
  window.__ledClock = 1;
  // 세그먼트 a b c d e f g
  var MAP = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
  var P = {
    a: '2,1 3,0 9,0 10,1 9,2 3,2', d: '2,17 3,16 9,16 10,17 9,18 3,18', g: '2,9 3,8 9,8 10,9 9,10 3,10',
    f: '1,2 2,3 2,8 1,9 0,8 0,3', b: '11,2 12,3 12,8 11,9 10,8 10,3',
    e: '1,10 2,11 2,16 1,17 0,16 0,11', c: '11,10 12,11 12,16 11,17 10,16 10,11'
  };
  function digit(x, id) {
    var s = '';
    for (var k in P) s += '<polygon data-s="' + id + k + '" points="' + P[k] + '"/>';
    return '<g transform="translate(' + x + ',0)" data-d="' + id + '">' + s + '</g>';
  }
  var css = '#ledClock{position:fixed;right:calc(10px + var(--saR,env(safe-area-inset-right,0px)));bottom:calc(10px + var(--saB,env(safe-area-inset-bottom,0px)));z-index:2147483000;' +
    'pointer-events:none;user-select:none;padding:5px 9px 4px;background:#050302cc;border:1px solid #3a2410;border-radius:6px;' +
    'box-shadow:0 0 0 1px #000,0 0 10px #ff6a0033;opacity:.55;transition:opacity .3s}' +
    'html.atDoor #ledClock{opacity:1;background:#120b07}' +   /* 입구의 흰 받침 위에서는 또렷하게(index.html 이 켠다) */
    '#ledClock:hover{opacity:.9}#ledClock svg{display:block;width:92px;height:auto}' +
    '#ledClock polygon{fill:#2a1206;transition:fill .08s}#ledClock polygon.on{fill:#ff7a1a;filter:drop-shadow(0 0 2px #ff5a00)}' +
    '#ledClock .col{fill:#ff7a1a;filter:drop-shadow(0 0 2px #ff5a00)}#ledClock.off .col{fill:#2a1206;filter:none}' +
    '@media(max-width:640px){#ledClock svg{width:68px}}@media print{#ledClock{display:none}}' +
    /* 태블릿(손가락 · 폭 768~1280 · 높이 600 이상) 한 단계 작게 — QA 13회차 P2-11 */
    '@media (pointer:coarse) and (min-width:768px) and (max-width:1280px) and (min-height:600px){#ledClock svg{width:74px}}' +
    '@media (min-width:768px) and (max-width:1280px) and (min-height:600px){html.touch #ledClock svg{width:74px}}';
  function build() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var el = document.createElement('div'); el.id = 'ledClock'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<svg viewBox="0 0 66 18" xmlns="http://www.w3.org/2000/svg">' +
      digit(0, 'h1') + digit(16, 'h2') + '<rect class="col" x="32" y="4.5" width="2.4" height="2.4"/><rect class="col" x="32" y="11.2" width="2.4" height="2.4"/>' +
      digit(38, 'm1') + digit(54, 'm2') + '</svg>';
    document.body.appendChild(el);
    var last = '';
    function tick() {
      var d = new Date(), t = ('0' + d.getHours()).slice(-2) + ('0' + d.getMinutes()).slice(-2);
      el.classList.toggle('off', d.getSeconds() % 2 === 1);
      if (t === last) return; last = t;
      var ids = ['h1', 'h2', 'm1', 'm2'];
      for (var i = 0; i < 4; i++) {
        var on = MAP[t.charAt(i)];
        for (var k in P) el.querySelector('[data-s="' + ids[i] + k + '"]').setAttribute('class', on.indexOf(k) >= 0 ? 'on' : '');
      }
      el.title = '';
    }
    tick(); setInterval(tick, 500);
  }
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
})();
