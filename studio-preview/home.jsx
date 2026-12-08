// ── 대시보드 홈: 편집 가능한 카드 그리드 ─────────────────────────────

const WIDGET_LIB = {
  kpi_total: { title: '전체 수집 콘텐츠', kind: 'kpi', w: 1, h: 1 },
  kpi_wait: { title: '분석 대기', kind: 'kpi', w: 1, h: 1 },
  kpi_prod: { title: '제작 진행', kind: 'kpi', w: 1, h: 1 },
  kpi_review: { title: '검수 대기', kind: 'kpi', w: 1, h: 1 },
  recent: { title: '최근 수집 콘텐츠', w: 3, h: 4 },
  platform: { title: '플랫폼별 콘텐츠 현황', w: 1, h: 4 },
  activity: { title: '최근 작업 이력', w: 2, h: 3 },
  shortcuts: { title: '자주 사용하는 작업', w: 2, h: 3 },
  trend: { title: '일별 수집 추이', w: 2, h: 3 },
  pipeline: { title: '제작 파이프라인', w: 2, h: 2 },
  blog: { title: '블로그 발행 현황', w: 2, h: 3 },
  topref: { title: '이번 주 TOP 레퍼런스', w: 2, h: 3 },
};

const KPI_DEF = {
  kpi_total: { val: 1284, delta: '+12.4%', up: true, icon: 'Database', sub: '지난 30일 대비', go: 'refs' },
  kpi_wait: { val: 37, delta: '+8', up: false, icon: 'Hourglass', sub: '오늘 신규 18건', go: 'refs' },
  kpi_prod: { val: 12, delta: '+3', up: true, icon: 'Hammer', sub: '캐러셀 4 · 릴스 5 · 블로그 3', go: 'carousel' },
  kpi_review: { val: 6, delta: '−2', up: true, icon: 'ClipboardCheck', sub: '평균 대기 4.2시간', go: 'carousel' },
};

function KpiWidget({ id, title }) {
  const k = KPI_DEF[id];
  const { go } = useApp();
  return (
    <button className="dj-kpi" style={{ textAlign: 'left', width: '100%' }} onClick={() => go(k.go)}>
      <div className="dj-kpi__top"><span>{title}</span><span className="dj-kpi__ico"><Icon n={k.icon} s={15} /></span></div>
      <div>
        <div className="dj-kpi__val"><b>{k.val.toLocaleString('ko-KR')}</b><span className={`dj-delta ${k.up ? 'up' : 'down'}`}>{k.delta}</span></div>
        <div className="dj-muted" style={{ fontSize: '0.82em', marginTop: 6, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{k.sub}</div>
      </div>
    </button>
  );
}

function RecentWidget({ bp }) {
  const { go, openRef } = useApp();
  const [tab, setTab] = useState('all');
  const rows = DJ_DATA.REFS.filter((r) => tab === 'all' || r.platform === tab).slice(0, 8);
  const tabs = [{ value: 'all', label: '전체' }, ...DJ_DATA.PLATFORMS.slice(0, 4).map((p) => ({ value: p.id, label: p.name }))];
  if (bp === 'mobile') {
    return (
      <div className="dj-mlist" style={{ gap: 0 }}>
        {rows.slice(0, 4).map((r) => (
          <button key={r.id} className="dj-row" style={{ gap: 12, padding: '10px 0', borderBottom: '1px solid var(--line-2)', textAlign: 'left', alignItems: 'flex-start' }} onClick={() => { go('refs'); openRef(r.id); }}>
            <Thumb w={44} h={58} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="dj-mitem__title" style={{ fontSize: '0.95em' }}>{r.ko}</div>
              <div className="dj-mitem__meta"><PlatformTag id={r.platform} /><span className="dj-num">{DJ_DATA.fmt(r.views)}</span><StatusBadge status={r.status} /></div>
            </div>
          </button>
        ))}
      </div>
    );
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '0 20px' }}><Tabs size="sm" items={tabs} value={tab} onChange={setTab} /></div>
      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        <table className="dj-table">
          <thead><tr><th>콘텐츠</th><th>플랫폼</th><th className="r">조회수</th><th className="r">참여율</th><th>수집일</th><th>상태</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} onClick={() => { go('refs'); openRef(r.id); }}>
                <td style={{ width: '100%', maxWidth: 0 }}><div className="dj-cell-title"><Thumb w={30} h={40} /><div style={{ minWidth: 0 }}><b>{r.ko}</b><small>{r.account}</small></div></div></td>
                <td><PlatformTag id={r.platform} /></td>
                <td className="r dj-num">{DJ_DATA.fmt(r.views)}</td>
                <td className="r dj-num">{r.er}%</td>
                <td className="dj-num dj-muted">{r.date.slice(5).replace('-', '.')}</td>
                <td><StatusBadge status={r.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function PlatformWidget() {
  const data = [
    { id: 'ig', n: 486 }, { id: 'tt', n: 342 }, { id: 'yt', n: 268 }, { id: 'th', n: 112 }, { id: 'nb', n: 76 },
  ];
  const total = data.reduce((a, b) => a + b.n, 0);
  return (
    <div>
      <div className="dj-row" style={{ alignItems: 'baseline', gap: 8, marginBottom: 14 }}>
        <b className="dj-num" style={{ fontSize: '1.6em', fontWeight: 600 }}>{total.toLocaleString()}</b><span className="dj-muted">건 · 최근 30일</span>
      </div>
      <div className="dj-stack">
        {data.map((d) => <i key={d.id} style={{ width: `${(d.n / total) * 100}%`, background: DJ_DATA.PLATFORMS.find((p) => p.id === d.id).color }} />)}
      </div>
      <div className="dj-legend">
        {data.map((d) => (
          <div key={d.id} className="dj-legend__row">
            <PlatformTag id={d.id} full />
            <span className="dj-num">{d.n}</span>
            <span className="dj-num dj-muted" style={{ textAlign: 'right' }}>{Math.round((d.n / total) * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const ACT_ICON = { review: 'ClipboardCheck', collect: 'Download', edit: 'PenLine', analysis: 'ScanSearch', publish: 'Send' };
function ActivityWidget() {
  return (
    <ul className="dj-activity">
      {DJ_DATA.ACTIVITY.map((a, i) => (
        <li key={i}>
          <span className="dj-activity__dot"><Icon n={ACT_ICON[a.type]} s={14} /></span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p><b style={{ fontWeight: 600 }}>{a.who}</b> <span className="dj-muted">·</span> {a.what}</p>
            <small>{a.when}</small>
          </div>
        </li>
      ))}
    </ul>
  );
}

const SHORTCUTS = [
  { id: 'url', icon: 'Link2', l: 'URL 분석', d: '링크 붙여넣기' },
  { id: 'reels', icon: 'Clapperboard', l: '릴스 분석', d: '대본 · 후킹 · CTA' },
  { id: 'carousel', icon: 'GalleryHorizontalEnd', l: '캐러셀 제작', d: '검수 대기 2건' },
  { id: 'creators', icon: 'Globe', l: '해외 크리에이터', d: '6개 계정 추적 중' },
  { id: 'ranking', icon: 'Trophy', l: '콘텐츠 랭킹', d: '이번 주 TOP 20' },
  { id: 'blog', icon: 'PenLine', l: '블로그 초안', d: '예약 2건' },
  { id: 'notion', icon: 'BookOpen', l: '노션 자료실', d: '템플릿 · 가이드' },
  { id: 'refs', icon: 'Inbox', l: '레퍼런스 수집', d: '신규 18건' },
];
function ShortcutsWidget() {
  const { go } = useApp();
  return (
    <div className="dj-shortcuts">
      {SHORTCUTS.map((s) => (
        <button key={s.id} className="dj-shortcut" onClick={() => go(s.id)}>
          <span className="dj-shortcut__ico"><Icon n={s.icon} s={16} /></span>
          <span><b>{s.l}</b><small>{s.d}</small></span>
        </button>
      ))}
    </div>
  );
}

function TrendWidget() {
  const vals = [32, 41, 28, 55, 47, 38, 62, 58, 44, 71, 66, 52, 49, 74];
  const max = Math.max(...vals);
  return (
    <div className="dj-cols">
      {vals.map((v, i) => (
        <div key={i} className={`dj-cols__c ${i === vals.length - 1 ? 'is-today' : ''}`} title={`${v}건`}>
          <div className="dj-cols__b" style={{ height: `${(v / max) * 82}%` }} />
          <small>{i % 2 === 1 || i === vals.length - 1 ? `${i - 1}` : ''}</small>
        </div>
      ))}
    </div>
  );
}

function PipelineWidget() {
  const steps = [['collected', 812], ['waiting', 37], ['analyzing', 9], ['producing', 12], ['review', 6], ['done', 408]];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0,1fr))', gap: 8 }}>
      {steps.map(([s, n]) => (
        <div key={s} style={{ padding: '10px 10px', borderRadius: 'var(--r-sm)', background: 'var(--surface-2)' }}>
          <StatusBadge status={s} />
          <div className="dj-num" style={{ fontSize: '1.4em', fontWeight: 600, marginTop: 8 }}>{n}</div>
        </div>
      ))}
    </div>
  );
}

function BlogWidget() {
  const { go } = useApp();
  return (
    <div>
      {DJ_DATA.BLOG.slice(0, 4).map((b) => (
        <button key={b.id} className="dj-row" onClick={() => go('blog')} style={{ width: '100%', padding: '9px 0', borderBottom: '1px solid var(--line-2)', gap: 12, textAlign: 'left' }}>
          <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{b.title}</div><small className="dj-muted">{b.keyword}</small></div>
          <span className="dj-num dj-muted" style={{ fontSize: 12 }}>SEO {b.seo || '—'}</span>
          <StatusBadge status={b.status} />
        </button>
      ))}
    </div>
  );
}

function TopRefWidget() {
  const { go, openRef } = useApp();
  const top = [...DJ_DATA.REFS].sort((a, b) => b.er - a.er).slice(0, 5);
  return (
    <ol style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {top.map((r, i) => (
        <li key={r.id}>
          <button className="dj-row" style={{ width: '100%', padding: '8px 0', gap: 12, textAlign: 'left' }} onClick={() => { go('refs'); openRef(r.id); }}>
            <span className="dj-num" style={{ width: 18, color: i < 3 ? 'var(--accent)' : 'var(--subtle)', fontWeight: 600 }}>{i + 1}</span>
            <span style={{ flex: 1, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontWeight: 500 }}>{r.ko}</span>
            <PlatformTag id={r.platform} />
            <span className="dj-num" style={{ width: 46, textAlign: 'right' }}>{r.er}%</span>
          </button>
        </li>
      ))}
    </ol>
  );
}

function WidgetBody({ w, bp }) {
  switch (w.type) {
    case 'recent': return <RecentWidget bp={bp} />;
    case 'platform': return <PlatformWidget />;
    case 'activity': return <ActivityWidget />;
    case 'shortcuts': return <ShortcutsWidget />;
    case 'trend': return <TrendWidget />;
    case 'pipeline': return <PipelineWidget />;
    case 'blog': return <BlogWidget />;
    case 'topref': return <TopRefWidget />;
    default: return null;
  }
}

function WidgetCard({ w, bp, cols, editing, onPatch, onRemove, dragProps, dragState }) {
  const lib = WIDGET_LIB[w.type];
  const title = w.title || lib.title;
  const isKpi = lib.kind === 'kpi';
  const mobile = bp === 'mobile';
  const span = mobile ? (isKpi ? 1 : 2) : Math.min(w.w, cols);
  const rows = mobile ? 'auto' : (w.collapsed ? 1 : w.h);
  const style = { gridColumn: `span ${span}`, gridRow: mobile ? 'auto' : `span ${rows}` };
  if (mobile && w.type === 'shortcuts') style.order = -1;
  if (mobile && isKpi) style.order = -2;
  const cls = `dj-wcard ${dragState.drag === w.id ? 'is-dragging' : ''} ${dragState.over === w.id ? 'is-over' : ''} ${!w.visible ? 'is-hidden' : ''}`;
  const tool = editing && (
    <div className="dj-wtool" onMouseDown={(e) => e.stopPropagation()}>
      <Icon n="GripVertical" s={13} style={{ opacity: .6, margin: '0 2px' }} />
      <span>W</span>
      <button onClick={() => onPatch({ w: Math.max(1, w.w - 1) })} title="폭 줄이기"><Icon n="Minus" s={12} /></button>
      <span style={{ color: '#fff', padding: 0 }}>{w.w}</span>
      <button onClick={() => onPatch({ w: Math.min(cols, w.w + 1) })} title="폭 늘리기"><Icon n="Plus" s={12} /></button>
      <i />
      <span>H</span>
      <button onClick={() => onPatch({ h: Math.max(1, w.h - 1) })} title="높이 줄이기"><Icon n="Minus" s={12} /></button>
      <span style={{ color: '#fff', padding: 0 }}>{w.h}</span>
      <button onClick={() => onPatch({ h: Math.min(6, w.h + 1) })} title="높이 늘리기"><Icon n="Plus" s={12} /></button>
      <i />
      <button onClick={() => onPatch({ visible: !w.visible })} title={w.visible ? '숨기기' : '표시하기'}><Icon n={w.visible ? 'Eye' : 'EyeOff'} s={13} /></button>
      <button onClick={onRemove} title="카드 삭제"><Icon n="Trash2" s={13} /></button>
    </div>
  );
  if (isKpi) {
    return (
      <div className={`dj-card ${cls}`} style={style} {...dragProps}>
        {tool}
        <KpiWidget id={w.type} title={title} />
      </div>
    );
  }
  const actions = (
    <>
      {w.type === 'recent' && !mobile && <Btn size="sm" kind="ghost" iconRight="ArrowRight" onClick={() => window.__djGo('refs')}>전체 보기</Btn>}
      {!mobile && <IconBtn icon={w.collapsed ? 'ChevronDown' : 'ChevronUp'} title={w.collapsed ? '펼치기' : '접기'} onClick={() => onPatch({ collapsed: !w.collapsed })} />}
      {mobile && <IconBtn icon={w.collapsed ? 'ChevronDown' : 'ChevronUp'} title="접기" onClick={() => onPatch({ collapsed: !w.collapsed })} />}
    </>
  );
  return (
    <Card className={cls} style={style} title={title} actions={actions} pad={w.type !== 'recent' || mobile}>
      {tool}
      <div {...dragProps} style={{ position: 'absolute', inset: 0, zIndex: editing ? 3 : -1, pointerEvents: editing ? 'auto' : 'none' }} />
      {!w.collapsed && <WidgetBody w={w} bp={bp} />}
    </Card>
  );
}

function HomePage() {
  const { cfg, setCfg, bp, toastMsg } = useApp();
  const [editing, setEditing] = useState(false);
  const [libOpen, setLibOpen] = useState(false);
  const [range, setRange] = useState('30d');
  const [dragState, setDragState] = useState({ drag: null, over: null });
  const cols = bp === 'mobile' ? 2 : bp === 'tablet' ? Math.min(2, cfg.columns) : cfg.columns;
  const widgets = cfg.widgets;
  const setWidgets = (ws) => setCfg('widgets', ws);
  const patch = (id, p) => setWidgets(widgets.map((w) => (w.id === id ? { ...w, ...p } : w)));
  const remove = (id) => { setWidgets(widgets.filter((w) => w.id !== id)); toastMsg('카드를 삭제했습니다'); };
  const add = (type) => {
    const lib = WIDGET_LIB[type];
    setWidgets([...widgets, { id: type + '_' + Date.now().toString(36), type, w: Math.min(lib.w, cols), h: lib.h, visible: true }]);
    setLibOpen(false); toastMsg(`"${lib.title}" 카드를 추가했습니다`);
  };
  const move = (from, to) => {
    if (from === to) return;
    const arr = [...widgets];
    const fi = arr.findIndex((w) => w.id === from);
    const [it] = arr.splice(fi, 1);
    const ti = arr.findIndex((w) => w.id === to);
    arr.splice(ti, 0, it);
    setWidgets(arr);
  };
  const dragProps = (id) => editing ? {
    draggable: true,
    onDragStart: (e) => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', id); setDragState({ drag: id, over: null }); },
    onDragOver: (e) => { e.preventDefault(); if (dragState.over !== id) setDragState((s) => ({ ...s, over: id })); },
    onDragEnd: () => setDragState({ drag: null, over: null }),
    onDrop: (e) => { e.preventDefault(); move(e.dataTransfer.getData('text/plain'), id); setDragState({ drag: null, over: null }); },
  } : {};
  const shown = widgets.filter((w) => editing || w.visible);
  const hour = 10;
  return (
    <div className="dj-page">
      <PageHead
        title={bp === 'mobile' ? '좋은 아침이에요, 원장님' : '좋은 아침이에요, 박수정 원장님'}
        desc={bp === 'mobile' ? '오늘 검수 6건, 분석 대기 37건' : '11월 12일 목요일 · 오늘 처리할 검수 6건과 분석 대기 37건이 있어요'}
        actions={bp !== 'mobile' && (
          <>
            <DateRange value={range} onChange={setRange} />
            <Btn kind={editing ? 'primary' : 'outline'} icon={editing ? 'Check' : 'LayoutGrid'} onClick={() => setEditing(!editing)}>{editing ? '편집 완료' : '레이아웃 편집'}</Btn>
          </>
        )}
      />
      {editing && (
        <div className="dj-editbar">
          <Icon n="Move" s={16} />
          <span style={{ fontSize: '0.929em' }}>카드를 드래그해 위치를 바꾸고, 툴바로 크기·표시 여부를 조정하세요.</span>
          <span style={{ marginLeft: 'auto' }} />
          <span className="dj-num" style={{ fontSize: 12, color: '#b9b5ae' }}>{cols}열 그리드</span>
          <div className="dj-rel">
            <Btn kind="soft" size="sm" icon="Plus" onClick={() => setLibOpen(!libOpen)}>카드 추가</Btn>
            <Popover open={libOpen} onClose={() => setLibOpen(false)} width={260}>
              <div className="dj-pop__head" style={{ color: 'var(--ink)' }}>카드 라이브러리</div>
              <div className="dj-pop__list" style={{ paddingTop: 0, color: 'var(--ink)' }}>
                {Object.entries(WIDGET_LIB).map(([k, v]) => {
                  const n = widgets.filter((w) => w.type === k).length;
                  return (
                    <button key={k} className="dj-pop__item" onClick={() => add(k)}>
                      <span>{v.title}</span>
                      <span className="dj-num dj-subtle" style={{ fontSize: 11 }}>{n ? `사용 중 ${n}` : `${v.w}×${v.h}`}</span>
                    </button>
                  );
                })}
              </div>
            </Popover>
          </div>
          <Btn kind="ghost" size="sm" icon="RotateCcw" onClick={() => { setWidgets(DEFAULT_WIDGETS); toastMsg('기본 레이아웃으로 복원했습니다'); }}>초기화</Btn>
        </div>
      )}
      <div className={`dj-grid ${editing ? 'is-editing' : ''}`} style={{ '--cols': cols }}>
        {shown.map((w) => (
          <WidgetCard key={w.id} w={w} bp={bp} cols={cols} editing={editing}
            onPatch={(p) => patch(w.id, p)} onRemove={() => remove(w.id)}
            dragProps={dragProps(w.id)} dragState={dragState} />
        ))}
      </div>
    </div>
  );
}

const DEFAULT_WIDGETS = [
  { id: 'k1', type: 'kpi_total', w: 1, h: 1, visible: true },
  { id: 'k2', type: 'kpi_wait', w: 1, h: 1, visible: true },
  { id: 'k3', type: 'kpi_prod', w: 1, h: 1, visible: true },
  { id: 'k4', type: 'kpi_review', w: 1, h: 1, visible: true },
  { id: 'w1', type: 'recent', w: 3, h: 4, visible: true },
  { id: 'w2', type: 'platform', w: 1, h: 4, visible: true },
  { id: 'w3', type: 'shortcuts', w: 2, h: 3, visible: true },
  { id: 'w4', type: 'activity', w: 2, h: 3, visible: true },
];

Object.assign(window, { HomePage, DEFAULT_WIDGETS, WIDGET_LIB });


