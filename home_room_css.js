/* 내집 오락실 X68000·DOS·네오지오 방이 같이 쓰는 CSS — 슈퍼 패미컴 방(sfc.html)의 방 CSS 를 그대로 옮겨 온 것.
   페이지 <head> 에서 먼저 불러 <style> 로 넣는다(실행 파일 복사 도구가 .html·.js 만 넣으므로 .css 파일을 따로 두지 않음).
   방마다 다른 부분은 각 페이지의 <style> 이 뒤에서 덮어쓴다. */
(() => {
  const s = document.createElement("style");
  s.id = "homeRoomCss";
  s.textContent = `
/* 오락실(index.html)과 같은 방식: 1600×900 무대를 그려 놓고 화면에 맞춰 줄인다. */
:root{--ink:#2b1d12;--paper:#f6eedb;--wood:#7a4a26;--wood2:#5a3418;--red:#d6262f;--gold:#f2c14e;--cyan:#28e7ff;--yellow:#ffe14d}
*{box-sizing:border-box}
html,body{margin:0;height:100%;overflow:hidden;background:#120c08;color:#f7efe0;font-family:"Noto Sans KR",system-ui,sans-serif;-webkit-tap-highlight-color:transparent}
#stage{position:fixed;left:50%;top:50%;width:1600px;height:900px;transform-origin:50% 50%;transform:translate(-50%,-50%) scale(var(--K0,1));overflow:hidden;overflow:clip;background:#1b120b}   /* clip: 무대가 스크롤되어 방이 옆으로 밀리지 않게(바닥 원근 그림이 무대보다 넓음) */
button{font-family:inherit}

/* ================= 방 ================= */
#room{position:absolute;inset:0;transition:transform 1.2s cubic-bezier(.2,.7,.2,1),filter 1.2s}
body:not(.in) #room{transform:scale(1.08);filter:brightness(.25) blur(2px)}
.wallp{position:absolute;left:0;right:0;top:0;height:620px;
  background:radial-gradient(circle at 20px 20px,#e9c9a0 0 5px,#0000 6px) 0 0/60px 60px,radial-gradient(circle at 50px 50px,#d9a97a 0 3px,#0000 4px) 0 0/60px 60px,
  repeating-linear-gradient(90deg,#efd9b6 0 28px,#ead1aa 28px 30px)}
.wallp::after{content:"";position:absolute;inset:0;background:radial-gradient(900px 500px at 50% 30%,#fff3,#0000 70%),linear-gradient(#0000 60%,#0004)}
.molding{position:absolute;left:0;right:0;top:610px;height:18px;background:linear-gradient(#9b6436,#5a3418);box-shadow:0 4px 8px #0006}
.floor{position:absolute;left:-40%;right:-40%;top:628px;height:700px;transform-origin:50% 0;transform:perspective(500px) rotateX(55deg);
  background:repeating-linear-gradient(90deg,#d8a443 0 158px,#c8913a 158px 160px),linear-gradient(#e2b158,#b07a2c)}
.floorShade{position:absolute;left:0;right:0;top:628px;height:272px;background:linear-gradient(#0007,#0000 60%);pointer-events:none}
body.night .lamp{opacity:1}
.dim{position:absolute;inset:0;pointer-events:none;background:radial-gradient(700px 520px at 760px 380px,#0000,#0008 80%);transition:opacity 1s}

/* 창문 */
.win{position:absolute;left:70px;top:90px;width:250px;height:250px;border:14px solid #f4f0e6;box-shadow:inset 0 0 0 4px #c9c2b2,4px 6px 0 #0003;
  background:linear-gradient(#1a2a5a,#40507e 70%,#7a6c80);overflow:hidden}
.win::before{content:"";position:absolute;left:50%;top:0;bottom:0;width:8px;margin-left:-4px;background:#f4f0e6}
.win i{position:absolute;width:3px;height:3px;border-radius:50%;background:#fff;box-shadow:40px 30px #fff,120px 60px #ffd,180px 20px #fff,80px 110px #fff,200px 140px #ffe}
.win .moon{position:absolute;right:30px;top:24px;width:36px;height:36px;border-radius:50%;background:#fff6c8;box-shadow:0 0 20px #fff6c8}
.curtain{position:absolute;top:70px;width:90px;height:300px;background:repeating-linear-gradient(90deg,#c0392b 0 14px,#a52a1f 14px 22px);border-radius:0 0 30px 30px;box-shadow:3px 6px 0 #0003}
.curtain.l{left:40px}.curtain.r{left:270px}

/* 달력(연도) */
.cal{position:absolute;left:380px;top:96px;width:170px;height:220px;background:#fff;color:#222;box-shadow:3px 5px 0 #0004;transform:rotate(-1.5deg);text-align:center;cursor:pointer}
.cal::before{content:"";position:absolute;left:50%;top:-14px;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:#555;box-shadow:0 0 0 3px #aaa}
.cal .top{background:var(--red);color:#fff;font:700 13px "Noto Sans KR";padding:6px 0}
.cal b{display:block;font:400 54px/1.1 "Black Han Sans";margin-top:10px}
.cal small{display:block;font:400 22px "Nanum Pen Script";color:#444;padding:0 10px;line-height:1.1}
.cal .grid{position:absolute;left:14px;right:14px;bottom:12px;height:48px;background:repeating-linear-gradient(90deg,#0000 0 19px,#ddd 19px 20px),repeating-linear-gradient(#0000 0 11px,#ddd 11px 12px)}

/* 액자·포스터 */
.poster{position:absolute;left:1232px;top:150px;width:150px;height:220px;background:linear-gradient(160deg,#1a1a1a,#3a0d0d);border:4px solid #e9e1cf;box-shadow:4px 6px 0 #0004;transform:rotate(2deg);text-align:center;overflow:hidden;cursor:pointer}
.poster b{display:block;margin-top:24px;font:400 34px/1 "Black Han Sans";color:var(--gold);text-shadow:2px 2px 0 #000}
.poster span{display:block;margin-top:10px;font:9px/1.6 "Press Start 2P";color:#fff}
.poster em{display:block;margin:16px auto 0;width:110px;padding:6px;font:700 13px "Noto Sans KR";font-style:normal;color:#000;background:var(--gold)}
.poster:hover{filter:brightness(1.15)}
.museumDoor{position:absolute;left:1400px;top:120px;width:170px;height:490px;background:linear-gradient(90deg,#8a5a32,#6d4322);border:8px solid #4a2c14;box-shadow:inset 0 0 0 6px #9c6a3e;cursor:pointer}
.museumDoor::after{content:"";position:absolute;right:16px;top:240px;width:14px;height:14px;border-radius:50%;background:#e8c76a;box-shadow:0 0 6px #fe9}
.museumDoor .plate{position:absolute;left:12px;right:12px;top:40px;padding:10px 6px;background:#f6eedb;color:#3a2410;text-align:center;font:400 22px/1.1 "Black Han Sans";box-shadow:2px 3px 0 #0005}
.museumDoor .plate small{display:block;font:700 12px "Noto Sans KR";margin-top:6px;color:#7a4a26}
.museumDoor:hover{filter:brightness(1.12)}

/* TV 장 */
.cabinet{position:absolute;left:520px;top:470px;width:560px;height:250px;background:linear-gradient(#8b5a30,#5e3819);border-radius:6px;box-shadow:0 18px 30px #0008,inset 0 2px 0 #b37a46}
.cabinet::before{content:"";position:absolute;left:20px;right:20px;top:120px;height:110px;border-radius:4px;background:repeating-linear-gradient(90deg,#6a3f1d 0 6px,#5a3418 6px 8px);box-shadow:inset 0 0 0 4px #4a2a12}
.doily{position:absolute;left:540px;top:120px;width:520px;height:30px;border-radius:50%;background:radial-gradient(#fff,#f0eadc);opacity:.9;filter:drop-shadow(0 2px 2px #0004)}
/* 소니 트리니트론 브라운관: 숯색 몸체, 위 가운데 SONY, 세로로 평평한 화면(원통형), 아래 은색 조작판 */
.tv{position:absolute;left:560px;top:126px;width:480px;height:356px;border-radius:14px 14px 10px 10px;
  background:linear-gradient(#45474c,#26272b 18%,#1b1c1f 70%,#121315);box-shadow:0 12px 0 #0b0b0c,0 22px 40px #000b,inset 0 1px 0 #75787f,inset 0 -2px 0 #000}
.tv::before{content:"";position:absolute;left:10px;right:10px;top:6px;height:2px;border-radius:2px;background:#ffffff14}
.tv .sony{position:absolute;left:0;right:0;top:9px;text-align:center;font:900 15px/1 "Arial Black",Arial;letter-spacing:5px;color:#dfe2e8;text-shadow:0 1px 0 #000,0 -1px 0 #fff3}
.tv .bezel{position:absolute;left:26px;top:30px;width:428px;height:262px;border-radius:10px;background:linear-gradient(#0b0b0d,#202125);
  box-shadow:inset 0 0 0 2px #34363b,inset 0 8px 16px #000,0 1px 0 #5a5d63}
.tv .scr{position:absolute;left:14px;top:12px;right:14px;bottom:12px;border-radius:28px/10px;overflow:hidden;background:#050607}
.tv .scr iframe,.tv .scr #yt{position:absolute;inset:-10% -14%;width:128%;height:120%;border:0;pointer-events:none}
.tv .scr::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;
  background:linear-gradient(90deg,#0006,#0000 12% 88%,#0006),linear-gradient(170deg,#fff1 0 20%,#fff0 34%),repeating-linear-gradient(#0000 0 2px,#0003 2px 3px),
    repeating-linear-gradient(90deg,#f001 0 1px,#0f01 1px 2px,#00f1 2px 3px);box-shadow:inset 0 0 40px #000}
.tv .static{position:absolute;inset:0;z-index:2;background:repeating-radial-gradient(#777 0 1px,#111 1px 2px,#bbb 2px 3px);background-size:7px 5px;animation:snow .12s steps(2) infinite;transition:opacity .6s}
.tv.on .static{opacity:0;pointer-events:none}
@keyframes snow{50%{background-position:3px 2px}}
.tv .osd{position:absolute;left:52px;top:52px;z-index:3;font:12px "Press Start 2P";color:#7cff4f;text-shadow:0 0 6px #7cff4f;pointer-events:none;opacity:0;transition:opacity .4s}
.tv .osd.show{opacity:1}
.tv .trin{position:absolute;left:32px;top:298px;font:italic 700 10px/1 Arial;letter-spacing:3px;color:#c4c8d0}
.tv .kv{position:absolute;right:32px;top:298px;font:700 9px/1 Arial;letter-spacing:1px;color:#8c9098}
.tv .ctrl{position:absolute;left:14px;right:14px;bottom:10px;height:30px;border-radius:4px;background:linear-gradient(#d4d7dd,#9a9da4 60%,#7c7f86);
  box-shadow:inset 0 1px 0 #fff9,0 1px 0 #000}
.tv .spk{position:absolute;top:6px;width:84px;height:18px;background:repeating-linear-gradient(90deg,#2a2b2f 0 2px,#0000 2px 5px)}
.tv .spk.l{left:10px}.tv .spk.r{right:10px}
.tv .knob{position:absolute;left:150px;top:6px;width:54px;height:18px;border-radius:3px;border:0;cursor:pointer;background:linear-gradient(#3a3c42,#16171a);
  color:#cfd3db;font:700 8px/18px Arial;letter-spacing:1px;box-shadow:0 1px 0 #fff6}
.tv .knob:hover{filter:brightness(1.3)}
.tv .btns{position:absolute;left:212px;top:6px;width:54px;height:18px;border-radius:3px;background:linear-gradient(#3a3c42,#16171a);box-shadow:0 1px 0 #fff6}
.tv .btns::after{content:"VOL − +";position:absolute;inset:0;text-align:center;font:700 8px/18px Arial;color:#cfd3db;letter-spacing:1px}
.tv .pwr{position:absolute;left:288px;top:5px;width:30px;height:20px;border-radius:3px;background:linear-gradient(#efefef,#a9a9a9);box-shadow:0 1px 0 #0008}
.tv .pwr::after{content:"POWER";position:absolute;left:0;right:0;top:-1px;text-align:center;font:700 5px/8px Arial;color:#444}
.tv .led{position:absolute;left:326px;top:12px;width:6px;height:6px;border-radius:50%;background:#400}
.tv.on .led{background:#ff3b2f;box-shadow:0 0 8px #f33}
.antenna{display:none;position:absolute;left:770px;top:20px;width:60px;height:120px}
.antenna::before,.antenna::after{content:"";position:absolute;bottom:0;left:28px;width:3px;height:120px;background:linear-gradient(#ddd,#888);transform-origin:50% 100%}
.antenna::before{transform:rotate(-28deg)}.antenna::after{transform:rotate(24deg)}

/* 게임 실행 단추 — TV 오른쪽 */
.playSide{position:absolute;left:1060px;top:180px;width:150px;display:flex;flex-direction:column;gap:10px;z-index:6}
.playSide a,.playSide button{display:block;padding:12px 10px;border-radius:10px;border:0;text-align:center;text-decoration:none;cursor:pointer;
  font:400 19px/1.15 "Black Han Sans";box-shadow:0 5px 0 #0008}
.playSide .run{background:linear-gradient(#ffe36a,#f2a81e);color:#3a1d00}
.playSide .run small{display:block;font:8px/1.6 "Press Start 2P";margin-top:4px;color:#5a3000}
.playSide .run.off{background:linear-gradient(#cfc6b4,#9c937f);color:#3a3328}
.playSide .yt{background:linear-gradient(#ff5a5a,#c81e1e);color:#fff;font-size:15px}
.playSide a:hover,.playSide button:hover{filter:brightness(1.1);transform:translateY(-1px)}

/* 게임기(해마다 바뀜) */
.machine{position:absolute;left:600px;top:436px;width:400px;height:170px;z-index:4}
.machine .msvg{position:absolute;inset:0}
.machine .msvg svg{display:block}
.machine .sub{position:absolute;left:0;right:0;top:172px;text-align:center;font:700 14px "Noto Sans KR";color:#fbf0d8;text-shadow:0 1px 2px #000,0 0 6px #000}
.joy{position:absolute;left:1000px;top:620px;width:110px;height:80px;border-radius:14px;background:linear-gradient(#333,#111);box-shadow:0 8px 12px #0008;z-index:4}
.joy::before{content:"";position:absolute;left:24px;top:-50px;width:12px;height:66px;border-radius:6px;background:linear-gradient(90deg,#222,#555)}
.joy::after{content:"";position:absolute;left:12px;top:-64px;width:36px;height:36px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ff6a6a,#a00)}
.joy i{position:absolute;right:16px;top:26px;width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ffd66a,#c80);box-shadow:-30px 6px 0 -2px #c33}
.joy.pad{left:990px;top:612px;width:170px;height:80px;border-radius:0;background:none;box-shadow:none;transform:rotate(-8deg)}
.joy.pad::before,.joy.pad::after{display:none}
.cord{position:absolute;left:880px;top:590px;width:180px;height:60px;border:4px solid #111;border-color:#111 transparent transparent transparent;border-radius:50%;transform:rotate(12deg);z-index:3}

/* 해마다 놓이는 물건 */
.item{position:absolute;z-index:4;cursor:pointer;transition:opacity .5s,transform .5s}
.item.off{opacity:0;pointer-events:none;transform:translateY(10px)}
.item:hover{filter:brightness(1.15)}
.item .tag{position:absolute;left:50%;bottom:-28px;transform:translateX(-50%);white-space:nowrap;padding:3px 10px;border-radius:10px;background:#000c;font:700 15px "Noto Sans KR";color:#fff;opacity:0;transition:opacity .2s}
.item:hover .tag{opacity:1}

/* 롬팩 꽂이 */
.rack{position:absolute;left:30px;top:318px;width:470px;height:296px;padding:12px;background:linear-gradient(#7a4a26,#5a3418);border-radius:6px;box-shadow:0 12px 20px #0008,inset 0 0 0 4px #4a2a12;
  display:flex;flex-wrap:wrap;align-content:flex-end;gap:6px;z-index:3}
.rack h3{position:absolute;left:12px;top:-30px;margin:0;font:400 24px "Nanum Pen Script";color:#3a2410}
.rom{position:relative;width:84px;height:88px;border-radius:4px 4px 2px 2px;cursor:pointer;border:0;padding:0;box-shadow:2px 3px 0 #0007;transition:transform .2s;color:#fff;overflow:hidden}
.rom:hover,.rom.cur{transform:translateY(-10px)}
.rom.cur{outline:3px solid var(--yellow)}
.rom:focus-visible,.years button:focus-visible,#museum button:focus-visible,.yearBar button:focus-visible{outline:3px solid #fff;outline-offset:2px}
.rom .t{position:absolute;left:4px;right:4px;top:6px;bottom:26px;writing-mode:vertical-rl;font:700 13px/1 "Noto Sans KR";text-shadow:1px 1px 0 #0008;overflow:hidden;text-align:start}
.rom .b{position:absolute;left:0;right:0;bottom:4px;font:7px "Press Start 2P";text-align:center}
.rom.scan{background:#111}
.rom.scan img{position:absolute;left:0;top:0;width:100%;height:66px;object-fit:cover;object-position:50% 30%}
.rom.scan .t{writing-mode:horizontal-tb;left:0;right:0;top:auto;bottom:12px;padding:0 3px;font-size:10px;line-height:1.2;white-space:nowrap;text-overflow:ellipsis;text-align:center;background:#000a}
.rom.scan .b{bottom:2px}
.note .box{float:right;width:86px;height:86px;margin:0 0 6px 10px;object-fit:cover;box-shadow:2px 3px 0 #0005;background:#ddd}
.rack.many .rom{height:70px}
.rack.many .rom .t{bottom:20px;font-size:12px}
.rom.case{background:#0b0b0b;border-radius:2px;box-shadow:2px 4px 0 #0008,0 0 0 1px #000}
.rom.case img{position:absolute;left:6px;top:0;width:calc(100% - 6px);height:100%;object-fit:cover}
.rom.case .hg{position:absolute;left:0;top:0;bottom:0;width:6px;background:repeating-linear-gradient(#2a2a2a 0 3px,#0c0c0c 3px 6px);box-shadow:inset -1px 0 0 #fff3}
.rom.case .gl{position:absolute;inset:0;background:linear-gradient(125deg,#fff4 0 18%,#fff0 32% 70%,#fff2 85%,#fff0);pointer-events:none}
.rom.case.jewel{box-shadow:2px 4px 0 #0008,inset 0 0 0 2px #fff5}
.rom.case.jewel .gl{background:linear-gradient(125deg,#fff6 0 14%,#fff0 28% 72%,#fff3 86%,#fff0),linear-gradient(#fff2,#fff0 8%)}
.rom.case .t,.rom.case .b{display:none}
.rom .pl{position:absolute;right:3px;bottom:3px;width:16px;height:16px;border-radius:50%;background:#2fbf3a;color:#fff;font:9px/16px Arial;text-align:center;box-shadow:0 1px 2px #000}
.rack.many .rom{width:70px;height:70px}
.rom.seen::after{content:"✓";position:absolute;right:3px;top:2px;font:700 11px sans-serif;color:#7cff4f}

/* 연도 간판 */
.yearBar{position:absolute;left:50%;top:18px;transform:translateX(-50%);display:flex;align-items:center;gap:12px;z-index:8}
.yearBar .plate{padding:6px 20px 8px;border-radius:10px;background:#1b120bdd;border:3px solid #7a4a26;text-align:center;cursor:pointer;min-width:420px}
.yearBar .plate b{font:400 30px "Black Han Sans";color:#fff;text-shadow:0 0 10px #f2c14e}
.yearBar .plate small{display:block;font:700 13px "Noto Sans KR";color:#f2c14e;margin-top:2px}
.yearBar button{width:44px;height:44px;border-radius:50%;border:3px solid #7a4a26;background:#2a1a0e;color:#f2c14e;font:12px "Press Start 2P";cursor:pointer}

/* 쪽지(게임 설명) */
.note{position:absolute;left:1240px;top:640px;width:330px;min-height:150px;padding:14px 16px;background:#fffbe6;color:#2b1d12;box-shadow:4px 6px 0 #0005;transform:rotate(1.5deg);z-index:6}
.note::before{content:"";position:absolute;left:50%;top:-10px;width:60px;height:18px;margin-left:-30px;background:#ffeaa0cc;transform:rotate(-3deg)}
.note b{display:block;font:400 26px/1.1 "Black Han Sans"}
.note .en{display:block;font:700 14px/1.35 "Noto Sans KR";color:#6e4020;margin-top:3px}
.note .tags{margin-top:6px;display:flex;gap:4px;flex-wrap:wrap}
.note .tags span{padding:2px 8px;border-radius:9px;background:#2b1d12;color:#fff;font:700 12.5px "Noto Sans KR"}
.note p{margin:8px 0 0;font:400 22px/1.15 "Nanum Pen Script"}
.note .src{margin-top:6px;font:13px/1.4 "Noto Sans KR";color:#6b5a46}

/* 위 단추 줄 */
.hud{position:fixed;right:10px;top:10px;display:flex;gap:6px;z-index:300}
.hud a,.hud button{padding:7px 12px;border-radius:8px;border:2px solid #7a4a26;background:#2a1a0eee;color:#f7efe0;font:700 14px "Noto Sans KR";cursor:pointer;text-decoration:none;box-shadow:0 2px 0 #0008}
.hud [aria-pressed=true]{background:#7a4a26}
.hud a.out{background:#2a4a1e;border-color:#6fbf4a}   /* 오락실로 나가는 문 — 홀의 「🏠 집으로」와 같은 초록 */
.hud a.out:hover{background:#3a6a28}
.years{position:fixed;left:50%;top:84px;transform:translateX(-50%);display:none;flex-wrap:wrap;gap:6px;max-width:760px;justify-content:center;padding:12px;border-radius:12px;background:#1b120bf4;border:2px solid #7a4a26;z-index:320}
.years.show{display:flex}
.years button{padding:6px 10px;border-radius:7px;border:1px solid #7a4a26;background:#2a1a0e;color:#f7efe0;font:700 14px "Noto Sans KR";cursor:pointer}
.years button.cur{background:#f2c14e;color:#2b1d12}

/* ================= 인트로 ================= */
#intro{position:absolute;inset:0;z-index:100;background:radial-gradient(70% 60% at 50% 55%,#3a2614,#0b0704 80%);transition:opacity 1.2s,transform 1.4s}
body.in #intro{opacity:0;pointer-events:none;transform:scale(1.4)}
#intro .story{position:absolute;left:50%;top:70px;transform:translateX(-50%);width:1100px;text-align:center}
#intro h1{margin:0;font:400 58px "Black Han Sans";color:#f2c14e;text-shadow:0 4px 0 #5a3418,0 0 30px #f2c14e55}
#intro h2{margin:6px 0 0;font:13px/1.6 "Press Start 2P";color:#e4d6b8;letter-spacing:2px}
#intro .lines{margin-top:26px;min-height:120px;font:400 34px/1.35 "Nanum Pen Script";color:#fff4dc}
#intro .lines p{margin:0;opacity:0;transform:translateY(8px);transition:opacity .8s,transform .8s}
#intro .lines p.show{opacity:1;transform:none}
.gift{position:absolute;left:560px;top:392px;width:480px;height:330px;cursor:pointer}
.gift .shine{position:absolute;left:50%;top:40%;width:10px;height:10px;opacity:0;transition:opacity 1s .4s}
.gift.open .shine{opacity:1;box-shadow:0 0 140px 90px #f2c14e40}
/* 상자 앞면: 실제 일본판 상자처럼 로고·색띠·본체 사진·NEC */
.gift .box{position:absolute;left:0;bottom:0;width:440px;height:220px;background:linear-gradient(#ffffff,#e9e8e2);box-shadow:0 26px 40px #000c;overflow:hidden}
.gift .box .lg{position:absolute;left:22px;top:22px;font:italic 900 42px/1 "Arial Black",Arial;color:#222;letter-spacing:-1px}
.gift .box .st{position:absolute;left:24px;top:72px;width:200px;height:12px;background:linear-gradient(#d6262f 0 33%,#f29a1e 33% 66%,#1c3f94 66%)}
.gift .box .he{position:absolute;left:24px;top:92px;font:700 11px Arial;color:#555;letter-spacing:3px}
.gift .box .jp{position:absolute;left:24px;top:110px;font:700 15px "Noto Sans KR";color:#333}
.gift .box .ph{position:absolute;right:16px;top:16px;width:190px;height:136px;object-fit:cover;object-position:50% 45%;border:4px solid #fff;box-shadow:0 2px 6px #0005;background:#fff}
.gift .box .nec{position:absolute;left:24px;bottom:42px;font:900 26px "Arial Black",Arial;color:#1c3f94;letter-spacing:2px}
.gift .box .band{position:absolute;left:0;right:0;bottom:0;height:30px;background:linear-gradient(#1c2f6b,#0d1a42);color:#fff;font:700 11px/30px "Noto Sans KR";padding-left:24px;letter-spacing:1px}
.gift .box .band b{color:#f2c14e;margin-right:10px;font:italic 900 12px Arial}
.gift .label2{position:absolute;right:150px;bottom:40px;width:92px;height:92px;border-radius:50%;background:radial-gradient(#fff36a,#f2c11e);color:#a00;
  font:700 11px/1.25 "Noto Sans KR";text-align:center;display:flex;align-items:center;justify-content:center;transform:rotate(-12deg);box-shadow:0 2px 4px #0006}
/* 옆면 */
.gift .side{position:absolute;left:440px;bottom:0;width:40px;height:270px;background:linear-gradient(90deg,#cfcec7,#a9a8a1);clip-path:polygon(0 50px,100% 0,100% 220px,0 100%)}
.gift .side span{position:absolute;left:10px;top:84px;writing-mode:vertical-rl;font:italic 900 15px "Arial Black",Arial;color:#555}
/* 뚜껑(윗면) */
.gift .lid{position:absolute;left:0;bottom:220px;width:480px;height:50px;background:linear-gradient(#f4f3ee,#dddcd5);clip-path:polygon(40px 0,100% 0,440px 100%,0 100%);
  transform-origin:50% 100%;transition:transform 1.1s cubic-bezier(.5,-.3,.3,1.2),opacity 1s .4s}
.gift .lid span{position:absolute;left:150px;top:13px;font:italic 900 20px "Arial Black",Arial;color:#3a3a3a}
.gift .lid::after{content:"";position:absolute;left:250px;top:0;bottom:0;width:46px;background:#fff8;box-shadow:inset 0 0 0 1px #fff}
.gift.open .lid{transform:translate(-60px,-170px) rotate(-14deg);opacity:0}
/* 안에서 나오는 본체 + 스티로폼 */
.gift .foam{position:absolute;left:10px;bottom:206px;width:420px;height:22px;opacity:0;transition:opacity .6s .6s;
  background:radial-gradient(#fff 1px,#0000 1.5px) 0 0/6px 6px,linear-gradient(#f7f7f4,#dcdcd6);clip-path:polygon(30px 0,100% 0,420px 100%,0 100%)}
.gift.open .foam{opacity:1}
.gift .pop{position:absolute;left:20px;bottom:150px;width:400px;height:170px;z-index:5;opacity:0;transform:translateY(60px) scale(.9);transition:all 1.2s .7s cubic-bezier(.2,.9,.3,1);filter:drop-shadow(0 0 30px #f2c14e66)}
.gift.open .pop{opacity:1;transform:translateY(-6px) scale(1)}
#intro .pick{position:absolute;left:50%;top:748px;transform:translateX(-50%);display:flex;gap:16px;align-items:center}
#intro .pick button{padding:14px 26px;border-radius:12px;border:0;cursor:pointer;font:400 26px "Black Han Sans";box-shadow:0 6px 0 #0009}
#openBtn{background:linear-gradient(#ffe36a,#f2a81e);color:#3a1d00}
#tvBtn{background:linear-gradient(#7cff4f,#2a9a10);color:#062000;display:none}
#intro .yp{display:flex;align-items:center;gap:8px;font:700 16px "Noto Sans KR";color:#d8c9a8}
#intro .yp button{min-width:52px;min-height:52px;padding:6px 12px;font-size:18px;background:#2a1a0e;color:#f2c14e;border:2px solid #7a4a26;box-shadow:none}
#intro .yp b{font:400 28px "Black Han Sans";color:#fff;min-width:80px;text-align:center}
#intro .back{position:absolute;left:24px;top:20px;color:#d8c9a8;font:700 15px "Noto Sans KR";text-decoration:none}
#intro .note2{position:absolute;left:0;right:0;bottom:40px;text-align:center;font:700 16px/1.45 "Noto Sans KR";color:#cbbd9f}

/* ================= 박물관 ================= */
#museum{position:fixed;inset:0;z-index:400;display:none;background:#0c0906f2;overflow:auto;color:#f7efe0}
#museum.show{display:block}
.mu{max-width:1180px;margin:0 auto;padding:22px 16px 60px}
.mu header{display:flex;align-items:center;gap:12px;flex-wrap:wrap;position:sticky;top:0;background:#0c0906;padding:10px 0;z-index:2;border-bottom:2px solid #3a2614}
.mu header h2{margin:0;font:400 30px "Black Han Sans";color:#f2c14e;flex:1;min-width:220px}
.mu header nav{display:flex;gap:6px;flex-wrap:wrap}
.mu header button{padding:7px 12px;border-radius:8px;border:2px solid #7a4a26;background:#2a1a0e;color:#f7efe0;font:700 14px "Noto Sans KR";cursor:pointer}
.mu header button.cur{background:#f2c14e;color:#2b1d12}
.mu section{display:none;padding-top:16px}
.mu section.cur{display:block}
.mu h3{font:400 24px "Black Han Sans";color:#f2c14e;margin:18px 0 8px}
.mu p,.mu li{font-size:15px;line-height:1.7;color:#e9dcc4}
.cases{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:16px}
.case{background:linear-gradient(#2a1c10,#1a110a);border:2px solid #4a3018;border-radius:12px;overflow:hidden;box-shadow:inset 0 0 0 1px #000,0 10px 20px #0008}
.case .glass{position:relative;height:180px;background:radial-gradient(#fff2,#0000 70%),#14100c;display:flex;align-items:center;justify-content:center;border-bottom:2px solid #4a3018}
.case .glass img{max-width:92%;max-height:160px;object-fit:contain;filter:drop-shadow(0 8px 10px #000)}
.case .glass .yr{position:absolute;left:10px;top:8px;font:10px "Press Start 2P";color:#f2c14e}
.case .body{padding:12px 14px 14px}
.case .body b{display:block;font:400 21px "Black Han Sans";color:#fff}
.case .body small{display:block;color:#c8b48f;font-size:12px;margin-top:2px}
.case .body p{margin:8px 0 0;font-size:14px;line-height:1.6}
.case .body ul{margin:6px 0 0;padding-left:18px}
.case .body li{font-size:13px;line-height:1.55}
.case .credit{display:block;margin-top:8px;font-size:11px;color:#8d7c63}
.case .credit a{color:#c8b48f}
.case .go{margin-top:10px;padding:6px 12px;border-radius:8px;border:0;background:#f2c14e;color:#2b1d12;font:700 13px "Noto Sans KR";cursor:pointer}
.spec{width:100%;border-collapse:collapse;font-size:13px;margin-top:8px}
.spec th,.spec td{border:1px solid #4a3018;padding:6px 8px;text-align:left;vertical-align:top}
.spec th{background:#2a1c10;color:#f2c14e;white-space:nowrap}
.tblwrap{overflow-x:auto}
.timeline{list-style:none;padding:0;margin:0;border-left:3px solid #7a4a26}
.timeline li{position:relative;padding:6px 0 10px 18px}
.timeline li::before{content:"";position:absolute;left:-8px;top:12px;width:13px;height:13px;border-radius:50%;background:#f2c14e}
.timeline li b{color:#f2c14e;margin-right:8px}
.icon{width:120px;height:110px;position:relative}
.vids{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px}
.vid{background:#1a110a;border:2px solid #4a3018;border-radius:10px;overflow:hidden;cursor:pointer;text-align:left;color:inherit;padding:0}
.vid img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover}
.vid div{padding:8px 10px;font-size:13px;line-height:1.5}
.vid div b{display:block;font-size:14px;color:#fff}
.krtop{display:grid;grid-template-columns:1.25fr 1fr;gap:16px;align-items:start}
@media (max-width:820px){.krtop{grid-template-columns:1fr}}
.photo{margin:0;background:#1a110a;border:2px solid #4a3018;border-radius:10px;overflow:hidden}
.photo img{display:block;width:100%;max-height:360px;object-fit:contain;background:#0d0906;cursor:zoom-in}
.photo figcaption{padding:8px 10px;font-size:13px;line-height:1.55;color:#e9dcc4}
.photo figcaption small{display:block;color:#8d7c63;font-size:11px;margin-top:4px}
.photo figcaption small a{color:#c8b48f}
.photos{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px}
.photos .photo img{height:170px;object-fit:cover}
.vid.big{grid-column:1/-1}
.vid.big img{aspect-ratio:16/9}
.vid .play{position:relative}
.vid .play::after{content:"▶";position:absolute;left:50%;top:50%;width:54px;height:38px;margin:-19px 0 0 -27px;border-radius:10px;background:#e00d;color:#fff;font:20px/38px Arial;text-align:center}
.muTv .in img{width:100%;height:100%;object-fit:contain;background:#000;border-radius:10px}
.muTv{position:fixed;inset:0;z-index:500;background:#000f;display:none;align-items:center;justify-content:center;padding:64px 16px 16px}
.muTv.show{display:flex}
.muTv .in{width:min(960px,100%,calc((100vh - 84px) * 16 / 9));width:min(960px,100%,calc((100dvh - 84px) * 16 / 9));aspect-ratio:16/9;position:relative}
.muTv iframe{width:100%;height:100%;border:0;border-radius:10px}
.muTv button{position:fixed;right:max(12px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));z-index:1;min-height:42px;padding:0 18px;border-radius:21px;border:0;background:#f2c14e;color:#1a1209;font:700 15px "Noto Sans KR";cursor:pointer;box-shadow:0 2px 12px #000b}

.toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);padding:10px 18px;border-radius:20px;background:#000c;color:#fff;font:700 14px "Noto Sans KR";opacity:0;transition:opacity .3s;z-index:600;pointer-events:none}
.toast.show{opacity:1}
@media (prefers-reduced-motion:reduce){#room,#intro,.gift .lid,.gift .pop,.cart{transition-duration:.01s !important}.tv .static{animation:none}}

/* ================= 방 다듬기(덮어쓰기) — 80년대 말 한국 가정집 ================= */
/* 벽지: 크림색 바탕 + 작은 꽃무늬 + 세로 엠보 줄 */
.wallp{background:
  radial-gradient(circle at 15px 15px,#d99a8a 0 2.2px,#0000 2.8px) 0 0/60px 60px,
  radial-gradient(circle at 15px 15px,#0000 0 4px,#c9a27a55 4.5px 5.5px,#0000 6px) 0 0/60px 60px,
  radial-gradient(circle at 45px 45px,#9fb48a 0 1.6px,#0000 2.2px) 0 0/60px 60px,
  radial-gradient(ellipse 3px 6px at 45px 39px,#b9c79f 0 100%,#0000 101%) 0 0/60px 60px,
  repeating-linear-gradient(90deg,#f1e2c4 0 3px,#ecdab8 3px 6px),#efe0c0}
.wallp::after{background:radial-gradient(900px 520px at 50% 18%,#fff4,#0000 70%),linear-gradient(90deg,#0003,#0000 18% 82%,#0003),linear-gradient(#0000 55%,#0005)}
/* 아래 벽: 나무 징두리 판 */
.wains{position:absolute;left:0;right:0;top:470px;height:142px;
  background:linear-gradient(#0000 0 6px,#5a3418 6px 10px,#0000 10px),
    repeating-linear-gradient(90deg,#0000 0 158px,#3c220e 158px 160px),
    repeating-linear-gradient(0deg,#8a5a2e 0 3px,#7f522a 3px 5px,#86562c 5px 9px),#7e5029;
  box-shadow:inset 0 10px 14px #0005}
.wains::before{content:"";position:absolute;left:0;right:0;top:0;height:8px;background:linear-gradient(#b07a46,#6a3f1d);box-shadow:0 2px 3px #0006}
.molding{background:linear-gradient(#a36a3a,#5a3418 60%,#3a200c);height:20px}
/* 바닥: 노란 장판(다이아몬드 무늬) */
.floor{background:
  repeating-linear-gradient(45deg,#0000 0 38px,#a3702a33 38px 40px),repeating-linear-gradient(-45deg,#0000 0 38px,#a3702a33 38px 40px),
  radial-gradient(#fff2 1px,#0000 1.5px) 0 0/9px 9px,linear-gradient(#f0c978,#d6a24e 60%,#c48c3c)}
.floorShade{background:linear-gradient(#0008,#0000 45%),radial-gradient(500px 120px at 800px 60px,#fff3,#0000 70%)}
/* 창문: 나무 창틀, 십자 창살, 밤의 아파트 불빛, 레이스 속커튼 */
.win{border:16px solid #8a5a32;border-image:linear-gradient(#a8743f,#6a3f1d) 1;box-shadow:inset 0 0 0 3px #3c220e,6px 8px 0 #0004;
  background:radial-gradient(circle at 80% 20%,#fff6c8 0 16px,#fff6c844 18px,#0000 40px),
    linear-gradient(#0000 62%,#0b0f1e 62%),
    repeating-linear-gradient(90deg,#0000 0 6px,#ffd36a 6px 10px,#0000 10px 22px) 0 170px/100% 8px no-repeat,
    repeating-linear-gradient(90deg,#0000 0 14px,#ffe9a0 14px 18px,#0000 18px 30px) 0 188px/100% 8px no-repeat,
    linear-gradient(#0b1230,#24345e 60%,#4a4f72)}
.win::before{width:10px;margin-left:-5px;background:linear-gradient(90deg,#6a3f1d,#a8743f,#6a3f1d)}
.win::after{content:"";position:absolute;left:0;right:0;top:50%;height:10px;margin-top:-5px;background:linear-gradient(#a8743f,#6a3f1d)}
.win .moon{display:none}
.win .lace{position:absolute;inset:0;background:radial-gradient(circle at 10px 10px,#fff5 0 3px,#0000 4px) 0 0/20px 20px,linear-gradient(90deg,#fff3,#fff1 30% 70%,#fff3);
  -webkit-mask:linear-gradient(90deg,#000 0 28%,#0000 40% 60%,#000 72%);mask:linear-gradient(90deg,#000 0 28%,#0000 40% 60%,#000 72%)}
.curtain{background:linear-gradient(90deg,#0000,#fff2 20%,#0000 35%,#0003 55%,#fff1 70%,#0000 85%,#0002) 0 0/30px 100%,linear-gradient(#b8322a,#8e2018);
  border-radius:0 0 18px 18px;box-shadow:4px 8px 0 #0003;height:320px}
.curtain::after{content:"";position:absolute;left:-6px;right:-6px;top:170px;height:12px;border-radius:6px;background:linear-gradient(#e8c76a,#a07a20);box-shadow:0 2px 2px #0005}
.valance{position:absolute;left:30px;top:56px;width:340px;height:34px;border-radius:0 0 14px 14px;
  background:radial-gradient(circle at 17px 0,#0000 0 14px,#9e281f 15px) 0 100%/34px 20px repeat-x,linear-gradient(#c23a2f,#9e281f);box-shadow:0 6px 8px #0004;z-index:2}
.valance::before{content:"";position:absolute;left:-10px;right:-10px;top:-6px;height:8px;border-radius:4px;background:linear-gradient(#e0c070,#8a6a1a)}
/* 달력: 은행 달력처럼 링 철, 빨간 머리 */
.cal{box-shadow:3px 6px 0 #0004,inset 0 -6px 0 #eee}
.cal::before{width:110px;height:10px;margin-left:-55px;top:-6px;border-radius:0;background:repeating-linear-gradient(90deg,#999 0 4px,#0000 4px 12px);box-shadow:none}
.cal .top{background:linear-gradient(#d6262f,#a51b22)}
/* 포스터: 실제 게임 상자 그림을 붙인 포스터 */
.poster{background:var(--pos,linear-gradient(160deg,#1a1a1a,#3a0d0d)) center/cover;border:6px solid #fafafa;box-shadow:4px 6px 0 #0004,inset 0 0 0 1px #0003}
.poster::before{content:"";position:absolute;left:50%;top:-6px;width:26px;height:12px;margin-left:-13px;background:#fff8;transform:rotate(-4deg)}
.poster b,.poster span{text-shadow:0 2px 0 #000,0 0 8px #000}
.poster b{margin-top:96px}
.poster span{display:none}
/* 문: 판넬 문 + 금색 손잡이 + 나뭇결 */
.museumDoor{background:repeating-linear-gradient(92deg,#7e5029 0 3px,#86562c 3px 7px,#7a4c26 7px 10px);border-color:#3c220e;box-shadow:inset 0 0 0 6px #9c6a3e,6px 0 12px #0005}
.museumDoor::before{content:"";position:absolute;left:18px;right:18px;top:180px;bottom:30px;border:4px solid #5a3418;box-shadow:inset 0 0 0 3px #a8743f55;border-radius:3px}
.museumDoor::after{width:18px;height:18px;right:14px;top:280px;background:radial-gradient(circle at 35% 35%,#fff3b0,#c9a02a 60%,#7a5a10)}
/* TV 장: 나뭇결 + 미닫이 유리문 안의 롬팩 상자 + 놋쇠 손잡이 */
.cabinet{background:repeating-linear-gradient(0deg,#6e4220 0 3px,#734624 3px 6px,#6a3f1d 6px 9px);box-shadow:0 18px 30px #0008,inset 0 3px 0 #a8743f,inset 0 -4px 0 #3c220e}
.cabinet::before{top:118px;height:112px;background:linear-gradient(90deg,#fff1,#fff0 30%,#fff2 50%,#fff0 70%),linear-gradient(#20120888,#20120866);
  box-shadow:inset 0 0 0 4px #4a2a12,inset 0 0 0 6px #a8743f66;border-radius:3px}
.cabinet::after{content:"";position:absolute;left:274px;top:160px;width:12px;height:26px;border-radius:3px;background:linear-gradient(90deg,#c9a02a,#fff3b0,#9a7a10);box-shadow:0 2px 2px #0006}
.doily{background:radial-gradient(circle,#fff 0 30%,#0000 31%) 0 0/10px 10px,radial-gradient(ellipse,#fff,#f3ecdd 70%,#0000 72%);opacity:.95}
/* 상자 꽂이: 나무 책장(칸막이 판) */
.rack{background:linear-gradient(#0000 0 calc(100% - 10px),#3c220e calc(100% - 10px)),repeating-linear-gradient(0deg,#6e4220 0 3px,#734624 3px 6px),#6a3f1d;
  box-shadow:0 14px 22px #0009,inset 0 0 0 6px #4a2a12,inset 0 12px 18px #0007;border-radius:4px}
.rack::before{content:"";position:absolute;left:-8px;right:-8px;top:-10px;height:12px;border-radius:3px;background:linear-gradient(#a8743f,#5a3418);box-shadow:0 3px 4px #0006}
.rack h3{top:-46px;color:#5a3418;text-shadow:0 1px 0 #fff8}
/* 실제 물건 사진(누끼) */
/* 벽시계 */
.clock{position:absolute;left:1120px;top:60px;width:92px;height:92px;border-radius:50%;background:radial-gradient(#fffdf5 0 58%,#c9a02a 60% 66%,#7a5a10 67%);box-shadow:3px 5px 0 #0004}
.clock i{position:absolute;left:50%;top:50%;width:3px;background:#222;transform-origin:50% 100%;border-radius:2px}
.clock .h{height:22px;margin:-22px 0 0 -1.5px}
.clock .m{height:32px;margin:-32px 0 0 -1.5px}
/* 시계 문자판: 분 눈금 60개 · 시 눈금 12개(굵게) · 숫자 1~12 */
.clock .dial{position:absolute;inset:10%;border-radius:50%;font:700 var(--df,8.5px)/1 "Noto Sans KR",sans-serif;color:#222;pointer-events:none}
.clock .dial::before,.clock .dial::after{content:"";position:absolute;inset:0;border-radius:50%}
.clock .dial::before{background:repeating-conic-gradient(from -.4deg,#444 0 .8deg,#0000 .8deg 6deg);
  -webkit-mask:radial-gradient(closest-side,#0000 86%,#000 87% 98%,#0000 99%);mask:radial-gradient(closest-side,#0000 86%,#000 87% 98%,#0000 99%)}
.clock .dial::after{background:repeating-conic-gradient(from -1.2deg,#111 0 2.4deg,#0000 2.4deg 30deg);
  -webkit-mask:radial-gradient(closest-side,#0000 76%,#000 77% 98%,#0000 99%);mask:radial-gradient(closest-side,#0000 76%,#000 77% 98%,#0000 99%)}
.clock .dial em{position:absolute;left:50%;top:50%;width:1.6em;height:1em;margin:-.5em 0 0 -.8em;text-align:center;font-style:normal;
  transform:rotate(calc(var(--a) * 30deg)) translateY(-2.55em) rotate(calc(var(--a) * -30deg))}
.clock::after{content:"";position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px;border-radius:50%;background:#c22}
/* 전등 빛 + TV 불빛 */
.ceilLight{position:absolute;inset:0;pointer-events:none;background:radial-gradient(900px 380px at 50% -80px,#fff6dc66,#0000 70%)}
.tvglow{position:absolute;left:400px;top:80px;width:800px;height:600px;pointer-events:none;opacity:0;transition:opacity 1s;
  background:radial-gradient(closest-side,#7ab0ff40,#0000);mix-blend-mode:screen}
.tv.on ~ .tvglow{opacity:1;animation:flick 3.2s infinite}
@keyframes flick{0%,100%{opacity:.9}35%{opacity:.75}60%{opacity:1}80%{opacity:.82}}   /* 깜박임은 은은하게(예전엔 .6 까지 떨어져 방 전체가 번쩍였다) */

/* ================= 소품 SVG · 실행 카드 ================= */
.item.svgp{background:none !important;box-shadow:none !important;border-radius:0}
.item.svgp::before,.item.svgp::after{display:none !important}
.item.svgp svg{position:absolute;inset:0;overflow:visible;filter:drop-shadow(0 3px 2px #0005)}
.item.svgp .tag{z-index:2}
/* 실행 카드: 어두운 유리판 + 아이콘 + 두 줄 글씨 */
.playSide{left:1050px;top:150px;width:178px;gap:12px}
.playSide a.pc{position:relative;display:flex;align-items:center;gap:11px;padding:12px 12px 12px 10px;border-radius:16px;text-align:left;text-decoration:none;
  color:#f5f5f2;background:linear-gradient(150deg,#2b2d33,#141519 70%);border:1px solid #ffffff1f;
  box-shadow:0 12px 22px #000a,inset 0 1px 0 #ffffff30,inset 0 -2px 0 #0008;transition:transform .2s,box-shadow .2s,filter .2s;font:inherit;overflow:hidden}
.playSide a.pc::before{content:"";position:absolute;inset:0;background:linear-gradient(115deg,#fff0 30%,#ffffff14 45%,#fff0 60%);transform:translateX(-120%);transition:transform .6s}
.playSide a.pc:hover{transform:translateY(-3px);box-shadow:0 18px 28px #000b,inset 0 1px 0 #ffffff40;filter:none}
.playSide a.pc:hover::before{transform:translateX(120%)}
.playSide .ic{flex:0 0 38px;height:38px;border-radius:12px;display:grid;place-items:center;box-shadow:inset 0 1px 0 #fff6,0 4px 10px #0007}
.playSide .ic svg{width:20px;height:20px}
.playSide .tx{min-width:0}
.playSide .tx b{display:block;font:700 14px/1.2 "Noto Sans KR";letter-spacing:-.4px;white-space:nowrap}
.playSide .tx small{display:block;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font:700 12px/1.3 "Noto Sans KR";color:#c8ccd4}
.playSide .tx small i{font-style:normal;color:#7cff4f}
.playSide .run{border-color:#f2c14e66}
.playSide .run .ic{background:linear-gradient(145deg,#ffe36a,#f29a1e);color:#3a1d00}
.playSide .run::after{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:linear-gradient(#ffe36a,#f29a1e)}
.playSide a.pc.off{border-color:#ffffff1f;background:linear-gradient(150deg,#2b2d33,#141519 70%);color:#d8dbe0}
.playSide .run.off .ic{background:linear-gradient(145deg,#6a6d75,#3a3c42);color:#ddd}
.playSide .run.off::after{background:#555}
.playSide .yt .ic{background:linear-gradient(145deg,#ff4a4a,#c4101e);color:#fff}
.playSide .yt::after{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:#e62117}
.playSide .key{position:absolute;right:8px;top:7px;padding:1px 5px;border-radius:4px;border:1px solid #ffffff40;font:700 11px Arial;color:#c8ccd4}
/* ================= X68000·DOS·네오지오·PS1 방 공용 — 매체 넣기 · 부팅 글자 · 접근 표시등 ================= */
.machine .media{position:absolute;z-index:2;pointer-events:none}
/* 플로피: 위에서 내려와 라벨을 잠깐 보인 뒤 틈 속으로 눕는다 */
.media .fl{position:absolute;left:50%;bottom:-2px;width:88px;height:88px;margin-left:-44px;transform-origin:50% 100%;opacity:0;border-radius:2px;
  background:linear-gradient(135deg,#2a2b2f,#0d0d0f);box-shadow:0 6px 10px #0008,inset 0 0 0 1px #ffffff1a}
.media.in .fl{animation:flIn 1.5s cubic-bezier(.3,.9,.4,1) forwards}
@keyframes flIn{0%{opacity:0;transform:translateY(-90px)}15%{opacity:1}55%{opacity:1;transform:translateY(-6px)}100%{opacity:1;transform:translateY(0) perspective(260px) rotateX(82deg)}}
.media .fl .lb{position:absolute;left:8px;right:8px;top:6px;height:34px;background:#fff;overflow:hidden;border-radius:1px}
.media .fl .lb img{width:100%;height:100%;object-fit:cover;object-position:50% 30%}
.media .fl .lb span{display:flex;height:100%;align-items:center;justify-content:center;font:700 10px/1.15 "Noto Sans KR";color:#222;text-align:center;padding:2px}
.media .fl .hub{position:absolute;left:50%;top:52px;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:radial-gradient(#0d0d0f 0 30%,#555 32% 60%,#1c1c1f 62%)}
.media .fl .sh{position:absolute;left:50%;bottom:4px;width:8px;height:16px;margin-left:-4px;border-radius:3px;background:#000}
/* 3.5인치: 단단한 껍데기 + 금속 셔터 */
.media .fl.fd3{width:74px;height:78px;margin-left:-37px;border-radius:3px 9px 3px 3px;background:linear-gradient(135deg,#3a3b40,#16171a)}
.media .fl.fd3 .lb{top:auto;bottom:6px;height:34px}
.media .fl.fd3 .hub{display:none}
.media .fl.fd3 .sh{left:18px;right:18px;top:0;bottom:auto;width:auto;height:26px;margin:0;border-radius:0 0 2px 2px;background:linear-gradient(90deg,#9ea2a8,#e1e4e8 40%,#a9adb3)}
/* X68000: 세로 틈 — 디스크가 옆에서 와서 세로로 서며 들어간다 */
.media.vdisk .fl{left:50%;top:50%;bottom:auto;margin:-44px 0 0 -44px;transform-origin:50% 50%}
.media.vdisk.in .fl{animation:vflIn 1.6s cubic-bezier(.3,.9,.4,1) forwards}
@keyframes vflIn{0%{opacity:0;transform:translateX(-170px)}15%{opacity:1}55%{opacity:1;transform:translateX(-70px)}100%{opacity:.9;transform:translateX(0) perspective(300px) rotateY(88deg) scaleY(.9)}}
/* 롬팩: 위에서 「철컥」 */
.media.cart .lb{position:absolute;left:-8px;right:-8px;bottom:0;height:104px;border-radius:4px 4px 1px 1px;opacity:0;transform:translateY(-80px);overflow:hidden;
  background:#111;box-shadow:0 6px 10px #0008,inset 0 0 0 3px #1d1e22;transition:transform .7s cubic-bezier(.25,1.2,.4,1),opacity .25s}
.media.cart.in .lb{opacity:1;transform:translateY(0)}
.media.cart .lb img{position:absolute;left:8px;right:8px;top:8px;width:calc(100% - 16px);height:76px;object-fit:cover;object-position:50% 25%}
.media.cart .lb span{position:absolute;left:8px;right:8px;top:8px;height:76px;display:flex;align-items:center;justify-content:center;font:700 13px "Noto Sans KR";color:#fff;background:#d8232a}
/* CD: 뚜껑 위로 내려와 돈다 */
.media.disc .cd{position:absolute;left:50%;bottom:-38px;width:84px;height:84px;margin-left:-42px;border-radius:50%;opacity:0;transform:translateY(-70px) scaleY(.4);overflow:hidden;
  background:conic-gradient(from 30deg,#d8d8de,#9fd4ff,#f4b6e8,#fff2a8,#d8d8de);box-shadow:0 4px 8px #0008;transition:transform .8s cubic-bezier(.3,1.2,.4,1),opacity .3s}
.media.disc.in .cd{opacity:1;transform:translateY(0) scaleY(.36);animation:spin 1.2s linear .8s infinite}
.media.disc .cd img{position:absolute;inset:14%;width:72%;height:72%;border-radius:50%;object-fit:cover;opacity:.85}
.media.disc .cd i{position:absolute;left:50%;top:50%;width:18px;height:18px;margin:-9px;border-radius:50%;background:#ddd;box-shadow:0 0 0 3px #aaa}
@keyframes spin{to{rotate:360deg}}
/* 드라이브 접근 표시등 */
.machine.busy .acc,.machine.busy .hdd,.machine.busy .led{animation:acc 1.8s steps(2) 1}
@keyframes acc{0%,100%{fill:#300}10%,90%{fill:#ff3b22}}
/* 화면의 부팅·명령 글자 */
.tv .boot{position:absolute;inset:0;z-index:3;margin:0;padding:22px 30px;background:#000;color:#c8c8c8;font:700 17px/1.35 "Courier New",monospace;white-space:pre-wrap;opacity:0;transition:opacity .5s;pointer-events:none}
.tv .boot.show{opacity:1}
.tv.on .boot{opacity:0}
/* 꽂이: 디스크 상자·CD 케이스는 정사각형 */
.rom.case{background:#111}
.rom.case img{left:0;width:100%;object-fit:cover}
.rom.case .hg{display:none}
.rom .chip{position:absolute;left:3px;bottom:3px;z-index:2;padding:0 3px;border-radius:3px;background:#000c;font:7px/11px "Press Start 2P";color:#ffe14d}
.cal .top::after{content:var(--calTag,"")}

`;
  document.head.prepend(s);
})();
