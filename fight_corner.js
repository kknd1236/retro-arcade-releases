/* 본관 「대전 격투 코너」(fight.html) 데이터 — 2026-11-25
   격투 시리즈 방(스트리트 파이터·철권·킹 오브 파이터즈·사무라이 쇼다운·버추어 파이터·아랑전설)은 게임기 방이 아니라서
   입구 「내집 오락실」 진열장에 끼우지 않고 이 코너에 대전대 한 쌍씩 세운다.
   · SERIES: 대전대 하나 = 시리즈 방 하나. data/v 는 그 방의 데이터 파일과 변수(window.<V>) — 코너가 불러서 통합 연표를 만든다.
             방 파일이 아직 없으면(다른 브랜치에 있을 때) 그 대전대는 「준비 중」으로 서 있다.
   · CROSS : 두 시리즈에 걸친 게임(크로스오버·게스트). sure:false 는 나오지 않았거나 확실치 않은 것 — 「소문」으로 표시.
   · BOARDS: 코너 기판 안내. re 로 각 방 데이터의 board 글을 훑어 「이 기판에 올라간 게임」을 셈한다(손으로 적지 않음).
   · NEXT  : 아직 비어 있는 대전대 자리(다음에 세울 시리즈). */
window.FIGHT_CORNER = {
  SERIES: [
    {k: "sf", page: "sf.html", data: "sf.js", v: "SF_YEARS", ko: "스트리트 파이터", en: "Street Fighter", maker: "캡콤", from: 1987, to: 2025,
      c: "#ffd24d", c2: "#c2410c", tag: "파동권 한 방에 100원", board: "CPS-1 · CPS-2 · CPS-3 · ZN · Type X"},
    {k: "tekken", page: "tekken.html", data: "tekken.js", v: "TEKKEN_YEARS", ko: "철권", en: "Tekken", maker: "남코", from: 1994, to: 2026,
      c: "#e6333b", c2: "#4a0d12", tag: "손발 넷, 버튼 넷", board: "System 11 · 12 · 246 · 256 · ES"},
    {k: "kof", page: "kof.html", data: "kof.js", v: "KOF_YEARS", ko: "킹 오브 파이터즈", en: "The King of Fighters", maker: "SNK", from: 1994, to: 2023,
      c: "#ff8a1f", c2: "#5a1d00", tag: "3대3, 줄 서던 100원", board: "MVS · 아토미스웨이브 · Type X"},
    {k: "samsho", page: "samsho.html", data: "samsho.js", v: "SAMSHO_YEARS", ko: "사무라이 쇼다운", en: "Samurai Shodown", maker: "SNK", from: 1993, to: 2024,
      c: "#c9a2ff", c2: "#2d1450", tag: "칼 부딪는 소리", board: "MVS · 하이퍼 네오지오 64 · Type X"},
    {k: "vf", page: "vf.html", data: "vf.js", v: "VF_YEARS", ko: "버추어 파이터", en: "Virtua Fighter", maker: "세가 AM2", from: 1993, to: 2027,
      c: "#4a9cff", c2: "#0b2350", tag: "네모난 첫 3D 격투", board: "Model 1 · 2 · 3 · NAOMI 2 · 린드버그"},
    {k: "garou", page: "garou.html", data: "garou.js", v: "GAROU_YEARS", ko: "아랑전설", en: "Fatal Fury", maker: "SNK", from: 1991, to: 2026,
      c: "#3fd27a", c2: "#0c3a20", tag: "빨간 모자 테리", board: "MVS · 하이퍼 네오지오 64"}
  ],

  CROSS: [
    {y: 1994, ko: "더 킹 오브 파이터즈 '94", en: "The King of Fighters '94", maker: "SNK", s: ["kof", "garou"], sure: true,
      memo: "아랑전설·용호의 권·이카리 팀이 한 대회에 — KOF 자체가 SNK 격투의 크로스오버로 시작했다"},
    {y: 1996, ko: "X-MEN vs. 스트리트 파이터", en: "X-Men vs. Street Fighter", maker: "캡콤", s: ["sf"], sure: true,
      memo: "마블 히어로와 스트리트 파이터가 태그로 — CPS-2. 이후 마블 vs 캡콤으로 이어진다"},
    {y: 1996, ko: "파이터즈 메가믹스", en: "Fighters Megamix", maker: "세가 AM2", s: ["vf"], sure: true,
      memo: "버추어 파이터 2 와 파이팅 바이퍼즈가 한 게임에 — 세가 새턴"},
    {y: 1999, ko: "SNK vs. 캡콤 — 밀레니엄 대결", en: "SNK vs. Capcom: The Match of the Millennium", maker: "SNK", s: ["sf", "kof", "garou", "samsho"], sure: true,
      memo: "두 회사가 처음 손잡은 대전 격투 — 네오지오 포켓 컬러"},
    {y: 2000, ko: "캡콤 vs. SNK 밀레니엄 파이트 2000", en: "Capcom vs. SNK: Millennium Fight 2000", maker: "캡콤", s: ["sf", "kof", "garou"], sure: true,
      memo: "류와 쿄가 오락실 한 기계에서 — 세가 NAOMI 기판. 캡콤 쪽 그림체로 그린 SNK 캐릭터"},
    {y: 2001, ko: "캡콤 vs. SNK 2", en: "Capcom vs. SNK 2: Mark of the Millennium 2001", maker: "캡콤", s: ["sf", "kof", "garou", "samsho"], sure: true,
      memo: "그루브 여섯 가지, 하오마루·나코루루도 — NAOMI"},
    {y: 2003, ko: "SNK vs. 캡콤 SVC 카오스", en: "SNK vs. Capcom: SVC Chaos", maker: "SNK 플레이모어", s: ["sf", "kof", "garou", "samsho"], sure: true,
      memo: "이번엔 SNK 쪽에서 — 네오지오 MVS, SNK 그림체"},
    {y: 2005, ko: "네오지오 배틀 콜리세움", en: "NeoGeo Battle Coliseum", maker: "SNK 플레이모어", s: ["kof", "garou", "samsho"], sure: true,
      memo: "SNK 게임 캐릭터를 모은 태그 대전 — 아토미스웨이브"},
    {y: 2012, ko: "스트리트 파이터 X 철권", en: "Street Fighter X Tekken", maker: "캡콤", s: ["sf", "tekken"], sure: true,
      memo: "캡콤이 만든 2D 쪽 — 철권 캐릭터가 2D 로. PS3·Xbox 360"},
    {y: 2012, ko: "데드 오어 얼라이브 5 (버파 게스트)", en: "Dead or Alive 5", maker: "코에이 테크모", s: ["vf"], sure: true,
      memo: "아키라·사라·파이가 게스트로 — 다른 회사 격투에 버파 캐릭터"},
    {y: 2016, ko: "철권 7 (고우키 게스트)", en: "Tekken 7", maker: "반다이 남코", s: ["tekken", "sf"], sure: true,
      memo: "스트리트 파이터의 고우키가 철권 이야기 속으로 — 오락실판부터"},
    {y: 2018, ko: "철권 7 (기스 하워드 게스트)", en: "Tekken 7", maker: "반다이 남코", s: ["tekken", "garou"], sure: true,
      memo: "아랑전설의 기스 하워드가 시즌 2 추가 캐릭터로"},
    {y: 2024, ko: "스트리트 파이터 6 (테리·마이 게스트)", en: "Street Fighter 6", maker: "캡콤", s: ["sf", "garou"], sure: true,
      memo: "2년째 추가 캐릭터로 테리 보가드(2024)·시라누이 마이(2025) — 캡콤 게임에 SNK 캐릭터"},
    {y: 2025, ko: "아랑전설 City of the Wolves (켄·춘리 게스트)", en: "Fatal Fury: City of the Wolves", maker: "SNK", s: ["garou", "sf"], sure: true,
      memo: "이번엔 SNK 게임에 켄과 춘리 — 시즌 1 추가 캐릭터"},
    {y: 2010, ko: "철권 X 스트리트 파이터", en: "Tekken X Street Fighter", maker: "반다이 남코", s: ["tekken", "sf"], sure: false,
      memo: "2010 년에 남코 쪽 3D 판으로 발표 — 그 뒤 개발이 멈췄다는 말만 있고 나오지 않았다(소문으로 남은 게임)"}
  ],

  BOARDS: [
    {ko: "CPS-1", maker: "캡콤", y: 1988, re: /CPS-?1|CP\s?시스템\s?I\b|CPS1/i, memo: "스트리트 파이터 II 를 낳은 캡콤 기판 — 롬을 바꿔 끼우면 다른 게임"},
    {ko: "CPS-2", maker: "캡콤", y: 1993, re: /CPS-?2|CPS2/i, memo: "자살 배터리·QSound — 슈퍼 스트리트 파이터 II·알파·뱀파이어"},
    {ko: "CPS-3", maker: "캡콤", y: 1996, re: /CPS-?3|CPS3/i, memo: "CD-ROM 과 SIMM — 스트리트 파이터 III"},
    {ko: "ZN-1 · ZN-2", maker: "소니 · 캡콤", y: 1996, re: /\bZN-?[12]?\b/i, memo: "플레이스테이션 바탕 3D 기판 — 스트리트 파이터 EX"},
    {ko: "네오지오 MVS", maker: "SNK", y: 1990, re: /MVS/i, memo: "한 통에 여러 게임을 꽂는 카트리지 기판 — KOF·사무라이·아랑전설의 집"},
    {ko: "하이퍼 네오지오 64", maker: "SNK", y: 1997, re: /하이퍼\s?네오지오\s?64|Hyper\s?Neo.?Geo\s?64|HNG\s?64/i, memo: "SNK 의 3D 기판 — 사무라이 쇼다운 64·와일드 앰비션"},
    {ko: "아토미스웨이브", maker: "사미", y: 2003, re: /아토미스웨이브|Atomiswave/i, memo: "NAOMI 바탕 값싼 기판 — KOF 네오웨이브·XI·사무라이 쇼다운 VI"},
    {ko: "남코 System 11 · 12", maker: "남코", y: 1994, re: /System\s?1[12]\b/i, memo: "플레이스테이션 바탕 — 철권·철권 2·철권 3·태그"},
    {ko: "남코 System 246 · 256", maker: "남코", y: 2001, re: /System\s?2(46|56)\b/i, memo: "PS2 바탕 — 철권 4·철권 5"},
    {ko: "남코 System BB · 357 · ES", maker: "남코 · 반다이 남코", y: 2007, re: /System\s?(BB|357|ES\s?[13])\b|ES-?[13]\b/i, memo: "PS3 바탕에서 PC 바탕으로 — 철권 6·태그 2·7·8"},
    {ko: "세가 Model 1", maker: "세가", y: 1992, re: /Model\s?1\b|모델\s?1\b/i, memo: "세계 첫 3D 폴리곤 격투 버추어 파이터가 올라간 기판"},
    {ko: "세가 Model 2 · Model 3", maker: "세가", y: 1994, re: /Model\s?[23]\b|모델\s?[23]\b|Model\s?2A/i, memo: "텍스처를 입힌 버파 2, 그리고 버파 3"},
    {ko: "세가 NAOMI · NAOMI 2", maker: "세가", y: 1998, re: /NAOMI/i, memo: "드림캐스트 바탕 — 버파 4, 그리고 캡콤 vs. SNK"},
    {ko: "세가 린드버그 · RingEdge · ALLS", maker: "세가", y: 2006, re: /린드버그|Lindbergh|RingEdge|링엣지|ALLS/i, memo: "PC 바탕 기판 — 버추어 파이터 5 계열"},
    {ko: "타이토 Type X 계열", maker: "타이토", y: 2004, re: /Type\s?X|타입\s?X|NESiCA/i, memo: "PC 바탕 기판 — 스트리트 파이터 IV·KOF XII·XIII·사무라이 쇼다운 閃"}
  ],

  NEXT: [
    {ko: "용호의 권", en: "Art of Fighting", maker: "SNK", y: 1992},
    {ko: "월드 히어로즈", en: "World Heroes", maker: "ADK", y: 1992},
    {ko: "길티기어", en: "Guilty Gear", maker: "아크 시스템 웍스", y: 1998}
  ]
};
