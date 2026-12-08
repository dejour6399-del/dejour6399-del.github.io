// ── 콘텐츠 랭킹 / 블로그 콘텐츠 관리 / 노션 자료실 / 설정 ──

function RankingPage() {
  const { bp, go, openRef } = useApp();
  const [period, setPeriod] = useState('week');
  const [plat, setPlat] = useState('all');
  const [kw, setKw] = useState('all');
  const [metric, setMetric] = useState('er');
  const mobile = bp === 'mobile';
  const kws = ['all', ...Array.from(new Set(DJ_DATA.REFS.map((r) => r.keyword)))];
  const rows = DJ_DATA.REFS.filter((r) => (plat === 'all' || r.platform === plat) && (kw === 'all' || r.keyword === kw))
    .sort((a, b) => b[metric] - a[metric]);
  const max = rows.length ? rows[0][metric] : 1;
  const mLabel = { er: '참여율', views: '조회수', saves: '저장', likes: '좋아요' };
  const fmtM = (r) => metric === 'er' ? r.er + '%' : DJ_DATA.fmt(r[metric]);
  const kwAgg = Object.entries(DJ_DATA.REFS.reduce((a, r) => { (a[r.keyword] = a[r.keyword] || []).push(r.er); return a; }, {}))
    .map(([k, v]) => [k, v.reduce((x, y) => x + y, 0) / v.length, v.length]).sort((a, b) => b[1] - a[1]).slice(0, 6);
  return (
    <div className="dj-page">
      <PageHead title="콘텐츠 랭킹" desc={mobile ? null : '기간 · 플랫폼 · 키워드별로 성과가 좋은 콘텐츠를 비교합니다'}
        actions={<Seg items={[{ value: 'week', label: '주간' }, { value: 'month', label: '월간' }, { value: 'q', label: '분기' }]} value={period} onChange={setPeriod} />} />
      <div className="dj-toolbar" style={{ paddingTop: 0 }}>
        <Select label="플랫폼" value={plat} options={[{ v: 'all', l: '전체' }, ...DJ_DATA.PLATFORMS.map((p) => ({ v: p.id, l: p.name }))]} onChange={setPlat} />
        <Select label="정렬" value={metric} options={Object.entries(mLabel).map(([v, l]) => ({ v, l }))} onChange={setMetric} />
      </div>
      <div className="dj-row" style={{ gap: 6, overflowX: 'auto', paddingBottom: 14, scrollbarWidth: 'none' }}>
        {kws.map((k) => <button key={k} className={`dj-chip ${kw === k ? 'is-active' : ''}`} onClick={() => setKw(k)}>{k === 'all' ? '전체 키워드' : '#' + k}</button>)}
      </div>
      <div className="dj-split" style={{ gridTemplateColumns: bp === 'desktop' ? 'minmax(0,1fr) 340px' : '1fr' }}>
        <div className="dj-card" style={{ overflow: 'hidden' }}>
          {rows.map((r, i) => (
            <button key={r.id} onClick={() => { go('refs'); openRef(r.id); }} className="dj-row" style={{ width: '100%', padding: mobile ? '12px 14px' : '12px 20px', gap: mobile ? 10 : 16, borderBottom: '1px solid var(--line-2)', textAlign: 'left' }}>
              <span className="dj-num" style={{ width: 26, fontSize: i < 3 ? 18 : 14, fontWeight: 700, color: i < 3 ? 'var(--accent)' : 'var(--subtle)' }}>{i + 1}</span>
              <Thumb w={mobile ? 40 : 44} h={mobile ? 54 : 58} />
              <span style={{ flex: 1, minWidth: 0 }}>
                <b className="dj-mitem__title" style={{ fontWeight: 600 }}>{r.ko}</b>
                <span className="dj-row dj-muted" style={{ fontSize: 12, gap: 8, marginTop: 3 }}><PlatformTag id={r.platform} />{!mobile && <span>{r.account}</span>}<span>#{r.keyword}</span></span>
              </span>
              {!mobile && <div style={{ width: 160 }}><Bar v={r[metric]} max={max} /></div>}
              <span className="dj-num" style={{ width: mobile ? 56 : 72, textAlign: 'right', fontWeight: 600 }}>{fmtM(r)}</span>
            </button>
          ))}
          {!rows.length && <Empty text="해당 조건의 콘텐츠가 없습니다" />}
        </div>
        <Card title="키워드별 평균 참여율" sub="최근 30일 · 수집 콘텐츠 기준">
          <div style={{ display: 'grid', gap: 12 }}>
            {kwAgg.map(([k, v, n]) => (
              <button key={k} onClick={() => setKw(k)} style={{ display: 'grid', gridTemplateColumns: '84px 1fr 44px', gap: 10, alignItems: 'center', textAlign: 'left' }}>
                <span style={{ fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>#{k}</span>
                <Bar v={v} max={10} />
                <span className="dj-num" style={{ textAlign: 'right' }}>{v.toFixed(1)}%</span>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function BlogBoard({ name, data, localKw, showRef }) {
  const { bp, toastMsg } = useApp();
  const [tab, setTab] = useState('all');
  const [sel, setSel] = useState(null);
  const mobile = bp === 'mobile';
  const rows = data.filter((b) => tab === 'all' || b.status === tab);
  const cnt = (s) => data.filter((b) => s === 'all' || b.status === s).length;
  const cur = data.find((b) => b.id === sel);
  return (
    <section>
      <div className="dj-row" style={{ justifyContent: 'space-between', gap: 12, marginBottom: 6 }}>
        <h3 style={{ margin: 0, fontSize: '1.15em', fontWeight: 700 }}>{name}</h3>
        <Btn kind="primary" icon="Plus" size="sm" onClick={() => toastMsg(`${name} 새 초안을 만들었습니다`)}>새 초안</Btn>
      </div>
      <Tabs items={[['all', '전체'], ['waiting', '기획'], ['producing', '작성중'], ['review', '검수대기'], ['done', '발행완료']].map(([v, l]) => ({ value: v, label: l, count: cnt(v) }))} value={tab} onChange={setTab} />
      <div style={{ height: 14 }} />
      {mobile ? (
        <div className="dj-mlist">
          {rows.map((b) => (
            <button key={b.id} className="dj-mitem" onClick={() => setSel(b.id)}>
              <div className="dj-mitem__main">
                <div className="dj-row" style={{ justifyContent: 'space-between', marginBottom: 4 }}><Badge tone="accent">{b.keyword}</Badge><StatusBadge status={b.status} /></div>
                <div className="dj-mitem__title">{b.title}</div>
                <div className="dj-mitem__meta"><span className="dj-num">SEO {b.seo || '—'}</span><span className="dj-num">발행 {b.date}</span>{b.views > 0 && <span className="dj-num">조회 {b.views.toLocaleString()}</span>}</div>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="dj-tablewrap">
          <table className="dj-table">
            <thead><tr><th>제목</th><th>대표 키워드</th><th>SEO 점수</th><th>발행일</th><th className="r">조회수</th><th>상태</th></tr></thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b.id} onClick={() => setSel(b.id)} className={sel === b.id ? 'is-selected' : ''}>
                  <td><b style={{ fontWeight: 600 }}>{b.title}</b></td>
                  <td><Badge tone="accent">{b.keyword}</Badge></td>
                  <td><div className="dj-row" style={{ width: 140 }}><Bar v={b.seo} tone={b.seo >= 85 ? 'var(--t-green)' : b.seo >= 70 ? 'var(--t-amber)' : 'var(--t-rose)'} /><span className="dj-num" style={{ width: 24 }}>{b.seo || '—'}</span></div></td>
                  <td className="dj-num dj-muted">{b.date}</td>
                  <td className="r dj-num">{b.views ? b.views.toLocaleString() : '—'}</td>
                  <td><StatusBadge status={b.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Drawer open={!!cur} onClose={() => setSel(null)} title="원고 상세" width={480}
        footer={<><Btn kind="outline" onClick={() => setSel(null)}>닫기</Btn><Btn kind="primary" icon="Send" onClick={() => { toastMsg('발행을 예약했습니다'); setSel(null); }}>발행 예약</Btn></>}>
        {cur && (
          <div>
            <h4 style={{ fontSize: '1.15em', fontWeight: 700, lineHeight: 1.4 }}>{cur.title}</h4>
            <div className="dj-row" style={{ marginTop: 8 }}><Badge tone="accent">{cur.keyword}</Badge><StatusBadge status={cur.status} /></div>
            <div className="dj-section-title">SEO 체크</div>
            {[['제목에 대표 키워드 포함', true], ['본문 1,500자 이상', cur.seo > 70], ['소제목(H2) 3개 이상', cur.seo > 80], ['이미지 대체텍스트', cur.seo > 85], [`지역 키워드(${localKw}) 포함`, true]].map(([l, ok]) => (
              <div key={l} className="dj-row" style={{ padding: '6px 0', color: ok ? 'var(--ink)' : 'var(--muted)' }}><Icon n={ok ? 'CircleCheck' : 'CircleDashed'} s={16} style={{ color: ok ? 'var(--t-green)' : 'var(--subtle)' }} />{l}</div>
            ))}
            {showRef && <><div className="dj-section-title">연관 레퍼런스</div>
            <div className="dj-mitem" style={{ boxShadow: 'inset 0 0 0 1px var(--line)' }}><Thumb w={40} h={52} /><div className="dj-mitem__main"><div className="dj-mitem__title" style={{ fontSize: 13 }}>왁싱 주기, 몇 주가 가장 좋을까</div><div className="dj-mitem__meta"><PlatformTag id="yt" />6.4만</div></div></div></>}
          </div>
        )}
      </Drawer>
    </section>
  );
}


function BlogPage() {
  const { bp } = useApp();
  return (
    <div className="dj-page">
      <PageHead title="블로그 콘텐츠 관리" desc={bp === 'mobile' ? null : '네이버 블로그 원고의 키워드 · SEO 점수 · 발행 일정을 관리합니다'} />
      <div style={{ display: 'grid', gap: 36 }}>
        <BlogWriter />
        <DBlogBoard />
        <BlogBoard name="영일크레인" data={DJ_DATA.BLOG_YI} localKw="지역명" />
      </div>
    </div>
  );
}

function NotionPage() {
  const { bp, toastMsg, setDejourFit, dejourFull, setDejourFull, go } = useApp();
  const [q, setQ] = useState('');
  const [type, setType] = useState('전체');
  const [view, setView] = useState('office');
  const office = view === 'office';
  const fit = bp === 'mobile' && office;
  const officeSrc = new URL('office/index.html', document.baseURI).href;
  const [bag, setBag] = useState(null);
  const [findErr, setFindErr] = useState('');
  useEffect(() => {
    if (office) return;
    let on = true;
    loadFindIndex().then((items) => { if (on) setBag(items); }, () => { if (on) setFindErr('자료를 불러오지 못했습니다.'); });
    return () => { on = false; };
  }, [office]);
  const ql = q.trim().toLowerCase();
  const shown = (bag || []).filter((it) => (type === '전체' || it.kind === type) && (!ql || (it.title + ' ' + it.sub).toLowerCase().includes(ql)));
  useEffect(() => {
    setDejourFit(fit);
    if (!fit) setDejourFull(false);
    return () => setDejourFit(false);
  }, [fit]);
  return (
    <div className={fit ? `dj-page dj-dejour${dejourFull ? ' is-full' : ''}` : office ? 'dj-page dj-dejour-pc' : 'dj-page'}>
      {!fit && <PageHead actions={<>
          <Seg items={[{ value: 'office', label: 'AI Office' }, { value: 'list', label: '자료 목록' }]} value={view} onChange={setView} />
          {!office && <Btn kind="outline" icon="RefreshCw" onClick={() => toastMsg('노션과 동기화했습니다')}>동기화</Btn>}
        </>} />}
      {office ? (
        <iframe title="DEJOUR AI Office" className={fit ? 'dj-dejour__frame' : 'dj-dejour-pc__frame'} src={officeSrc} />
      ) : (
        <>
          <div className="dj-toolbar" style={{ paddingTop: 0 }}>
            <SearchInput value={q} onChange={setQ} placeholder="업무관리, 레퍼런스, 리소스, 자료 검색" style={{ flex: '1 1 240px', maxWidth: bp === 'mobile' ? 'none' : 420 }} />
            <Seg items={['전체', '업무관리', '레퍼런스', '리소스', '자료']} value={type} onChange={setType} />
          </div>
          {findErr && <p className="dj-muted">{findErr}</p>}
          {!findErr && !bag && <p className="dj-muted">불러오는 중…</p>}
          {bag && !shown.length && <Empty text={q ? `"${q}" 검색 결과가 없습니다` : '항목이 없습니다'} />}
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fill, minmax(${bp === 'mobile' ? 260 : 280}px, 1fr))`, gap: 'var(--gap)' }}>
            {shown.slice(0, 60).map((n, i) => (
              <div key={n.kind + n.title + i} className="dj-card" style={{ textAlign: 'left', padding: 18, gap: 10 }}>
                <button type="button" style={{ display: 'flex', gap: 14, textAlign: 'left', background: 'none', border: 0, padding: 0 }} onClick={() => { go(n.go); if (n.href) window.open(n.href, '_blank', 'noopener'); }}>
                  <span className="dj-shortcut__ico"><Icon n={n.kind === '리소스' ? 'KeyRound' : n.kind === '레퍼런스' ? 'Library' : n.kind === '업무관리' ? 'ClipboardList' : 'FileText'} s={16} /></span>
                  <span><b style={{ display: 'block', fontWeight: 600 }}>{n.title}</b><span className="dj-muted" style={{ fontSize: 12 }}>{n.kind}{n.sub ? ' · ' + n.sub : ''}</span></span>
                </button>
                {(n.kind === '업무관리' || n.kind === '레퍼런스') && <SplitAdd source="notion" raw={n.href} title={n.title} sourceUrl={n.href} sourceMenu="드쥬르" />}
              </div>
            ))}
          </div>
        </>
      )}
      {fit && dejourFull && <button type="button" className="dj-dejour__exit" aria-label="전체화면 닫기" onClick={() => setDejourFull(false)}>✕</button>}
    </div>
  );
}

const APP_OPEN = 'https://www.appsheet.com/start/48589748-a15e-482a-9e95-0b631b1ecb74?platform=desktop';
const kstToday = () => new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
const monthStart = () => kstToday().slice(0, 8) + '01';
const won = (n) => { const x = Number(n); return Number.isFinite(x) ? x.toLocaleString('ko-KR') : ''; };
// 24시간 표기를 읽기 쉬운 한국어로 (21:00 → 밤 9시, 14:30 → 오후 2시 30분)
function koreanClock(time) {
  const t = String(time == null ? '' : time).trim();
  if (!t) return '시간 미정';
  const m = t.match(/(\d{1,2})\s*(?::|시)\s*(\d{1,2})?/);
  if (!m) return t;
  const hh = Number(m[1]) % 24;
  const mm = Number(m[2] || 0);
  const part = hh < 5 ? '새벽' : hh < 12 ? '오전' : hh === 12 ? '낮' : hh < 18 ? '오후' : hh < 21 ? '저녁' : '밤';
  const h = hh % 12 || 12;
  return `${part} ${h}시${mm ? ' ' + mm + '분' : ''}`;
}
function resWhen(date, time) {
  const d = String(date || '');
  if (d.length < 10) return d;
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  const dt = new Date(d + 'T12:00:00');
  return `${Number(d.slice(5, 7))}.${d.slice(8, 10)} (${days[dt.getDay()]}) ${koreanClock(time)}`;
}
function openApp() { window.open(APP_OPEN, '_blank', 'noopener'); }

// ── 설탕이 예약·매출 체크보드 ('예약내역' 칸) ──
// 예약 응답에는 시술·금액 칸이 없어, 캘린더 제목("홍길동님 올누드 70,000원, 눈썹 30,000원")에서 읽는다.
function checkParse(r) {
  const title = String(r.제목 || '').trim();
  const m = title.match(/^(.+?님(?:\s*\([^)]*\))?)\s*(.*)$/);
  const prices = title.match(/\d[\d,]*\s*원/g) || [];
  return {
    name: String(r.고객명 || '').trim() || (m ? m[1] : title) || '(이름 없음)',
    treat: m ? m[2] : (r.고객명 ? title : ''),
    amount: prices.length ? prices.reduce((n, x) => n + Number(x.replace(/\D/g, '')), 0) : NaN,
  };
}
// 미니앱(dejour-sales-board)과 같은 규칙: 매출 시트(CRM-2 매출내역 → CRM-1 '매출내역(연동)')를 날짜 + 고객으로 예약과 잇는다.
// 지난번 자료를 이 기기에 두고 먼저 보여 준다 (새 자료는 뒤에서 받아 바꿈)
const crmCache = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('dj_crm_' + k)); localStorage.setItem('dj_crm_' + k, JSON.stringify(v)); } catch (e) { return null; } };
const nameKey = (s) => String(s || '').replace(/\s/g, '').replace(/님.*$/, ''); // 이동국님N → 이동국
const EDIT_KINDS = [['메모수정', '📝 메모수정'], ['매출수정', '💰 매출수정']];

function SugarSend({ r }) {
  const [memo, setMemo] = useState('');
  const [state, setState] = useState('');
  const send = (kind) => {
    setState('busy');
    fetch('/api/sugar/order', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ kind, memo, 예약ID: r.예약ID, 날짜: r.날짜, 시간: r.시간, 고객ID: r.고객ID, 고객명: r.고객명, 제목: r.제목 }),
    }).then(async (res) => {
      const p = await res.json().catch(() => ({}));
      if (!res.ok || !p.ok) throw new Error(p.error || 'fail');
      setMemo(''); setState(kind + ' 요청을 설탕이에게 보냈어요');
    }).catch(() => setState('보내지 못했어요. 다시 눌러 주세요.'));
  };
  return (
    <div className="dj-milk__send">
      <input aria-label="메모" placeholder="시술·결제 메모 적고 아래 수정 버튼 누르세요" maxLength={200} value={memo} onChange={(e) => setMemo(e.target.value)} />
      <div>{EDIT_KINDS.map(([k, label]) => <button type="button" key={k} className={k === '매출수정' ? 'is-sales' : ''} disabled={state === 'busy'} onClick={() => send(k)}>{label}</button>)}</div>
      {state && <p role="status">{state === 'busy' ? '보내는 중…' : state}</p>}
    </div>
  );
}

// 예약금은 다음 시술 몫이라 그날 매출 합계에서 뺀다 (원장님 지시 12/06)
const isDeposit = (s) => String(s.시술제품명 || '').replace(/\s/g, '') === '예약금';
function CheckBoard({ data, onRefresh }) {
  const today = kstToday();
  const rows = Array.isArray(data.reservations) ? data.reservations : [];
  const [sheet, setSheet] = useState(() => crmCache('sheet')); // null = 시트를 못 읽음 → 캘린더 금액으로 대신
  useEffect(() => {
    const end = new Date(Date.parse(today + 'T00:00:00Z') + 59 * 864e5).toISOString().slice(0, 10);
    fetch('/api/crm?action=search&start=' + today + '&end=' + end)
      .then((res) => res.json())
      .then((p) => { if (p && p.ok !== false && p.data) { setSheet(p.data.rows || []); crmCache('sheet', p.data.rows || []); } })
      .catch(() => {});
  }, [data.updatedAt]);
  const offOf = (d) => Math.round((new Date(d + 'T00:00:00+09:00') - new Date(today + 'T00:00:00+09:00')) / 86400000);
  const toneOf = (off) => (off === 0 ? 'today' : off === 1 ? 'tomorrow' : off === 2 ? 'monday' : 'future');
  const view = (r) => {
    const x = checkParse(r);
    const sales = !sheet ? null : sheet.filter((s) => s.날짜 === r.날짜 && !isDeposit(s) && (r.고객ID && s.고객ID ? String(s.고객ID) === String(r.고객ID) : nameKey(s.고객명) === nameKey(x.name)));
    const sum = sales ? sales.reduce((n, s) => n + (Number(s.결제금액) || 0), 0) : NaN;
    const has = !!(sales && sales.length);
    const notes = has ? sales.map((s) => String(s.메모 || '').trim()).filter(Boolean) : [];
    if (has && Number.isFinite(x.amount) && x.amount !== sum) notes.unshift(`캘린더 ${won(x.amount)}원 표기 · 시트 ${sales.length}건 합산 ${won(sum)}원 반영됨`);
    return {
      x, has, sales,
      service: has ? sales.map((s) => `${s.시술제품명 || s.대분류 || ''} ${won(s.결제금액)}`.trim()).join(' + ') : x.treat,
      amount: has ? sum : x.amount,
      note: notes.join(' · '),
    };
  };
  const todayRows = rows.filter((r) => r.날짜 === today);
  const nextRows = rows.filter((r) => r.날짜 > today);
  const views = todayRows.map(view);
  const total = sheet ? sheet.filter((s) => s.날짜 === today && !isDeposit(s)).reduce((n, s) => n + (Number(s.결제금액) || 0), 0) : views.map((v) => v.amount).filter(Number.isFinite).reduce((a, b) => a + b, 0);
  const card = (r, v) => {
    const off = offOf(r.날짜);
    const dt = new Date(r.날짜 + 'T12:00:00+09:00');
    const when = (off === 0 ? '' : `${Number(r.날짜.slice(5, 7))}/${Number(r.날짜.slice(8, 10))}(${'일월화수목금토'[dt.getDay()]}) `) + koreanClock(r.시간);
    return (
      <article className="dj-milk__card" data-day={toneOf(off)} key={r.예약ID + r.날짜 + r.시간}>
        <div className="dj-milk__top">
          <span className="dj-milk__time">{when}</span>
          <b className="dj-milk__who">{v.x.name}</b>
          {sheet && <span className={`dj-milk__pill ${v.has ? 'is-ok' : 'is-new'}`}>{v.has ? '등록완료' : '예약 확정'}</span>}
        </div>
        {(v.service || Number.isFinite(v.amount)) && (
          <div className="dj-milk__service">
            <span className="dj-milk__treat">{v.service}</span>
            {Number.isFinite(v.amount) && <b className="dj-milk__won">{won(v.amount)}원</b>}
          </div>
        )}
        {v.note && <div className="dj-milk__note">{v.note}</div>}
        <SugarSend r={r} />
      </article>
    );
  };
  return (
    <div className="dj-milk">
      <div className="dj-milk__summary">
        <div className="dj-milk__stats">
          <div className="dj-milk__stat"><span>오늘 예약</span><b>{todayRows.length}건</b></div>
          <div className="dj-milk__stat"><span>시트 매출등록</span><b>{sheet ? `${views.filter((v) => v.has).length} / ${todayRows.length}` : '—'}</b></div>
          <div className="dj-milk__stat"><span>오늘 합계</span><b className="is-money">{won(total)}원</b></div>
        </div>
      </div>
      <h3 className="dj-milk__title">오늘 예약 · 매출 현황 ({todayRows.length}건)</h3>
      {todayRows.length ? <div className="dj-milk__cards">{todayRows.map((r, i) => card(r, views[i]))}</div> : <div className="dj-milk__empty">오늘 예약이 없어요.</div>}
      {!!nextRows.length && <h3 className="dj-milk__title">내일 · 모레 · 다음 예약 ({nextRows.length}건)</h3>}
      {!!nextRows.length && <div className="dj-milk__cards">{nextRows.map((r) => card(r, view(r)))}</div>}
      <button type="button" className="dj-milk__refresh" onClick={onRefresh}>🔄 최신 캘린더·시트 현황 다시 불러오기</button>
    </div>
  );
}

// 설탕이 채팅방: 피클 미니앱 원본(sugar-chat/index.html)을 그대로 띄운다 — 디자인은 원본이 기준
function SugarChatPage() {
  return <iframe className="dj-sugarchat" src="/sugar-chat/index.html" title="설탕이 채팅방" />;
}

function AppSheetPage() {
  const { bp } = useApp();
  const mobile = bp === 'mobile';
  const [home, setHome] = useState(() => crmCache('home'));
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(true);
  const [big, setBig] = useState('');
  const [look, setLook] = useState('');
  const [cid, setCid] = useState('');
  const [pick, setPick] = useState(false);
  const [listQ, setListQ] = useState('');
  const [found, setFound] = useState(null);
  const [finding, setFinding] = useState(false);
  const [findErr, setFindErr] = useState('');
  const load = () => {
    setBusy(true); setErr('');
    fetch('/api/crm?action=home').then(async (r) => {
      const p = await r.json().catch(() => ({}));
      if (!r.ok || p.ok === false) throw new Error(p.error || 'fail');
      setHome(p.data || {}); crmCache('home', p.data || {});
      setBusy(false);
    }).catch(() => { setErr('fail'); setBusy(false); });
  };
  useEffect(load, []);
  // 예약이 새로 들어오면 5분 안에 알아서 다시 읽는다
  useEffect(() => { const id = setInterval(load, 300000); return () => clearInterval(id); }, []);
  const data = home || {};
  const customers = data.customers || [];
  const runSearch = () => {
    setFinding(true); setFindErr('');
    // 날짜칸은 숨김: 고객을 고르면 전체 기간, '전체'면 이번 달
    const q = '/api/crm?action=search&start=' + (cid ? '2000-01-01' : monthStart()) + '&end=' + kstToday() + (cid ? '&customerId=' + encodeURIComponent(cid) : '');
    fetch(q).then(async (r) => {
      const p = await r.json().catch(() => ({}));
      if (!r.ok || p.ok === false) throw new Error(p.error || 'fail');
      setFound(p.data || {});
      setFinding(false);
    }).catch(() => { setFindErr('fail'); setFinding(false); });
  };
  const people = [...customers].sort((a, b) => String(b.최근방문일 || '').localeCompare(String(a.최근방문일 || '')));
  const q = listQ.trim();
  const shownPeople = !q ? people : people.filter((c) => (String(c.고객명 || '') + ' ' + String(c.휴대폰 || '')).includes(q));
  const lq = look.trim();
  const picks = lq ? customers.filter((c) => (String(c.고객명 || '') + String(c.휴대폰 || '')).includes(lq)).slice(0, 8) : customers.slice(0, 8);
  const cards = {
    res: <CheckBoard data={data} onRefresh={load} />,
    sales: (
      <table className="dj-crm__table">
        <thead><tr><th>년월</th><th className="r">총건수</th><th className="r">총매출액</th></tr></thead>
        <tbody>{[...(data.monthly || [])].sort((a, b) => String(b.년월).localeCompare(String(a.년월))).map((r) => (
          <tr key={r.년월}><td>{r.년월}</td><td className="r">{won(r.총건수)}</td><td className="r">{won(r.총매출액)}</td></tr>
        ))}</tbody>
      </table>
    ),
    people: (
      <div>
        <input className="dj-crm__q" aria-label="고객 검색" placeholder="이름 · 휴대폰" value={listQ} onChange={(e) => setListQ(e.target.value)} />
        <ul className="dj-crm__list">
          {shownPeople.map((c) => (
            <li key={c.고객ID}>
              <div><b>{c.고객명}</b><span>{c.휴대폰}</span><em className="clip">{c.고객정보}</em></div>
              <button type="button" aria-label="앱시트에서 열기" onClick={openApp}>›</button>
            </li>
          ))}
        </ul>
      </div>
    ),
    treat: (
      <table className="dj-crm__table">
        <thead><tr><th>시술명</th><th className="r">건수</th><th className="r">금액</th></tr></thead>
        <tbody>{[...(data.treatments || [])].sort((a, b) => Number(b.건수) - Number(a.건수)).map((r) => (
          <tr key={r.시술명}><td>{r.시술명}</td><td className="r">{won(r.건수)}</td><td className="r">{won(r.금액)}</td></tr>
        ))}</tbody>
      </table>
    ),
    prod: (
      <table className="dj-crm__table">
        <thead><tr><th>제품명</th><th className="r">건수</th><th className="r">금액</th></tr></thead>
        <tbody>{[...(data.products || [])].sort((a, b) => Number(b.건수) - Number(a.건수)).map((r) => (
          <tr key={r.제품명}><td>{r.제품명}</td><td className="r">{won(r.건수)}</td><td className="r">{won(r.금액)}</td></tr>
        ))}</tbody>
      </table>
    ),
    chat: <iframe className="dj-crm__chat" src="/sugar-chat/index.html" title="설탕이 채팅방" />,
    gender: (
      <table className="dj-crm__table">
        <thead><tr><th>년월</th><th>성별</th><th className="r">고객수</th><th className="r">총영업액</th></tr></thead>
        <tbody>{[...(data.genderMonthly || [])].sort((a, b) => String(b.년월).localeCompare(String(a.년월))).map((r, i) => (
          <tr key={r.년월 + r.성별 + i}><td>{r.년월}</td><td>{r.성별}</td><td className="r">{won(r.고객수)}</td><td className="r">{won(r.총영업액)}</td></tr>
        ))}</tbody>
      </table>
    ),
  };
  const tiles = [
    ['res', '예약·매출', true],
    ['sales', '매출', false],
    ['chat', '설탕이 채팅방', false],
    ['treat', '시술', false],
    ['prod', '제품', false],
    ['gender', '고객수', false],
  ];
  const tile = (id, title, wide) => (
    <section key={id} className={`dj-crm__card${wide ? ' is-wide' : ''}${big === id ? ' is-big' : ''}`} data-k={id}>
      <header><b>{title}</b><button type="button" aria-label={big === id ? '닫기' : '크게 보기'} onClick={() => setBig(big === id ? '' : id)}>{big === id ? '✕' : '⤢'}</button></header>
      <div className="dj-crm__body">{cards[id]}</div>
    </section>
  );
  return (
    <div className="dj-page dj-crmpage">
      <div className="dj-crmpage__bar">
        <h1>고객관리</h1>
        <div className="dj-crm__filters">
          <div className="dj-rel">
            <input aria-label="고객" placeholder="고객 전체" value={look} onFocus={() => setPick(true)} onChange={(e) => { setLook(e.target.value); setCid(''); setPick(true); }} />
            {pick && (
              <div className="dj-crm__picks">
                <button type="button" onClick={() => { setLook(''); setCid(''); setPick(false); }}>전체</button>
                {picks.map((c) => (
                  <button type="button" key={c.고객ID} onClick={() => { setLook(c.고객명 || ''); setCid(String(c.고객ID || '')); setPick(false); }}>{c.고객명} {c.휴대폰 || ''}</button>
                ))}
              </div>
            )}
          </div>
          <button type="button" onClick={() => { setPick(false); runSearch(); }} disabled={finding}>{finding ? '…' : '조회'}</button>
        </div>
        <span>{home ? String(data.updatedAt || '').replace(/-/g, '/') : ''}</span>
        <button type="button" onClick={load} aria-label="새로고침" title="새로고침"><Icon n="RefreshCw" /></button>
        <button type="button" onClick={openApp} title="앱시트를 새 탭에서 열기">고객관리</button>
      </div>
      {err && <p className="dj-crm__fail">데이터를 불러오지 못했어요 <button type="button" onClick={load}>다시 시도</button></p>}
      {findErr && <p className="dj-crm__fail">조회하지 못했어요 <button type="button" onClick={runSearch}>다시 시도</button></p>}
      {found && (
        <section className="dj-crm__result" aria-label="고객 조회 결과">
          <header><b>{cid ? look : '이번 달 전체'} · {found.count || (found.rows || []).length}건 · {won(found.total)}원</b><button type="button" aria-label="결과 닫기" onClick={() => setFound(null)}>✕</button></header>
          <div>
            <table className="dj-crm__table">
              <thead><tr><th>날짜</th><th>고객명</th><th>시술제품명</th><th className="r">결제금액</th></tr></thead>
              <tbody>{(found.rows || []).map((row, i) => (
                <tr key={i}><td>{row.날짜}</td><td>{row.고객명}</td><td>{row.시술제품명}</td><td className="r">{won(row.결제금액)}</td></tr>
              ))}</tbody>
            </table>
          </div>
        </section>
      )}
      {busy && !home && <div className={`dj-crm${mobile ? ' is-mobile' : ''}`}>{tiles.map(([id]) => <div key={id} className={`dj-crm__card dj-crm__bone${id === 'res' ? ' is-wide' : ''}`} data-k={id} />)}</div>}
      {home && <div className={`dj-crm${mobile ? ' is-mobile' : ''}`}>{tiles.map(([id, title, wide]) => tile(id, title, wide))}</div>}
    </div>
  );
}

// ── 설정: 브랜드 · 메뉴 편집 (이름/순서/표시/모바일 탭) ──
function SettingsPage() {
  const { cfg, setCfg, bp, toastMsg } = useApp();
  const [tab, setTab] = useState(() => {
    let t = null;
    try { t = sessionStorage.getItem('dj.settingsTab'); sessionStorage.removeItem('dj.settingsTab'); } catch (e) {}
    return t === 'brand' || t === 'agent' ? t : 'menu';
  });
  const mobile = bp === 'mobile';
  const menus = cfg.menus;
  const setMenus = (m) => setCfg('menus', m);
  const mv = (i, d) => { const a = [...menus]; const j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; setMenus(a); };
  const [dragI, setDragI] = useState(null);
  const toggleTab = (id) => {
    const t = cfg.mobileTabs.includes(id) ? cfg.mobileTabs.filter((x) => x !== id) : [...cfg.mobileTabs, id];
    setCfg('mobileTabs', t);
  };
  return (
    <div className="dj-page" style={{ maxWidth: 960 }}>
      <PageHead title="설정" desc={mobile ? null : '대시보드 이름, 메뉴 구성을 관리합니다'} />
      <Tabs items={[{ value: 'menu', label: '메뉴 구성' }, { value: 'brand', label: '브랜드' }, { value: 'agent', label: 'Agent' }]} value={tab} onChange={setTab} />
      <div style={{ height: 18 }} />
      {tab === 'menu' && (
        <div className="dj-stackv">
          <Card title="사이드바 메뉴" sub="이름을 클릭해 수정하고, 드래그하거나 화살표로 순서를 바꾸세요" pad={false}>
            {menus.map((m, i) => (
              <div key={m.id} draggable={!mobile}
                onDragStart={() => setDragI(i)} onDragOver={(e) => e.preventDefault()}
                onDrop={() => { if (dragI == null) return; const a = [...menus]; const [it] = a.splice(dragI, 1); a.splice(i, 0, it); setMenus(a); setDragI(null); }}
                className="dj-row" style={{ padding: mobile ? '8px 12px' : '8px 20px', gap: 10, borderTop: '1px solid var(--line-2)', opacity: m.visible ? 1 : 0.5, background: dragI === i ? 'var(--surface-2)' : 'transparent' }}>
                {!mobile && <Icon n="GripVertical" s={15} style={{ color: 'var(--subtle)', cursor: 'grab' }} />}
                <span className="dj-kpi__ico"><Icon n={MENU_ICONS[m.id]} s={15} /></span>
                <input className="dj-input" value={m.label} onChange={(e) => setMenus(menus.map((x) => x.id === m.id ? { ...x, label: e.target.value } : x))} style={{ flex: 1, border: '1px solid transparent', background: 'transparent', fontWeight: 500 }} onFocus={(e) => e.target.style.borderColor = ''} />
                <IconBtn icon="ChevronUp" s={15} title="위로" onClick={() => mv(i, -1)} />
                <IconBtn icon="ChevronDown" s={15} title="아래로" onClick={() => mv(i, 1)} />
                <button className={`dj-switch ${m.visible ? 'is-on' : ''}`} disabled={m.id === 'home'} onClick={() => setMenus(menus.map((x) => x.id === m.id ? { ...x, visible: !x.visible } : x))} aria-label="표시" style={{ opacity: m.id === 'home' ? 0.4 : 1 }} />
              </div>
            ))}
          </Card>
          <Card title="메뉴 그룹 제목" sub="사이드바에서 메뉴 묶음 위에 표시되는 제목입니다">
            <div style={{ display: 'grid', gap: 12, maxWidth: 520 }}>
              {[['collect', '수집 · 분석'], ['make', '제작 · 성과'], ['etc', '자료 · 관리']].map(([k, d]) => (
                <div key={k}><div className="dj-label">{d} 그룹</div>
                  <input id={`dj-group-${k}`} className="dj-input" value={(cfg.groupLabels || {})[k] ?? d} placeholder={d}
                    onChange={(e) => setCfg('groupLabels', { ...(cfg.groupLabels || {}), [k]: e.target.value })} />
                </div>
              ))}
              <Btn kind="ghost" size="sm" icon="RotateCcw" style={{ justifySelf: 'start' }}
                onClick={() => setCfg('groupLabels', { collect: '수집 · 분석', make: '제작 · 성과', etc: '자료 · 관리' })}>기본 제목으로 되돌리기</Btn>
            </div>
          </Card>
          <Card title="모바일 하단 탭" sub={`고른 메뉴가 하단에 나옵니다. 많으면 옆으로 넘기면 됩니다 (${cfg.mobileTabs.length}개)`}>
            <div className="dj-row" style={{ flexWrap: 'wrap' }}>
              {menus.filter((m) => m.visible).map((m) => (
                <button key={m.id} className={`dj-chip ${cfg.mobileTabs.includes(m.id) ? 'is-active' : ''}`} onClick={() => toggleTab(m.id)}>
                  <Icon n={MENU_ICONS[m.id]} s={13} />{m.label}
                </button>
              ))}
            </div>
          </Card>
        </div>
      )}
      {tab === 'brand' && (
        <Card>
          <div style={{ display: 'grid', gap: 16, maxWidth: 520 }}>
            <div className="dj-row" style={{ gap: 16 }}>
              <Logo cfg={cfg} size={56} />
              <div style={{ display: 'grid', gap: 6 }}>
                <label className="dj-btn dj-btn--outline dj-btn--sm" style={{ cursor: 'pointer' }}>
                  <Icon n="Upload" s={14} /><span>로고 이미지 업로드</span>
                  <input type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => setCfg('logoImage', rd.result); rd.readAsDataURL(f); }} />
                </label>
                {cfg.logoImage && <Btn kind="ghost" size="sm" onClick={() => setCfg('logoImage', '')}>이미지 제거</Btn>}
              </div>
            </div>
            <div><div className="dj-label">로고 글자 (이미지 없을 때)</div><input className="dj-input" maxLength={2} value={cfg.logoText} onChange={(e) => setCfg('logoText', e.target.value)} /></div>
            <div><div className="dj-label">대시보드 이름</div><input className="dj-input" value={cfg.brandName} onChange={(e) => setCfg('brandName', e.target.value)} /></div>
            <div><div className="dj-label">보조 문구</div><input className="dj-input" value={cfg.brandSub} onChange={(e) => setCfg('brandSub', e.target.value)} /></div>
          </div>
        </Card>
      )}
      {tab === 'agent' && <AgentSettings />}
    </div>
  );
}

// ── Agent (전담 비서). 주소는 여기서 고친다. 이 브라우저에만 저장되고 코드에는 안 올라간다.
function AgentSettings() {
  const { cfg, setCfg, toastMsg } = useApp();
  const shown = agentHref(cfg);
  const save = (v) => {
    const t = v.trim();
    if (!t || t === AGENT_HUB) {
      if (!cfg.agentUrl && !cfg.agentPc) return;
      setCfg({ agentUrl: '', agentPc: '' });
      toastMsg('기본 주소로 돌려 두었어요');
      return;
    }
    if (!AGENT_URL_RE.test(t)) { toastMsg('https:// 또는 claude:// 로 시작하는 주소만 넣을 수 있어요'); return; }
    if (t === shown) return;
    setCfg({ agentUrl: t, agentPc: AGENT_PC_RE.test(t) ? t : '' });
    toastMsg('저장했어요. 상단 Agent가 이 주소로 열립니다');
  };
  return (
    <Card title="Agent (전담 비서)" sub="상단 Agent 버튼이 열 주소입니다. 세션이 바뀌면 여기만 고치세요. 이 브라우저에만 저장되고, 코드에는 올라가지 않습니다">
      <div style={{ display: 'grid', gap: 8, maxWidth: 560 }}>
        <div className="dj-label">Agent가 열 주소</div>
        <input id="dj-agentUrl" className="dj-input" placeholder={AGENT_HUB} defaultValue={shown}
          onBlur={(e) => save(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') e.target.blur(); }} />
        <div className="dj-muted" style={{ fontSize: 12 }}>https:// 또는 claude:// 로 시작하는 주소를 넣고 칸 밖을 누르세요. 비우면 기본 주소({AGENT_HUB})로 돌아갑니다. claude:// 는 크롬에서 스튜디오를 직접 열었을 때 앱으로 열립니다.</div>
      </div>
    </Card>
  );
}

// ── 크레인: 대표님 업무 (공용 yl-studio.jsx 사용 · /crane 단독 화면과 동일) ──
function YlStudioPage() {
  return (
    <div className="dj-page" style={{ maxWidth: 1120 }}>
      <CraneSplit />
      <YlStudioBoard style={{ marginTop: 12 }} />
    </div>
  );
}

// ── 업무 관리 (노션 보기 8탭, 읽기만) ──
const WORK_DB = 'https://app.notion.com/p/7cf69dccc5a242e18b9a5b6d38acd1f6';
const WORK_DB_OPEN = WORK_DB + '?v=3fe327150f2f81b39157000cad2b14f1';
function workOpenUrl(title, url) {
  return workPlain(title).replace(/\s+/g, '') === '대표님업무테스트' ? WORK_DB_OPEN : (url || '');
}
const WORK_TABS = [
  { id: 'ing', label: 'ING', v: '3fe327150f2f81b39157000cad2b14f1', view: 'cards', bg: '#ffd1e5', icon: '◎' },
  { id: 'star', label: '중요', v: '41d327150f2f80adb3c9000c131aa048', view: 'cards', bg: '#fff3b0', icon: '★' },
  { id: 'yt', label: 'Youtube', v: '40c327150f2f802aa6b7000c824b2803', view: 'cards', bg: '#ffd6ea', icon: '▶' },
  { id: 'fin', label: 'Done', v: '2b030d27f08c4e5b91e2d812fa1f3535', view: 'cards', bg: '#d7f5c8', icon: 'check' },
  { id: 'hold', label: '보류', v: '402327150f2f80cd9bbe000cce6907c6', view: 'brief', bg: '#eeeaf2', icon: '❚❚' },
  { id: 'week', label: 'status', v: '3fe327150f2f809db1e7000c2b51f31f', view: 'board', bg: '#e6dff8', icon: '◎' },
  { id: 'month', label: 'month', v: '3fe327150f2f803bbc1c000c84d22cd9', view: 'date', bg: '#ffe3c4', icon: '▦' },
  { id: 'pick', label: '피클', v: '416327150f2f808bb402000cab73cb96', view: 'pick', bg: '#e7ddff', icon: '📒' },
];

function workPlain(s) {
  return String(s || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6])>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function workStatuses(raw) {
  if (Array.isArray(raw)) return raw.map((x) => String(x)).filter(Boolean);
  const s = String(raw || '').trim();
  if (!s) return [];
  try {
    const j = JSON.parse(s);
    if (Array.isArray(j)) return j.map((x) => String(x)).filter(Boolean);
  } catch (e) {}
  return [s];
}

function workDay(iso) {
  const t = Date.parse(iso || '');
  if (!Number.isFinite(t)) return '';
  const n = new Date(t + 9 * 36e5);
  const p = (x) => String(x).padStart(2, '0');
  return n.getUTCFullYear() + '.' + p(n.getUTCMonth() + 1) + '.' + p(n.getUTCDate());
}

async function loadWork(v) {
  const rows = [];
  let cursor = '';
  for (let i = 0; i < 30; i++) {
    const q = '/api/office/view?view=' + encodeURIComponent(WORK_DB + '?v=' + v) + (cursor ? '&cursor=' + encodeURIComponent(cursor) : '');
    let r;
    try { r = await fetch(q); } catch (e) { throw { code: 'server_unavailable' }; }
    const p = await r.json().catch(() => ({}));
    if (!r.ok) throw { code: p.error || 'server_unavailable' };
    rows.push(...(p.results || []));
    if (!p.has_more || !p.next_cursor) break;
    cursor = p.next_cursor;
  }
  return rows;
}

function WorkPageIcon({ icon }) {
  if (/^https?:\/\//.test(icon || '')) return <img src={icon} alt="" style={{ width: 18, height: 18, objectFit: 'contain', flex: 'none', marginTop: 1 }} />;
  if (icon) return <span aria-hidden="true" style={{ fontSize: 16, lineHeight: 1.2, flex: 'none' }}>{icon}</span>;
  return <span aria-hidden="true" style={{ width: 16, height: 16, marginTop: 2, flex: 'none', border: '1.5px solid #c8c2c6', borderRadius: 3 }} />;
}

const WORK_BOARD = [
  { name: '중요', bg: '#f6f1fb', badge: '#e6d9f8', ink: '#6b5b8a', line: '#e4d7f2' },
  { name: '진행중', bg: '#eef5fb', badge: '#d5e8f8', ink: '#3d6f99', line: '#d3e4f4' },
  { name: '대기', bg: '#fbf8ee', badge: '#f3e6b8', ink: '#8a7340', line: '#efe4c4' },
  { name: '수집', bg: '#fdf3f1', badge: '#f8d9d4', ink: '#a86a62', line: '#f3ddd9' },
  { name: '보류', bg: '#f4f3f5', badge: '#e7e5e8', ink: '#6e6872', line: '#e6e4e7' },
  { name: '완료', bg: '#f1f8f0', badge: '#d7eed4', ink: '#4d8a55', line: '#d7ead4' },
];

function WorkBoard({ rows, onAdd }) {
  const [making, setMaking] = useState('');
  function add(name) {
    if (making) return;
    const tab = window.open('', '_blank');
    setMaking(name);
    postOffice('work/add', { title: '새 업무', date: workSpan().today, status: name }).then((p) => {
      if (p.url && tab) tab.location = p.url;
      else if (tab) tab.close();
      setMaking('');
      if (onAdd) onAdd();
    }, () => { if (tab) tab.close(); setMaking(''); });
  }
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(200px, 1fr))', gap: 12, alignItems: 'start', overflowX: 'auto' }}>
      {WORK_BOARD.map((col) => {
        const items = rows.filter((row) => workStatuses(row['상태']).includes(col.name));
        return (
          <section key={col.name} style={{ background: col.bg, borderRadius: 14, padding: 10, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, margin: '2px 2px 10px' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', height: 26, padding: '0 8px', borderRadius: 7, background: col.badge, color: col.ink, fontSize: 13, fontWeight: 700 }}>{col.name}</span>
              <span style={{ color: col.ink, fontSize: 13, fontWeight: 700 }}>{items.length}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {items.map((row, i) => {
                const title = workPlain(row[' Task'] || row['작업']) || '(제목 없음)';
                const url = workOpenUrl(title, row.url || '');
                const body = (
                  <span style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                    <WorkPageIcon icon={row.icon} />
                    <span style={{ fontSize: 14.5, fontWeight: 500, lineHeight: 1.45, color: '#2b2428', overflowWrap: 'anywhere' }}>{title}</span>
                  </span>
                );
                const style = { display: 'block', background: '#fff', border: '1px solid ' + col.line, borderRadius: 10, padding: '10px 12px', color: 'inherit' };
                return (
                  <div key={(row.url || '') + i} style={style}>
                    {url
                      ? <a href={url} target="_blank" rel="noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>{body}</a>
                      : body}
                    <div style={{ marginTop: 8 }}><SplitAdd source="notion" raw={row.url} title={title} sourceUrl={row.url} sourceMenu="업무관리" /></div>
                  </div>
                );
              })}
            </div>
            <button type="button" disabled={!!making} onClick={() => add(col.name)} style={{ marginTop: 10, background: 'none', border: 0, padding: 0, color: col.ink, fontSize: 13, fontWeight: 600 }}>{making === col.name ? '…' : '+ 새 페이지'}</button>
          </section>
        );
      })}
    </div>
  );
}

function workGroups(rows, view) {
  if (view !== 'status' && view !== 'date') return [{ key: '', rows }];
  const order = [];
  const map = {};
  const put = (key, row) => {
    if (!map[key]) { map[key] = []; order.push(key); }
    map[key].push(row);
  };
  rows.forEach((row) => {
    if (view === 'date') put(workDay(row['작업일']) || '날짜 없음', row);
    else {
      const st = workStatuses(row['상태']);
      if (!st.length) put('상태 없음', row);
      else st.forEach((s) => put(s, row));
    }
  });
  return order.map((key) => ({ key, rows: map[key] }));
}

function workLinks(raw) {
  if (Array.isArray(raw)) return raw.map((x) => String(x)).filter(Boolean);
  const s = String(raw || '').trim();
  if (!s) return [];
  try {
    const j = JSON.parse(s);
    if (Array.isArray(j)) return j.map((x) => String(x)).filter(Boolean);
  } catch (e) {}
  return [s];
}

function workAccent(raw) {
  const order = [['중요', '#E6B325'], ['진행중', '#4C8DFF'], ['수집', '#3CB371'], ['수정', '#8B6CC9'], ['대기', '#A78BFA'], ['완료', '#3CB371'], ['보류', '#B0A8B0']];
  const list = workStatuses(raw);
  const hit = order.find(([name]) => list.includes(name));
  const hex = hit ? hit[1] : '#B0A8B0';
  const n = parseInt(hex.slice(1), 16);
  return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',0.4)';
}
function WorkCheck() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" style={{ display: 'block' }}>
      <rect x="1" y="1" width="12" height="12" rx="3" fill="none" stroke="#2f9d57" strokeWidth="1.4" />
      <path d="M3.6 7.2 5.8 9.4 10.4 4.6" fill="none" stroke="#2f9d57" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function workChipTone(status) {
  if (status === '진행중') return { background: '#d9ecff', color: '#24527a' };
  if (status === '중요') return { background: '#fff3b0', color: '#6a5410' };
  if (status === '대기') return { background: '#eee8f6', color: '#5c4d78' };
  if (status === '수정') return { background: '#e4d8ff', color: '#5a458c' };
  if (status === '완료') return { background: '#d7f5c8', color: '#24613a' };
  if (status === '보류') return { background: '#eeeaf2', color: '#6d6070' };
  return { background: '#f6eef3', color: '#4a2b3c' };
}
function workBullets(row) {
  const steps = workSteps(row['핵심 정리'] || row['진행할 일']).map((s) => s.text).filter(Boolean);
  const lines = steps.length ? steps : workPlain(row['핵심 정리']).split('\n');
  return lines.map((l) => l.replace(/^[•·\-▶①②③④⑤⑥⑦⑧⑨⑩]\s*/, '').trim()).filter(Boolean).slice(0, 4);
}
function workInRange(row, when) {
  if (!when || when === 'all') return true;
  const day = workIsoDay(row['작업일']);
  if (!day) return false;
  const span = workSpan();
  if (when === 'today') return day === span.today;
  if (when === 'week') return day >= span.mon && day <= span.today;
  if (when === 'last') return day >= span.lastMon && day < span.mon;
  if (when === 'month') return day.slice(0, 7) === span.today.slice(0, 7);
  return day === when;
}

function WorkCard({ row, mode, mobile }) {
  const [open, setOpen] = useState(false);
  const pick = mode === 'pick';
  const title = workPlain((pick ? row['작업'] : row[' Task']) || row['작업']) || '(제목 없음)';
  const url = workOpenUrl(title, row.url || '');
  const chip = workMainStatus(row['상태']) || workStatuses(row['상태'])[0] || '';
  const ai = workPlain(row['작업 AI']);
  const day = workDay(row['작업일']);
  const bullets = workBullets(row);
  const link = pick ? '' : (row['userDefined:URL'] || '');
  const shown = (!mobile || open) ? bullets : bullets.slice(0, 3);
  const openPage = () => { if (url) window.open(url, '_blank', 'noopener'); };
  const pill = { display: 'inline-flex', alignItems: 'center', gap: 4, height: 26, padding: '0 10px', borderRadius: 999, fontSize: 12, fontWeight: 800, textDecoration: 'none' };
  return (
    <Card style={{ cursor: 'pointer', borderRadius: 16, boxShadow: '0 8px 24px rgba(74,43,60,.04)', border: '1px solid #efe6ea', borderLeft: '3px solid ' + workAccent(row['상태']) }}>
      <div onClick={(e) => { if (e.target.closest('a,button')) return; if (mobile && bullets.length > 3) setOpen(!open); else openPage(); }}>
        {url
          ? <a href={url} target="_blank" rel="noreferrer" style={{ fontWeight: 800, letterSpacing: '-0.03em', color: '#2b2428', textDecoration: 'none', lineHeight: 1.35 }}>{title}</a>
          : <b style={{ letterSpacing: '-0.03em', lineHeight: 1.35 }}>{title}</b>}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 10, color: '#8a7380', fontSize: 12, fontWeight: 700 }}>
          {ai && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: '#f6f1f4', borderRadius: 999, padding: '3px 8px' }}><span aria-hidden="true">👤</span>{ai}</span>}
          {day && <span>{day}</span>}
        </div>
        {shown.length > 0 && (
          <ul style={{ margin: '10px 0 0', paddingLeft: 16, color: '#4a2b3c', fontSize: 13, lineHeight: 1.45 }}>
            {shown.map((line) => <li key={line}>{line}</li>)}
          </ul>
        )}
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 12, alignItems: 'center' }}>
          {chip && <span style={{ ...pill, ...workChipTone(chip) }}>{chip}</span>}
          {link && <a href={link} target="_blank" rel="noreferrer" style={{ ...pill, background: '#f4eef2', color: '#6d5a66' }}>🔗 링크</a>}
          <SplitAdd source="notion" raw={row.url} title={title} sourceUrl={row.url} sourceMenu="업무관리" />
        </div>
      </div>
    </Card>
  );
}

function WorkList({ rows, mode, mobile }) {
  if (!rows.length) return <Empty text="이 탭에는 항목이 없습니다." />;
  return (
    <div style={{ display: 'grid', gap: 12, gridTemplateColumns: mobile ? '1fr' : 'repeat(auto-fill, minmax(260px, 1fr))' }}>
      {rows.map((row, i) => <WorkCard key={(row.url || '') + i} row={row} mode={mode} mobile={mobile} />)}
    </div>
  );
}

const WORK_ALL = '402327150f2f813f948f000cc4d0a1cb';

function workMainStatus(raw) {
  const a = workStatuses(raw);
  if (a.includes('완료')) return '완료';
  if (a.includes('보류')) return '보류';
  if (a.includes('진행중')) return '진행중';
  return a[0] || '';
}

function workIsoDay(iso) {
  const t = Date.parse(iso || '');
  if (!Number.isFinite(t)) return '';
  return new Date(t + 9 * 36e5).toISOString().slice(0, 10);
}

function workSpan() {
  const today = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
  const shift = (n) => new Date(Date.parse(today + 'T00:00:00Z') - n * 864e5).toISOString().slice(0, 10);
  const dow = (new Date(today + 'T00:00:00Z').getUTCDay() + 6) % 7;
  return { today, mon: shift(dow), lastMon: shift(dow + 7) };
}

function workTodayLabel() {
  const e = new Date(Date.now() + 9 * 36e5);
  const names = ['일', '월', '화', '수', '목', '금', '토'];
  const p = (n) => String(n).padStart(2, '0');
  return 'TODAY · ' + e.getUTCFullYear() + '.' + p(e.getUTCMonth() + 1) + '.' + p(e.getUTCDate()) + ' (' + names[e.getUTCDay()] + ')';
}

function workSteps(raw) {
  const marks = /[①②③④⑤⑥⑦⑧⑨⑩]/;
  const lines = String(raw || '').replace(/<\/?(b|strong)>/gi, '**').replace(/<\/?p>/gi, '\n').split(/<br\s*\/?>|\n/i);
  const out = [];
  for (const line of lines) {
    let n = line.replace(/<[^>]+>/g, '').trim();
    if (!n) continue;
    n = n.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\\([^A-Za-z0-9가-힣\s])/g, '$1');
    const bold = /^\*\*(.+)\*\*$/.exec(n);
    if (bold && !marks.test(bold[1])) { out.push({ kind: 'group', text: bold[1].trim() }); continue; }
    const parts = n.replace(/\*\*/g, '').split(marks);
    const head = (parts.shift() || '').trim();
    if (head) {
      const prev = out[out.length - 1];
      if (prev && prev.kind === 'step') prev.text += ' ' + head;
      else out.push({ kind: 'group', text: head });
    }
    for (const part of parts) {
      const s = part.trim();
      if (s) out.push({ kind: 'step', text: s });
    }
  }
  return out;
}

function workBoard(rows) {
  const span = workSpan();
  const items = (rows || []).map((row) => {
    const step = workSteps(row['핵심 정리'] || row['다음 할 일']).find((s) => s.kind === 'step');
    const arrow = workPlain(row['진행할 일']).split('\n').map((l) => l.trim()).find((l) => l.includes('▶')) || '';
    return {
      title: workPlain(row[' Task'] || row.Task || ''),
      status: workMainStatus(row['상태']),
      day: workIsoDay(row['작업일']),
      when: String(row['작업일'] || ''),
      url: row.url || '',
      step: step ? step.text : '',
      arrow,
    };
  }).filter((e) => e.title && e.status).sort((a, b) => b.when.localeCompare(a.when));
  const done = items.filter((e) => e.status === '완료').map((e) => e.day);
  const top = items[0] || null;
  const stepLine = top && top.status !== '완료' ? (top.step ? '▶ ' + top.step : top.arrow) : '';
  return {
    todayLabel: workTodayLabel(),
    top,
    stepLine,
    metrics: [
      { tone: '#fff3b0', label: '진행 중 프로젝트', n: items.filter((e) => e.status === '진행중').length, cap: '업무 관리 · 진행중', tag: 'WORKING' },
      { tone: '#b8f0dd', label: '오늘 처리', n: done.filter((d) => d === span.today).length, cap: '업무 관리 · 오늘 완료', tag: 'TODAY' },
      { tone: '#ffd1e5', label: '이번 주 처리', n: done.filter((d) => d >= span.mon && d <= span.today).length, cap: '월요일부터 오늘까지 …', tag: 'THIS WEEK' },
      { tone: '#e7ddff', label: '지난 주 처리', n: done.filter((d) => d >= span.lastMon && d < span.mon).length, cap: '지난 월~일 완료', tag: 'LAST WEEK' },
      { tone: '#fff', label: '미결 업무', n: items.filter((e) => e.status === '대기').length, cap: '업무 관리 · 대기', tag: 'OPEN' },
    ],
  };
}

function WorkDesk({ rows, err, mobile }) {
  const board = rows ? workBoard(rows) : null;
  const n = (v) => (board ? v : '—');
  return (
    <div style={{ marginBottom: 16 }}>
      <section style={{ border: '2px solid #4a2b3c', borderRadius: 14, background: 'linear-gradient(120deg, #fff 42%, #ffe6f2)', boxShadow: '6px 6px 0 #ff5fa840', padding: mobile ? '14px 14px 12px' : '16px 20px 14px', marginBottom: 12 }}>
        <p style={{ margin: 0, color: '#886070', fontSize: 13, fontWeight: 800, letterSpacing: '0.04em' }}>{board ? board.todayLabel : workTodayLabel()}</p>
        <h1 style={{ margin: '6px 0 0', color: '#4a2b3c', fontSize: mobile ? 26 : 32, fontWeight: 900, lineHeight: 1.15 }}>
          <a href={WORK_DB} target="_blank" rel="noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>대표님 <span style={{ backgroundImage: 'linear-gradient(#fff3b0, #fff3b0)', backgroundPosition: '0 78%', backgroundRepeat: 'no-repeat', backgroundSize: '100% .42em' }}>업무</span></a>
        </h1>
        {err && <p style={{ margin: '8px 0 0', color: '#8a6076' }}>{err}</p>}
        {!err && !board && <p style={{ margin: '8px 0 0', color: '#8a6076', fontWeight: 700 }}>불러오는 중…</p>}
        {!err && board && board.top && (
          <div style={{ marginTop: 8 }}>
            <a href={workOpenUrl(board.top.title, board.top.url)} target="_blank" rel="noreferrer" style={{ display: 'block', color: '#4a2b3c', textDecoration: 'none' }}>
              <b style={{ fontSize: 15 }}>{board.top.title}</b>
              {board.stepLine && <div style={{ marginTop: 4, fontSize: 13, fontWeight: 800 }}>{board.stepLine}</div>}
            </a>
            <div style={{ marginTop: 8 }}><SplitAdd source="notion" raw={board.top.url} title={board.top.title} sourceUrl={board.top.url} sourceMenu="업무관리" /></div>
          </div>
        )}
      </section>
      <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'repeat(2, minmax(0, 1fr))' : 'repeat(5, minmax(0, 1fr))', gap: 12 }}>
        {(board ? board.metrics : [
          { tone: '#fff3b0', label: '진행 중 프로젝트', n: null, cap: '업무 관리 · 진행중', tag: 'WORKING' },
          { tone: '#b8f0dd', label: '오늘 처리', n: null, cap: '업무 관리 · 오늘 완료', tag: 'TODAY' },
          { tone: '#ffd1e5', label: '이번 주 처리', n: null, cap: '월요일부터 오늘까지 …', tag: 'THIS WEEK' },
          { tone: '#e7ddff', label: '지난 주 처리', n: null, cap: '지난 월~일 완료', tag: 'LAST WEEK' },
          { tone: '#fff', label: '미결 업무', n: null, cap: '업무 관리 · 대기', tag: 'OPEN' },
        ]).map((m) => (
          <article key={m.label} style={{ position: 'relative', minHeight: 102, padding: '13px 15px 28px', border: '2px solid #4a2b3c', borderRadius: 11, background: m.tone, boxShadow: '4px 4px #4a2b3c21', color: '#4a2b3c' }}>
            <div style={{ fontSize: 12, fontWeight: 900 }}>{m.label}</div>
            <strong style={{ display: 'block', marginTop: 8, fontSize: 34, lineHeight: 1 }}>{n(m.n)}</strong>
            <em style={{ position: 'absolute', left: 15, right: 72, bottom: 11, fontStyle: 'normal', fontSize: 11, fontWeight: 700, color: '#8a6076', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.cap}</em>
            <small style={{ position: 'absolute', right: 12, bottom: 11, fontSize: 10, fontWeight: 800, letterSpacing: '0.04em' }}>{m.tag}</small>
          </article>
        ))}
      </div>
    </div>
  );
}

function workCalTone(raw) {
  const list = workStatuses(raw);
  const order = [['중요', '#fff3b0'], ['진행중', '#d9ecff'], ['수집', '#d8f5e8'], ['대기', '#ece4fb'], ['완료', '#d9f3d6']];
  const hit = order.find(([name]) => list.includes(name));
  return hit ? hit[1] : '#fde7f1';
}

function WorkCalendar({ rows, mobile }) {
  const now = new Date(Date.now() + 9 * 36e5);
  const months = [...new Set(rows.map((row) => workIsoDay(row['작업일']).slice(0, 7)).filter((s) => s.length === 7))].sort();
  const todayKey = now.toISOString().slice(0, 7);
  const startKey = months.includes(todayKey) ? todayKey : months.filter((m) => m <= todayKey).pop() || months[0];
  const start = startKey ? startKey.split('-').map(Number) : [now.getUTCFullYear(), now.getUTCMonth() + 1];
  const [cursor, setCursor] = useState({ y: start[0], m: start[1] - 1 });
  const [openKey, setOpenKey] = useState('');
  const byDay = {};
  const undated = [];
  rows.forEach((row) => {
    const d = workIsoDay(row['작업일']);
    if (!d) undated.push(row);
    else (byDay[d] = byDay[d] || []).push(row);
  });
  const first = new Date(Date.UTC(cursor.y, cursor.m, 1));
  const pad = (first.getUTCDay() + 6) % 7;
  const count = new Date(Date.UTC(cursor.y, cursor.m + 1, 0)).getUTCDate();
  const cells = [...Array(pad).fill(null), ...Array.from({ length: count }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  const today = now.toISOString().slice(0, 10);
  const shift = (n) => {
    const dt = new Date(Date.UTC(cursor.y, cursor.m + n, 1));
    setCursor({ y: dt.getUTCFullYear(), m: dt.getUTCMonth() });
    setOpenKey('');
  };
  const ink = '#2b2428';
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
        <b style={{ fontSize: 22, fontWeight: 700, color: ink, letterSpacing: '-0.03em' }}>{cursor.y}.{cursor.m + 1}</b>
        <button type="button" onClick={() => shift(-1)} aria-label="이전 달" style={{ width: 32, height: 32, borderRadius: 8, border: '1px solid #eadde4', background: '#fff', fontWeight: 700, color: ink }}>‹</button>
        <button type="button" onClick={() => shift(1)} aria-label="다음 달" style={{ width: 32, height: 32, borderRadius: 8, border: '1px solid #eadde4', background: '#fff', fontWeight: 700, color: ink }}>›</button>
        <button type="button" onClick={() => { setCursor({ y: now.getUTCFullYear(), m: now.getUTCMonth() }); setOpenKey(''); }} style={{ height: 32, padding: '0 12px', borderRadius: 999, border: '1px solid #eadde4', background: '#fff', fontWeight: 600, color: ink }}>오늘</button>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          {[['#d9ecff', '진행중'], ['#d8f5e8', '수집'], ['#d9f3d6', '완료'], ['#fff3b0', '중요'], ['#ece4fb', '대기'], ['#fde7f1', '기타']].map(([c, name]) => (
            <span key={name} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 600, color: '#5c5560' }}><i style={{ width: 10, height: 10, borderRadius: 99, background: c, display: 'inline-block' }} />{name}</span>
          ))}
          <span style={{ fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', color: '#8a8078' }}>MONTH</span>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 8 }}>
        {[['월', '#f3f1ef'], ['화', '#f3f1ef'], ['수', '#f3f1ef'], ['목', '#f3f1ef'], ['금', '#f3f1ef'], ['토', '#ece4fb'], ['일', '#fde7f1']].map(([name, bg]) => (
          <div key={name} style={{ height: 36, borderRadius: 8, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 600, color: ink }}>{name}</div>
        ))}
        {cells.map((day, i) => {
          if (!day) return <div key={'e' + i} style={{ minHeight: 160 }} />;
          const key = cursor.y + '-' + String(cursor.m + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
          const items = byDay[key] || [];
          const open = openKey === key;
          const shown = open ? items : items.slice(0, 3);
          const more = items.length - shown.length;
          return (
            <div key={key} style={{ minHeight: 160, border: '1px solid #eadde4', borderRadius: 12, padding: 8, background: key === today ? '#fff6c8' : '#fff', display: 'flex', flexDirection: 'column', gap: 5 }}>
              <div style={{ fontSize: 17, fontWeight: 700, color: ink, lineHeight: 1.2 }}>{day}</div>
              {shown.map((row, n) => {
                const title = workPlain(row[' Task'] || row['작업']) || '(제목 없음)';
                const url = workOpenUrl(title, row.url || '');
                const style = { display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', fontSize: 13, fontWeight: 500, lineHeight: 1.5, color: ink, textDecoration: 'none', background: workCalTone(row['상태']), borderRadius: 5, padding: '5px 8px' };
                const chip = url
                  ? <a href={url} target="_blank" rel="noreferrer" title={title} style={style}>{title}</a>
                  : <div title={title} style={style}>{title}</div>;
                return (
                  <div key={(row.url || title) + n}>
                    {chip}
                    {open && <div style={{ marginTop: 4 }}><SplitAdd source="notion" raw={row.url} title={title} sourceUrl={row.url} sourceMenu="업무관리" /></div>}
                  </div>
                );
              })}
              {more > 0 && <button type="button" onClick={() => setOpenKey(key)} style={{ alignSelf: 'flex-start', background: 'none', border: 0, padding: 0, fontSize: 13, fontWeight: 600, color: '#5c5560' }}>+ {more}개 더보기</button>}
              {open && items.length > 3 && <button type="button" onClick={() => setOpenKey('')} style={{ alignSelf: 'flex-start', background: 'none', border: 0, padding: 0, fontSize: 13, fontWeight: 600, color: '#5c5560' }}>접기</button>}
            </div>
          );
        })}
      </div>
      {undated.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <h2 style={{ fontSize: '1em', fontWeight: 700, margin: '0 0 10px' }}>날짜 없음 <span className="dj-muted">{undated.length}</span></h2>
          <WorkList rows={undated} mode="cards" mobile={mobile} />
        </div>
      )}
    </div>
  );
}

function WorkPage() {
  const { bp } = useApp();
  const mobile = bp === 'mobile';
  const [tab, setTab] = useState('ing');
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState('');
  const [boardRows, setBoardRows] = useState(null);
  const [boardErr, setBoardErr] = useState('');
  const [q, setQ] = useState('');
  const [when, setWhen] = useState('all');
  const [making, setMaking] = useState(false);
  const [boardTick, setBoardTick] = useState(0);
  const cur = WORK_TABS.find((t) => t.id === tab) || WORK_TABS[0];
  useEffect(() => {
    let on = true;
    loadWork(WORK_ALL).then((r) => { if (on) setBoardRows(r); }, (e) => { if (on) setBoardErr(notionErrorText(e)); });
    return () => { on = false; };
  }, []);
  useEffect(() => {
    let on = true;
    setRows(null); setErr('');
    loadWork(cur.v).then((r) => { if (on) setRows(r); }, (e) => { if (on) setErr(notionErrorText(e)); });
    return () => { on = false; };
  }, [cur.v]);
  useEffect(() => {
    if (!boardTick) return;
    let on = true;
    loadWork(cur.v).then((r) => { if (on) setRows(r); }, () => {});
    return () => { on = false; };
  }, [boardTick]);
  const ql = q.trim().toLowerCase();
  const picked = !rows ? null : rows.filter((row) => {
    if (!workInRange(row, when)) return false;
    if (!ql) return true;
    const title = workPlain(cur.view === 'pick' ? row['작업'] : (row[' Task'] || row['작업']));
    return (title + '\n' + workPlain(row['핵심 정리']) + '\n' + workPlain(row['진행할 일'])).toLowerCase().includes(ql);
  });
  const groups = picked ? workGroups(picked, cur.view) : [];
  return (
    <div className="dj-page">
      <WorkDesk rows={boardRows} err={boardErr} mobile={mobile} />
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 16 }}>
        <SearchInput value={q} onChange={setQ} placeholder="업무관리 검색" style={{ flex: '1 1 180px', maxWidth: 280 }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 2, padding: 4, border: '1px solid #eadde6', borderRadius: 12, background: '#fff', overflowX: 'auto', maxWidth: '100%' }}>
          {WORK_TABS.map((t) => (
            <button key={t.id} type="button" onClick={() => setTab(t.id)} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 34, padding: '0 14px', borderRadius: 8, border: 0, whiteSpace: 'nowrap', fontWeight: 700, fontSize: 14, color: '#3d2c34', background: tab === t.id ? t.bg : 'transparent' }}>{t.icon === 'check' ? <WorkCheck /> : t.icon} {t.label}</button>
          ))}
        </div>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginLeft: 'auto' }}>
          <button type="button" disabled={making} onClick={() => {
            if (making) return;
            const opened = window.open('', '_blank');
            setMaking(true);
            postOffice('work/add', { title: '새 업무', date: workSpan().today }).then((p) => {
              if (p.url && opened) opened.location = p.url;
              else if (opened) opened.close();
              setMaking(false);
            }, (e) => { if (opened) opened.close(); setErr(notionErrorText(e)); setMaking(false); });
          }} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', height: 36, padding: '0 14px', borderRadius: 10, border: 0, background: '#ffe7a3', color: '#3d2c34', fontWeight: 800, fontSize: 13 }}>{making ? '…' : '+ New'}</button>
          <span aria-hidden="true" style={{ width: 1, height: 28, background: '#e4d5de', flex: 'none' }} />
          <label style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 8, height: 36, padding: '0 12px', borderRadius: 10, background: '#f6eaf2', color: '#3d2c34', fontWeight: 800, fontSize: 13, cursor: 'pointer' }}>
            <span>날짜 {when === 'all' ? '전체' : when === 'today' ? '오늘' : when === 'week' ? '이번 주' : when === 'last' ? '지난 주' : when === 'month' ? '이번 달' : when}</span>
            <span aria-hidden="true" style={{ fontSize: 12, lineHeight: 1 }}>▾</span>
            <select aria-label="날짜" value={['all', 'today', 'week', 'last', 'month'].includes(when) ? when : 'day'} onChange={(e) => setWhen(e.target.value === 'day' ? (when.length === 10 ? when : workSpan().today) : e.target.value)} style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }}>
              <option value="all">전체</option>
              <option value="today">오늘</option>
              <option value="week">이번 주</option>
              <option value="last">지난 주</option>
              <option value="month">이번 달</option>
              <option value="day">날짜 지정</option>
            </select>
          </label>
          {when.length === 10 && <input type="date" aria-label="날짜 지정" value={when} onChange={(e) => setWhen(e.target.value || 'all')} style={{ height: 36, border: 0, borderRadius: 10, background: '#f6eaf2', padding: '0 10px', color: '#3d2c34', fontWeight: 700 }} />}
        </div>
      </div>
      {err && <Card><p>{err}</p></Card>}
      {!err && !rows && <Card><p className="dj-muted">불러오는 중…</p></Card>}
      {!err && picked && cur.view === 'date' && <WorkCalendar rows={picked} mobile={mobile} />}
      {!err && picked && cur.view === 'board' && <WorkBoard rows={picked} onAdd={() => setBoardTick((n) => n + 1)} />}
      {!err && picked && cur.view !== 'date' && cur.view !== 'board' && !picked.length && <Empty text={q ? `"${q}" 검색 결과가 없습니다` : '이 탭에는 항목이 없습니다.'} />}
      {!err && picked && cur.view !== 'date' && cur.view !== 'board' && picked.length > 0 && groups.map((g) => (
        <div key={g.key || 'all'} style={{ marginBottom: 18 }}>
          {g.key && <h2 style={{ fontSize: '1em', fontWeight: 700, margin: '0 0 10px' }}>{g.key} <span className="dj-muted">{g.rows.length}</span></h2>}
          <WorkList rows={g.rows} mode={cur.view === 'brief' ? 'brief' : cur.view === 'pick' ? 'pick' : 'cards'} mobile={mobile} />
        </div>
      ))}
    </div>
  );
}

Object.assign(window, { RankingPage, BlogPage, NotionPage, AppSheetPage, CheckBoard, SettingsPage, YlStudioPage, WorkPage, RefDbPage, PlannerPage, ResourcePage });

// ── 레퍼런스 DB (노션 보기 6탭, 읽기만. 필터는 노션 보기 그대로) ──
const REF_DB = 'https://app.notion.com/p/414327150f2f81a3a254e70c42582ae4';
const REF_TABS = [
  { id: 'brand', label: '브랜드 블로그', v: '414327150f2f81298963000c985c0e2a', tone: '#fff3b0', tag: 'BRAND', cap: '자료구분 · 브랜드' },
  { id: 'review', label: '체험단 블로그', v: '414327150f2f8135815d000cda3f79b3', tone: '#b8f0dd', tag: 'REVIEW', cap: '체험단 블로그' },
  { id: 'carousel', label: '캐러셀', v: '414327150f2f80f4a6fa000cc9c853dc', tone: '#ffd1e5', tag: 'CAROUSEL', cap: '인스타 캐러셀' },
  { id: 'insta', label: '인스타그램', v: 'f94327150f2f827eb00488f76811718f', tone: '#e7ddff', tag: 'INSTA', cap: '베이글왁싱' },
  { id: 'nblog', label: '네이버 블로그', v: '414327150f2f813f9294000c201781b6', tone: '#fff', tag: 'NAVER', cap: '네이버 블로그' },
  { id: 'done', label: '완료', v: '414327150f2f8060802d000c7cc02a2f', tone: '#d7f5c8', tag: 'DONE', cap: '완료된 글' },
];

const REF_STATUS = {
  분석대기: { background: '#f6e7cf', color: '#9a6232' },
  분석중: { background: '#d9ebfb', color: '#3c6ea8' },
  제작중: { background: '#e6dcf8', color: '#6b4eab' },
  검수대기: { background: '#f8d5e8', color: '#c14d84' },
  완료: { background: '#d9f3d6', color: '#3d8a48' },
};
function refAccent(status) {
  const hex = (REF_STATUS[status] && REF_STATUS[status].color) || '#B0A8B0';
  const n = parseInt(hex.slice(1), 16);
  return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',0.4)';
}
function refStatusName(row) {
  const hit = (v) => {
    for (const s of workStatuses(v)) {
      const k = String(s).replace(/\s/g, '');
      if (REF_STATUS[k]) return k;
    }
    const k = String(v || '').replace(/\s/g, '');
    return REF_STATUS[k] ? k : '';
  };
  const direct = hit(row['상태']);
  if (direct) return direct;
  for (const [key, val] of Object.entries(row)) {
    if (key === 'url' || key === 'cover' || key.startsWith('date:') || key.startsWith('userDefined')) continue;
    const found = hit(val);
    if (found) return found;
  }
  return '';
}
const refThumbs = {};
const thumbWait = [];
let thumbBusy = 0;
function queueThumb(url, setSrc) {
  if (!url) return;
  if (Object.prototype.hasOwnProperty.call(refThumbs, url)) { if (refThumbs[url]) setSrc(refThumbs[url]); return; }
  if (thumbWait.some((j) => j.url === url)) return;
  thumbWait.push({ url, setSrc });
  pumpThumbs();
}
function pumpThumbs() {
  while (thumbBusy < 3 && thumbWait.length) {
    const job = thumbWait.shift();
    thumbBusy++;
    (async () => {
      try {
        const r = await fetch('/api/office/thumb?id=' + encodeURIComponent(job.url));
        if (r.status === 429) {
          thumbWait.unshift(job);
          await new Promise((d) => setTimeout(d, 1500));
        } else if (r.ok && r.status !== 204) {
          const blob = await r.blob();
          if (blob.size && String(blob.type || '').startsWith('image')) {
            const u = URL.createObjectURL(blob);
            refThumbs[job.url] = u;
            job.setSrc(u);
          } else refThumbs[job.url] = '';
        } else refThumbs[job.url] = '';
      } catch (e) { refThumbs[job.url] = ''; }
      thumbBusy--;
      pumpThumbs();
    })();
  }
}
function RefThumb({ row }) {
  const cover = /^https?:\/\//.test(row.cover || '') ? row.cover : '';
  const [src, setSrc] = useState(refThumbs[row.url] || cover);
  const [dead, setDead] = useState(false);
  useEffect(() => {
    if (src || cover || !row.url) return;
    queueThumb(row.url, setSrc);
  }, [row.url]);
  if (dead || !src) return null;
  return <img src={src} alt="" referrerPolicy="no-referrer" onError={() => {
    if (cover && src === cover) setSrc('/api/office/file?src=' + encodeURIComponent(cover));
    else setDead(true);
  }} style={{ width: 72, height: 72, objectFit: 'cover', borderRadius: 12, flex: 'none', background: '#f6f1ea' }} />;
}

function RefCard({ row, compact }) {
  const title = row['콘텐츠'] || '(제목 없음)';
  const page = row.url || '';
  const link = row['userDefined:URL'] || '';
  const day = String(row['date:수집일:start'] || '').slice(0, 10);
  const status = refStatusName(row);
  const edge = '3px solid ' + refAccent(status);
  const titleEl = page
    ? <a href={page} target="_blank" rel="noreferrer" style={{ fontWeight: 700, letterSpacing: '-0.02em', color: 'inherit', textDecoration: 'none' }}>{title}</a>
    : <b style={{ letterSpacing: '-0.02em' }}>{title}</b>;
  const body = (
    <div style={{ minWidth: 0, flex: 1 }}>
      <div>{titleEl}</div>
      {link && (
        <div style={{ marginTop: 6, wordBreak: 'break-all', fontSize: 13 }}>
          <a href={link} target="_blank" rel="noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>{link}</a>
        </div>
      )}
      {(day || status) && (
        <div style={{ marginTop: compact ? 4 : 6, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {day && <span className="dj-muted" style={{ fontSize: 12 }}>{day}</span>}
          {status && <span style={{ ...REF_STATUS[status], display: 'inline-flex', alignItems: 'center', height: 22, padding: '0 10px', borderRadius: 999, fontSize: 12, fontWeight: 700 }}>{status}</span>}
        </div>
      )}
      <div style={{ marginTop: 8 }}><SplitAdd source="notion" raw={page} title={title} sourceUrl={page} sourceMenu="레퍼런스" /></div>
    </div>
  );
  return compact ? (
    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', padding: '12px 8px', borderBottom: '1px solid var(--line)', borderLeft: edge }}>
      <RefThumb row={row} />
      {body}
    </div>
  ) : (
    <Card style={{ borderRadius: 16, border: '1px solid #efe6ea', borderLeft: edge }}><div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}><RefThumb row={row} />{body}</div></Card>
  );
}

function RefDbPage() {
  const { bp } = useApp();
  const mobile = bp === 'mobile';
  const [tab, setTab] = useState(REF_TABS[0].id);
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState('');
  const [counts, setCounts] = useState({});
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('new');
  const [layout, setLayout] = useState('grid');
  const [sortOpen, setSortOpen] = useState(false);
  const [making, setMaking] = useState(false);
  const [tick, setTick] = useState(0);
  const cur = REF_TABS.find((t) => t.id === tab) || REF_TABS[0];
  useEffect(() => {
    let on = true;
    (async () => {
      for (const t of REF_TABS) {
        if (!on) return;
        try {
          const r = await loadOffice(REF_DB, t.v);
          if (on) setCounts((c) => ({ ...c, [t.id]: r.length }));
        } catch (e) { if (on) setCounts((c) => ({ ...c, [t.id]: null })); }
      }
    })();
    return () => { on = false; };
  }, []);
  useEffect(() => {
    let on = true;
    setRows(null); setErr('');
    const rows = [];
    (async () => {
      let cursor = '';
      for (let i = 0; i < 30; i++) {
        const q = '/api/office/view?view=' + encodeURIComponent(REF_DB + '?v=' + cur.v) + (cursor ? '&cursor=' + encodeURIComponent(cursor) : '');
        let r;
        try { r = await fetch(q); } catch (e) { throw { code: 'server_unavailable' }; }
        const p = await r.json().catch(() => ({}));
        if (!r.ok) throw { code: p.error || 'server_unavailable' };
        rows.push(...(p.results || []));
        if (!p.has_more || !p.next_cursor) break;
        cursor = p.next_cursor;
      }
      return rows;
    })().then((r) => { if (on) setRows(r); }, (e) => { if (on) setErr(notionErrorText(e)); });
    return () => { on = false; };
  }, [cur.v, tick]);
  const ql = q.trim().toLowerCase();
  const filtered = !rows ? [] : !ql ? rows : rows.filter((row) => (workPlain(row['콘텐츠']) + ' ' + (row['userDefined:URL'] || '')).toLowerCase().includes(ql));
  const shown = [...filtered].sort((a, b) => {
    const da = String(a['date:수집일:start'] || '');
    const db = String(b['date:수집일:start'] || '');
    return sort === 'new' ? db.localeCompare(da) : da.localeCompare(db);
  });
  return (
    <div className="dj-page">
      <section style={{ border: '2px solid #4a2b3c', borderRadius: 14, background: 'linear-gradient(120deg, #fff 42%, #ffe6f2)', boxShadow: '6px 6px 0 #ff5fa840', padding: mobile ? '14px 14px 12px' : '16px 20px 14px', marginBottom: 16 }}>
        <p style={{ margin: 0, color: '#886070', fontSize: 13, fontWeight: 800, letterSpacing: '0.04em' }}>{workTodayLabel()}</p>
        <h1 style={{ margin: '6px 0 0', color: '#4a2b3c', fontSize: mobile ? 26 : 32, fontWeight: 900, lineHeight: 1.15 }}>
          <a href={REF_DB} target="_blank" rel="noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>콘텐츠 <span style={{ backgroundImage: 'linear-gradient(#fff3b0, #fff3b0)', backgroundPosition: '0 78%', backgroundRepeat: 'no-repeat', backgroundSize: '100% .42em' }}>레퍼런스</span></a>
        </h1>
        <p style={{ margin: '8px 0 0', color: '#4a2b3c', fontWeight: 700, fontSize: 15 }}>블로그·인스타·캐러셀을 한곳에서 관리해요.</p>
      </section>
      <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'repeat(2, minmax(0, 1fr))' : 'repeat(6, minmax(0, 1fr))', gap: 12, marginBottom: 16 }}>
        {REF_TABS.map((t) => (
          <button key={t.id} type="button" onClick={() => setTab(t.id)} style={{ position: 'relative', minHeight: 102, padding: '13px 15px 28px', textAlign: 'left', border: '2px solid #4a2b3c', borderRadius: 11, background: t.tone, boxShadow: tab === t.id ? '4px 4px #4a2b3c' : '4px 4px #4a2b3c21', color: '#4a2b3c' }}>
            <div style={{ fontSize: 12, fontWeight: 900 }}>{t.label}</div>
            <strong style={{ display: 'block', marginTop: 8, fontSize: 34, lineHeight: 1 }}>{counts[t.id] == null ? '—' : counts[t.id]}</strong>
            <em style={{ position: 'absolute', left: 15, right: 72, bottom: 11, fontStyle: 'normal', fontSize: 11, fontWeight: 700, color: '#8a6076', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t.cap}</em>
            <small style={{ position: 'absolute', right: 12, bottom: 11, fontSize: 10, fontWeight: 800, letterSpacing: '0.04em' }}>{t.tag}</small>
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 16 }}>
        <SearchInput value={q} onChange={setQ} placeholder="레퍼런스 검색" style={{ flex: '1 1 180px', maxWidth: 280 }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 2, padding: 4, border: '1px solid #eadde6', borderRadius: 12, background: '#fff', overflowX: 'auto', maxWidth: '100%' }}>
          {REF_TABS.map((t) => (
            <button key={t.id} type="button" onClick={() => setTab(t.id)} style={{ display: 'inline-flex', alignItems: 'center', height: 34, padding: '0 14px', borderRadius: 8, border: 0, whiteSpace: 'nowrap', fontWeight: 700, fontSize: 14, color: '#3d2c34', background: tab === t.id ? (t.id === 'nblog' ? '#f3efe8' : t.tone) : 'transparent' }}>{t.label}</button>
          ))}
        </div>
        <div style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 8 }}>
          <button type="button" disabled={making} onClick={() => {
            if (making) return;
            const win = window.open('', '_blank');
            setMaking(true);
            postOffice('ref/add', {}).then((p) => {
              if (p.url && win) win.location = p.url;
              else if (win) win.close();
              setTick((n) => n + 1);
              setMaking(false);
            }, () => { if (win) win.close(); setMaking(false); });
          }} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', height: 36, padding: '0 14px', borderRadius: 10, border: 0, background: '#ffe7a3', color: '#3d2c34', fontWeight: 800, fontSize: 13 }}>{making ? '…' : '+ New'}</button>
          <div className="dj-rel">
            <button type="button" onClick={() => setSortOpen(!sortOpen)} style={{ height: 36, padding: '0 12px', borderRadius: 10, background: '#fff', border: '1px solid var(--line)', fontWeight: 700, fontSize: 13 }}>↕ {sort === 'new' ? '최신순' : '오래된순'} ▾</button>
            {sortOpen && (
              <div style={{ position: 'absolute', top: 40, right: 0, zIndex: 5, background: '#fff', border: '1px solid var(--line)', borderRadius: 10, minWidth: 120, boxShadow: '0 8px 24px rgba(0,0,0,.08)' }}>
                {[['new', '최신순'], ['old', '오래된순']].map(([id, label]) => (
                  <button key={id} type="button" onClick={() => { setSort(id); setSortOpen(false); }} style={{ display: 'block', width: '100%', textAlign: 'left', padding: '8px 12px', fontWeight: sort === id ? 800 : 500 }}>{label}</button>
                ))}
              </div>
            )}
          </div>
          <button type="button" aria-label="격자" onClick={() => setLayout('grid')} style={{ width: 36, height: 36, padding: 0, borderRadius: 10, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', lineHeight: 0, background: layout === 'grid' ? '#ff8fc0' : '#fff', color: layout === 'grid' ? '#fff' : '#4a2b3c', border: '1px solid #ffb9d9' }}><Icon n="LayoutGrid" s={16} /></button>
          <button type="button" aria-label="목록" onClick={() => setLayout('list')} style={{ width: 36, height: 36, padding: 0, borderRadius: 10, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', lineHeight: 0, background: layout === 'list' ? '#ff8fc0' : '#fff', color: layout === 'list' ? '#fff' : '#4a2b3c', border: '1px solid #ffb9d9' }}><Icon n="List" s={16} /></button>
        </div>
      </div>
      {err && <Card><p>{err}</p></Card>}
      {!err && !rows && <Card><p className="dj-muted">불러오는 중…</p></Card>}
      {!err && rows && !shown.length && <Empty text={q ? `"${q}" 검색 결과가 없습니다` : '이 탭에는 항목이 없습니다.'} />}
      {!err && shown.length > 0 && (
        <div style={{ display: 'grid', gap: layout === 'list' ? 0 : 12, gridTemplateColumns: layout === 'list' || mobile ? '1fr' : 'repeat(auto-fill, minmax(320px, 1fr))' }}>
          {shown.map((row, i) => <RefCard key={(row.url || '') + i} row={row} compact={layout === 'list'} />)}
        </div>
      )}
    </div>
  );
}

async function loadOffice(db, v) {
  const rows = [];
  let cursor = '';
  for (let i = 0; i < 30; i++) {
    const q = '/api/office/view?view=' + encodeURIComponent(db + '?v=' + v) + (cursor ? '&cursor=' + encodeURIComponent(cursor) : '');
    let r;
    try { r = await fetch(q); } catch (e) { throw { code: 'server_unavailable' }; }
    const p = await r.json().catch(() => ({}));
    if (!r.ok) throw { code: p.error || 'server_unavailable' };
    rows.push(...(p.results || []));
    if (!p.has_more || !p.next_cursor) break;
    cursor = p.next_cursor;
  }
  return rows;
}

let findCache = null;
function loadFindIndex() {
  if (findCache) return findCache;
  const put = (items, kind, title, sub, href, go) => {
    const t = workPlain(title);
    if (!t) return;
    items.push({ kind, title: t, sub: workPlain(sub).replace(/\s+/g, ' ').slice(0, 90), href: href || '', go });
  };
  findCache = (async () => {
    const items = [];
    try {
      (await loadWork(WORK_ALL)).forEach((row) => put(items, '업무관리', row[' Task'] || row['작업'], row['핵심 정리'], row.url, 'work'));
    } catch (e) {}
    for (const t of REF_TABS) {
      try {
        (await loadOffice(REF_DB, t.v)).forEach((row) => put(items, '레퍼런스', row['콘텐츠'], t.label, row.url || row['userDefined:URL'], 'refdb'));
      } catch (e) {}
    }
    try {
      (await loadOffice('https://app.notion.com/p/1a0327150f2f8004b123cb3fd701ed80', '1a0327150f2f807f8549000c4a6d843f'))
        .forEach((row) => put(items, '리소스', row['사이트'], 'Account', row.url, 'resource'));
    } catch (e) {}
    try {
      (await loadOffice('https://app.notion.com/p/eb9101dedc0941a5bdaf44e3d36871a5', '2a10903b94c6422599a5172ce9733f06'))
        .forEach((row) => put(items, '리소스', row['스킬 이름'], 'Skill Vault', row.url, 'resource'));
    } catch (e) {}
    (window.DJ_DATA && DJ_DATA.NOTION || []).forEach((n) => put(items, '자료', n.title, n.type, '', 'notion'));
    return items;
  })();
  return findCache;
}
Object.assign(window, { loadFindIndex });

const PLAN_TABS = [
  { id: 'todo', label: 'todo', db: 'https://app.notion.com/p/7571dd837177475f8870a28e8186bdb2', v: '632ae39796b14304a05698ecff29f5e4' },
  { id: 'plan', label: 'plan', db: 'https://app.notion.com/p/d31ac48a42934f8f88dd1ff6c7147ff4', v: 'fae9750804ad442d9380fdc157563a0d' },
  { id: 'sub', label: 'Subscribed', db: 'https://app.notion.com/p/191327150f2f816cb6f6dee530a9b834', v: '400327150f2f81ffb675000c71246bdb' },
];
const PAYMENT_VIEW = { id: 'fixed', db: 'https://app.notion.com/p/191327150f2f816cb6f6dee530a9b834', v: '195327150f2f8059ba20000c4833cb98' };
const PAY_ORDER = [
  '192327150f2f8059a954fc17584c241a', '196327150f2f80a18897ed8abc226fcf', '191327150f2f8185af92e1faea1ebe27',
  '41d327150f2f80a8a150d65ff5984351', '193327150f2f80518e41f9fa710c77dc', '193327150f2f805e93efd6742877d2c1',
  '196327150f2f804e92d9da0bb179a324', '196327150f2f80ca89a8e1082218d5a2', '191327150f2f80beb568c92653ea1d6c',
  '191327150f2f80349e0dd6aa51e58ab6', '41e327150f2f805cb3d2f32398c2275f', '191327150f2f811399bae4635665817e',
  '191327150f2f81898266db85f500bc5c', '191327150f2f8187b437e0d0d7fa0393', '32b327150f2f80178637f0b6e0dea76c',
  '32b327150f2f80caa317fca0c7bd94bb', '1a5327150f2f8021a1d2c3b49da4c60a',
];
const todayKst = () => new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10);
const wonText = (n) => Number(n || 0).toLocaleString('ko-KR') + '원';

function planDay(v) {
  const s = String(v || '').slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : '';
}

function todoFail(e) {
  const c = e && e.code;
  if (!c || c === 'empty' || c === 'bad_origin') return '처리하지 못했어요. 다시 눌러 주세요.';
  const t = notionErrorText(e);
  if (String(t).indexOf('노션에서 가져오지 못했습니다') === 0) return '처리하지 못했어요. 다시 눌러 주세요.';
  return t;
}

function postOffice(path, body) {
  return fetch('/api/office/' + path, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
  }).then(async (r) => {
    const p = await r.json().catch(() => ({}));
    if (!r.ok) throw { code: p.error };
    return p;
  }).catch((e) => { throw e && e.code ? e : { code: 'server_unavailable' }; });
}

function NotionBar({ icon, href, children }) {
  return (
    <div className="dj-todo__bar">
      <span aria-hidden="true" style={{ marginRight: 8, fontSize: 16, lineHeight: 1 }}>{icon}</span>
      <a href={href} target="_blank" rel="noreferrer" style={{ color: '#fff', textDecoration: 'none' }}>{children}</a>
    </div>
  );
}
function TodoBoard({ mobile }) {
  const view = PLAN_TABS[0];
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState('');
  const [text, setText] = useState('');
  const [adding, setAdding] = useState(false);
  const [addErr, setAddErr] = useState('');
  const [pick, setPick] = useState('');
  const [busy, setBusy] = useState('');
  const [rowErr, setRowErr] = useState({});
  const box = useRef(null);
  const gen = useRef(0);
  const load = () => {
    const n = ++gen.current;
    loadOffice(view.db, view.v).then((list) => {
      if (gen.current !== n) return;
      const next = list
        .filter((x) => x['완료'] !== '__YES__' && workPlain(x['메모']))
        .sort((a, b) => String(b['작성일'] || b.createdTime).localeCompare(String(a['작성일'] || a.createdTime)));
      setRows(next); setErr('');
    }, (e) => { if (gen.current === n) setErr(todoFail(e)); });
  };
  useEffect(() => {
    load();
    const t = setInterval(load, 60000);
    return () => { gen.current++; clearInterval(t); };
  }, []);
  useEffect(() => {
    const e = box.current;
    if (!e) return;
    e.style.height = 'auto';
    e.style.height = Math.min(e.scrollHeight, mobile ? 96 : 120) + 'px';
  }, [text, mobile]);
  const add = async () => {
    const t = text.replace(/\r\n?/g, '\n').trim();
    if (!t || adding) return;
    setAdding(true); setAddErr('');
    try { await postOffice('todo/add', { text: t }); setText(''); load(); }
    catch (e) { setAddErr(todoFail(e)); }
    finally { setAdding(false); }
  };
  const act = async (path, row) => {
    if (busy) return;
    setBusy(row.url);
    setRowErr((m) => ({ ...m, [row.url]: '' }));
    try { await postOffice('todo/' + path, { id: row.url }); setPick(''); load(); }
    catch (e) { setRowErr((m) => ({ ...m, [row.url]: todoFail(e) })); }
    finally { setBusy(''); }
  };
  return (
    <div className="dj-todo">
      <NotionBar icon="✅" href="https://app.notion.com/p/7571dd837177475f8870a28e8186bdb2?v=632ae39796b14304a05698ecff29f5e4">todo.log</NotionBar>
      <div className="dj-todo__body">
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
          <textarea ref={box} rows={1} value={text} maxLength={2000} aria-label="할 일" placeholder="할 일 적기 (Enter = 줄바꿈)"
            onChange={(e) => setText(e.target.value)} className="dj-input"
            style={{ flex: 1, minHeight: 44, resize: 'none', overflow: 'hidden', lineHeight: '24px', padding: '10px 12px', borderRadius: 10, border: '1.5px solid #4a2b3c', color: '#4a2b3c' }} />
          <button type="button" className="dj-todo__add" disabled={adding || !text.trim()} onClick={add}>{adding ? '…' : '추가'}</button>
        </div>
        {addErr && <p style={{ margin: '8px 0 0', fontSize: 12, color: '#8a6076' }}>{addErr}</p>}
        {err && <p style={{ marginTop: 12 }}>{err}</p>}
        {!err && !rows && <p className="dj-todo__note" style={{ marginTop: 12 }}>불러오는 중…</p>}
        {!err && rows && !rows.length && <p className="dj-todo__note" style={{ marginTop: 12 }}>남은 할 일이 없어요.</p>}
        {!err && rows && rows.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? '1fr' : 'repeat(3, minmax(0, 1fr))', gap: 8, marginTop: 8 }}>
            {rows.map((row) => {
              const on = pick === row.url;
              const title = workPlain(row['메모']) || '(제목 없음)';
              const body = workPlain(row['내용']);
              return (
                <div key={row.url} className="dj-todo__row" style={{ marginTop: 0, flexWrap: 'wrap' }}>
                  <button type="button" className={'dj-todo__box' + (on ? ' is-on' : '')} aria-label={on ? '선택 취소' : '완료·지우기'} onClick={() => setPick(on ? '' : row.url)} style={{ display: 'grid', placeItems: 'center', padding: 0 }}>{on ? <WorkCheck /> : ''}</button>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <a href={row.url} target="_blank" rel="noreferrer" style={{ color: '#4a2b3c', textDecoration: 'none', fontWeight: 800 }}>{title}</a>
                    {body && <div style={{ marginTop: 4, whiteSpace: 'pre-wrap', fontSize: 13, color: '#8a6076' }}>{body}</div>}
                    {rowErr[row.url] && <div style={{ marginTop: 4, fontSize: 12, color: '#ff5fa8' }}>{rowErr[row.url]}</div>}
                  </div>
                  {on && (
                    <div style={{ display: 'flex', gap: 6, flex: '1 1 100%' }}>
                      <Btn size="sm" kind="primary" disabled={!!busy} onClick={() => act('done', row)} style={{ minHeight: 44, background: '#fff3b0', color: '#4a2b3c', border: '1.5px solid #4a2b3c' }}>완료</Btn>
                      <Btn size="sm" disabled={!!busy} onClick={() => act('delete', row)} style={{ minHeight: 44 }}>지우기</Btn>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function mmdd(v) {
  const s = String(v || '').slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s.slice(5, 7) + '/' + s.slice(8, 10) : '';
}

function PlanBoard({ mobile }) {
  const view = PLAN_TABS[1];
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState('');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(() => new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10));
  const [adding, setAdding] = useState(false);
  const [addErr, setAddErr] = useState('');
  const [pick, setPick] = useState('');
  const [busy, setBusy] = useState('');
  const [rowErr, setRowErr] = useState({});
  const gen = useRef(0);
  const load = () => {
    const n = ++gen.current;
    loadOffice(view.db, view.v).then((list) => {
      if (gen.current !== n) return;
      const next = list
        .filter((x) => x['상태'] === '예정' && workPlain(x['항목']))
        .sort((a, b) => String(a['date:날짜:start'] || '').localeCompare(String(b['date:날짜:start'] || '')));
      setRows(next); setErr('');
    }, (e) => { if (gen.current === n) setErr(todoFail(e)); });
  };
  useEffect(() => {
    load();
    const t = setInterval(load, 60000);
    return () => { gen.current++; clearInterval(t); };
  }, []);
  const add = async () => {
    const name = title.replace(/\s+/g, ' ').trim();
    if (!name || !date || adding) return;
    setAdding(true); setAddErr('');
    const body = { title: name, date };
    try { await postOffice('plan/add', body); setTitle(''); load(); }
    catch (e) { setAddErr(todoFail(e)); }
    finally { setAdding(false); }
  };
  const act = async (path, row) => {
    if (busy) return;
    setBusy(row.url);
    setRowErr((m) => ({ ...m, [row.url]: '' }));
    try { await postOffice('plan/' + path, { id: row.url }); setPick(''); load(); }
    catch (e) { setRowErr((m) => ({ ...m, [row.url]: todoFail(e) })); }
    finally { setBusy(''); }
  };
  return (
    <div className="dj-todo">
      <NotionBar icon="📅" href="https://app.notion.com/p/d31ac48a42934f8f88dd1ff6c7147ff4?v=fae9750804ad442d9380fdc157563a0d">plan</NotionBar>
      <div className="dj-todo__body">
        <p className="dj-todo__eye">SCHEDULED</p>
        <b>예정 일정</b>
        <div className="dj-plan__form" style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr) 118px 52px' : 'minmax(0, 1fr) 148px auto', gap: mobile ? 6 : 8, alignItems: 'center', marginTop: 12 }}>
          <input className="dj-input" aria-label="일정" placeholder="일정" value={title} maxLength={2000}
            onChange={(e) => setTitle(e.target.value)} style={{ minHeight: mobile ? 34 : 44, width: '100%', borderRadius: 10, border: '1.5px solid #4a2b3c', color: '#4a2b3c' }} />
          <input className="dj-input" type="date" aria-label="날짜" value={date} onChange={(e) => setDate(e.target.value)} style={{ minHeight: mobile ? 34 : 44, width: '100%', borderRadius: 10, border: '1.5px solid #4a2b3c', color: '#4a2b3c' }} />
          <button type="button" className="dj-todo__add" disabled={adding || !title.trim() || !date} onClick={add}>{adding ? '…' : '등록'}</button>
        </div>
        {addErr && <p style={{ margin: '8px 0 0', fontSize: 12, color: '#ff5fa8' }}>{addErr}</p>}
        {err && <p style={{ marginTop: 12 }}>{err}</p>}
        {!err && !rows && <p className="dj-todo__note" style={{ marginTop: 12 }}>불러오는 중…</p>}
        {!err && rows && !rows.length && <p className="dj-todo__note" style={{ marginTop: 12 }}>예정된 일정이 없어요.</p>}
        {!err && rows && rows.map((row) => {
          const on = pick === row.url;
          const name = workPlain(row['항목']);
          const day = mmdd(row['date:날짜:start']);
          const end = mmdd(row['date:마감일:start']);
          return (
            <div key={row.url} className="dj-todo__row dj-plan__row">
              <button type="button" className={'dj-todo__box' + (on ? ' is-on' : '')} aria-label={on ? '선택 취소' : '완료·지우기'} onClick={() => setPick(on ? '' : row.url)} style={{ display: 'grid', placeItems: 'center', padding: 0 }}>{on ? <WorkCheck /> : ''}</button>
              {day && <span className="dj-plan__day">{day}</span>}
              <div style={{ flex: 1, minWidth: 0 }}>
                <a href={row.url} target="_blank" rel="noreferrer" style={{ color: '#4a2b3c', textDecoration: 'none', fontWeight: 800 }}>{name}</a>
                {rowErr[row.url] && <div style={{ marginTop: 4, fontSize: 12, color: '#ff5fa8' }}>{rowErr[row.url]}</div>}
              </div>
              {end && <span style={{ flex: 'none', fontSize: 13, color: '#8a6076' }}>· {end}</span>}
              {on && (
                <div style={{ display: 'flex', gap: 6, flex: 'none' }}>
                  <Btn size="sm" disabled={!!busy} onClick={() => act('done', row)} style={{ minHeight: 44, background: '#fff3b0', color: '#4a2b3c', border: '1.5px solid #4a2b3c' }}>완료</Btn>
                  <Btn size="sm" disabled={!!busy} onClick={() => act('delete', row)} style={{ minHeight: 44 }}>지우기</Btn>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MoneyBoard({ tabId }) {
  const { bp, cfg } = useApp();
  const mobile = bp === 'mobile';
  const payName = ((cfg.menus || []).find((m) => m.id === 'payment') || {}).label || '고정지출';
  const view = tabId === 'fixed' ? PAYMENT_VIEW : PLAN_TABS.find((t) => t.id === tabId);
  const fixed = tabId === 'fixed';
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState('');
  const [title, setTitle] = useState('');
  const [kind, setKind] = useState('');
  const [date, setDate] = useState(todayKst);
  const [amount, setAmount] = useState('');
  const [adding, setAdding] = useState(false);
  const [addErr, setAddErr] = useState('');
  const [q, setQ] = useState('');
  const [making, setMaking] = useState(false);
  const gen = useRef(0);
  const load = () => {
    const n = ++gen.current;
    loadOffice(view.db, view.v).then((r) => {
      if (gen.current !== n) return;
      setRows(r.filter((x) => workPlain(x['항목'])));
      setErr('');
    }, (e) => { if (gen.current === n) setErr(todoFail(e)); });
  };
  useEffect(() => {
    setRows(null); setErr('');
    load();
    return () => { gen.current++; };
  }, [tabId]);
  const add = async () => {
    const t = title.replace(/\s+/g, ' ').trim();
    if (!t || adding) return;
    setAdding(true); setAddErr('');
    try {
      await postOffice('pay/add', { title: t, kind, date, amount: amount.replace(/,/g, '').trim() });
      setTitle(''); setKind(''); setDate(todayKst()); setAmount('');
      load();
    }
    catch (e) { setAddErr(todoFail(e)); }
    finally { setAdding(false); }
  };
  const items = (rows || []).map((row) => {
    const day = String(row[fixed ? 'date:가입일:start' : 'date:종료일:start'] || '').slice(0, 10);
    return {
      url: row.url || '',
      name: workPlain(row['항목']),
      kind: fixed ? workPlain(row['선택']) : '',
      day: /^\d{4}-\d{2}-\d{2}$/.test(day) ? day.replaceAll('-', '.') : '',
      amount: Number(row['금액']) || 0,
    };
  });
  if (fixed) {
    const rank = (url) => {
      const id = (String(url).match(/[0-9a-f]{32}/i) || [''])[0].toLowerCase();
      const i = PAY_ORDER.indexOf(id);
      return i < 0 ? PAY_ORDER.length : i;
    };
    items.sort((a, b) => rank(a.url) - rank(b.url));
  }
  const ql = q.trim().toLowerCase();
  const shown = fixed && ql ? items.filter((row) => (row.name + ' ' + row.kind + ' ' + row.day).toLowerCase().includes(ql)) : items;
  const total = shown.reduce((s, x) => s + x.amount, 0);
  const makePage = () => {
    if (making) return;
    const win = window.open('', '_blank');
    setMaking(true); setAddErr('');
    postOffice('pay/add', { title: '새 항목', date: todayKst() }).then((p) => {
      if (p.url && win) win.location = p.url;
      else if (win) win.close();
      load();
      setMaking(false);
    }, (e) => { if (win) win.close(); setAddErr(todoFail(e)); setMaking(false); });
  };
  return (
    <div className="dj-todo">
      {fixed ? (
        <div className="dj-todo__bar" style={{ gap: 10, minHeight: 58, padding: '10px 14px' }}>
          <a href="https://app.notion.com/p/191327150f2f816cb6f6dee530a9b834?v=195327150f2f8059ba20000c4833cb98" target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 40, padding: '0 16px', borderRadius: 999, background: 'transparent', color: '#fff', fontWeight: 800, textDecoration: 'none', flex: 'none' }}>
            <span aria-hidden="true" style={{ fontSize: 16, lineHeight: 1 }}>💰</span>{payName}
          </a>
          <span aria-hidden="true" style={{ width: 1, alignSelf: 'stretch', margin: '8px 0', background: 'rgba(255,255,255,.75)', flex: 'none' }} />
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, height: 40, padding: '0 14px', borderRadius: 12, background: '#fff', color: '#8a8090', flex: '1 1 180px', maxWidth: 460 }}>
            <Icon n="Search" s={15} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="검색" aria-label="검색" style={{ flex: 1, minWidth: 0, border: 0, outline: 'none', background: 'transparent', color: '#3d2c34', font: 'inherit' }} />
          </label>
          <button type="button" disabled={making} onClick={makePage} style={{ height: 36, padding: '0 14px', borderRadius: 10, border: 0, background: '#ffe7a3', color: '#3d2c34', fontWeight: 800, fontSize: 13, flex: 'none' }}>{making ? '…' : '+ New'}</button>
        </div>
      ) : (
        <NotionBar icon="💳" href="https://app.notion.com/p/191327150f2f816cb6f6dee530a9b834?v=400327150f2f81ffb675000c71246bdb">Subscribed</NotionBar>
      )}
      <div className="dj-todo__body">
        {err && <p>{err}</p>}
        {!err && !rows && <p className="dj-todo__note">불러오는 중…</p>}
        {!err && rows && !items.length && <p className="dj-todo__note">{fixed ? '항목이 없어요.' : '구독 중인 항목이 없어요.'}</p>}
        {!err && rows && items.length > 0 && !shown.length && <p className="dj-todo__note">검색 결과가 없어요.</p>}
        {!err && shown.map((row, i) => {
          if (fixed) {
            const name = row.name.replace(/^\d+\.\s*/, '').replace(/\s+/g, ' ');
            const nameStyle = { color: '#4a2b3c', textDecoration: 'none', fontWeight: 800, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };
            if (mobile) {
              return (
                <div key={row.url || row.name} className="dj-sub__row" style={{ display: 'grid', gridTemplateColumns: '22px minmax(0, 1fr) auto', columnGap: 8, rowGap: 2, alignItems: 'center' }}>
                  <span style={{ gridRow: '1 / span 2', fontWeight: 800 }}>{i + 1}</span>
                  {row.url ? <a href={row.url} target="_blank" rel="noreferrer" style={nameStyle}>{name}</a> : <b style={nameStyle}>{name}</b>}
                  <span style={{ textAlign: 'right', fontWeight: 800, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{wonText(row.amount)}</span>
                  <span style={{ color: '#8a6076', fontSize: 12, fontVariantNumeric: 'tabular-nums' }}>{row.day}</span>
                  <span style={{ color: '#ff5fa8', fontSize: 12, fontWeight: 800, textAlign: 'right' }}>{row.kind}</span>
                </div>
              );
            }
            return (
              <div key={row.url || row.name} className="dj-sub__row" style={{ display: 'grid', gridTemplateColumns: '28px minmax(0, 1fr) 108px 72px max-content', gap: 8, alignItems: 'center' }}>
                <span style={{ fontWeight: 800 }}>{i + 1}</span>
                {row.url
                  ? <a href={row.url} target="_blank" rel="noreferrer" style={nameStyle}>{name}</a>
                  : <b style={nameStyle}>{name}</b>}
                <span style={{ color: '#8a6076', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{row.day}</span>
                <span style={{ color: '#ff5fa8', fontSize: 13, fontWeight: 800, whiteSpace: 'nowrap' }}>{row.kind}</span>
                <span style={{ textAlign: 'right', fontWeight: 800, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{wonText(row.amount)}</span>
              </div>
            );
          }
          return (
          <div key={row.url || row.name} className="dj-sub__row">
            {row.url
              ? <a href={row.url} target="_blank" rel="noreferrer" style={{ color: '#4a2b3c', textDecoration: 'none', fontWeight: 800, minWidth: 0 }}>{row.name}</a>
              : <b style={{ minWidth: 0 }}>{row.name}</b>}
            {row.kind && <span style={{ color: '#8a6076', fontSize: 13, flex: 'none' }}>{row.kind}</span>}
            {row.day && <span className="dj-sub__day">{row.day}</span>}
            <span className="dj-sub__amt" style={row.day ? null : { marginLeft: 'auto' }}>{row.amount ? row.amount.toLocaleString('ko-KR') + '원' : ''}</span>
          </div>
          );
        })}
        {!err && rows && (fixed || shown.length > 0) && (
          <div className="dj-sub__total"><span>TOTAL</span><span>{wonText(total)}</span></div>
        )}
        {fixed && (
          <div style={{ display: 'grid', gridTemplateColumns: mobile ? 'minmax(0, 1fr) minmax(0, 1fr)' : '148px minmax(0, 1.4fr) minmax(0, 1fr) minmax(96px, 0.9fr) auto', gap: 8, alignItems: 'center', marginTop: 8 }}>
            <label style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 8, minHeight: 44, padding: '0 10px', borderRadius: 10, border: '1.5px solid #4a2b3c', color: '#4a2b3c', background: '#fff' }}>
              <span style={{ flex: 1, fontVariantNumeric: 'tabular-nums' }}>{date.replaceAll('-', '.')}</span>
              <Icon n="Calendar" s={16} />
              <input className="dj-input" type="date" aria-label="날짜" value={date} onChange={(e) => setDate(e.target.value || todayKst())}
                style={{ position: 'absolute', inset: 0, opacity: 0, width: '100%', height: '100%', cursor: 'pointer' }} />
            </label>
            <input className="dj-input" aria-label="항목" placeholder="항목" value={title} maxLength={2000}
              onChange={(e) => setTitle(e.target.value)}
              style={{ minHeight: 44, width: '100%', borderRadius: 10, border: '1.5px solid #4a2b3c', color: '#4a2b3c' }} />
            <select className="dj-input" aria-label="선택" value={kind} onChange={(e) => setKind(e.target.value)}
              style={{ minHeight: 44, width: '100%', borderRadius: 10, border: '1.5px solid #4a2b3c', color: kind ? '#4a2b3c' : '#8a6076' }}>
              <option value="">선택</option>
              {['SHOP', '보험', '공과금', '차량유지비', '양육비', '통신비', '렌탈', '연금', '구독'].map((k) => <option key={k} value={k}>{k}</option>)}
            </select>
            <label style={{ display: 'flex', alignItems: 'center', minHeight: 44, padding: '0 10px', borderRadius: 10, border: '1.5px solid #4a2b3c', background: '#fff' }}>
              <input aria-label="금액" inputMode="numeric" placeholder="금액" value={amount ? Number(amount).toLocaleString('ko-KR') : ''} maxLength={14}
                onChange={(e) => setAmount(e.target.value.replace(/[^\d]/g, ''))}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }}
                style={{ flex: 1, minWidth: 0, border: 0, outline: 'none', background: 'transparent', color: '#4a2b3c', font: 'inherit' }} />
              <span style={{ flex: 'none', color: '#8a6076' }}>원</span>
            </label>
            <button type="button" className="dj-todo__add" disabled={adding || !title.trim()} onClick={add} style={mobile ? { gridColumn: '1 / -1' } : undefined}>{adding ? '…' : '추가'}</button>
          </div>
        )}
        {fixed && addErr && <p style={{ margin: '8px 0 0', fontSize: 12, color: '#ff5fa8' }}>{addErr}</p>}
      </div>
    </div>
  );
}

function PlannerPage() {
  const [tab, setTab] = useState(PLAN_TABS[0].id);
  const mobile = useApp().bp === 'mobile';
  return (
    <div className="dj-page">
      <div style={{ overflowX: 'auto', maxWidth: '100%', marginBottom: 16 }}>
        <Seg items={PLAN_TABS.map((t) => ({ value: t.id, label: t.label }))} value={tab} onChange={setTab} />
      </div>
      {tab === 'todo' ? <TodoBoard mobile={mobile} /> : tab === 'plan' ? <PlanBoard mobile={mobile} /> : <MoneyBoard tabId={tab} />}
    </div>
  );
}

function PaymentPage() {
  return (
    <div className="dj-page">
      <MoneyBoard tabId="fixed" />
    </div>
  );
}

function secretId(v) {
  const s = String(v || '').trim();
  if (!s || /^AIza[\w-]{10,}/.test(s) || s.length > 80) return '';
  return s;
}

function ResourceBlock({ rows, err, kind }) {
  const account = kind === 'account';
  const title = account ? 'Account Settings' : 'Skill Vault';
  const list = !rows ? null : account ? rows : [...rows].sort((a, b) => String(b['최종수정'] || '').localeCompare(String(a['최종수정'] || '')));
  return (
    <div className="dj-todo">
      <div className="dj-todo__bar">
        <span aria-hidden="true" style={{ marginRight: 8, fontSize: 16, lineHeight: 1 }}>{account ? '🔑' : '🧠'}</span>
        {account
          ? <a href="https://app.notion.com/p/1a0327150f2f8004b123cb3fd701ed80?v=1a0327150f2f807f8549000c4a6d843f" target="_blank" rel="noreferrer" style={{ color: '#fff', textDecoration: 'none' }}>{title}</a>
          : <a href="https://app.notion.com/p/eb9101dedc0941a5bdaf44e3d36871a5?v=2a10903b94c6422599a5172ce9733f06" target="_blank" rel="noreferrer" style={{ color: '#fff', textDecoration: 'none' }}>{title}</a>}
      </div>
      <div className="dj-todo__body">
        {err && <p>{err}</p>}
        {!err && !list && <p className="dj-todo__note">{account ? '계정관리 DB를 불러오는 중…' : '스킬 보관함을 불러오는 중…'}</p>}
        {!err && list && !list.length && <p className="dj-todo__note">{account ? '계정관리 DB를 아직 못 불러왔어요.' : '보관 중인 스킬이 없어요.'}</p>}
        {!err && list && list.map((row, i) => {
          const page = row.url || '';
          if (account) {
            const name = workPlain(row['사이트']) || '(이름 없음)';
            const id = secretId(row['아이디']);
            return (
              <div key={(page || name) + i} className="dj-sub__row">
                {page ? <a href={page} target="_blank" rel="noreferrer" style={{ color: '#4a2b3c', textDecoration: 'none', fontWeight: 800, minWidth: 0 }}>{name}</a> : <b style={{ minWidth: 0 }}>{name}</b>}
                {id && <span className="dj-sub__day">{id}</span>}
              </div>
            );
          }
          const name = workPlain(row['스킬 이름']) || '(이름 없음)';
          const desc = workPlain(row['설명']).replace(/\s+/g, ' ');
          const day = planDay(row['최종수정']).replaceAll('-', '.');
          return (
            <div key={(page || name) + i} className="dj-sub__row dj-skill__row">
              <div className="dj-skill__top">
                {page ? <a href={page} target="_blank" rel="noreferrer">{name}</a> : <b>{name}</b>}
                {day && <span className="dj-skill__date">{day}</span>}
              </div>
              {desc && <p className="dj-skill__desc">{desc}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ResourcePage() {
  const [tab, setTab] = useState('account');
  const [accounts, setAccounts] = useState(null);
  const [skills, setSkills] = useState(null);
  const [aErr, setAErr] = useState('');
  const [sErr, setSErr] = useState('');
  const [q, setQ] = useState('');
  const [making, setMaking] = useState(false);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let on = true;
    loadOffice('https://app.notion.com/p/1a0327150f2f8004b123cb3fd701ed80', '1a0327150f2f807f8549000c4a6d843f')
      .then((r) => { if (on) setAccounts(r.filter((row) => workPlain(row['사이트'])).sort((a, b) => workPlain(a['사이트']).localeCompare(workPlain(b['사이트']), 'ko'))); }, (e) => { if (on) setAErr(notionErrorText(e)); });
    loadOffice('https://app.notion.com/p/eb9101dedc0941a5bdaf44e3d36871a5', '2a10903b94c6422599a5172ce9733f06')
      .then((r) => { if (on) setSkills(r.filter((row) => workPlain(row['스킬 이름']) && String(row['상태'] || '최신') !== '폐기')); }, (e) => { if (on) setSErr(notionErrorText(e)); });
    return () => { on = false; };
  }, [tick]);
  const ql = q.trim().toLowerCase();
  const accF = !accounts || !ql ? accounts : accounts.filter((row) => (workPlain(row['사이트']) + ' ' + workPlain(row['아이디'])).toLowerCase().includes(ql));
  const skillF = !skills || !ql ? skills : skills.filter((row) => (workPlain(row['스킬 이름']) + ' ' + workPlain(row['설명'])).toLowerCase().includes(ql));
  return (
    <div className="dj-page">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
        <SearchInput value={q} onChange={setQ} placeholder="리소스 검색" style={{ flex: '0 1 280px', height: 42, borderRadius: 14, background: '#fff', boxShadow: 'inset 0 0 0 1px #eadde6' }} />
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', padding: 4, borderRadius: 999, background: '#fff', border: '1px solid #eadde6' }}>
            {[{ id: 'account', label: 'Account', icon: 'User' }, { id: 'skill', label: 'Skill Vault', icon: 'Layers' }].map((t) => (
              <button key={t.id} type="button" onClick={() => setTab(t.id)} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: 34, padding: '0 14px', borderRadius: 999, border: 0, background: tab === t.id ? '#efe6fb' : 'transparent', color: '#3d2c34', fontWeight: 700, fontSize: 14, whiteSpace: 'nowrap' }}>
                <Icon n={t.icon} s={15} />{t.label}
              </button>
            ))}
          </div>
          <span style={{ width: 1, height: 28, background: '#e4d5de' }} />
          <button type="button" disabled={making} onClick={() => {
            if (making) return;
            const win = window.open('', '_blank');
            setMaking(true);
            postOffice((tab === 'account' ? 'account' : 'skill') + '/add', {}).then((p) => {
              if (p.url && win) win.location = p.url;
              else if (win) win.close();
              setTick((n) => n + 1);
              setMaking(false);
            }, () => { if (win) win.close(); setMaking(false); });
          }} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', height: 36, padding: '0 14px', borderRadius: 10, border: 0, background: '#ffe7a3', color: '#3d2c34', fontWeight: 800, fontSize: 13 }}>{making ? '…' : '+ New'}</button>
        </div>
      </div>
      {tab === 'account'
        ? <ResourceBlock rows={accF} err={aErr} kind="account" />
        : <ResourceBlock rows={skillF} err={sErr} kind="skill" />}
    </div>
  );
}






