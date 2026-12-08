// ── 앱 셸: 헤더 · 사이드바 · 모바일 헤더/메뉴/탭바 · 통합검색 · 알림 · 빠른작업 ──

const MENU_ICONS = {
  home: 'LayoutDashboard', refs: 'Inbox', creators: 'Globe', url: 'Link2', approve: 'ClipboardCheck', reels: 'Clapperboard',
  carousel: 'GalleryHorizontalEnd', calendar: 'Calendar', ranking: 'Trophy', blog: 'PenLine', work: 'Monitor', refdb: 'Library', appsheet: 'User', sugarchat: 'MessageCircle', payment: 'CreditCard', planner: 'CalendarDays', resource: 'KeyRound', notion: 'MessageCircleHeart', brain: 'BrainCircuit', ylstudio: 'Building2', settings: 'Settings',
};
const MENU_COUNTS = { refs: 128, reels: 7, carousel: 4 };
const SIDE_VIEWS = {
  work: ['https://app.notion.com/p/7cf69dccc5a242e18b9a5b6d38acd1f6?v=3fe327150f2f81b39157000cad2b14f1'],
  refdb: ['https://app.notion.com/p/414327150f2f81a3a254e70c42582ae4?v=414327150f2f81a3a254e70c42580001'],
  payment: ['https://app.notion.com/p/191327150f2f816cb6f6dee530a9b834?v=195327150f2f8059ba20000c4833cb98'],
  planner: [
    'https://app.notion.com/p/7571dd837177475f8870a28e8186bdb2?v=632ae39796b14304a05698ecff29f5e4',
    'https://app.notion.com/p/d31ac48a42934f8f88dd1ff6c7147ff4?v=fae9750804ad442d9380fdc157563a0d',
    'https://app.notion.com/p/191327150f2f816cb6f6dee530a9b834?v=400327150f2f81ffb675000c71246bdb',
  ],
  resource: [
    'https://app.notion.com/p/1a0327150f2f8004b123cb3fd701ed80?v=1a0327150f2f807f8549000c4a6d843f',
    'https://app.notion.com/p/eb9101dedc0941a5bdaf44e3d36871a5?v=2a10903b94c6422599a5172ce9733f06',
  ],
  ylstudio: ['https://app.notion.com/p/f2663ca99a64498dbfe090dfa2433fe0?v=e83bad5b6ea4421eab7a70ac64602c24'],
};
const sideCounts = {};
const sideListeners = new Set();
let sideStarted = false;
async function countView(view) {
  let n = 0;
  let cursor = '';
  for (let i = 0; i < 20; i++) {
    const r = await fetch('/api/office/view?view=' + encodeURIComponent(view) + (cursor ? '&cursor=' + encodeURIComponent(cursor) : ''));
    const p = await r.json().catch(() => ({}));
    if (!r.ok) return null;
    n += (p.results || []).length;
    if (!p.has_more || !p.next_cursor) break;
    cursor = p.next_cursor;
  }
  return n;
}
function startSideCounts() {
  if (sideStarted) return;
  sideStarted = true;
  (async () => {
    for (const [id, views] of Object.entries(SIDE_VIEWS)) {
      let n = 0;
      let ok = false;
      for (const view of views) {
        const c = await countView(view).catch(() => null);
        if (c == null) continue;
        ok = true;
        n += c;
      }
      if (!ok) continue;
      sideCounts[id] = n;
      sideListeners.forEach((fn) => fn({ ...sideCounts }));
    }
  })();
}
const MENU_GROUP = { home: 'main', refs: 'collect', creators: 'collect', url: 'collect', approve: 'make', reels: 'make', carousel: 'make', calendar: 'make', ranking: 'make', blog: 'make', work: 'etc', refdb: 'etc', appsheet: 'etc', sugarchat: 'etc', payment: 'etc', planner: 'etc', resource: 'etc', notion: 'etc', brain: 'etc', ylstudio: 'etc', settings: 'etc' };

function Logo({ cfg, size }) {
  return (
    <div className="dj-logo" style={size ? { width: size, height: size } : null}>
      {cfg.logoImage ? <img src={cfg.logoImage} alt="" /> : cfg.logoText}
    </div>
  );
}

function GlobalSearch({ compact, autoFocus, onDone }) {
  const { go, openRef } = useApp();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [bag, setBag] = useState(null);
  useEffect(() => {
    if (!ql || bag) return;
    const load = window.loadFindIndex;
    if (!load) return;
    let on = true;
    load().then((items) => { if (on) setBag(items); }, () => {});
    return () => { on = false; };
  }, [ql]);
  const ql = q.trim().toLowerCase();
  const refs = ql ? DJ_DATA.REFS.filter((r) => (r.ko + r.title + r.account + r.keyword).toLowerCase().includes(ql)).slice(0, 5) : [];
  const creators = ql ? DJ_DATA.CREATORS.filter((c) => (c.handle + c.name).toLowerCase().includes(ql)).slice(0, 3) : [];
  const blogs = ql ? DJ_DATA.BLOG.filter((b) => (b.title + b.keyword).toLowerCase().includes(ql)).slice(0, 3) : [];
  const found = ql && bag ? bag.filter((it) => (it.title + ' ' + it.sub).toLowerCase().includes(ql)).slice(0, 12) : [];
  const hl = (t) => {
    if (!ql) return t;
    const i = String(t || '').toLowerCase().indexOf(ql);
    if (i < 0) return t;
    return <>{t.slice(0, i)}<mark>{t.slice(i, i + ql.length)}</mark>{t.slice(i + ql.length)}</>;
  };
  const done = () => { setOpen(false); setQ(''); onDone && onDone(); };
  const recent = ['브라질리언', '인그로운', '@glowwax.co', '애프터케어'];
  const empty = ql && !refs.length && !creators.length && !blogs.length && !found.length;
  const body = (
    <div className="dj-sres">
      {!ql && (
        <>
          <div className="dj-sres__grp">최근 검색어</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', padding: '4px 10px 10px' }}>
            {recent.map((r) => <button key={r} className="dj-chip" onClick={() => setQ(r)}>{r}</button>)}
          </div>
        </>
      )}
      {ql && !bag && <div className="dj-sres__grp">업무관리 · 레퍼런스 · 리소스 불러오는 중…</div>}
      {empty && <Empty text={`"${q}" 검색 결과가 없습니다`} />}
      {found.length > 0 && <div className="dj-sres__grp">노션 · {found.length}</div>}
      {found.map((n, i) => (
        <button key={n.kind + n.title + i} className="dj-sres__item" onClick={() => { go(n.go); if (n.href) window.open(n.href, '_blank', 'noopener'); done(); }}>
          <b>{hl(n.title)}</b><span className="dj-subtle" style={{ fontSize: 12 }}>{n.kind}</span>
        </button>
      ))}
      {refs.length > 0 && <div className="dj-sres__grp">레퍼런스 · {refs.length}</div>}
      {refs.map((r) => (
        <button key={r.id} className="dj-sres__item" onClick={() => { go('refs'); openRef(r.id); done(); }}>
          <PlatformTag id={r.platform} /><b>{hl(r.ko)}</b><span className="dj-subtle" style={{ fontSize: 12 }}>{r.account}</span>
        </button>
      ))}
      {creators.length > 0 && <div className="dj-sres__grp">크리에이터</div>}
      {creators.map((c) => (
        <button key={c.id} className="dj-sres__item" onClick={() => { go('creators'); done(); }}>
          <Icon n="AtSign" s={14} /><b>{hl(c.handle)}</b><span className="dj-subtle" style={{ fontSize: 12 }}>{c.name}</span>
        </button>
      ))}
      {blogs.length > 0 && <div className="dj-sres__grp">블로그</div>}
      {blogs.map((b) => (
        <button key={b.id} className="dj-sres__item" onClick={() => { go('blog'); done(); }}>
          <Icon n="FileText" s={14} /><b>{hl(b.title)}</b>
        </button>
      ))}
    </div>
  );
  if (compact) {
    return (
      <>
        <div style={{ padding: 12 }}>
          <SearchInput value={q} onChange={setQ} placeholder="업무관리, 레퍼런스, 리소스 검색" />
        </div>
        {body}
      </>
    );
  }
  return (
    <div className="dj-hdr__search" onFocus={() => setOpen(true)}>
      <label className="dj-search">
        <Icon n="Search" s={15} />
        <input value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }} placeholder="업무관리, 레퍼런스, 리소스 검색" />
        <span className="dj-kbd">⌘K</span>
      </label>
      <Popover open={open} onClose={() => setOpen(false)} align="left" width="100%">{body}</Popover>
    </div>
  );
}

function NotifPanel({ onClose }) {
  const [items, setItems] = useState(DJ_DATA.NOTIFS);
  return (
    <>
      <div className="dj-pop__head">알림 <button className="dj-muted" style={{ fontSize: 12, fontWeight: 500 }} onClick={() => setItems(items.map((i) => ({ ...i, unread: false })))}>모두 읽음</button></div>
      <div className="dj-pop__list" style={{ paddingTop: 0 }}>
        {items.map((n, i) => (
          <button key={i} className="dj-sres__item" style={{ alignItems: 'flex-start' }} onClick={() => setItems(items.map((x, j) => j === i ? { ...x, unread: false } : x))}>
            <span style={{ width: 7, height: 7, borderRadius: 4, marginTop: 7, background: n.unread ? 'var(--accent)' : 'transparent', flex: 'none' }} />
            <span style={{ flex: 1, minWidth: 0 }}>
              <span style={{ display: 'block', fontWeight: n.unread ? 600 : 500 }}>{n.t}</span>
              <span className="dj-muted" style={{ fontSize: 12 }}>{n.d}</span>
            </span>
            <span className="dj-subtle" style={{ fontSize: 11, whiteSpace: 'nowrap' }}>{n.when}</span>
          </button>
        ))}
      </div>
    </>
  );
}

const QUICK_ACTIONS = [
  { id: 'url', icon: 'Link2', l: 'URL 분석 요청', d: '링크 하나로 바로 분석' },
  { id: 'refs', icon: 'Inbox', l: '레퍼런스 수동 추가', d: '수집 목록에 저장' },
  { id: 'carousel', icon: 'GalleryHorizontalEnd', l: '새 캐러셀 제작', d: '레퍼런스에서 시작' },
  { id: 'blog', icon: 'PenLine', l: '블로그 초안 작성', d: '키워드 기반 초안' },
];

function QuickAdd({ onPick }) {
  return (
    <div className="dj-pop__list">
      {QUICK_ACTIONS.map((a) => (
        <button key={a.id} className="dj-sres__item" onClick={() => onPick(a.id)}>
          <span className="dj-shortcut__ico" style={{ width: 30, height: 30 }}><Icon n={a.icon} s={15} /></span>
          <span style={{ flex: 1 }}><span style={{ display: 'block', fontWeight: 600 }}>{a.l}</span><span className="dj-muted" style={{ fontSize: 12 }}>{a.d}</span></span>
        </button>
      ))}
    </div>
  );
}

// ── Agent: 전담 비서 세션 열기.
// 주소는 설정 > Agent에서 대표원장님이 고친다. 이 브라우저에만 저장하고 코드에는 넣지 않는다.
// 비어 있으면 고정 주소(AGENT_HUB)로 연다.
const AGENT_HUB = 'https://dejour6399-del.github.io/agent/';
const AGENT_PC_RE = /^claude:\/\//;
const AGENT_URL_RE = /^(https:\/\/|claude:\/\/)/;
function agentHref(cfg) {
  const u = String((cfg && cfg.agentUrl) || '').trim();
  if (AGENT_URL_RE.test(u)) return u;
  const pc = String((cfg && cfg.agentPc) || '').trim();
  if (AGENT_PC_RE.test(pc)) return pc;
  return AGENT_HUB;
}

function Header() {
  const { cfg, setSb, sbState } = useApp();
  const app = useApp();
  const { go } = app;
  const [pop, setPop] = useState(null);
  const unread = DJ_DATA.NOTIFS.filter((n) => n.unread).length;
  return (
    <header className="dj-hdr">
      <div className="dj-hdr__brand">
        <Logo cfg={cfg} />
        <div className="dj-brandtext"><b>{cfg.brandName}</b>{cfg.brandSub && <small>{cfg.brandSub}</small>}</div>
      </div>
      <IconBtn icon={sbState === 'expanded' ? 'PanelLeftClose' : 'PanelLeftOpen'} title="사이드바 접기/펼치기" onClick={() => setSb(sbState === 'expanded' ? 'collapsed' : 'expanded')} />
      <GlobalSearch />
      <div className="dj-hdr__right">
        <button type="button" className="dj-btn dj-btn--outline dj-btn--md" onClick={() => app.docsSet((s) => ({ ...s, open: !s.open, fullscreen: s.open ? false : s.fullscreen }))}>
          문서 보기 {app.docs.docs.length}/3
        </button>
        <a className="dj-btn dj-btn--outline dj-btn--md" title="전담 비서 열기" style={{ textDecoration: 'none' }}
          href={AGENT_HUB} target="_blank" rel="noopener">
          <Icon n="Bot" s={16} /><span>Agent</span>
        </a>
        <div className="dj-rel">
          <Btn kind="primary" icon="Plus" onClick={() => setPop(pop === 'add' ? null : 'add')}>빠른 작업</Btn>
          <Popover open={pop === 'add'} onClose={() => setPop(null)} width={280}><QuickAdd onPick={(id) => { go(id); setPop(null); }} /></Popover>
        </div>
        <div className="dj-rel">
          <IconBtn icon="Bell" title="알림" badge={unread} onClick={() => setPop(pop === 'n' ? null : 'n')} active={pop === 'n'} />
          <Popover open={pop === 'n'} onClose={() => setPop(null)} width={340}><NotifPanel /></Popover>
        </div>
        <div className="dj-rel">
          <button className="dj-row" style={{ gap: 8, padding: '2px 4px 2px 2px', borderRadius: 20 }} onClick={() => setPop(pop === 'p' ? null : 'p')}>
            <span className="dj-avatar">D</span>
            <span style={{ textAlign: 'left', lineHeight: 1.2 }}><b style={{ display: 'block', fontSize: 13 }}>dejour</b><small className="dj-muted" style={{ fontSize: 11 }}>대표원장</small></span>
            <Icon n="ChevronDown" s={14} style={{ color: 'var(--subtle)' }} />
          </button>
          <Popover open={pop === 'p'} onClose={() => setPop(null)} width={200}>
            <div className="dj-pop__list">
              <button className="dj-pop__item" onClick={() => { go('settings'); setPop(null); }}>계정 설정</button>
              <button className="dj-pop__item">1stwaxing 스토어 전환</button>
              <div className="dj-pop__sep" style={{ margin: '4px 0' }} />
              <button className="dj-pop__item dj-muted">로그아웃</button>
            </div>
          </Popover>
        </div>
      </div>
    </header>
  );
}

function NavList({ onPick }) {
  const { cfg, page, go } = useApp();
  const [live, setLive] = useState(sideCounts);
  useEffect(() => {
    startSideCounts();
    const fn = (c) => setLive({ ...c });
    sideListeners.add(fn);
    return () => sideListeners.delete(fn);
  }, []);
  const counts = { ...MENU_COUNTS, ...live };
  if (typeof window.__djApproveWaiting === 'number') counts.approve = window.__djApproveWaiting;
  useEffect(() => {
    const fn = () => setLive((c) => ({ ...c }));
    window.addEventListener('dj-approve', fn);
    return () => window.removeEventListener('dj-approve', fn);
  }, []);
  const groups = { main: null, collect: '수집 · 분석', make: '제작 · 성과', etc: '자료 · 관리', ...(cfg.groupLabels || {}) };
  let lastG = null;
  return cfg.menus.filter((m) => m.visible).map((m) => {
    const g = cfg.groupMenus ? MENU_GROUP[m.id] : null;
    const showG = g && g !== lastG && groups[g];
    lastG = g;
    return (
      <React.Fragment key={m.id}>
        {showG && <div className="dj-sb__group">{groups[g]}</div>}
        <button className={`dj-nav ${page === m.id ? 'is-active' : ''}`} title={m.label} onClick={() => { go(m.id); onPick && onPick(); }}>
          <Icon n={MENU_ICONS[m.id]} s={18} />
          <span className="dj-nav__label">{m.label}</span>
          {counts[m.id] != null && <span className="dj-nav__count">{counts[m.id]}</span>}
        </button>
      </React.Fragment>
    );
  });
}

function Sidebar() {
  return (
    <nav className="dj-sb">
      <div className="dj-sb__scroll"><NavList /></div>
      <div className="dj-sb__foot">
        <div className="dj-sb__usage">
          <div className="dj-row" style={{ justifyContent: 'space-between', marginBottom: 8 }}>
            <span className="dj-muted">이번 달 분석 사용량</span><b className="dj-num">312/500</b>
          </div>
          <Bar v={312} max={500} />
        </div>
      </div>
    </nav>
  );
}

function MobileHeader() {
  const app = useApp();
  const { cfg, page, go, setMenuOpen, setSearchOpen, dejourFit, setDejourFull } = app;
  const cur = cfg.menus.find((m) => m.id === page);
  const unread = DJ_DATA.NOTIFS.filter((n) => n.unread).length;
  const [pop, setPop] = useState(false);
  return (
    <header className="dj-mhdr">
      {cfg.mobileNav !== 'tabbar' || page === 'home'
        ? <IconBtn icon="Menu" title="메뉴" onClick={() => setMenuOpen(true)} />
        : <IconBtn icon="ChevronLeft" title="뒤로" onClick={() => go('home')} />}
      <div className="dj-mhdr__title">
        {page === 'home' ? <><Logo cfg={cfg} /><span>{cfg.brandName}</span></> : <span>{cur ? cur.label : ''}</span>}
        {dejourFit && <button type="button" className="dj-dejour__full" title="전체화면" aria-label="전체화면" onClick={() => setDejourFull(true)}>⛶</button>}
      </div>
      <a className="dj-iconbtn" title="Agent (전담 비서 열기)" aria-label="Agent (전담 비서 열기)" style={{ textDecoration: 'none' }}
        href={AGENT_HUB} target="_blank" rel="noopener">
        <Icon n="Bot" s={16} />
      </a>
      <button type="button" className="dj-iconbtn" title={'문서 보기 ' + app.docs.docs.length + '/3'} aria-label="문서 보기" onClick={() => app.docsSet((s) => ({ ...s, open: !s.open }))}>
        <Icon n="Columns3" s={16} />
      </button>
      <div className="dj-rel">
        <IconBtn icon="Bell" title="알림" badge={unread} onClick={() => setPop(!pop)} />
        <Popover open={pop} onClose={() => setPop(false)} width={320}><NotifPanel /></Popover>
      </div>
    </header>
  );
}

function MobileMenu() {
  const { cfg, menuOpen, setMenuOpen, go } = useApp();
  return (
    <>
      <div className={`dj-scrim ${menuOpen ? 'is-open' : ''}`} onClick={() => setMenuOpen(false)} />
      <aside className={`dj-mmenu ${menuOpen ? 'is-open' : ''}`}>
        <div className="dj-row" style={{ padding: '18px 16px 14px', gap: 10, borderBottom: '1px solid var(--line)' }}>
          <Logo cfg={cfg} />
          <div className="dj-brandtext" style={{ flex: 1 }}><b>{cfg.brandName}</b>{cfg.brandSub && <small>{cfg.brandSub}</small>}</div>
          <IconBtn icon="X" title="닫기" onClick={() => setMenuOpen(false)} />
        </div>
        <div className="dj-sb__scroll" style={{ padding: '8px 10px' }}><NavList onPick={() => setMenuOpen(false)} /></div>
        <div className="dj-row" style={{ padding: 16, borderTop: '1px solid var(--line)', gap: 10 }}>
          <span className="dj-avatar">박</span>
          <div style={{ flex: 1, lineHeight: 1.3 }}><b style={{ display: 'block' }}>박수정</b><small className="dj-muted">대표원장 · 드쥬르</small></div>
          <IconBtn icon="Settings" title="설정" onClick={() => { go('settings'); setMenuOpen(false); }} />
        </div>
      </aside>
    </>
  );
}

function MobileSearch() {
  const { searchOpen, setSearchOpen } = useApp();
  if (!searchOpen) return null;
  return (
    <div className="dj-msearch">
      <div className="dj-row" style={{ padding: '6px 6px 0', borderBottom: '1px solid var(--line)' }}>
        <IconBtn icon="ChevronLeft" title="닫기" onClick={() => setSearchOpen(false)} />
        <b style={{ flex: 1 }}>통합 검색</b>
      </div>
      <div style={{ flex: 1, overflowY: 'auto' }}><GlobalSearch compact onDone={() => setSearchOpen(false)} /></div>
    </div>
  );
}

function TabBar() {
  const { cfg, page, go, setMenuOpen } = useApp();
  const [addOpen, setAddOpen] = useState(false);
  const tabs = cfg.mobileTabs.map((id) => cfg.menus.find((m) => m.id === id)).filter(Boolean);
  const T = (m) => (
    <button key={m.id} className={page === m.id ? 'is-active' : ''} onClick={() => go(m.id)}>
      <Icon n={MENU_ICONS[m.id]} s={22} w={page === m.id ? 2 : 1.6} /><span>{m.label.replace(' 콘텐츠', '').replace('SNS ', '')}</span>
    </button>
  );
  return (
    <nav className="dj-tabbar">
      <div className="dj-tabbar__scroll">
        {tabs.map(T)}
        {!tabs.length && <button onClick={() => setMenuOpen(true)}><Icon n="Menu" s={22} w={1.6} /><span>전체</span></button>}
      </div>
      <button onClick={() => setAddOpen(true)}>
        <span style={{ width: 40, height: 40, borderRadius: 14, background: 'var(--accent)', color: 'var(--accent-ink)', display: 'grid', placeItems: 'center' }}><Icon n="Plus" s={22} w={2} /></span>
      </button>
      <button onClick={() => setMenuOpen(true)}><Icon n="Menu" s={22} w={1.6} /><span>전체</span></button>
      <Drawer open={addOpen} onClose={() => setAddOpen(false)} title="빠른 작업">
        <div className="dj-mlist">
          {QUICK_ACTIONS.map((a) => (
            <button key={a.id} className="dj-mitem" style={{ alignItems: 'center' }} onClick={() => { go(a.id); setAddOpen(false); }}>
              <span className="dj-shortcut__ico" style={{ width: 40, height: 40 }}><Icon n={a.icon} s={18} /></span>
              <span className="dj-mitem__main"><b style={{ display: 'block' }}>{a.l}</b><span className="dj-muted" style={{ fontSize: 13 }}>{a.d}</span></span>
              <Icon n="ChevronRight" s={16} style={{ color: 'var(--subtle)' }} />
            </button>
          ))}
        </div>
      </Drawer>
    </nav>
  );
}

Object.assign(window, { MENU_ICONS, Logo, Header, Sidebar, MobileHeader, MobileMenu, MobileSearch, TabBar, QUICK_ACTIONS, AGENT_HUB, AGENT_PC_RE, AGENT_URL_RE, agentHref });


