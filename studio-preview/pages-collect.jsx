// ── 수집 · 분석: SNS 레퍼런스 수집 / 해외 크리에이터 / URL 직접 분석 ──

function RefDetail({ r, onClose }) {
  const { go, toastMsg } = useApp();
  if (!r) return null;
  return (
    <div>
      <div style={{ display: 'flex', gap: 16, marginBottom: 18 }}>
        <Thumb w={112} h={150} label={r.duration ? `영상 · ${r.duration}초` : '이미지/텍스트'} />
        <div style={{ minWidth: 0 }}>
          <div className="dj-row" style={{ marginBottom: 8 }}><PlatformTag id={r.platform} full /><StatusBadge status={r.status} /></div>
          <h4 style={{ fontSize: '1.07em', fontWeight: 650, lineHeight: 1.4 }}>{r.ko}</h4>
          {r.title !== r.ko && <p className="dj-muted" style={{ fontSize: '0.857em', marginTop: 4 }}>{r.title}</p>}
          <a className="dj-row" style={{ marginTop: 10, color: 'var(--accent)', fontSize: '0.893em', textDecoration: 'none', gap: 4 }} href="#" onClick={(e) => e.preventDefault()}>
            <Icon n="ExternalLink" s={13} />원본 링크 열기
          </a>
        </div>
      </div>
      <div className="dj-metrics">
        <div><small>조회수</small><b>{DJ_DATA.fmt(r.views)}</b></div>
        <div><small>좋아요</small><b>{DJ_DATA.fmt(r.likes)}</b></div>
        <div><small>댓글</small><b>{DJ_DATA.fmt(r.comments)}</b></div>
        <div><small>저장</small><b>{DJ_DATA.fmt(r.saves)}</b></div>
      </div>
      <div className="dj-section-title">수집 정보</div>
      <dl className="dj-kv">
        <dt>계정</dt><dd>{r.account} · {r.country}</dd>
        <dt>수집일</dt><dd className="dj-num">{r.date}</dd>
        <dt>키워드</dt><dd><Badge tone="accent">{r.keyword}</Badge></dd>
        <dt>참여율</dt><dd className="dj-row"><b className="dj-num">{r.er}%</b><Bar v={r.er} max={12} /></dd>
        <dt>수집 경로</dt><dd>{r.country === 'KR' ? '키워드 자동 수집' : '해외 크리에이터 추적'}</dd>
      </dl>
      <div className="dj-section-title">메모</div>
      <textarea className="dj-textarea" rows={3} defaultValue={r.id === 'r01' ? '후킹 문장 구조 참고. 드쥬르 5단계 프로세스로 바꿔서 캐러셀화 예정.' : ''} placeholder="팀원과 공유할 메모를 남기세요" />
      <div className="dj-section-title">다음 작업</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <Btn kind="outline" icon="Clapperboard" onClick={() => { onClose(); go('reels'); }}>릴스 분석</Btn>
        <Btn kind="outline" icon="GalleryHorizontalEnd" onClick={() => { onClose(); go('carousel'); }}>캐러셀 제작</Btn>
        <Btn kind="outline" icon="PenLine" onClick={() => { onClose(); go('blog'); }}>블로그 초안</Btn>
        <Btn kind="outline" icon="BookmarkPlus" onClick={() => toastMsg('노션 자료실에 저장했습니다')}>노션에 저장</Btn>
      </div>
    </div>
  );
}

const SORTS = [{ v: 'date', l: '최신 수집순' }, { v: 'views', l: '조회수 높은순' }, { v: 'er', l: '참여율 높은순' }, { v: 'saves', l: '저장 많은순' }];

function RefsPage() {
  const { bp, refId, openRef, toastMsg } = useApp();
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('all');
  const [range, setRange] = useState('7d');
  const [sort, setSort] = useState('date');
  const [sel, setSel] = useState([]);
  const [view, setView] = useState('table');
  const mobile = bp === 'mobile';
  const rows = useMemo(() => {
    let r = DJ_DATA.REFS.filter((x) => (tab === 'all' || x.platform === tab) && (status === 'all' || x.status === status));
    if (q) r = r.filter((x) => (x.ko + x.title + x.account + x.keyword).toLowerCase().includes(q.toLowerCase()));
    r = [...r].sort((a, b) => sort === 'date' ? b.date.localeCompare(a.date) : b[sort] - a[sort]);
    return r;
  }, [tab, q, status, sort]);
  const count = (p) => DJ_DATA.REFS.filter((x) => p === 'all' || x.platform === p).length;
  const tabs = [{ value: 'all', label: '전체', count: count('all') }, ...DJ_DATA.PLATFORMS.map((p) => ({ value: p.id, label: p.name, count: count(p.id) }))];
  const statusOpts = [{ v: 'all', l: '전체' }, ...Object.entries(DJ_DATA.STATUS).map(([k, v]) => ({ v: k, l: v.label }))];
  const cur = DJ_DATA.REFS.find((r) => r.id === refId);
  const toggle = (id) => setSel(sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id]);
  const allOn = rows.length > 0 && rows.every((r) => sel.includes(r.id));
  const SortTh = ({ k, children }) => (
    <th className={`r is-sortable ${sort === k ? 'is-sorted' : ''}`} onClick={() => setSort(k)}>
      <span className="dj-row" style={{ justifyContent: 'flex-end', gap: 3 }}>{children}{sort === k && <Icon n="ArrowDown" s={12} />}</span>
    </th>
  );
  return (
    <div className="dj-page">
      <PageHead title="SNS 레퍼런스 수집" desc={mobile ? null : '키워드·계정 기반으로 자동 수집된 콘텐츠를 검토하고 분석 대기열로 보냅니다'}
        actions={<>
          {!mobile && <Btn kind="outline" icon="SlidersHorizontal">수집 규칙</Btn>}
          <Btn kind="primary" icon="Plus" style={mobile ? { flex: 1 } : null} onClick={() => toastMsg('수동 추가 창은 다음 단계에서 설계됩니다')}>레퍼런스 추가</Btn>
          {mobile && <Btn kind="outline" icon="RefreshCw" onClick={() => toastMsg('수집을 시작했습니다')} />}
        </>} />
      <Tabs items={tabs} value={tab} onChange={setTab} />
      <div className="dj-toolbar">
        <SearchInput value={q} onChange={setQ} placeholder="제목, 계정, 키워드" style={{ flex: mobile ? '1 1 100%' : '0 1 280px' }} />
        <DateRange value={range} onChange={setRange} />
        <Select label="상태" value={status} options={statusOpts} onChange={setStatus} />
        {!mobile && <Select icon="ArrowUpDown" value={sort} options={SORTS} onChange={setSort} />}
        {!mobile && <span style={{ marginLeft: 'auto' }} className="dj-muted dj-num">{rows.length}건</span>}
        {!mobile && <Seg items={[{ value: 'table', label: '목록' }, { value: 'grid', label: '갤러리' }]} value={view} onChange={setView} />}
      </div>
      {mobile ? (
        <div className="dj-mlist">
          {rows.map((r) => (
            <button key={r.id} className="dj-mitem" onClick={() => openRef(r.id)}>
              <Thumb w={64} h={86} label={r.duration ? `${r.duration}s` : ''} />
              <div className="dj-mitem__main">
                <div className="dj-row" style={{ justifyContent: 'space-between', marginBottom: 4 }}><PlatformTag id={r.platform} /><StatusBadge status={r.status} /></div>
                <div className="dj-mitem__title">{r.ko}</div>
                <div className="dj-mitem__meta"><span>{r.account}</span></div>
                <div className="dj-mitem__meta" style={{ color: 'var(--ink-2)' }}>
                  <span className="dj-row" style={{ gap: 3 }}><Icon n="Eye" s={12} /><span className="dj-num">{DJ_DATA.fmt(r.views)}</span></span>
                  <span className="dj-row" style={{ gap: 3 }}><Icon n="Heart" s={12} /><span className="dj-num">{DJ_DATA.fmt(r.likes)}</span></span>
                  <span className="dj-num dj-muted" style={{ marginLeft: 'auto' }}>{r.date.slice(5).replace('-', '.')}</span>
                </div>
              </div>
            </button>
          ))}
          {!rows.length && <Empty text="조건에 맞는 레퍼런스가 없습니다" />}
        </div>
      ) : view === 'table' ? (
        <div className="dj-tablewrap" style={{ overflowX: 'auto' }}>
          <table className="dj-table">
            <thead><tr>
              <th style={{ width: 40 }}><input type="checkbox" className="dj-check" checked={allOn} onChange={() => setSel(allOn ? [] : rows.map((r) => r.id))} /></th>
              <th>콘텐츠</th><th>플랫폼</th>
              <SortTh k="views">조회수</SortTh>
              {bp === 'desktop' && <th className="r">좋아요</th>}
              {bp === 'desktop' && <SortTh k="saves">저장</SortTh>}
              <SortTh k="er">참여율</SortTh>
              <th>수집일</th><th>상태</th><th style={{ width: 44 }} />
            </tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className={sel.includes(r.id) || refId === r.id ? 'is-selected' : ''} onClick={() => openRef(r.id)}>
                  <td onClick={(e) => e.stopPropagation()}><input type="checkbox" className="dj-check" checked={sel.includes(r.id)} onChange={() => toggle(r.id)} /></td>
                  <td style={{ width: '100%', maxWidth: 0, minWidth: 220 }}><div className="dj-cell-title"><Thumb w={34} h={46} /><div style={{ minWidth: 0 }}><b>{r.ko}</b><small>{r.account} · {r.keyword}</small></div></div></td>
                  <td><PlatformTag id={r.platform} /></td>
                  <td className="r dj-num">{DJ_DATA.fmt(r.views)}</td>
                  {bp === 'desktop' && <td className="r dj-num">{DJ_DATA.fmt(r.likes)}</td>}
                  {bp === 'desktop' && <td className="r dj-num">{DJ_DATA.fmt(r.saves)}</td>}
                  <td className="r dj-num">{r.er}%</td>
                  <td className="dj-num dj-muted">{r.date.slice(5).replace('-', '.')}</td>
                  <td><StatusBadge status={r.status} /></td>
                  <td onClick={(e) => e.stopPropagation()}><IconBtn icon="ExternalLink" s={14} title="원본 링크" /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && <Empty text="조건에 맞는 레퍼런스가 없습니다" />}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 'var(--gap)' }}>
          {rows.map((r) => (
            <button key={r.id} className="dj-card" style={{ textAlign: 'left', padding: 10, outline: sel.includes(r.id) ? '2px solid var(--accent)' : 'none' }} onClick={() => openRef(r.id)}>
              <Thumb ratio="4/5" label={r.account} style={{ width: '100%' }}>
                <span style={{ position: 'absolute', top: 8, left: 8 }}><StatusBadge status={r.status} /></span>
              </Thumb>
              <div style={{ padding: '10px 2px 2px' }}>
                <div className="dj-mitem__title" style={{ fontSize: '0.929em' }}>{r.ko}</div>
                <div className="dj-mitem__meta"><PlatformTag id={r.platform} /><span className="dj-num">{DJ_DATA.fmt(r.views)}</span><span className="dj-num">{r.er}%</span></div>
              </div>
            </button>
          ))}
        </div>
      )}
      {sel.length > 0 && !mobile && (
        <div className="dj-selbar">
          <b className="dj-num">{sel.length}건 선택</b>
          <span style={{ flex: 1 }} />
          <Btn kind="ghost" size="sm" icon="ScanSearch" onClick={() => { toastMsg(`${sel.length}건을 분석 대기열에 추가했습니다`); setSel([]); }}>분석 요청</Btn>
          <Btn kind="ghost" size="sm" icon="GalleryHorizontalEnd" onClick={() => { toastMsg('캐러셀 제작으로 보냈습니다'); setSel([]); }}>캐러셀로 보내기</Btn>
          <Btn kind="ghost" size="sm" icon="Archive" onClick={() => { toastMsg('보관했습니다'); setSel([]); }}>보관</Btn>
          <IconBtn icon="X" title="선택 해제" onClick={() => setSel([])} />
        </div>
      )}
      <Drawer open={!!cur} onClose={() => openRef(null)} title="레퍼런스 상세"
        footer={<><Btn kind="outline" onClick={() => openRef(null)}>닫기</Btn><Btn kind="primary" icon="ScanSearch" onClick={() => { toastMsg('분석 대기열에 추가했습니다'); openRef(null); }}>분석 요청</Btn></>}>
        <RefDetail r={cur} onClose={() => openRef(null)} />
      </Drawer>
    </div>
  );
}

// ── 해외 크리에이터 ──
function CreatorsPage() {
  const { bp, toastMsg, openRef, go } = useApp();
  const [list, setList] = useState(DJ_DATA.CREATORS);
  const [selId, setSelId] = useState(bp === 'mobile' ? null : 'c1');
  const [tab, setTab] = useState('contents');
  const [q, setQ] = useState('');
  const mobile = bp === 'mobile';
  const c = list.find((x) => x.id === selId);
  const shown = list.filter((x) => !q || (x.handle + x.name).toLowerCase().includes(q.toLowerCase()));
  const toggleActive = (id) => setList(list.map((x) => x.id === id ? { ...x, active: !x.active } : x));
  const contents = c ? DJ_DATA.REFS.filter((r) => r.account === c.handle) : [];
  const fallback = contents.length ? contents : DJ_DATA.REFS.filter((r) => r.country !== 'KR').slice(0, 3);
  const listEl = (
    <div className="dj-card" style={{ overflow: 'hidden' }}>
      <div style={{ padding: 12, borderBottom: '1px solid var(--line)' }}><SearchInput value={q} onChange={setQ} placeholder="계정 검색" /></div>
      <div>
        {shown.map((x) => (
          <button key={x.id} onClick={() => setSelId(x.id)} className="dj-row"
            style={{ width: '100%', padding: '12px 14px', gap: 12, textAlign: 'left', borderBottom: '1px solid var(--line-2)', background: selId === x.id ? 'var(--accent-soft)' : 'transparent' }}>
            <span className="dj-avatar" style={{ background: 'var(--line-2)', color: 'var(--ink-2)' }}>{x.name[0]}</span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <b style={{ display: 'block', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{x.handle}</b>
              <span className="dj-row dj-muted" style={{ fontSize: 12, gap: 6 }}><PlatformTag id={x.platform} />{x.country} · {DJ_DATA.fmt(x.followers)}</span>
            </span>
            <span style={{ textAlign: 'right' }}>
              <b className="dj-num" style={{ display: 'block' }}>{x.collected}</b>
              <span style={{ fontSize: 11, color: x.active ? 'var(--t-green)' : 'var(--subtle)' }}>{x.active ? '● 추적 중' : '○ 일시정지'}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
  const detail = c && (
    <div className="dj-card">
      <div style={{ padding: '20px 20px 0' }}>
        <div className="dj-row" style={{ gap: 14, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <span className="dj-avatar" style={{ width: 52, height: 52, fontSize: 20, background: 'var(--line-2)', color: 'var(--ink-2)' }}>{c.name[0]}</span>
          <div style={{ flex: 1, minWidth: 160 }}>
            <h3 style={{ fontSize: '1.2em', fontWeight: 700 }}>{c.name}</h3>
            <div className="dj-row dj-muted" style={{ fontSize: '0.893em', marginTop: 2 }}>{c.handle} · <PlatformTag id={c.platform} full /> · {c.country}</div>
          </div>
          <div className="dj-row">
            <span className="dj-muted" style={{ fontSize: 13 }}>자동 수집</span>
            <button className={`dj-switch ${c.active ? 'is-on' : ''}`} onClick={() => { toggleActive(c.id); toastMsg(c.active ? '수집을 일시정지했습니다' : '수집을 재개했습니다'); }} aria-label="자동 수집" />
            <Btn kind="outline" size="sm" icon="RefreshCw" onClick={() => toastMsg('지금 수집을 시작했습니다')}>지금 수집</Btn>
          </div>
        </div>
        <div className="dj-metrics" style={{ marginTop: 18, gridTemplateColumns: mobile ? 'repeat(2,1fr)' : 'repeat(4,1fr)' }}>
          <div><small>팔로워</small><b>{DJ_DATA.fmt(c.followers)}</b></div>
          <div><small>수집 콘텐츠</small><b>{c.collected}</b></div>
          <div><small>평균 참여율</small><b>7.4%</b></div>
          <div><small>마지막 수집</small><b style={{ fontSize: '0.95em' }}>{c.lastRun}</b></div>
        </div>
        <div style={{ marginTop: 14 }}><Tabs items={[{ value: 'contents', label: '수집 콘텐츠' }, { value: 'rules', label: '수집 조건' }, { value: 'history', label: '수집 이력' }]} value={tab} onChange={setTab} /></div>
      </div>
      <div style={{ padding: 20 }}>
        {tab === 'contents' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 12 }}>
            {fallback.concat(fallback).slice(0, 6).map((r, i) => (
              <button key={i} style={{ textAlign: 'left' }} onClick={() => { go('refs'); openRef(r.id); }}>
                <Thumb ratio="9/14" label={`${r.duration || 30}s`} style={{ width: '100%' }} />
                <div className="dj-mitem__title" style={{ fontSize: '0.857em', marginTop: 8 }}>{r.ko}</div>
                <div className="dj-mitem__meta"><span className="dj-num">{DJ_DATA.fmt(r.views)}</span><span className="dj-num">{r.er}%</span></div>
              </button>
            ))}
          </div>
        )}
        {tab === 'rules' && (
          <div style={{ display: 'grid', gap: 16, maxWidth: 560 }}>
            <div><div className="dj-label">포함 키워드</div>
              <div className="dj-row" style={{ flexWrap: 'wrap' }}>{c.keywords.map((k) => <span key={k} className="dj-chip">{k} <Icon n="X" s={11} /></span>)}<button className="dj-chip" style={{ color: 'var(--accent)' }}><Icon n="Plus" s={12} />추가</button></div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : '1fr 1fr', gap: 12 }}>
              <div><div className="dj-label">최소 조회수</div><input className="dj-input dj-num" defaultValue={c.minViews.toLocaleString()} /></div>
              <div><div className="dj-label">수집 주기</div><input className="dj-input" defaultValue="매일 09:00, 21:00" /></div>
              <div><div className="dj-label">콘텐츠 유형</div><Seg items={['전체', '릴스', '캐러셀']} value="릴스" onChange={() => {}} /></div>
              <div><div className="dj-label">자동 번역</div><Seg items={['켜짐', '꺼짐']} value="켜짐" onChange={() => {}} /></div>
            </div>
            <div><Btn kind="primary" onClick={() => toastMsg('수집 조건을 저장했습니다')}>조건 저장</Btn></div>
          </div>
        )}
        {tab === 'history' && (
          <table className="dj-table">
            <thead><tr><th>실행 시각</th><th className="r">탐색</th><th className="r">수집</th><th>결과</th></tr></thead>
            <tbody>
              {[['11.12 09:00', 24, 4, 'ok'], ['11.11 21:00', 18, 2, 'ok'], ['11.11 09:00', 21, 5, 'ok'], ['11.10 21:00', 0, 0, 'err'], ['11.10 09:00', 26, 3, 'ok']].map((h, i) => (
                <tr key={i}><td className="dj-num">{h[0]}</td><td className="r dj-num">{h[1]}</td><td className="r dj-num">{h[2]}</td>
                  <td>{h[3] === 'ok' ? <Badge tone="green" dot>성공</Badge> : <Badge tone="rose" dot>API 제한</Badge>}</td></tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
  return (
    <div className="dj-page">
      <PageHead title="해외 크리에이터" desc={mobile ? null : '추적 중인 해외 계정의 신규 콘텐츠를 자동으로 수집하고 번역합니다'}
        actions={<Btn kind="primary" icon="UserPlus" style={mobile ? { flex: 1 } : null} onClick={() => toastMsg('계정 추가 창은 다음 단계에서 설계됩니다')}>계정 추가</Btn>} />
      {mobile ? (
        <>
          {listEl}
          <Drawer open={!!c} onClose={() => setSelId(null)} title={c ? c.handle : ''}>{detail}</Drawer>
        </>
      ) : (
        <div className="dj-split" style={{ gridTemplateColumns: bp === 'tablet' ? '1fr' : '340px 1fr' }}>
          {listEl}{detail}
        </div>
      )}
    </div>
  );
}

// ── URL 직접 분석 ──
function SnsUrlPanel() {
  const { bp, go, toastMsg } = useApp();
  const [url, setUrl] = useState('');
  const [state, setState] = useState('idle'); // idle | loading | done
  const [prog, setProg] = useState(0);
  const mobile = bp === 'mobile';
  const run = (u) => {
    const v = u || url;
    if (!v.trim()) return;
    setUrl(v); setState('loading'); setProg(0);
    let p = 0;
    const t = setInterval(() => { p += 9 + Math.random() * 14; setProg(Math.min(100, p)); if (p >= 100) { clearInterval(t); setState('done'); } }, 180);
  };
  const steps = ['원본 가져오기', '음성 추출 · 번역', '장면 분할', '후킹 · CTA 분석'];
  const history = [
    ['tiktok.com/@glowwax.co/video/7431…', 'POV: 관리사가 알려주는 왁싱 후 관리', '3시간 전'],
    ['instagram.com/reel/C9xKq2…', '왁스가 자꾸 끊기는 이유와 해결법', '어제'],
    ['youtube.com/shorts/aB3k…', '하드왁스 vs 소프트왁스', '11.09'],
  ];
  return (
    <div>
      <div className="dj-card" style={{ padding: mobile ? 16 : 24, marginBottom: 'var(--gap)' }}>
        <form onSubmit={(e) => { e.preventDefault(); run(); }} style={{ display: 'flex', gap: 8, flexDirection: mobile ? 'column' : 'row' }}>
          <label className="dj-search" style={{ flex: 1, height: mobile ? 48 : 46, background: 'var(--surface)' }}>
            <Icon n="Link2" s={17} />
            <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://www.instagram.com/reel/…" style={{ fontSize: mobile ? 16 : 15 }} />
            {!mobile && <button type="button" className="dj-btn dj-btn--ghost dj-btn--sm" onClick={() => setUrl('https://www.instagram.com/reel/DBw8xQz/')}>붙여넣기</button>}
          </label>
          <Btn type="submit" kind="primary" size="lg" icon="ScanSearch" disabled={state === 'loading'}>{state === 'loading' ? '분석 중…' : '분석 요청'}</Btn>
        </form>
        <div className="dj-row" style={{ marginTop: 12, flexWrap: 'wrap', fontSize: 13 }}>
          <span className="dj-muted">분석 항목</span>
          {['번역 대본', '후킹 구간', '장면 분할', 'CTA', '해시태그'].map((x) => <span key={x} className="dj-chip" style={{ height: 26 }}><Icon n="Check" s={12} />{x}</span>)}
        </div>
      </div>

      {state === 'idle' && (
        <Card title="최근 분석 요청" pad={false}>
          {history.map((h, i) => (
            <button key={i} className="dj-row" style={{ width: '100%', padding: '12px 20px', gap: 12, borderBottom: i < 2 ? '1px solid var(--line-2)' : 0, textAlign: 'left' }} onClick={() => run('https://' + h[0])}>
              <Icon n="Link2" s={15} style={{ color: 'var(--subtle)' }} />
              <span style={{ flex: 1, minWidth: 0 }}>
                <b style={{ display: 'block', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{h[1]}</b>
                <span className="dj-muted dj-num" style={{ fontSize: 12, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block' }}>{h[0]}</span>
              </span>
              <span className="dj-subtle" style={{ fontSize: 12 }}>{h[2]}</span>
              <Badge tone="green" dot>완료</Badge>
            </button>
          ))}
        </Card>
      )}

      {state !== 'idle' && (
        <div className="dj-split" style={{ gridTemplateColumns: bp === 'desktop' ? '320px 1fr' : '1fr' }}>
          <Card title="원본 미리보기" sub={url.replace(/^https?:\/\//, '').slice(0, 42)}>
            <Thumb ratio="9/16" tone="dark" label="원본 영상 · 0:31" style={{ width: '100%', maxWidth: mobile ? 220 : 'none', margin: '0 auto' }}>
              <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: '#fff' }}><span style={{ width: 52, height: 52, borderRadius: 26, background: 'rgba(255,255,255,.16)', display: 'grid', placeItems: 'center' }}><Icon n="Play" s={22} /></span></span>
            </Thumb>
            <dl className="dj-kv" style={{ marginTop: 16 }}>
              <dt>계정</dt><dd>@waxroom.studio</dd>
              <dt>플랫폼</dt><dd><PlatformTag id="ig" full /></dd>
              <dt>게시일</dt><dd className="dj-num">2026-11-10</dd>
            </dl>
          </Card>
          <Card title="분석 결과" sub={state === 'loading' ? '분석이 진행 중입니다' : '분석 완료 · 14초 소요'}
            actions={state === 'done' && <Btn kind="soft" size="sm" iconRight="ArrowRight" onClick={() => go('reels')}>릴스 분석에서 열기</Btn>}>
            {state === 'loading' ? (
              <div style={{ display: 'grid', gap: 14, padding: '8px 0' }}>
                <div className="dj-row"><Bar v={prog} /><span className="dj-num dj-muted" style={{ width: 40, textAlign: 'right' }}>{Math.round(prog)}%</span></div>
                {steps.map((s, i) => {
                  const done = prog >= (i + 1) * 25, on = !done && prog >= i * 25;
                  return <div key={s} className="dj-row" style={{ color: done ? 'var(--ink)' : on ? 'var(--accent)' : 'var(--subtle)' }}><Icon n={done ? 'CircleCheck' : on ? 'LoaderCircle' : 'Circle'} s={16} />{s}</div>;
                })}
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 18 }}>
                <div className="dj-metrics" style={{ gridTemplateColumns: mobile ? 'repeat(2,1fr)' : 'repeat(4,1fr)' }}>
                  <div><small>후킹 점수</small><b>92</b></div>
                  <div><small>후킹 유형</small><b style={{ fontSize: '0.9em', fontFamily: 'var(--font)' }}>비밀 공개형</b></div>
                  <div><small>장면 수</small><b>7</b></div>
                  <div><small>CTA 강도</small><b>78</b></div>
                </div>
                <div>
                  <div className="dj-section-title" style={{ marginTop: 0 }}>후킹 (0~3초)</div>
                  <p style={{ fontSize: '1.07em', fontWeight: 600 }}>"첫 브라질리언 전에 아무도 이 얘기를 안 해줘요."</p>
                  <p className="dj-muted" style={{ fontSize: '0.893em', marginTop: 2 }}>Nobody tells you this before your first Brazilian.</p>
                </div>
                <div>
                  <div className="dj-section-title">번역 대본 요약</div>
                  <ol style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 4 }}>
                    {DJ_DATA.REEL.segments.slice(1, 6).map((s, i) => <li key={i}>{s.ko}</li>)}
                  </ol>
                </div>
                <div>
                  <div className="dj-section-title">드쥬르 적용 제안</div>
                  <div style={{ padding: 14, borderRadius: 'var(--r-sm)', background: 'var(--accent-soft)', lineHeight: 1.6 }}>
                    5가지 팁 구조를 그대로 살려 <b>"드쥬르 5단계 케어"</b>와 연결하면 캐러셀 7장 구성이 자연스럽습니다. 마지막 CTA는 카카오 예약 안내로 교체를 권장합니다.
                  </div>
                </div>
                <div className="dj-row" style={{ flexWrap: 'wrap' }}>
                  <Btn kind="primary" icon="GalleryHorizontalEnd" onClick={() => go('carousel')}>캐러셀로 제작</Btn>
                  <Btn kind="outline" icon="Inbox" onClick={() => toastMsg('레퍼런스 목록에 저장했습니다')}>레퍼런스에 저장</Btn>
                  <Btn kind="ghost" icon="RotateCcw" onClick={() => { setState('idle'); setUrl(''); }}>새 분석</Btn>
                </div>
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}

Object.assign(window, { RefsPage, CreatorsPage, UrlPage });


// ── 블로그 분석: 브랜드 블로그(도입·본문·마무리) / 체험단 블로그(원문 전체) ──
const BLOG_SAMPLE = {
  keyword: '수성구 왁싱',
  text: '왁싱샵을 처음 고를 때 무엇부터 봐야 할지 막막하셨죠? 오늘은 수성구에서 10년 가까이 왁싱만 해 온 드쥬르가 샵을 고르는 기준을 정리해 드릴게요.\n\n첫째, 위생 관리입니다. 1회용 스패츌러를 쓰는지, 왁스를 재사용하지 않는지 꼭 확인하세요.\n\n둘째, 왁스 종류입니다. 부위와 피부 타입에 따라 하드왁스와 소프트왁스를 나눠 쓰는 곳이 통증이 적습니다.\n\n셋째, 사후 관리 안내입니다. 인그로운 헤어를 막는 홈케어 방법까지 알려 주는지 보세요.\n\n수성구 왁싱샵을 찾고 계신다면 드쥬르에서 상담부터 편하게 받아 보세요. 예약은 네이버 플레이스에서 가능합니다.',
};

function blogStore(key, init) {
  const [v, setV] = useState(() => { try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : init; } catch (e) { return init; } });
  const set = (n) => { setV(n); try { localStorage.setItem(key, JSON.stringify(n)); } catch (e) {} };
  return [v, set];
}
const charCount = (t) => ({ all: t.length, noSpace: t.replace(/\s/g, '').length });
const kwCount = (t, k) => (k && k.trim() ? t.split(k.trim()).length - 1 : 0);
const isNumHead = (s) => /^\d+[.)]\s*\S/.test(s);
function splitThree(t, heads) {
  const ps = t.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  if (ps.length === 0) return ['', '', ''];
  const hs = new Set((heads || []).map((h) => h.trim()));
  const isHead = (s) => hs.has(s) || isNumHead(s);
  const first = ps.findIndex(isHead);
  if (first < 0) {
    if (ps.length === 1) return [ps[0], '', ''];
    if (ps.length === 2) return [ps[0], '', ps[1]];
    return [ps[0], ps.slice(1, -1).join('\n\n'), ps[ps.length - 1]];
  }
  let lastNum = -1;
  ps.forEach((s, i) => { if (isNumHead(s)) lastNum = i; });
  let end;
  if (lastNum >= 0) {
    end = ps.length;
    for (let i = lastNum + 1; i < ps.length; i++) if (isHead(ps[i])) { end = i; break; }
  } else {
    end = ps.length;
    for (let i = ps.length - 1; i > first; i--) if (isHead(ps[i])) { end = i; break; }
  }
  return [ps.slice(0, first).join('\n\n'), ps.slice(first, end).join('\n\n'), ps.slice(end).join('\n\n')];
}

const KO_TAIL = /(으로|에서|에게|까지|부터|이라면|라면|이나|이랑|하고|처럼|보다|이에요|예요|입니다|이다|은|는|이|가|을|를|에|로|도|의|와|과|만|나|요)$/;
const nos = (s) => (s || '').replace(/\s+/g, '');
function countIn(text, kw) {
  const k = nos(kw); if (!k) return 0;
  return nos(text).split(k).length - 1;
}
function findSubKeywords(text, main) {
  const m = nos(main);
  const core = (m.match(/[가-힣]{2}$/) || [''])[0];
  if (!core || !text) return [];
  const words = text.replace(/#[^\s#]+/g, ' ').split(/[^가-힣A-Za-z0-9]+/).filter(Boolean)
    .map((w) => { let x = w; for (let i = 0; i < 2 && x.length > core.length && KO_TAIL.test(x); i++) x = x.replace(KO_TAIL, ''); return x; });
  const cnt = {};
  words.forEach((w, i) => {
    if (w.includes(core) && w.length > core.length) cnt[w] = (cnt[w] || 0) + 1;
    if (w === core && i > 0 && words[i - 1].length >= 2 && !words[i - 1].includes(core) && !/[이히게고서면며만는은을를다요죠한된할던]$/.test(words[i - 1])) { const k = words[i - 1] + core; cnt[k] = (cnt[k] || 0) + 1; }
  });
  return Object.entries(cnt).filter(([k, n]) => k !== m && n >= 1).sort((a, b) => b[1] - a[1] || b[0].length - a[0].length).slice(0, 10);
}

function BlogStats({ text, keyword }) {
  const { bp } = useApp();
  const subs = findSubKeywords(text, keyword);
  const box = { padding: '14px 16px', minWidth: 0 };
  const lab = { fontSize: 12, marginBottom: 6 };
  return (
    <div style={{ display: 'grid', gridTemplateColumns: bp === 'desktop' ? '2fr 3fr 1fr' : '1fr', gap: 'var(--gap)' }}>
      <div className="dj-card" style={box}>
        <div className="dj-muted" style={lab}>대표 키워드</div>
        <div className="dj-row" style={{ gap: 8, flexWrap: 'wrap' }}>
          <b style={{ fontSize: '1.2em', wordBreak: 'keep-all' }}>{keyword || '—'}</b>
          {keyword && <Badge tone="accent">{countIn(text, keyword)}회</Badge>}
        </div>
      </div>
      <div className="dj-card" style={box}>
        <div className="dj-muted" style={lab}>서브 키워드 <span style={{ fontSize: 11 }}>(본문에서 자동으로 찾음 · 많이 쓴 순)</span></div>
        <div className="dj-row" style={{ gap: 6, flexWrap: 'wrap' }}>
          {subs.length ? subs.map(([k, n]) => <Badge key={k}>{k} {n}회</Badge>) : <span className="dj-muted">찾은 서브 키워드가 없습니다</span>}
        </div>
      </div>
      <div className="dj-card" style={box}>
        <div className="dj-muted" style={lab}>글자수 (공백 제외)</div>
        <b className="dj-num" style={{ fontSize: '1.25em' }}>{charCount(text).noSpace.toLocaleString()}자</b>
      </div>
    </div>
  );
}

function GptsButton({ cfgKey, label }) {
  const { cfg, setCfg } = useApp();
  const [edit, setEdit] = useState(false);
  const url = cfg[cfgKey] || '';
  const ok = /^https?:\/\//.test(url);
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <div className="dj-row" style={{ gap: 8 }}>
        {ok
          ? <a className="dj-btn dj-btn--primary dj-btn--md" href={url} target="_blank" rel="noopener noreferrer"><Icon n="PenTool" s={16} /><span>{label}</span></a>
          : <Btn kind="primary" icon="PenTool" disabled title="링크를 먼저 입력하세요">{label}</Btn>}
        <Btn kind="outline" size="sm" icon="Link2" onClick={() => setEdit(!edit)}>{ok ? '링크 변경' : '링크 입력'}</Btn>
      </div>
      {edit && <input id={`dj-${cfgKey}`} className="dj-input" placeholder="https://chatgpt.com/g/..." defaultValue={url}
        onBlur={(e) => { setCfg(cfgKey, e.target.value.trim()); setEdit(false); }}
        onKeyDown={(e) => { if (e.key === 'Enter') e.target.blur(); }} autoFocus />}
    </div>
  );
}

function CopyBtn({ text }) {
  const { toastMsg } = useApp();
  return <Btn kind="ghost" size="sm" icon="Copy" onClick={() => {
    try { navigator.clipboard.writeText(text).then(() => toastMsg('복사했습니다'), () => toastMsg('복사가 막혀 있습니다. 직접 선택해 복사하세요')); }
    catch (e) { toastMsg('복사가 막혀 있습니다. 직접 선택해 복사하세요'); }
  }}>복사</Btn>;
}


// ── 노션에서 블로그 원문 가져오기 (드쥬르 콘텐츠 레퍼런스 › 블로그 보기) ──
const NOTION_BLOG_VIEW = 'https://app.notion.com/p/414327150f2f81a3a254e70c42582ae4?v=414327150f2f8135815d000cda3f79b3';
const KW_SUFFIX = /\s*\((브|체)\)\s*$/;

function parseNotionPage(payload) {
  const raw = typeof payload === 'string' ? payload : (payload && payload.text) || '';
  let props = {};
  const pm = raw.match(/<properties>\s*([\s\S]*?)\s*<\/properties>/);
  if (pm) { try { props = JSON.parse(pm[1]); } catch (e) {} }
  const cm = raw.match(/<content>\n?([\s\S]*?)\n?<\/content>/);
  let body = cm ? cm[1] : raw;
  const parts = body.split(/\n-{3,}\n/);
  if (parts.length >= 3) body = parts.slice(1, -1).join('\n\n');
  const heads = [];
  body.split('\n').forEach((l) => {
    if (!/^>\s?/.test(l) || /<br/.test(l)) return;
    const h = l.replace(/^>\s?/, '').replace(/<[^>]+>/g, '').replace(/\\([\\`*_{}\[\]()#+\-.!>~|])/g, '$1').trim();
    if (h && h.length <= 40) heads.push(h);
  });
  body = body
    .replace(/<image[^>]*\/>/g, '')
    .replace(/<br\s*\/?>/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\\([\\`*_{}\[\]()#+\-.!>~|])/g, '$1')
    .split('\n').map((l) => l.replace(/^>\s?/, '')).join('\n')
    .replace(/\n{3,}/g, '\n\n').trim();
  const title = (payload && payload.title) || props['컨텐츠'] || '';
  return { title, keyword: (props['키워드'] || '').replace(KW_SUFFIX, ''), text: body, heads, url: (payload && payload.url || '').replace(/\?pvs=\d+$/, '') };
}

function notionErrorText(e) {
  const c = e && e.code;
  if (c === 'server_not_connected' || c === 'server_not_found') return 'Notion 커넥터가 없습니다. claude.ai 설정 > 커넥터에서 Notion을 추가하세요.';
  if (c === 'needs_reauth') return 'Notion 연결이 만료됐습니다. claude.ai 설정 > 커넥터에서 Notion을 다시 연결하세요.';
  if (c === 'not_in_manifest' || c === 'approval_required' || c === 'consent_required') return '이 페이지의 Notion 사용이 허용되지 않았습니다. 다시 누르면 허용 여부를 묻습니다.';
  if (c === 'selection_required') return 'Notion 커넥터가 여러 개입니다. 화면에 뜨는 선택 창에서 하나를 고르세요.';
  if (c === 'blocked_by_policy') return '조직 정책으로 Notion 사용이 막혀 있습니다.';
  if (c === 'server_unavailable') return 'Notion이 잠시 응답하지 않습니다. 잠시 뒤 다시 눌러 주세요.';
  if (c === 'locked') return '로그인이 필요합니다. 페이지를 새로 고쳐 다시 로그인하세요.';
  if (c === 'no_token') return '노션 열쇠가 아직 등록되지 않았습니다. (Cloudflare 설정 > NOTION_TOKEN)';
  if (c === 'not_shared' || c === 'outside_db') return '이 페이지는 가져올 수 없습니다. 드쥬르 콘텐츠 레퍼런스 DB의 글인지, 노션 연결이 그 DB에 초대됐는지 확인하세요.';
  if (c === 'bad_link') return '노션 페이지 링크가 아닙니다.';
  if (c === 'tool_error') return '노션이 요청을 거절했습니다. 링크가 맞는지, 이 페이지에 접근 권한이 있는지 확인하세요.';
  if (c === 'notion_429') return '노션 요청이 너무 많아 잠시 막혔습니다. 조금 뒤에 다시 열어 주세요.';
  return '노션에서 가져오지 못했습니다. (' + (c || '알 수 없음') + ')';
}

// 독립 웹앱용: claude.ai 커넥터와 같은 모양(callTool)으로 노션 창구를 부른다
const WEB_NOTION = {
  async callTool(_server, tool, args) {
    const q = tool === 'notion-fetch'
      ? '/api/blog/page?id=' + encodeURIComponent(args.id)
      : '/api/blog/list' + (args.data && args.data.start_cursor ? '?cursor=' + encodeURIComponent(args.data.start_cursor) : '');
    let r;
    try { r = await fetch(q); } catch (e) { throw { code: 'server_unavailable' }; }
    const payload = await r.json().catch(() => ({}));
    if (!r.ok) throw { code: payload.error || 'server_unavailable' };
    return { payload };
  },
};

function NotionPicker({ kind, onLoad }) {
  const [mcp, setMcp] = useState(undefined);
  const [rows, setRows] = useState(null);
  const [cursor, setCursor] = useState(null);
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');
  const [link, setLink] = useState('');
  useEffect(() => {
    let on = true;
    const c = window.claude;
    // claude.ai 밖(독립 웹앱)에서는 같은 주소의 노션 창구(/api)를 쓴다
    if (!c || !c.use) { fetch('/api/health').then((r) => r.json()).then((h) => on && setMcp(h && h.ok ? WEB_NOTION : null), () => on && setMcp(null)); return () => { on = false; }; }
    c.use('mcp').then((m) => on && setMcp(m || null), () => on && setMcp(null));
    return () => { on = false; };
  }, []);
  const list = async (more) => {
    setBusy('list'); setErr('');
    try {
      const data = { mode: 'view', view_url: NOTION_BLOG_VIEW, page_size: 100 };
      if (more && cursor) data.start_cursor = cursor;
      const r = await mcp.callTool('Notion', 'notion-query-data-sources', { data });
      const p = r.payload || {};
      const got = (p.results || []).filter((x) => new RegExp('\\(' + kind + '\\)\\s*$').test(x['키워드'] || ''));
      setRows(more ? [...(rows || []), ...got] : got);
      setCursor(p.has_more ? p.next_cursor : null);
    } catch (e) { setErr(notionErrorText(e)); }
    setBusy('');
  };
  const load = async (url) => {
    if (!url) return;
    setBusy(url); setErr('');
    try {
      const r = await mcp.callTool('Notion', 'notion-fetch', { id: url });
      const d = parseNotionPage(r.payload);
      if (!d.text) throw { code: 'empty' };
      onLoad(d);
    } catch (e) { setErr(e && e.code === 'empty' ? '페이지에 본문이 없습니다.' : notionErrorText(e)); }
    setBusy('');
  };
  if (mcp === undefined) return <div className="dj-muted" style={{ fontSize: 12 }}>노션 연결 확인 중…</div>;
  if (mcp === null) return <div className="dj-muted" style={{ fontSize: 12 }}>노션 창구에 연결되지 않았습니다. 아래에 원문을 직접 붙여 넣으세요.</div>;
  return (
    <div style={{ display: 'grid', gap: 10 }}>
      <div className="dj-row" style={{ gap: 8, flexWrap: 'wrap' }}>
        <Btn kind="outline" size="sm" icon="BookOpen" disabled={!!busy} onClick={() => list(false)}>{busy === 'list' ? '불러오는 중…' : rows ? '노션 목록 새로고침' : '노션 목록 불러오기'}</Btn>
        <form style={{ display: 'flex', gap: 8, flex: '1 1 280px', minWidth: 0 }} onSubmit={(e) => { e.preventDefault(); load(link.trim()); }}>
          <input id={`dj-notion-link-${kind}`} className="dj-input" style={{ height: 32 }} placeholder="노션 페이지 링크 붙여넣기" value={link} onChange={(e) => setLink(e.target.value)} />
          <Btn kind="outline" size="sm" type="submit" disabled={!!busy || !link.trim()}>가져오기</Btn>
        </form>
      </div>
      {err && <div style={{ fontSize: 12.5, color: 'var(--t-rose)' }}>{err}</div>}
      {rows && (
        <div style={{ border: '1px solid var(--line)', borderRadius: 'var(--r-sm)', maxHeight: 260, overflowY: 'auto' }}>
          {rows.length === 0 && <div className="dj-muted" style={{ padding: 12, fontSize: 12.5 }}>키워드에 ({kind})가 붙은 글이 없습니다.</div>}
          {rows.map((x) => (
            <button key={x.url} type="button" disabled={!!busy} onClick={() => load(x.url)}
              style={{ display: 'flex', width: '100%', gap: 10, alignItems: 'center', padding: '9px 12px', borderTop: '1px solid var(--line-2)', textAlign: 'left' }}>
              <span style={{ flex: 1, minWidth: 0 }}>
                <b style={{ display: 'block', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{(x['컨텐츠'] || '').replace(/\\([\[\]])/g, '$1')}</b>
                <span className="dj-muted" style={{ fontSize: 12 }}>{(x['키워드'] || '').replace(KW_SUFFIX, '')} · {x['date:수집일:start'] || ''} · {x[' 상태'] || ''}</span>
              </span>
              <span className="dj-muted" style={{ fontSize: 12, flex: 'none' }}>{busy === x.url ? '가져오는 중…' : '가져오기'}</span>
            </button>
          ))}
          {cursor && <button type="button" disabled={!!busy} onClick={() => list(true)} style={{ width: '100%', padding: 10, borderTop: '1px solid var(--line-2)', fontSize: 12.5 }}>더 불러오기</button>}
        </div>
      )}
    </div>
  );
}

function SourceLine({ src }) {
  if (!src.url) return null;
  return <div className="dj-row" style={{ gap: 6, fontSize: 12.5 }}><Icon n="BookOpen" s={14} /><span className="dj-muted">노션 원문:</span><a href={src.url} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{src.title || src.url}</a></div>;
}

function CopyAllBtn({ text }) {
  const { toastMsg } = useApp();
  return <Btn kind="primary" icon="ClipboardCopy" onClick={() => {
    try { navigator.clipboard.writeText(text).then(() => toastMsg('도입 · 본문 · 마무리를 한 번에 복사했습니다'), () => toastMsg('복사가 막혀 있습니다. 수정 칸에서 직접 선택해 복사하세요')); }
    catch (e) { toastMsg('복사가 막혀 있습니다. 수정 칸에서 직접 선택해 복사하세요'); }
  }}>수정본 전체 복사 (도입 + 본문 + 마무리)</Btn>;
}

function BrandBlogAnalysis() {
  const { bp } = useApp();
  const [src, setSrc] = blogStore('dj.blogan.brand', { keyword: BLOG_SAMPLE.keyword, text: BLOG_SAMPLE.text, edits: null });
  const parts = splitThree(src.text, src.heads);
  const edits = src.edits || parts;
  const names = ['도입', '본문', '마무리'];
  const setEdit = (i, v) => { const e = [...edits]; e[i] = v; setSrc({ ...src, edits: e }); };
  const full = edits.filter(Boolean).join('\n\n');
  const narrow = bp !== 'desktop';
  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <Card title="원문 넣기" sub="노션 목록에서 고르거나 직접 붙여 넣으세요. 첫 소제목 전까지는 도입, 마지막 숫자 소제목(1. 2. 3.) 내용까지는 본문, 그 뒤는 마무리입니다">
        <div style={{ display: 'grid', gap: 10 }}>
          <NotionPicker kind="브" onLoad={(d) => setSrc({ ...d, edits: null })} />
          <SourceLine src={src} />
          <input id="dj-brand-kw" className="dj-input" placeholder="대표 키워드" value={src.keyword} onChange={(e) => setSrc({ ...src, keyword: e.target.value })} />
          <textarea id="dj-brand-text" className="dj-textarea" rows={6} placeholder="원문을 붙여 넣으세요" value={src.text} onChange={(e) => setSrc({ ...src, text: e.target.value, edits: null, url: '', heads: null })} />
          <div className="dj-row" style={{ gap: 8, flexWrap: 'wrap' }}>
            <Btn kind="outline" size="sm" icon="RotateCcw" onClick={() => setSrc({ ...src, edits: null })}>수정본을 원문으로 되돌리기</Btn>
            <Btn kind="ghost" size="sm" icon="Trash2" onClick={() => setSrc({ keyword: '', text: '', edits: null })}>비우기</Btn>
          </div>
        </div>
      </Card>
      <BlogStats text={src.text} keyword={src.keyword} />
      <GptsButton cfgKey="gptsBrand" label="브랜드 블로그 작가 GPTs 부르기" />
      <div className="dj-row" style={{ justifyContent: 'flex-end' }}><CopyAllBtn text={full} /></div>
      {names.map((n, i) => (
        <Card key={n} title={n} sub={`원문 ${charCount(parts[i]).noSpace}자 · 수정본 ${charCount(edits[i] || '').noSpace}자 (공백 제외) · 대표 키워드 ${countIn(edits[i] || '', src.keyword)}회`} actions={<CopyBtn text={edits[i] || ''} />}>
          <div style={{ display: 'grid', gridTemplateColumns: narrow ? '1fr' : '1fr 1fr', gap: 12 }}>
            <div style={{ minWidth: 0 }}>
              <div className="dj-label">원문</div>
              <div className="dj-textarea" style={{ whiteSpace: 'pre-wrap', background: 'var(--surface-2)', minHeight: 120, resize: 'none' }}>{parts[i] || <span className="dj-muted">내용 없음</span>}</div>
            </div>
            <div style={{ minWidth: 0 }}>
              <div className="dj-label">수정</div>
              <textarea id={`dj-brand-edit-${i}`} className="dj-textarea" style={{ minHeight: 120, height: '100%' }} value={edits[i] || ''} onChange={(e) => setEdit(i, e.target.value)} />
            </div>
          </div>
        </Card>
      ))}
      <div className="dj-row" style={{ justifyContent: 'flex-end' }}><CopyAllBtn text={full} /></div>
    </div>
  );
}

function ReviewBlogAnalysis() {
  const [src, setSrc] = blogStore('dj.blogan.review', { keyword: '', text: '' });
  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <Card title="원문 넣기" sub="노션 목록에서 고르거나 체험단 블로그 글을 직접 붙여 넣으세요">
        <div style={{ display: 'grid', gap: 10 }}>
          <NotionPicker kind="체" onLoad={(d) => setSrc(d)} />
          <SourceLine src={src} />
          <input id="dj-review-kw" className="dj-input" placeholder="대표 키워드" value={src.keyword} onChange={(e) => setSrc({ ...src, keyword: e.target.value })} />
          <textarea id="dj-review-text" className="dj-textarea" rows={6} placeholder="원문을 붙여 넣으세요" value={src.text} onChange={(e) => setSrc({ ...src, text: e.target.value, url: '' })} />
        </div>
      </Card>
      <BlogStats text={src.text} keyword={src.keyword} />
      <GptsButton cfgKey="gptsReview" label="체험단 블로그 작가 GPTs 부르기" />
      <Card title="원문" actions={<CopyBtn text={src.text} />}>
        <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7 }}>{src.text || <span className="dj-muted">원문을 넣으면 여기에 표시됩니다</span>}</div>
      </Card>
    </div>
  );
}

function UrlPage() {
  const { bp, cfg } = useApp();
  const [tab, setTab] = blogStore('dj.url.tab', 'sns');
  const m = cfg.menus.find((x) => x.id === 'url');
  const desc = tab === 'sns' ? '인스타그램 · 유튜브 쇼츠 · 릴스 링크를 붙여넣으면 대본 번역과 구조 분석을 바로 진행합니다' : '브랜드 블로그와 체험단 블로그 원고의 키워드 · 글자수를 확인하고 고칩니다';
  return (
    <div className="dj-page">
      <PageHead title={m ? m.label : 'SNS 분석'} desc={bp === 'mobile' ? null : desc} />
      <Tabs items={[{ value: 'sns', label: 'SNS' }, { value: 'brand', label: '브랜드 블로그' }, { value: 'review', label: '체험단 블로그' }]} value={tab} onChange={setTab} />
      <div style={{ height: 18 }} />
      {tab === 'sns' ? <SnsUrlPanel /> : tab === 'brand' ? <BrandBlogAnalysis /> : <ReviewBlogAnalysis />}
    </div>
  );
}



