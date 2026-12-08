// 블로그 원고 읽기 — dejour Post(core/draft.js · core/sub.js · core/flow.js)에서 그대로 옮겨 왔다.
// 화면(window.BlogDraft)과 시험(node test/blog-draft.test.js)이 같은 파일을 쓴다. 네이버 입력은 PC 도우미가 한다.
(function (root) {
  'use strict';
  const BS = String.fromCharCode(92);

  // 블로그별 설정 (dejour Post config.json · facts.json 값)
  const PROFILES = {
    brand: { key: 'brand', name: '브랜드 블로그', blogId: 'dejourwaxing', writerUrl: 'https://chatgpt.com/plugins/plugins_6af33db1fb048191ac023ef2d39a236c' },
    sub: { key: 'sub', name: '서브 블로그', blogId: 'nununanaonni', writerUrl: 'https://chatgpt.com/plugins/plugins_6af4077020dc819192fa3e2699d0bdb9' },
  };
  const FOOTER = [
    '대구왁싱전문 드쥬르 | 대구 {{서비스명}} 전문',
    '주소: 대구 수성구 용학로 25안길 21-2, 2층',
    '영업시간: 오전 10시~밤 12시 (연중무휴)',
    '주차: 건물 내 무료주차 가능',
    '전화문의: 010. 3472. 6399',
    '',
    '남녀 브라질리언왁싱', '임산부왁싱', '커플왁싱', '비키니왁싱', '웨딩왁싱', '바디왁싱', '페이스왁싱',
  ];

  function clean(raw) {
    let t = String(raw || '').replace(/\r\n/g, '\n');
    // 원고 전체가 코드 블록 하나에 담겨 온 경우에만 그 블록을 쓴다. 예시용 코드 블록이 끼어 있으면 ``` 표시만 지운다
    const fences = [...t.matchAll(/```[^\n]*\n([\s\S]*?)```/g)].map((m) => m[1]);
    let fenced = false;
    if (fences.length) {
      const longest = fences.sort((a, b) => b.length - a.length)[0];
      if (longest.trim().length >= t.trim().length * 0.7) { t = longest; fenced = true; }
      else t = t.replace(/^[ \t]*```[^\n]*$/gm, '');
    }
    // 복사 버튼이 붙이는 줄 끝 \ 와 \~ \# 같은 표시를 지운다
    t = t.split(BS + '\n').join('\n');
    for (const c of '~#=-[]>.()*_!|') t = t.split(BS + c).join(c);
    return { text: t.trim(), fenced };
  }

  const RULE = /^(-{3,}|\*{3,}|_{3,}|—{3,})$/;
  const strip = (s) => s.replace(/\*\*/g, '').trim();

  // 작가마다 다른 틀을 하나로: 첫 줄(또는 "제목: …", "# …") = 제목, 구분선 다음 줄·"## …"·앞뒤가 빈 번호 줄 = 소제목
  function soften(raw) {
    const src = clean(raw).text.split('\n');
    const out = [];
    let hasTitle = src.some((l) => /^제목\s*[:：]/.test(l.trim())), afterRule = false;
    for (const l of src) {
      const t = l.trim();
      if (RULE.test(t)) { afterRule = true; continue; }
      if (!t) { out.push(''); continue; }
      const m = t.match(/^(#{1,4})\s+(.+)$/);
      if (!hasTitle && !afterRule && (!m || m[1].length === 1) && !/^[>\[]/.test(t)) {
        const title = strip(m ? m[2] : t);
        if (title.length <= 80) { hasTitle = true; out.push('제목: ' + title); continue; }
      }
      if (m) { out.push('> ' + strip(m[2])); afterRule = false; continue; }
      if (afterRule) {
        afterRule = false;
        if (t.length <= 60 && !/^[>\[#]/.test(t)) { out.push('> ' + strip(t)); continue; }
      }
      out.push(l);
    }
    const blank = (j) => j < 0 || j >= out.length || !out[j].trim();
    return out.map((l, i) => {
      const t = l.trim();
      return /^\d{1,2}[.)]\s+\S/.test(t) && t.length <= 60 && !/\.$/.test(t) && blank(i - 1) && blank(i + 1) ? '> ' + strip(t) : l;
    }).join('\n');
  }

  function parseDraft(raw) {
    const { text, fenced } = clean(raw);
    const out = { fenced, title: '', service: '', mainKeyword: '', subKeywords: [], hashtags: [], items: [] };
    const bodyLines = [];
    for (const line of text.split('\n')) {
      const s = line.trim();
      let m;
      if (!out.title && (m = s.match(/^제목\s*[:：]\s*(.+)$/))) { out.title = m[1].trim(); continue; }
      if ((m = s.match(/^안내블록\s*서비스명\s*[:：]\s*(.*)$/))) { out.service = m[1].replace(/[()]/g, '').trim(); continue; }
      if ((m = s.match(/^메인\s*키워드\s*[:：]\s*(.*)$/))) { out.mainKeyword = m[1].trim(); continue; }
      if ((m = s.match(/^서브\s*키워드\s*[:：]\s*(.*)$/))) { out.subKeywords = m[1].split(/[,，、]/).map((x) => x.trim()).filter(Boolean); continue; }
      if (/^(#[^\s#]+\s*)+$/.test(s)) { out.hashtags.push(...s.match(/#[^\s#]+/g)); continue; }
      bodyLines.push(line);
    }
    let para = [];
    const flush = () => { if (para.length) { out.items.push({ type: 'p', text: para.join('\n') }); para = []; } };
    for (const line of bodyLines) {
      const s = line.trim();
      let m;
      if (!s) { flush(); continue; }
      if ((m = s.match(/^>\s*(.+)$/))) { flush(); out.items.push({ type: 'h', text: m[1].trim() }); continue; }
      if ((m = s.match(/^\[사진\s*(\d+)?\s*[:：]?\s*(.*)\]$/))) { flush(); out.items.push({ type: 'img', n: Number(m[1]) || 0, text: m[2].trim() }); continue; }
      para.push(s);
    }
    flush();
    out.bodyText = out.items.filter((i) => i.type !== 'img').map((i) => i.text).join('\n');
    out.checks = [...text.matchAll(/\(확인\s*필요\s*[:：]?\s*([^)]*)\)/g)].map((m) => m[1].trim());
    return out;
  }

  // 화면에 붙여 넣은 원고 읽기 (dejour Post checkJob과 같은 기준)
  function readDraft(raw) {
    if (!raw || raw.trim().length < 50) throw new Error('원고가 비어 있거나 너무 짧아요. 작가가 준 원고를 붙여 넣어 주세요');
    if (/^\s*(\[dejour Post |이 Notion 자료의 본문을 읽고)/.test(raw)) throw new Error('원고가 아니라 과제 글이 붙여졌어요. 작가가 준 원고를 복사해 주세요');
    const draft = parseDraft(soften(raw));
    const issues = [];
    if (!draft.title) issues.push({ level: 'error', text: '제목을 찾지 못했어요' });
    for (const c of draft.checks) issues.push({ level: 'warn', text: '확인 필요: ' + (c || '(내용 없음)') });
    if (!draft.items.some((i) => i.type === 'h')) issues.push({ level: 'info', text: '소제목을 찾지 못했어요 (그대로 저장은 돼요)' });
    if (!draft.hashtags.length) issues.push({ level: 'info', text: '해시태그 줄이 없어요' });
    const stats = {
      chars: draft.bodyText.replace(/\s/g, '').length,
      subtitles: draft.items.filter((i) => i.type === 'h').length,
      images: draft.items.filter((i) => i.type === 'img').length,
      hashtags: draft.hashtags.length,
    };
    return { draft, issues, stats, ok: !issues.some((i) => i.level === 'error') };
  }

  // 사진 N장을 원고의 [사진] 자리에 순서대로 붙이고, 남는 사진은 글 끝에 (dejour Post withPhotos 그대로)
  function withPhotos(draft, count) {
    if (!count) return draft;
    const d = JSON.parse(JSON.stringify(draft));
    let k = 0;
    d.items = d.items.map((it) => (it.type === 'img' && k < count ? Object.assign(it, { photo: k++ }) : it));
    while (k < count) d.items.push({ type: 'img', n: 0, text: '', photo: k++ });
    return d;
  }

  const imgLine = (it) => (it.photo !== undefined
    ? `[이미지 ${it.photo + 1}: ${(it.text || '사진').replace(/[\[\]]/g, '')}]`
    : `[사진 ${it.n || ''}${it.text ? ': ' + it.text : ''}]`.replace('[사진 :', '[사진:'));

  // 네이버에 넣을 본문. 브랜드: 원고 → 드쥬르 안내 블록 → 해시태그 / 서브: 소제목 위 구분선 + 굵은 인용구, 안내 블록 없음
  function naverBody(draft, profile) {
    const tags = draft.hashtags.join(' ');
    let parts;
    if (profile === 'sub') {
      parts = draft.items.map((it) => (it.type === 'h' ? '[구분선]\n\n> **' + it.text.replace(/\*/g, '') + '**' : it.type === 'img' ? imgLine(it) : it.text));
    } else {
      parts = draft.items.map((it) => (it.type === 'h' ? '> ' + it.text : it.type === 'img' ? imgLine(it) : it.text));
      parts.push(...FOOTER.map((l) => l.replace('{{서비스명}}', draft.service || '왁싱')).join('\n').split('\n\n'));
    }
    return parts.join('\n\n') + (tags ? '\n\n' + tags : '');
  }

  // ── 레퍼런스 키워드 구조와 과제 글 (dejour Post core/keywords.js · core/task.js 를 옮김) ──
  // 키워드는 기계로 세기만 한다 (뜻은 판단하지 않는다)
  const SERVICE = /(왁싱|제모)/;
  const BARE = /^(브라질리언|페이스|바디|남자|여자|남성|여성|임산부|커플|웨딩|수염|인중|눈썹|비키니|헤어라인|풀페이스|왁싱|제모)/;
  const JOSA = /(으로|에서|까지|부터|이라면|이라|입니다|이에요|예요|을|를|은|는|이|가|도|과|와|에|의|만|로)$/;
  const REGIONS = ['대구 수성구', '대구', '지산역', '수성못', '지산동'];
  const flat = (s) => String(s || '').replace(/\s/g, '');
  const count = (hay, needle) => (needle ? hay.split(needle).length - 1 : 0);

  function analyze(title, text, hashtags) {
    const fTitle = flat(title), fAll = flat(title + '\n' + text);
    const cand = new Set((hashtags || []).filter((t) => SERVICE.test(t)));
    for (const w of (title + '\n' + text).match(/[가-힣A-Za-z0-9]*(?:왁싱|제모)[가-힣]{0,2}/g) || []) {
      let k = w; for (let i = 0; i < 2; i++) k = k.replace(JOSA, '');
      if (k.length >= 3 && SERVICE.test(k)) cand.add(k);
    }
    cand.delete('왁싱'); cand.delete('제모');
    const rows = [...cand].map((k) => ({ keyword: k, count: count(fAll, flat(k)), inTitle: fTitle.includes(flat(k)), bare: BARE.test(k) }));
    const used = rows.filter((r) => r.count > 0).sort((a, b) => b.count - a.count || b.keyword.length - a.keyword.length);
    const pick = (list) => list.sort((a, b) => b.count - a.count || b.keyword.length - a.keyword.length)[0];
    const main = pick(used.filter((r) => r.inTitle && !r.bare)) || pick(used.filter((r) => !r.bare)) || pick(used.filter((r) => r.inTitle)) || used[0] || null;
    // 메인 안에 통째로 들어가는 짧은 변형(부천시청역왁싱 ⊂ 부천시청역왁싱샵)은 서브에서 뺀다
    const subs = used.filter((r) => r !== main && !(main && flat(main.keyword).includes(flat(r.keyword)) && r.count <= main.count));
    return { main, subs, tagOnly: rows.filter((r) => r.count === 0).map((r) => r.keyword), etc: (hashtags || []).filter((t) => !SERVICE.test(t)) };
  }
  // 타샵 메인 키워드의 지역 부분만 드쥬르 지역으로 바꾼 후보
  function suggest(mainKeyword, regions = REGIONS) {
    if (!mainKeyword) return [];
    const i = mainKeyword.search(/(브라질리언|페이스|바디|남자|여자|남성|여성|임산부|커플|웨딩|수염|인중|눈썹|비키니|왁싱|제모)/);
    const service = i > 0 ? mainKeyword.slice(i) : mainKeyword;
    return regions.map((r) => `${r}${service}`);
  }
  function describe(a) {
    const f = (r) => `${r.keyword} (${r.inTitle ? '제목 포함, ' : ''}${r.count}회)`;
    return [
      `메인: ${a.main ? f(a.main) : '찾지 못함'}`,
      `서브: ${a.subs.length ? a.subs.slice(0, 8).map(f).join(', ') : '없음'}`,
      `해시태그에만 있는 키워드: ${a.tagOnly.length ? a.tagOnly.join(', ') : '없음'}`,
    ].join('\n');
  }
  // 원문을 소제목·사진 위치가 보이게 글로 편다
  function renderBody(ref) {
    let n = 0;
    return ref.blocks.map((b) => {
      if (b.type === 'quote') return `\n> ${b.text}`;
      if (b.type === 'image') { const s = []; for (let i = 0; i < b.count; i++) s.push(`[사진 ${++n}]`); return s.join(' '); }
      if (b.type === 'text') return b.text;
      return '';
    }).filter(Boolean).join('\n');
  }
  // 과제 글 (브랜드 전용 작가 입력 규격)
  function buildTask(ref, opt) {
    opt = opt || {};
    const a = analyze(ref.title, ref.text, ref.hashtags);
    const subtitles = ref.subtitles.length ? ref.subtitles.map((s, i) => (/^\d+\s*[.)]/.test(s) ? s : `(${i + 1}) ${s}`)).join(' / ') : '(소제목 표시 없음)';
    const lines = [
      '[dejour Post 과제]',
      '탭: 브랜드 블로그',
      `목표 키워드: ${opt.keyword ? opt.keyword : '(비어 있음 — 아래 키워드 구조를 보고 드쥬르의 메인·서브 키워드를 직접 정해 주세요)'}`,
      `독자 유형: ${opt.reader || ''}`,
      `대표원장 메모: ${opt.memo || ''}`,
      '',
      '[레퍼런스]',
      `노션 최종본 URL: ${ref.source === 'notion' ? ref.url : '(없음 — 아래 원문이 기준)'}`,
      `원본 URL: ${ref.source === 'notion' ? (ref.originUrl || '') : ref.url}`,
      `제목: ${ref.title}`,
      `원문 글자 수: ${ref.chars} (공백 제외)`,
      `소제목 및 순서: ${subtitles}`,
      `사진 개수·위치: ${ref.imageCount}장 (${ref.imagePositions || '위치 정보 없음'})`,
      `해시태그 개수: ${ref.hashtags.length}`,
      '',
      '[레퍼런스 키워드 구조] (프로그램이 기계로 센 값입니다. 뜻은 판단하지 않았습니다)',
      describe(a),
      '',
      '[출력 끝 표식]',
      '원고 코드 블록 맨 끝에 다음 세 줄을 적어 주세요. 프로그램이 읽기만 하고 본문에는 넣지 않습니다.',
      '안내블록 서비스명: (대구 OOO 전문의 OOO)',
      '메인 키워드: (1개)',
      '서브 키워드: (쉼표로 구분)',
      '',
      '[레퍼런스 원문]',
      renderBody(ref),
    ];
    return { text: lines.join('\n'), keywords: a };
  }

  const api = { PROFILES, REGIONS, clean, soften, parseDraft, readDraft, naverBody, withPhotos, analyze, suggest, describe, renderBody, buildTask };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BlogDraft = api;
})(typeof window !== 'undefined' ? window : globalThis);
