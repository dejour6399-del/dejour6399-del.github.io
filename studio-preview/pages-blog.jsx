// 블로그 원고 → 네이버 임시저장 (dejour Post를 스튜디오로 합친 화면). 원고 읽기는 blog-draft.js.
// 작가 열기 · 원고 붙여 넣기 · 미리 보기 · 임시저장 요청(노션 주문표에 "대기" 한 줄 → 대구PC 도우미가 네이버에 넣음).

function BlogWriter() {
  const { bp } = useApp();
  const mobile = bp === 'mobile';
  const [who, setWho] = useState('brand');
  const [raw, setRaw] = useState('');
  const [read, setRead] = useState(null);
  const [err, setErr] = useState('');
  const P = BlogDraft.PROFILES[who];

  const doRead = (text) => {
    setErr(''); setRead(null);
    try { setRead(BlogDraft.readDraft(text)); } catch (e) { setErr(e.message); }
  };
  const paste = async () => {
    try {
      const t = await navigator.clipboard.readText();
      setRaw(t); doRead(t);
    } catch (e) { setErr('복사한 원고를 가져오지 못했어요. 칸을 길게 눌러 직접 붙여 넣어 주세요.'); }
  };
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const [photos, setPhotos] = useState([]); // { file, url }
  const [usedRef, setUsedRef] = useState(''); // 과제로 쓴 레퍼런스 주소 → 주문에 같이 적어 두면 임시저장 뒤 "완료"로 바뀐다
  const reset = () => { setRaw(''); setRead(null); setErr(''); photos.forEach((p) => URL.revokeObjectURL(p.url)); setPhotos([]); setUsedRef(''); };
  const addPhotos = (files) => setPhotos((cur) => cur.concat([...files].filter((f) => /^image\/(jpeg|png|webp|heic|heif)$/.test(f.type) || /\.(jpe?g|png|webp|heic)$/i.test(f.name)).map((file) => ({ file, url: URL.createObjectURL(file) }))).slice(0, 20));
  const movePhoto = (i) => setPhotos((cur) => { const n = cur.slice(); [n[i - 1], n[i]] = [n[i], n[i - 1]]; return n; });
  const dropPhoto = (i) => setPhotos((cur) => { URL.revokeObjectURL(cur[i].url); return cur.filter((_, j) => j !== i); });
  const ERRS = { not_shared: '스튜디오 열쇠가 노션 "dejour Post 작업 기록"에 연결돼 있지 않아요', locked: '스튜디오 로그인이 풀렸어요. 새로고침해 주세요', no_token: '스튜디오에 노션 열쇠가 없어요', empty: '원고가 너무 짧아요', too_long: '원고가 너무 길어요 (6만 자까지)' };
  // 노션 주문표에 "대기" 한 줄을 넣는다. 네이버 임시저장은 대구PC 도우미가 한다
  const order = async () => {
    setBusy(true); setErr(''); setDone(null);
    try {
      // 사진은 한 장씩 가로 1600px JPEG로 줄여 노션 파일로 먼저 올린다 (순서 = 넣는 순서)
      const ids = [];
      for (let i = 0; i < photos.length; i++) {
        setDone({ title: `사진 올리는 중 ${i + 1}/${photos.length}` });
        const blob = await shrink(photos[i].file);
        const r = await fetch('/api/blog/photo', { method: 'POST', headers: { 'content-type': 'image/jpeg' }, body: blob });
        const p = await r.json().catch(() => ({}));
        if (!r.ok || !p.ok) throw new Error(`사진 ${i + 1}을 올리지 못했어요 (${p.error || r.status})`);
        ids.push(p.id);
      }
      setDone(null);
      const r = await fetch('/api/blog/request', { method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ profile: who, raw, title: read.draft.title, notes: read.issues.map((i) => i.text), photos: ids, ref: who === 'brand' ? usedRef : '' }) });
      const p = await r.json().catch(() => ({}));
      if (!r.ok || !p.ok) throw new Error(ERRS[p.error] || '주문을 넣지 못했어요 (' + (p.error || r.status) + ')');
      setDone({ title: (read.draft.title || '(제목 없음)') + (ids.length ? ` · 사진 ${ids.length}장` : ''), url: p.url });
      reset();
    } catch (e) { setErr(e.message); setDone(null); }
    setBusy(false);
  };
  const tone = { error: 'rose', warn: 'amber', info: 'neutral' };

  return (
    <Card title="✍️ 원고 → 네이버 임시저장" sub={`${P.name} · blog.naver.com/${P.blogId}`}
      actions={<Seg items={[{ value: 'brand', label: '브랜드' }, { value: 'sub', label: '서브' }]} value={who} onChange={(v) => { setWho(v); reset(); }} />}>
      <div style={{ display: 'grid', gap: 18 }}>
        {who === 'brand' ? <BlogRefTask P={P} mobile={mobile} onUse={setUsedRef} /> : (
          <div>
            <div className="dj-label">1 · 작가 열기</div>
            <a className="dj-btn dj-btn--primary dj-btn--md" href={P.writerUrl} target="_blank" rel="noopener noreferrer"><Icon n="PenTool" s={16} /><span>{P.name} 작가 열기</span></a>
            <p className="dj-muted" style={{ fontSize: 12, margin: '6px 0 0' }}>작가 창에 노션 링크를 넣고 원고를 받아 복사해 주세요.</p>
          </div>
        )}

        <div>
          <div className="dj-label">2 · 원고 붙여 넣기</div>
          <textarea className="dj-textarea" rows={mobile ? 8 : 10} value={raw} placeholder="작가가 준 원고를 여기에 붙여 넣어 주세요"
            onChange={(e) => { setRaw(e.target.value); setRead(null); setErr(''); }} />
          <div className="dj-row" style={{ gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
            <Btn kind="primary" icon="FileCheck" onClick={() => doRead(raw)} disabled={!raw.trim()}>원고 읽기</Btn>
            <Btn kind="outline" icon="ClipboardPaste" onClick={paste}>복사한 원고 가져오기</Btn>
            <Btn kind="ghost" icon="RotateCcw" onClick={reset}>새 글 쓰기</Btn>
          </div>
          {err && <div style={{ marginTop: 8 }}><Badge tone="rose">⚠️ {err}</Badge></div>}
        </div>

        {read && <BlogPreview read={read} who={who} tone={tone} />}

        <div>
          <div className="dj-label">3 · 사진 (선택, 최대 20장)</div>
          <label className="dj-btn dj-btn--outline dj-btn--md" style={{ cursor: 'pointer' }}>
            <Icon n="ImagePlus" s={16} /><span>사진 고르기</span>
            <input type="file" accept="image/*" multiple hidden onChange={(e) => { addPhotos(e.target.files); e.target.value = ''; }} />
          </label>
          {photos.length > 0 && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
              {photos.map((p, i) => (
                <div key={p.url} style={{ position: 'relative', width: 84 }}>
                  <img src={p.url} alt="" style={{ width: 84, height: 84, objectFit: 'cover', borderRadius: 8, display: 'block' }} />
                  <div className="dj-row" style={{ gap: 2, justifyContent: 'space-between', fontSize: 12 }}>
                    <span className="dj-muted">{i + 1}</span>
                    <span>{i > 0 && <button type="button" onClick={() => movePhoto(i)} title="앞으로">↑</button>}<button type="button" onClick={() => dropPhoto(i)} title="빼기">✕</button></span>
                  </div>
                </div>
              ))}
            </div>
          )}
          <p className="dj-muted" style={{ fontSize: 12, margin: '6px 0 0' }}>원고의 [사진] 자리에 순서대로 들어가고, 남는 사진은 글 끝에 들어가요. 자리 옮기기는 네이버에서 해 주세요. GIF는 네이버에 직접 올려 주세요.</p>
        </div>

        <div>
          <div className="dj-label">4 · 네이버에 임시저장</div>
          <Btn kind="primary" icon="Send" disabled={!read || busy} title={read ? '' : '먼저 원고를 읽어 주세요'} onClick={order}>{busy ? '주문 넣는 중…' : '임시저장 요청'}</Btn>
          {done && <div style={{ marginTop: 8 }}><Badge tone="green">{done.url ? '✅ 주문을 넣었어요 · ' : '⏳ '}{done.title}</Badge> {done.url && <a href={done.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12 }}>노션에서 보기</a>}</div>}
          <p className="dj-muted" style={{ fontSize: 12, margin: '6px 0 0' }}>요청하면 노션 "dejour Post 작업 기록"에 대기로 올라가고, 대구PC 도우미가 1분 안에 네이버에 임시저장해요.</p>
        </div>
      </div>
    </Card>
  );
}

function BlogPreview({ read, who, tone }) {
  const { draft, issues, stats } = read;
  return (
    <div style={{ display: 'grid', gap: 10 }}>
      <div className="dj-label">미리 보기</div>
      <b style={{ fontSize: 17 }}>{draft.title || '(제목 없음)'}</b>
      <div className="dj-row" style={{ gap: 6, flexWrap: 'wrap' }}>
        <Badge>{stats.chars.toLocaleString('ko-KR')}자 (공백 제외)</Badge>
        <Badge>소제목 {stats.subtitles}</Badge>
        <Badge>사진 자리 {stats.images}</Badge>
        <Badge>해시태그 {stats.hashtags}</Badge>
        {who === 'brand' && <Badge>안내 블록: {draft.service || '왁싱'}</Badge>}
      </div>
      {issues.map((it, i) => <Badge key={i} tone={tone[it.level]} style={{ justifySelf: 'start' }}>{it.text}</Badge>)}
      <div className="dj-textarea" style={{ whiteSpace: 'pre-wrap', maxHeight: 420, overflow: 'auto', background: 'var(--surface-2)' }}>
        {draft.items.map((it, i) => it.type === 'h'
          ? <div key={i} style={{ fontWeight: 700, margin: '14px 0 6px', borderTop: who === 'sub' ? '1px solid var(--line)' : 'none', paddingTop: who === 'sub' ? 10 : 0 }}>“{it.text}”</div>
          : it.type === 'img'
            ? <div key={i} className="dj-muted" style={{ margin: '8px 0' }}>🖼️ 사진 {it.n || ''}{it.text ? ' · ' + it.text : ''}</div>
            : <p key={i} style={{ margin: '0 0 10px' }}>{it.text}</p>)}
        {draft.hashtags.length > 0 && <p className="dj-muted" style={{ marginTop: 10 }}>{draft.hashtags.join(' ')}</p>}
      </div>
    </div>
  );
}

// 드쥬르왁싱 블로그 글 = 노션 레퍼런스 DB의 D.Blog 보기 (자료구분 = 드쥬르). 읽기만 한다.
const DBLOG_VIEW = 'https://app.notion.com/p/414327150f2f81a3a254e70c42582ae4?v=414327150f2f813f9294000c201781b6';
function DBlogBoard() {
  const { bp } = useApp();
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    let on = true;
    fetch('/api/office/view?view=' + encodeURIComponent(DBLOG_VIEW)).then(async (r) => {
      const p = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(p.error || r.status);
      if (on) setRows(p.results || []);
    }).catch((e) => { if (on) setErr('노션 D.Blog를 불러오지 못했어요 (' + e.message + ')'); });
    return () => { on = false; };
  }, []);
  const day = (s) => (s ? Number(s.slice(5, 7)) + '월 ' + Number(s.slice(8, 10)) + '일' : '');
  return (
    <section>
      <div className="dj-row" style={{ justifyContent: 'space-between', gap: 12, marginBottom: 6 }}>
        <h3 style={{ margin: 0, fontSize: '1.15em', fontWeight: 700 }}>드쥬르왁싱 <span className="dj-muted" style={{ fontSize: 12, fontWeight: 400 }}>노션 D.Blog{rows ? ` · ${rows.length}편` : ''}</span></h3>
        <a className="dj-btn dj-btn--outline dj-btn--sm" href={DBLOG_VIEW} target="_blank" rel="noopener noreferrer"><Icon n="ExternalLink" s={14} /><span>노션에서 열기</span></a>
      </div>
      {err && <Badge tone="rose">{err}</Badge>}
      {!err && !rows && <p className="dj-muted">불러오는 중…</p>}
      {rows && !rows.length && <Empty text="D.Blog에 글이 없어요" />}
      {rows && rows.length > 0 && (
        <div style={{ display: 'grid', gap: 8 }}>
          {rows.map((r) => (
            <div key={r.url} className="dj-card" style={{ padding: '12px 14px', display: 'grid', gap: 4 }}>
              <a href={r.url} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 600, color: 'inherit', textDecoration: 'none' }}>{r.콘텐츠 || '(제목 없음)'}</a>
              <div className="dj-row" style={{ gap: 8, flexWrap: 'wrap', fontSize: 12 }}>
                {r['date:수집일:start'] && <span className="dj-muted">{day(r['date:수집일:start'])}</span>}
                {r.상태 && <Badge>{r.상태}</Badge>}
                {r['userDefined:URL'] && <a href={r['userDefined:URL']} target="_blank" rel="noopener noreferrer">블로그 글 보기</a>}
                {bp !== 'mobile' && r.키워드 && <span className="dj-muted">{r.키워드}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

// 사진 줄이기: 가로 1600px보다 크면 줄이고 JPEG로 (노션 무료 파일 5MB 제한, 도우미도 1600으로 넣음)
async function shrink(file) {
  const bmp = await createImageBitmap(file);
  const s = Math.min(1, 1600 / bmp.width);
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return await new Promise((ok, bad) => c.toBlob((b) => (b ? ok(b) : bad(new Error('사진을 줄이지 못했어요'))), 'image/jpeg', 0.9));
}

// 브랜드 블로그 1단계: 레퍼런스 넣기 → 키워드 구조 보기 → 과제 복사하고 작가 열기 (dejour Post 첫 화면을 다시 넣음)
// 레퍼런스는 링크를 넣거나, 노션 레퍼런스 DB의 "브랜드블로그" 보기(자료구분 = 브랜드)에서 골라 불러온다
const BRAND_REF_VIEW = 'https://app.notion.com/p/414327150f2f81a3a254e70c42582ae4?v=414327150f2f81298963000c985c0e2a';
function BlogRefTask({ P, mobile, onUse }) {
  const [link, setLink] = useState('');
  const [kw, setKw] = useState('');
  const [reader, setReader] = useState('');
  const [memo, setMemo] = useState('');
  const [ref, setRef] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [copied, setCopied] = useState('');
  const keys = ref ? BlogDraft.analyze(ref.title, ref.text, ref.hashtags) : null;
  const ideas = keys && keys.main ? BlogDraft.suggest(keys.main.keyword) : BlogDraft.REGIONS.map((r) => r + '왁싱샵');
  const [list, setList] = useState(null); // 브랜드블로그 보기 목록 (불러오기)
  const [q, setQ] = useState('');
  const openList = async () => {
    if (list) { setList(null); return; }
    setErr(''); setList('loading');
    try {
      const rows = [];
      let cursor = '';
      for (let i = 0; i < 5; i++) { // 최대 500편
        const r = await fetch('/api/office/view?view=' + encodeURIComponent(BRAND_REF_VIEW) + (cursor ? '&cursor=' + encodeURIComponent(cursor) : ''));
        const p = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error('브랜드 블로그 목록을 불러오지 못했어요 (' + (p.error || r.status) + ')');
        rows.push(...(p.results || []));
        if (!p.has_more) break;
        cursor = p.next_cursor;
      }
      setList(rows);
    } catch (e) { setErr(e.message); setList(null); }
  };
  const pick = (row) => { setList(null); setQ(''); setLink(row.url); readRef(row.url); };
  const readRef = async (given) => {
    const target = typeof given === 'string' ? given : link.trim();
    setBusy(true); setErr(''); setRef(null); setCopied('');
    try {
      const r = await fetch('/api/blog/ref?link=' + encodeURIComponent(target));
      const p = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(p.message || (p.error === 'not_shared' ? '스튜디오 열쇠가 이 노션 페이지에 연결돼 있지 않아요' : '이 링크는 읽지 못했어요 (' + (p.error || r.status) + ')'));
      setRef(p);
    } catch (e) { setErr(e.message); }
    setBusy(false);
  };
  // 과제를 복사한 다음 작가 창을 연다 (복사가 막히면 아래 칸에서 직접 복사)
  const go = async () => {
    const text = BlogDraft.buildTask(ref, { keyword: kw.trim(), reader: reader.trim(), memo: memo.trim() }).text;
    try { await navigator.clipboard.writeText(text); setCopied('ok'); } catch (e) { setCopied(text); }
    window.open(P.writerUrl, '_blank', 'noopener');
    onUse(ref.source === 'notion' ? ref.url : ref.url.replace('://m.blog', '://blog'));
    // 노션 레퍼런스면 상태를 "분석중"으로 (실패해도 과제 쓰기는 막지 않는다)
    if (ref.source === 'notion') {
      fetch('/api/blog/ref/use', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: ref.url }) })
        .then((r) => r.json()).then((p) => setUsedNote(p.ok ? '레퍼런스 상태: ' + p.status : '레퍼런스 상태를 바꾸지 못했어요 (' + (p.error || '') + ')'))
        .catch(() => setUsedNote('레퍼런스 상태를 바꾸지 못했어요'));
    }
  };
  const [usedNote, setUsedNote] = useState('');
  const row = (k, v) => <div className="dj-row" style={{ justifyContent: 'space-between', gap: 12, padding: '4px 0', borderBottom: '1px dashed var(--line)' }}><span className="dj-muted">{k}</span><b style={{ textAlign: 'right' }}>{v}</b></div>;
  const kwText = (r) => `${r.keyword} ${r.count}번`;
  return (
    <div style={{ display: 'grid', gap: 10 }}>
      <div className="dj-label">1 · 레퍼런스 넣기 → 과제 만들기</div>
      <input className="dj-input" value={link} placeholder="레퍼런스 링크 (네이버 블로그 글 또는 레퍼런스 DB 노션 페이지)" onChange={(e) => { setLink(e.target.value); setRef(null); }} />
      <div className="dj-row" style={{ gap: 8, flexWrap: 'wrap' }}>
        <Btn kind="outline" icon="FolderOpen" onClick={openList}>{list ? '목록 닫기' : '브랜드 블로그에서 불러오기'}</Btn>
        <Btn kind="primary" icon="Search" disabled={!link.trim() || busy} onClick={readRef}>{busy ? '읽는 중…' : '레퍼런스 읽기'}</Btn>
        <a className="dj-btn dj-btn--ghost dj-btn--md" href={P.writerUrl} target="_blank" rel="noopener noreferrer"><Icon n="PenTool" s={16} /><span>작가만 열기</span></a>
      </div>
      {list === 'loading' && <p className="dj-muted" style={{ margin: 0 }}>브랜드 블로그 목록을 불러오는 중…</p>}
      {Array.isArray(list) && (
        <div className="dj-card" style={{ padding: 10, display: 'grid', gap: 8 }}>
          <input className="dj-input" value={q} placeholder={`제목으로 찾기 (쓸 수 있는 글 ${list.filter((r) => r.상태 !== '완료').length}편 · 완료는 빼고 보여요)`} onChange={(e) => setQ(e.target.value)} />
          <div style={{ maxHeight: 320, overflow: 'auto', display: 'grid', gap: 2 }}>
            {list.filter((r) => r.상태 !== '완료' && (!q.trim() || String(r.콘텐츠 || '').toLowerCase().includes(q.trim().toLowerCase()))).slice(0, 200).map((r) => (
              <button key={r.url} type="button" onClick={() => pick(r)} style={{ textAlign: 'left', border: 0, background: 'transparent', padding: '8px 6px', borderBottom: '1px solid var(--line)', cursor: 'pointer', font: 'inherit', color: 'inherit' }}>
                <b style={{ fontWeight: 600 }}>{r.콘텐츠 || '(제목 없음)'}</b>
                <span className="dj-muted" style={{ fontSize: 12, marginLeft: 8 }}>{(r['date:수집일:start'] || '').slice(5, 10).replace('-', '/')}{r.상태 ? ' · ' + r.상태 : ''}</span>
              </button>
            ))}
            {!list.length && <Empty text="브랜드 블로그 보기에 글이 없어요" />}
          </div>
        </div>
      )}
      {err && <div><Badge tone="rose">⚠️ {err}</Badge></div>}
      {ref && (
        <div className="dj-card" style={{ padding: '10px 14px', fontSize: 13 }}>
          {row('레퍼런스', ref.title)}
          {row('글자 수', ref.chars.toLocaleString('ko-KR') + '자')}
          {row('소제목', ref.subtitles.length + '개')}
          {row('사진', ref.imageCount + '장')}
          {row('해시태그', ref.hashtags.length + '개')}
          {row('타샵 메인 키워드', keys.main ? `${keys.main.keyword}${keys.main.inTitle ? ' · 제목 있음' : ''} · ${keys.main.count}번` : '찾지 못함')}
          {row('타샵 서브 키워드', keys.subs.length ? keys.subs.slice(0, 6).map(kwText).join(', ') : '없음')}
          {keys.tagOnly.length > 0 && row('해시태그에만', keys.tagOnly.join(', '))}
        </div>
      )}
      <div>
        <div className="dj-muted" style={{ fontSize: 12, marginBottom: 4 }}>목표 키워드 (비워도 돼요 — 비우면 작가가 정해요)</div>
        <input className="dj-input" value={kw} placeholder="예: 대구 수성구왁싱샵" onChange={(e) => setKw(e.target.value)} />
        <div className="dj-row" style={{ gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
          {ideas.map((s) => <button key={s} type="button" className="dj-chip" onClick={() => setKw(s)} style={{ border: 0, borderRadius: 999, padding: '4px 10px', background: 'var(--surface-2)', cursor: 'pointer' }}>{s}</button>)}
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : '1fr 1fr', gap: 8 }}>
        <input className="dj-input" value={reader} placeholder="독자 유형 (선택) 예: 첫 왁싱 고객" onChange={(e) => setReader(e.target.value)} />
        <input className="dj-input" value={memo} placeholder="대표원장 메모 (선택)" onChange={(e) => setMemo(e.target.value)} />
      </div>
      <Btn kind="primary" icon="ClipboardCopy" disabled={!ref} title={ref ? '' : '먼저 레퍼런스를 읽어 주세요'} onClick={go}>과제 복사하고 작가 열기</Btn>
      {copied === 'ok' && <Badge tone="green">✓ 과제를 복사했어요. 열린 작가 창에서 붙여 넣기(Ctrl+V) → Enter 해 주세요</Badge>}
      {usedNote && <span className="dj-muted" style={{ fontSize: 12 }}>{usedNote} · 이 원고를 임시저장하면 "완료"로 바뀌어요</span>}
      {copied && copied !== 'ok' && (
        <div>
          <Badge tone="amber">복사가 막혔어요. 아래 과제를 길게 눌러 복사해 주세요</Badge>
          <textarea className="dj-textarea" rows={6} readOnly value={copied} style={{ marginTop: 6 }} />
        </div>
      )}
    </div>
  );
}
