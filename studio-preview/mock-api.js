// 검수용 프리뷰 전용 샘플(더미) API 모의 계층.
// 실제 노션·CRM·구글시트·드라이브에는 단 한 번도 연결하지 않는다.
(function () {
  const realFetch = window.fetch.bind(window);
  const okJson = (body, status = 200) =>
    Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8' } }));

  const today = () => new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
  const ym = () => today().slice(0, 7);
  let seq = 100;
  const fakeUrl = (prefix) => 'https://example.invalid/preview/' + prefix + '-' + (++seq);

  // ── 100% 샘플(더미) 데이터 저장소 (브라우저 메모리 안에서 등록·완료·삭제 실시간 동작) ──
  const STORE = {
    ylField: [
      { url: fakeUrl('field'), '현재 단계': '소재', '현장명': '[샘플] 완도 항구 어선 크레인 양중 작업', '현장지역': '완도읍 항구', 'date:작업일:start': ym() + '-07' },
      { url: fakeUrl('field'), '현재 단계': '원고', '현장명': '[샘플] 신지면 신축 창고 철골 인양', '현장지역': '완도군 신지면', 'date:작업일:start': ym() + '-05' },
      { url: fakeUrl('field'), '현재 단계': '임시저장', '현장명': '[샘플] 해남 태양광 구조물 설치 지원', '현장지역': '해남군 송지면', 'date:작업일:start': ym() + '-02' },
    ],
    ylInfo: [
      { url: fakeUrl('info'), 'AI 처리상태': '["원고완료"]', '주제': '[샘플] 25톤 vs 50톤 크레인 현장별 선택 기준', '번호': 12, '완료': '__NO__', 'date:완료일:start': '' },
      { url: fakeUrl('info'), 'AI 처리상태': '["검토"]', '주제': '[샘플] 카고크레인 작업 전 안전 점검 체크리스트', '번호': 11, '완료': '__NO__', 'date:완료일:start': '' },
      { url: fakeUrl('info'), 'AI 처리상태': '["원고중"]', '주제': '[샘플] 도서 지역 크레인 배편·도선료 확인 방법', '번호': 10, '완료': '__NO__', 'date:완료일:start': '' },
      { url: fakeUrl('info'), 'AI 처리상태': '["저장완료"]', '주제': '[샘플] 크레인 임대 견적 결정 요소 4가지', '번호': 9, '완료': '__YES__', 'date:완료일:start': ym() + '-03' },
    ],
    ylSales: [
      { url: fakeUrl('sales'), '작업명': '[샘플] 어선 인양 작업', 'date:작업일:start': ym() + '-08', '매출': 450000, '세금계산서': '__YES__', '유입': '["고정거래처"]' },
      { url: fakeUrl('sales'), '작업명': '[샘플] 신축 자재 양중', 'date:작업일:start': ym() + '-06', '매출': 650000, '세금계산서': '__YES__', '유입': '["네이버"]' },
      { url: fakeUrl('sales'), '작업명': '[샘플] 컨테이너 이동', 'date:작업일:start': ym() + '-04', '매출': 500000, '세금계산서': '__NO__', '유입': '["소개"]' },
      { url: fakeUrl('sales'), '작업명': '[샘플] 지붕 판넬 작업', 'date:작업일:start': ym() + '-03', '매출': 900000, '세금계산서': '__YES__', '유입': '["네이버"]' },
      { url: fakeUrl('sales'), '작업명': '[샘플] 선박 장비 교체', 'date:작업일:start': ym() + '-01', '매출': 700000, '세금계산서': '__NO__', '유입': '["고정거래처"]' },
    ],
    ylTodo: [
      { url: fakeUrl('yltodo'), '메모': '[샘플] 소안도 배시간·도선료 확인', '내용': '첫배 07:00 기준 운임 메모', '완료': '__NO__', '작성일': ym() + '-08T09:00:00Z' },
      { url: fakeUrl('yltodo'), '메모': '[샘플] 현장 작업 사진 3장 업로드', '내용': '블로그 초안용 전후 사진', '완료': '__NO__', '작성일': ym() + '-07T14:00:00Z' },
      { url: fakeUrl('yltodo'), '메모': '[샘플] 월간 장비 점검표 정리', '내용': '', '완료': '__NO__', '작성일': ym() + '-05T11:00:00Z' },
    ],
    ylPlan: [
      { url: fakeUrl('ylplan'), '항목': '[샘플] 소안도 승강장 설치 (첫배 7시)', 'date:날짜:start': ym() + '-10', 'date:최종날짜:start': '', '상태': '예정' },
      { url: fakeUrl('ylplan'), '항목': '[샘플] 크레인 정기 검사 안내', 'date:날짜:start': ym() + '-15', 'date:최종날짜:start': ym() + '-25', '상태': '예정' },
      { url: fakeUrl('ylplan'), '항목': '[샘플] 완도항 어선 장비 교체 예약', 'date:날짜:start': ym() + '-18', 'date:최종날짜:start': '', '상태': '예정' },
      { url: fakeUrl('ylplan'), '항목': '[샘플] 크레인 엔진오일 교환', 'date:날짜:start': ym() + '-04', 'date:최종날짜:start': '', '상태': '완료' },
      { url: fakeUrl('ylplan'), '항목': '[샘플] 사업장 단말기 신규 점검', 'date:날짜:start': ym() + '-02', 'date:최종날짜:start': '', '상태': '완료' },
    ],
    todo: [
      { url: fakeUrl('todo'), '메모': '[샘플] 12월 브라질리언 프로모션 배너 검수', '내용': '인스타 피드·스토리 2종', '완료': '__NO__', '작성일': ym() + '-08T08:00:00Z' },
      { url: fakeUrl('todo'), '메모': '[샘플] 블로그 키워드 주간 순위 확인', '내용': '수성구·대구 메인 키워드', '완료': '__NO__', '작성일': ym() + '-07T10:00:00Z' },
    ],
    plan: [
      { url: fakeUrl('plan'), '항목': '[샘플] 위생 교육 수료 갱신', 'date:날짜:start': ym() + '-12', 'date:마감일:start': ym() + '-20', '상태': '예정' },
      { url: fakeUrl('plan'), '항목': '[샘플] 겨울 시즌 촬영 미팅', 'date:날짜:start': ym() + '-16', 'date:마감일:start': '', '상태': '예정' },
    ],
    sub: [
      { url: fakeUrl('sub'), '항목': '[샘플] 디자인 툴 구독', '선택': '구독', '구독 상태': '결제 중', '금액': 18000, 'date:종료일:start': ym() + '-20', 'date:가입일:start': '2026-01-20' },
      { url: fakeUrl('sub'), '항목': '[샘플] AI 워크스페이스', '선택': '구독', '구독 상태': '결제 중', '금액': 29000, 'date:종료일:start': ym() + '-25', 'date:가입일:start': '2026-03-25' },
    ],
    fixed: [
      { url: fakeUrl('fixed'), '항목': '[샘플] 매장 임대료', '선택': 'SHOP', '상태 ': '진행 중', '금액': 1200000, 'date:가입일:start': '2026-01-01' },
      { url: fakeUrl('fixed'), '항목': '[샘플] 매장 통신·인터넷', '선택': '통신비', '상태 ': '진행 중', '금액': 45000, 'date:가입일:start': '2026-01-05' },
    ],
    work: [
      { url: fakeUrl('work'), ' Task': '[샘플] 크레인 페이지 UI 검수 및 완료 일정 카드 확인', '상태': '["중요","진행중"]', '분야': '완도영일크레인', '작업 AI': '안티그래비티', '작업일': ym() + '-08', '핵심 정리': '예정/완료 일정 2단 분리 및 반응형 검수용 샘플 항목' },
      { url: fakeUrl('work'), ' Task': '[샘플] 드쥬르 겨울 애프터케어 캐러셀 제작', '상태': '["진행중"]', '분야': '드쥬르왁싱', '작업 AI': '설탕이', '작업일': ym() + '-07', '핵심 정리': '7장 구성 카드뉴스 초안 작성 완료' },
      { url: fakeUrl('work'), ' Task': '[샘플] 주간 키워드 리서치 자동화 점검', '상태': '["대기"]', '분야': 'AI·자동화 설정', '작업 AI': '소금이', '작업일': ym() + '-06', '핵심 정리': '샘플 업무 대기 항목' },
      { url: fakeUrl('work'), ' Task': '[샘플] 브랜드 블로그 문체 기준 정리', '상태': '["완료"]', '분야': '블로그', '작업 AI': '설탕이', '작업일': ym() + '-04', '핵심 정리': '샘플 완료 업무 항목' },
    ],
    refs: [
      { url: fakeUrl('ref'), '콘텐츠': '[샘플] 첫 브라질리언 왁싱 전 꼭 알면 좋은 5가지', '키워드': '수성구왁싱 (브)', '자료구분': '브랜드', '상태': '수집', 'date:수집일:start': ym() + '-08', 'userDefined:URL': 'https://example.invalid/ref-1' },
      { url: fakeUrl('ref'), '콘텐츠': '[샘플] 인그로운 헤어 홈케어 3단계 가이드', '키워드': '대구왁싱 (체)', '자료구분': '체험단', '상태': '분석중', 'date:수집일:start': ym() + '-06', 'userDefined:URL': 'https://example.invalid/ref-2' },
      { url: fakeUrl('ref'), '콘텐츠': '[샘플] 겨울철 피부 진정 애프터케어 루틴', '키워드': '드쥬르왁싱', '자료구분': '드쥬르', '상태': '완료', 'date:수집일:start': ym() + '-03', 'userDefined:URL': 'https://example.invalid/ref-3' },
    ],
    approvals: [
      { id: 'ap-1', url: fakeUrl('ap'), title: '[샘플] 12월 브라질리언 첫 방문 가이드 블로그 원고', state: '결재 대기', who: '설탕이', channel: '블로그', step: '원고 검수', result: 'SEO 키워드 4종 반영, 모바일 줄바꿈 적용 완료', review: '문체 톤 적합', note: '', decided: '', created: ym() + '-08T01:00:00Z' },
      { id: 'ap-2', url: fakeUrl('ap'), title: '[샘플] 영일크레인 겨울 현장 안전수칙 릴스 대본', state: '결재 대기', who: '소금이', channel: '릴스', step: '대본 검수', result: '30초 훅-본문-CTA 3단 구조 초안', review: '자막 길이 적정', note: '', decided: '', created: ym() + '-07T06:00:00Z' },
      { id: 'ap-3', url: fakeUrl('ap'), title: '[샘플] 애프터케어 7장 캐러셀 시안', state: '승인', who: '설탕이', channel: '캐러셀', step: '최종 승인', result: '파스텔 핑크 템플릿 적용 완료', review: '통과', note: '좋아요, 바로 발행 진행', decided: ym() + '-05', created: ym() + '-05T03:00:00Z' },
    ],
    sugarChat: [
      { id: 'sc-1', created: ym() + '-08T02:00:00Z', kind: 'me', text: '[샘플] 오늘 예약 체크보드 정리 부탁해요.', state: '완료' },
      { id: 'sc-2', created: ym() + '-08T02:02:00Z', kind: 'reply', text: '[샘플] 네 원장님! 샘플 예약 3건과 예상 매출 합계를 정리해 두었습니다.', state: '완료' },
    ],
  };

  const VIEW_MAP = {
    '132d4f225ded4d3aa754261beeb0361a': () => STORE.ylField,
    'd6182c7569734db4b4899beeb63f58f5': () => STORE.ylInfo,
    '3f0327150f2f80f49ee2000cfc132727': () => STORE.ylSales,
    'e83bad5b6ea4421eab7a70ac64602c24': () => STORE.ylTodo,
    '3f0327150f2f803db27f000c35056261': () => STORE.ylPlan,
    '632ae39796b14304a05698ecff29f5e4': () => STORE.todo.filter((x) => x['완료'] !== '__YES__'),
    'fae9750804ad442d9380fdc157563a0d': () => STORE.plan.filter((x) => x['상태'] === '예정'),
    '400327150f2f81ffb675000c71246bdb': () => STORE.sub,
    '195327150f2f8059ba20000c4833cb98': () => STORE.fixed,
    '3fe327150f2f81b39157000cad2b14f1': () => STORE.work.filter((x) => !x['상태'].includes('완료')),
    '41d327150f2f80adb3c9000c131aa048': () => STORE.work.filter((x) => x['상태'].includes('중요')),
    '2b030d27f08c4e5b91e2d812fa1f3535': () => STORE.work.filter((x) => x['상태'].includes('완료')),
    '3fe327150f2f809db1e7000c2b51f31f': () => STORE.work,
    '3fe327150f2f803bbc1c000c84d22cd9': () => STORE.work,
    '402327150f2f813f948f000cc4d0a1cb': () => STORE.work,
    '414327150f2f81298963000c985c0e2a': () => STORE.refs.filter((x) => x['자료구분'] === '브랜드'),
    '414327150f2f8135815d000cda3f79b3': () => STORE.refs.filter((x) => x['자료구분'] === '체험단'),
    '414327150f2f813f9294000c201781b6': () => STORE.refs.filter((x) => x['자료구분'] === '드쥬르'),
    '414327150f2f8060802d000c7cc02a2f': () => STORE.refs.filter((x) => x['상태'] === '완료'),
    '414327150f2f81a3a254e70c42580001': () => STORE.refs,
  };

  function handleOfficeWrite(path, body) {
    if (path === 'office/ylplan/add') {
      const row = { url: fakeUrl('ylplan'), '항목': String(body.title || '').trim(), 'date:날짜:start': String(body.date || today()), 'date:최종날짜:start': String(body.due || ''), '상태': '예정' };
      STORE.ylPlan.push(row);
      return okJson({ ok: true, id: row.url, url: row.url, row });
    }
    if (path === 'office/ylplan/done') {
      STORE.ylPlan = STORE.ylPlan.map((x) => (x.url === body.id ? { ...x, '상태': '완료' } : x));
      return okJson({ ok: true });
    }
    if (path === 'office/ylplan/undo') {
      STORE.ylPlan = STORE.ylPlan.map((x) => (x.url === body.id ? { ...x, '상태': '예정' } : x));
      return okJson({ ok: true });
    }
    if (path === 'office/ylplan/delete') {
      STORE.ylPlan = STORE.ylPlan.filter((x) => x.url !== body.id);
      return okJson({ ok: true });
    }
    if (path === 'office/yltodo/add') {
      const t = String(body.text || '').trim();
      const i = t.indexOf('\n');
      const row = { url: fakeUrl('yltodo'), '메모': i < 0 ? t : t.slice(0, i), '내용': i < 0 ? '' : t.slice(i + 1).trim(), '완료': '__NO__', '작성일': new Date().toISOString() };
      STORE.ylTodo.unshift(row);
      return okJson({ ok: true, id: row.url, url: row.url, row });
    }
    if (path === 'office/yltodo/done' || path === 'office/yltodo/delete') {
      STORE.ylTodo = STORE.ylTodo.filter((x) => x.url !== body.id);
      return okJson({ ok: true });
    }
    if (path === 'office/todo/add') {
      const t = String(body.text || '').trim();
      const i = t.indexOf('\n');
      const row = { url: fakeUrl('todo'), '메모': i < 0 ? t : t.slice(0, i), '내용': i < 0 ? '' : t.slice(i + 1).trim(), '완료': '__NO__', '작성일': new Date().toISOString() };
      STORE.todo.unshift(row);
      return okJson({ ok: true, id: row.url, url: row.url, row });
    }
    if (path === 'office/todo/done' || path === 'office/todo/delete') {
      STORE.todo = STORE.todo.filter((x) => x.url !== body.id);
      return okJson({ ok: true });
    }
    if (path === 'office/plan/add') {
      const row = { url: fakeUrl('plan'), '항목': String(body.title || '').trim(), 'date:날짜:start': String(body.date || today()), '상태': '예정' };
      STORE.plan.push(row);
      return okJson({ ok: true, id: row.url, url: row.url, row });
    }
    if (path === 'office/plan/done' || path === 'office/plan/delete') {
      STORE.plan = STORE.plan.filter((x) => x.url !== body.id);
      return okJson({ ok: true });
    }
    return okJson({ ok: true, url: '' });
  }

  window.fetch = function (input, init) {
    const raw = typeof input === 'string' ? input : (input && input.url) || '';
    let u;
    try { u = new URL(raw, window.location.origin); } catch (e) { return realFetch(input, init); }
    if (!u.pathname.startsWith('/api/')) return realFetch(input, init);

    const method = ((init && init.method) || 'GET').toUpperCase();
    const path = u.pathname.replace(/^\/api\/?/, '');
    let body = {};
    if (init && typeof init.body === 'string') { try { body = JSON.parse(init.body); } catch (e) {} }

    if (path === 'health') return okJson({ ok: true, notion: true, preview: true });
    if (path === 'office/role') return okJson({ ok: true, role: 'owner', preview: true });
    if (path === 'office/view') {
      const m = String(u.searchParams.get('view') || '').match(/[?&]v=([0-9a-f]{32})/i);
      const fn = m && VIEW_MAP[m[1].toLowerCase()];
      return okJson({ results: fn ? fn() : [], has_more: false, next_cursor: null });
    }
    if (path === 'office/yl-page' || path === 'brain/node') {
      return okJson({
        id: 'preview-doc', title: '[샘플] 검수용 미리보기 문서', url: '', lastEdited: new Date().toISOString(), more: false,
        blocks: [{ type: 'paragraph', text: '검수용 프리뷰 모드입니다. 실제 고객·노션 원본 대신 샘플 내용을 표시합니다.' }],
      });
    }
    if (method === 'POST' && path.startsWith('office/')) return handleOfficeWrite(path, body);
    if (path === 'approve/list') return okJson({ items: STORE.approvals });
    if (path === 'approve/decide') {
      STORE.approvals = STORE.approvals.map((a) => (a.id === body.id ? { ...a, state: body.state || '승인', note: body.note || a.note, decided: today() } : a));
      return okJson({ ok: true });
    }
    if (path === 'blog/list') return okJson({ results: STORE.refs.map((r) => ({ url: r.url, '컨텐츠': r['콘텐츠'], '키워드': r['키워드'], 'date:수집일:start': r['date:수집일:start'], ' 상태': r['상태'] })), has_more: false, next_cursor: null });
    if (path === 'crm') {
      const t = today();
      return okJson({
        ok: true,
        today: t,
        todaySum: 240000,
        monthSum: 3850000,
        monthCount: 28,
        reservations: [
          { id: 'r1', date: t, time: '11:00', name: '김샘플', service: '브라질리언 왁싱 (샘플)', price: 90000, status: '예약확정', memo: '민감성 피부 샘플 메모' },
          { id: 'r2', date: t, time: '14:30', name: '이테스트', service: '페이스 풀 왁싱 (샘플)', price: 80000, status: '예약확정', memo: '재방문 고객 샘플' },
          { id: 'r3', date: t, time: '17:00', name: '박체험', service: '바디 왁싱 (샘플)', price: 70000, status: '예약확정', memo: '' },
        ],
        sales: [
          { date: t, name: '김샘플', service: '브라질리언 왁싱', amount: 90000, method: '카드' },
          { date: t, name: '이테스트', service: '페이스 풀 왁싱', amount: 80000, method: '이체' },
        ],
      });
    }
    if (path === 'sugar/chat' && method === 'GET') return okJson({ ok: true, items: STORE.sugarChat });
    if (path === 'sugar/chat' && method === 'POST') {
      const msg = { id: 'sc-' + (++seq), created: new Date().toISOString(), kind: 'me', text: String(body.text || ''), state: '대기' };
      STORE.sugarChat.push(msg);
      return okJson({ ok: true, id: msg.id, url: '' });
    }
    if (path === 'sugar/order' && method === 'POST') return okJson({ ok: true, url: '' });
    if (path === 'brain/graph') {
      return okJson({
        schemaVersion: 2, generatedAt: new Date().toISOString(),
        sources: [{ source: 'notion', key: 'work', title: '업무 관리(샘플)', status: 'ok', count: 3 }],
        nodes: [
          { id: 'notion:db:sample', source: 'notion', type: 'database', anchor: true, title: '드쥬르 세컨드 브레인(샘플)', business: 'common' },
          { id: 'notion:page:s1', source: 'notion', type: 'work', cluster: 'work', title: '[샘플] 크레인 페이지 UI 검수', domain: '완도영일크레인', business: 'yl' },
          { id: 'notion:page:s2', source: 'notion', type: 'document', cluster: 'ref', title: '[샘플] 겨울 애프터케어 가이드', domain: '드쥬르왁싱', business: 'dejour' },
        ],
        edges: [
          { id: 'e1', from: 'notion:db:sample', to: 'notion:page:s1', kind: 'contains', evidence: { source: 'notion', type: 'parent', ref: 'sample' } },
          { id: 'e2', from: 'notion:db:sample', to: 'notion:page:s2', kind: 'contains', evidence: { source: 'notion', type: 'parent', ref: 'sample' } },
        ],
        index: { available: true, docs: 3, generatedAt: new Date().toISOString() },
        mappings: { available: true, count: 0 },
      });
    }
    if (path === 'brain/search') return okJson({ indexed: true, total: 0, results: [] });
    if (path === 'brain/mappings') return okJson({ available: true, mappings: [] });
    return okJson({ ok: true });
  };
})();
