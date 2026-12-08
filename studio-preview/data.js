// 드쥬르 콘텐츠 스튜디오 — 샘플 데이터 (실제 DB 연결 전 목업)
window.DJ_DATA = (function () {
  const PLATFORMS = [
    { id: 'ig', name: '인스타그램', short: 'IG', color: 'oklch(0.62 0.12 10)' },
    { id: 'yt', name: '유튜브 쇼츠', short: 'YT', color: 'oklch(0.62 0.12 35)' },
    { id: 'tt', name: '틱톡', short: 'TT', color: 'oklch(0.62 0.12 200)' },
    { id: 'th', name: '스레드', short: 'TH', color: 'oklch(0.55 0.02 260)' },
    { id: 'nb', name: '네이버 블로그', short: 'NB', color: 'oklch(0.62 0.12 150)' },
  ];

  const STATUS = {
    collected: { label: '수집완료', tone: 'neutral' },
    waiting: { label: '분석대기', tone: 'amber' },
    analyzing: { label: '분석중', tone: 'blue' },
    producing: { label: '제작중', tone: 'violet' },
    review: { label: '검수대기', tone: 'rose' },
    done: { label: '완료', tone: 'green' },
  };

  const REFS = [
    { id: 'r01', title: 'Brazilian wax: 5 things nobody tells you', ko: '브라질리언 왁싱 전 아무도 말해주지 않는 5가지', account: '@waxroom.studio', platform: 'ig', country: 'US', date: '2026-11-12', views: 1284000, likes: 86200, comments: 2140, saves: 14800, er: 8.1, status: 'waiting', keyword: '브라질리언', duration: 31 },
    { id: 'r02', title: '첫 왁싱 통증 줄이는 3단계 루틴', ko: '첫 왁싱 통증 줄이는 3단계 루틴', account: '@seoul_waxlab', platform: 'ig', country: 'KR', date: '2026-11-12', views: 412000, likes: 23800, comments: 910, saves: 6120, er: 7.5, status: 'analyzing', keyword: '통증관리', duration: 24 },
    { id: 'r03', title: 'Hard wax vs soft wax — which one?', ko: '하드왁스 vs 소프트왁스, 무엇이 맞을까', account: '@thewaxedit', platform: 'yt', country: 'UK', date: '2026-11-11', views: 2310000, likes: 104000, comments: 3820, saves: 9100, er: 5.0, status: 'producing', keyword: '왁스비교', duration: 45 },
    { id: 'r04', title: '인그로운 헤어 홈케어, 이것만 기억하세요', ko: '인그로운 헤어 홈케어, 이것만 기억하세요', account: '@skin.daily.kr', platform: 'tt', country: 'KR', date: '2026-11-11', views: 688000, likes: 41200, comments: 1530, saves: 8800, er: 7.5, status: 'review', keyword: '인그로운', duration: 28 },
    { id: 'r05', title: 'POV: your esthetician explains aftercare', ko: 'POV: 관리사가 알려주는 왁싱 후 관리', account: '@glowwax.co', platform: 'tt', country: 'US', date: '2026-11-10', views: 3420000, likes: 291000, comments: 6400, saves: 40200, er: 9.9, status: 'done', keyword: '애프터케어', duration: 19 },
    { id: 'r06', title: '왁싱 전날 하면 안 되는 행동 4가지', ko: '왁싱 전날 하면 안 되는 행동 4가지', account: '@waxing_note', platform: 'th', country: 'KR', date: '2026-11-10', views: 95400, likes: 4100, comments: 380, saves: 1220, er: 6.0, status: 'collected', keyword: '왁싱준비', duration: 0 },
    { id: 'r07', title: 'Sugaring in Tokyo: a full session', ko: '도쿄 슈가링 풀 세션 브이로그', account: '@sugar.tokyo', platform: 'yt', country: 'JP', date: '2026-11-09', views: 870000, likes: 38500, comments: 1210, saves: 5400, er: 5.2, status: 'waiting', keyword: '슈가링', duration: 58 },
    { id: 'r08', title: '수성구 왁싱샵 고르는 체크리스트', ko: '수성구 왁싱샵 고르는 체크리스트', account: '드쥬르 블로그', platform: 'nb', country: 'KR', date: '2026-11-09', views: 12800, likes: 410, comments: 64, saves: 0, er: 3.7, status: 'done', keyword: '샵선택', duration: 0 },
    { id: 'r09', title: 'Why your wax keeps breaking (fix)', ko: '왁스가 자꾸 끊기는 이유와 해결법', account: '@prowax.academy', platform: 'ig', country: 'US', date: '2026-11-08', views: 541000, likes: 30900, comments: 1750, saves: 11200, er: 8.1, status: 'producing', keyword: '왁스테크닉', duration: 36 },
    { id: 'r10', title: '남성 왁싱, 어디까지 해봤니?', ko: '남성 왁싱, 어디까지 해봤니?', account: '@mens.grooming.kr', platform: 'ig', country: 'KR', date: '2026-11-08', views: 228000, likes: 9800, comments: 1020, saves: 2400, er: 5.8, status: 'collected', keyword: '남성왁싱', duration: 22 },
    { id: 'r11', title: 'Ingrown hair: dermatologist reacts', ko: '피부과 전문의가 본 인그로운 헤어', account: '@derm.reacts', platform: 'tt', country: 'US', date: '2026-11-07', views: 1910000, likes: 132000, comments: 4890, saves: 22100, er: 8.3, status: 'review', keyword: '인그로운', duration: 41 },
    { id: 'r12', title: '왁싱 주기, 몇 주가 가장 좋을까', ko: '왁싱 주기, 몇 주가 가장 좋을까', account: '@dejour.wax', platform: 'yt', country: 'KR', date: '2026-11-06', views: 64200, likes: 2900, comments: 210, saves: 880, er: 6.2, status: 'done', keyword: '왁싱주기', duration: 33 },
  ];

  const CREATORS = [
    { id: 'c1', handle: '@waxroom.studio', name: 'Waxroom Studio', country: 'US', platform: 'ig', followers: 482000, collected: 64, lastRun: '오늘 09:00', active: true, keywords: ['brazilian', 'aftercare', 'pain'], minViews: 100000 },
    { id: 'c2', handle: '@thewaxedit', name: 'The Wax Edit', country: 'UK', platform: 'yt', followers: 1210000, collected: 41, lastRun: '오늘 09:00', active: true, keywords: ['hard wax', 'technique'], minViews: 300000 },
    { id: 'c3', handle: '@glowwax.co', name: 'Glow Wax Co.', country: 'US', platform: 'tt', followers: 2040000, collected: 88, lastRun: '어제 21:00', active: true, keywords: ['POV', 'aftercare', 'ingrown'], minViews: 500000 },
    { id: 'c4', handle: '@sugar.tokyo', name: 'Sugar Tokyo', country: 'JP', platform: 'yt', followers: 318000, collected: 22, lastRun: '어제 21:00', active: false, keywords: ['sugaring'], minViews: 50000 },
    { id: 'c5', handle: '@prowax.academy', name: 'ProWax Academy', country: 'US', platform: 'ig', followers: 156000, collected: 37, lastRun: '11.10 09:00', active: true, keywords: ['education', 'technique'], minViews: 50000 },
    { id: 'c6', handle: '@derm.reacts', name: 'Derm Reacts', country: 'US', platform: 'tt', followers: 3800000, collected: 15, lastRun: '11.09 09:00', active: true, keywords: ['ingrown', 'skin'], minViews: 1000000 },
  ];

  const ACTIVITY = [
    { who: '박수정', what: '캐러셀 "인그로운 홈케어" 검수 요청', when: '12분 전', type: 'review' },
    { who: '자동 수집', what: '해외 크리에이터 6개 계정에서 18건 수집', when: '1시간 전', type: 'collect' },
    { who: '김지은', what: '릴스 "Hard wax vs soft wax" 번역 대본 수정', when: '2시간 전', type: 'edit' },
    { who: 'URL 분석', what: 'tiktok.com/@glowwax.co 분석 완료', when: '3시간 전', type: 'analysis' },
    { who: '박수정', what: '블로그 "왁싱 주기" 발행', when: '어제 18:20', type: 'publish' },
    { who: '자동 수집', what: '인스타그램 키워드 #브라질리언왁싱 24건 수집', when: '어제 09:00', type: 'collect' },
  ];

  const REEL = {
    id: 'r01', title: 'Brazilian wax: 5 things nobody tells you', account: '@waxroom.studio', duration: 31,
    segments: [
      { s: 0, e: 3, type: 'hook', scene: '클로즈업 · 관리사 정면', en: "Nobody tells you this before your first Brazilian.", ko: '첫 브라질리언 전에 아무도 이 얘기를 안 해줘요.' },
      { s: 3, e: 7, type: 'body', scene: '텍스트 오버레이 · #1', en: "One: let it grow to about a quarter inch.", ko: '첫째, 털 길이는 약 0.5cm 정도로 길러주세요.' },
      { s: 7, e: 12, type: 'body', scene: '제품 컷 · 스크럽', en: "Two: exfoliate two days before, not the same day.", ko: '둘째, 각질 제거는 당일이 아니라 이틀 전에 하세요.' },
      { s: 12, e: 17, type: 'body', scene: '시술실 와이드', en: "Three: skip caffeine — it makes your skin more sensitive.", ko: '셋째, 카페인은 피하세요. 피부가 더 예민해져요.' },
      { s: 17, e: 22, type: 'body', scene: '손 클로즈업 · 하드왁스', en: "Four: hard wax hurts way less on sensitive areas.", ko: '넷째, 민감 부위엔 하드왁스가 훨씬 덜 아파요.' },
      { s: 22, e: 27, type: 'body', scene: '애프터케어 제품', en: "Five: no tight jeans or gym for 24 hours.", ko: '다섯째, 24시간 동안 꽉 끼는 옷과 운동은 피하세요.' },
      { s: 27, e: 31, type: 'cta', scene: '관리사 정면 · 자막', en: "Save this for your appointment — and book with us.", ko: '예약 전에 저장해두고, 저희에게 예약하세요.' },
    ],
    hook: { score: 92, pattern: '금기·비밀 공개형', first: '0~3초', reasons: ['"Nobody tells you" — 정보 결핍 자극', '첫 프레임에 관리사 얼굴 정면 노출', '자막이 0.4초 만에 등장해 무음 시청자 확보'] },
    cta: { type: '저장 + 예약 유도', position: '27~31초', strength: 78, notes: ['저장 유도 → 알고리즘 신호 강화', '예약 CTA가 마지막 2초에 몰려 있어 이탈 시 노출 손실', '드쥬르 적용 시: 프로필 링크 + 카카오 예약 안내로 변경 권장'] },
  };

  const CAROUSEL = [
    { n: 1, kind: '표지', title: '첫 브라질리언 전,\n아무도 말해주지 않는 5가지', body: '대구왁싱전문 드쥬르가 알려드려요' },
    { n: 2, kind: '본문', title: '01. 털 길이는 0.5cm', body: '너무 짧으면 왁스가 잡지 못하고, 너무 길면 통증이 커져요. 면도 후 2~3주가 적당합니다.' },
    { n: 3, kind: '본문', title: '02. 각질 제거는 이틀 전', body: '당일 스크럽은 피부를 예민하게 만들어요. 48시간 전 부드럽게 정리해주세요.' },
    { n: 4, kind: '본문', title: '03. 카페인은 잠시 쉬기', body: '카페인은 피부 민감도를 높여요. 시술 당일 커피는 시술 후로 미뤄주세요.' },
    { n: 5, kind: '본문', title: '04. 민감 부위엔 하드왁스', body: '드쥬르는 노더블딥 원칙과 저자극 하드왁스로 통증을 최소화합니다.' },
    { n: 6, kind: '본문', title: '05. 24시간은 휴식', body: '꽉 끼는 옷, 사우나, 격한 운동은 하루 동안 피해주세요.' },
    { n: 7, kind: 'CTA', title: '첫 방문이라면\n드쥬르 5단계 케어로', body: '소독 · 클렌징 · 소프트닝 · 노더블딥 · 보습\n프로필 링크에서 예약하세요' },
  ];

  const BLOG = [
    { id: 'b1', title: '왁싱 주기, 몇 주가 가장 좋을까?', keyword: '왁싱 주기', status: 'done', seo: 92, date: '2026-11-11', views: 1840 },
    { id: 'b2', title: '수성구 왁싱샵 고르는 체크리스트 7', keyword: '수성구 왁싱', status: 'done', seo: 88, date: '2026-11-08', views: 3210 },
    { id: 'b3', title: '인그로운 헤어, 홈케어로 해결될까?', keyword: '인그로운 헤어', status: 'review', seo: 81, date: '2026-11-14', views: 0 },
    { id: 'b4', title: '브라질리언 왁싱 첫 방문 가이드', keyword: '브라질리언 왁싱', status: 'producing', seo: 64, date: '2026-11-18', views: 0 },
    { id: 'b5', title: '하드왁스와 소프트왁스 차이', keyword: '하드왁스', status: 'waiting', seo: 0, date: '—', views: 0 },
  ];

  // 영일크레인 블로그 (예시 데이터 — 실제 원고로 교체 예정)
  const BLOG_YI = [
    { id: 'y1', title: '크레인 임대 전 꼭 확인할 5가지', keyword: '크레인 임대', status: 'done', seo: 90, date: '2026-11-10', views: 1260 },
    { id: 'y2', title: '25톤 vs 50톤 크레인, 현장별 선택 기준', keyword: '크레인 톤수', status: 'done', seo: 86, date: '2026-11-06', views: 2045 },
    { id: 'y3', title: '카고크레인 작업 전 안전 점검 체크리스트', keyword: '카고크레인', status: 'review', seo: 79, date: '2026-11-15', views: 0 },
    { id: 'y4', title: '크레인 작업 견적, 무엇으로 결정될까?', keyword: '크레인 견적', status: 'producing', seo: 62, date: '2026-11-19', views: 0 },
    { id: 'y5', title: '고소작업차와 크레인 차이', keyword: '고소작업차', status: 'waiting', seo: 0, date: '—', views: 0 },
  ];

  const NOTION = [
    { title: '브랜드 가이드 · 톤앤매너', type: '문서', updated: '11.10', owner: '박수정' },
    { title: '릴스 대본 템플릿 모음', type: '데이터베이스', updated: '11.09', owner: '김지은' },
    { title: '5단계 왁싱 프로세스 설명 자료', type: '문서', updated: '11.02', owner: '박수정' },
    { title: '캐러셀 디자인 규칙', type: '문서', updated: '10.28', owner: '김지은' },
    { title: '1stwaxing 제품 소개 원고', type: '데이터베이스', updated: '10.21', owner: '박수정' },
    { title: '해외 레퍼런스 번역 용어집', type: '문서', updated: '10.15', owner: '김지은' },
  ];

  const NOTIFS = [
    { t: '검수 요청 2건이 도착했어요', d: '캐러셀 · 인그로운 홈케어 외 1건', when: '12분 전', unread: true },
    { t: '자동 수집 완료', d: '해외 크리에이터 18건 신규', when: '1시간 전', unread: true },
    { t: 'URL 분석 완료', d: '@glowwax.co · POV aftercare', when: '3시간 전', unread: false },
  ];

  const fmt = (n) => {
    if (n >= 10000) return (n / 10000).toFixed(n >= 100000 ? 0 : 1).replace(/\.0$/, '') + '만';
    return n.toLocaleString('ko-KR');
  };

  return { PLATFORMS, STATUS, REFS, CREATORS, ACTIVITY, REEL, CAROUSEL, BLOG, BLOG_YI, NOTION, NOTIFS, fmt };
})();


