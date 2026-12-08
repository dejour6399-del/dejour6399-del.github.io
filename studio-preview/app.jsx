// ── 앱 인스턴스 + 프로토타입/캔버스 뷰어 + Tweaks ──

const PAGES = { home: HomePage, refs: RefsPage, creators: CreatorsPage, url: UrlPage, approve: ApprovePage, reels: ReelsPage, carousel: CarouselPage, calendar: CalendarPage, ranking: RankingPage, blog: BlogPage, work: WorkPage, refdb: RefDbPage, appsheet: AppSheetPage, sugarchat: SugarChatPage, payment: PaymentPage, planner: PlannerPage, resource: ResourcePage, notion: NotionPage, brain: BrainPage, ylstudio: YlStudioPage, settings: SettingsPage };

const FONTS = {
  pretendard: "'Pretendard Variable', Pretendard, -apple-system, sans-serif",
  plex: "'IBM Plex Sans KR', 'Pretendard Variable', sans-serif",
  gothic: "'Gothic A1', 'Pretendard Variable', sans-serif",
  nanum: "'Nanum Gothic', 'Pretendard Variable', sans-serif",
};
const BGS = {
  pink: { bg: '#fff4f8', s2: '#fff7fb', line: '#f0d4e2', line2: '#fbeaf1' },
  warm: { bg: '#f5f4f0', s2: '#faf9f6', line: '#e8e5df', line2: '#f0eee9' },
  cool: { bg: '#f3f4f6', s2: '#f9fafb', line: '#e4e6ea', line2: '#eef0f3' },
  white: { bg: '#fbfbfa', s2: '#f6f6f4', line: '#e9e8e5', line2: '#f1f0ee' },
  sand: { bg: '#efebe4', s2: '#f8f6f2', line: '#e2ddd4', line2: '#ece8e1' },
};

function cfgVars(cfg) {
  const b = BGS[cfg.background] || BGS.pink;
  return {
    '--accent': cfg.accent, '--font': FONTS[cfg.font] || FONTS.pretendard, '--fs': cfg.fontSize + 'px',
    '--gap': cfg.gap + 'px', '--r': cfg.radius + 'px', '--sbw': cfg.sidebarWidth + 'px',
    '--bg': b.bg, '--surface-2': b.s2, '--line': b.line, '--line-2': b.line2,
  };
}

function DJApp({ cfg, setCfg, bp, initialPage = 'home', initialRef = null, initialMenu = false, persistKey, onPage }) {
  const [page, setPage] = useState(() => (persistKey && localStorage.getItem(persistKey)) || initialPage);
  const [refId, setRefId] = useState(initialRef);
  const [menuOpen, setMenuOpen] = useState(initialMenu);
  const [searchOpen, setSearchOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const mainRef = useRef(null);
  const tRef = useRef(null);
  useEffect(() => { if (!persistKey) setPage(initialPage); }, [initialPage]);
  const go = useCallback((p) => {
    setPage(p); setRefId(null);
    if (persistKey) localStorage.setItem(persistKey, p);
    onPage && onPage(p);
    if (mainRef.current) mainRef.current.scrollTop = 0;
  }, [persistKey]);
  const toastMsg = (m) => { setToast(m); clearTimeout(tRef.current); tRef.current = setTimeout(() => setToast(null), 2000); };
  const sbState = bp === 'tablet' && cfg.sbState === 'expanded' ? 'collapsed' : cfg.sbState;
  const [dejourFit, setDejourFit] = useState(false);
  const [dejourFull, setDejourFull] = useState(false);
  const [docs, setDocs] = useState(() => (window.DocView ? DocView.empty() : { open: false, slots: 1, focus: 0, fullscreen: false, docs: [], pending: null }));
  const docsSet = useCallback((fn) => setDocs((s) => (typeof fn === 'function' ? fn(s) : fn)), []);
  const docsAdd = useCallback((doc) => {
    setDocs((s) => {
      const r = DocView.addDocument(s, doc);
      if (r.status === 'pinned-full') {
        setToast('고정된 문서만 있습니다. 고정을 해제한 뒤 다시 추가해 주세요.');
        clearTimeout(tRef.current);
        tRef.current = setTimeout(() => setToast(null), 2400);
      } else if (r.status === 'bad') {
        setToast('이 항목은 열람할 수 있는 문서가 아닙니다.');
        clearTimeout(tRef.current);
        tRef.current = setTimeout(() => setToast(null), 2400);
      }
      return r.state;
    });
  }, []);
  const ctx = { cfg, setCfg, bp, page, go, refId, openRef: setRefId, toast, toastMsg, sbState, setSb: (v) => setCfg('sbState', v), menuOpen, setMenuOpen, searchOpen, setSearchOpen, dejourFit, setDejourFit, dejourFull, setDejourFull, docs, docsSet, docsAdd };
  const P = PAGES[page] || HomePage;
  const mobile = bp === 'mobile';
  useEffect(() => { window.__djGo = go; });
  useEffect(() => { if (page !== 'notion') { setDejourFit(false); setDejourFull(false); } }, [page]);
  return (
    <AppCtx.Provider value={ctx}>
      <div className={`dj-app bp-${bp} sb-${sbState}${dejourFit ? ' is-dejour' : ''}${dejourFull ? ' is-full' : ''}`} style={cfgVars(cfg)} data-screen-label={`${bp} · ${page}`}>
        {mobile ? <MobileHeader /> : <Header />}
        {!mobile && <Sidebar />}
        <main className="dj-main" ref={mainRef}><P key={page} /></main>
        {mobile && cfg.mobileNav === 'tabbar' && <TabBar />}
        {mobile && <MobileMenu />}
        {mobile && <MobileSearch />}
        <DocumentWorkspace />
        <Toast />
      </div>
    </AppCtx.Provider>
  );
}

// ── 뷰어 ──
const DEVICES = {
  desktop: { w: 1440, h: 900, label: 'PC 1440' },
  tablet: { w: 768, h: 1024, label: '태블릿 768' },
  mobile: { w: 390, h: 844, label: '모바일 390' },
};

function DeviceFrame({ bp, children, scale, h }) {
  const d = DEVICES[bp];
  const H = h || d.h;
  const isPhone = bp === 'mobile';
  return (
    <div style={{ width: d.w * scale, height: H * scale, flex: 'none' }}>
      <div style={{ width: d.w, height: H, transform: `scale(${scale})`, transformOrigin: '0 0', borderRadius: isPhone ? 36 : bp === 'tablet' ? 20 : 10, overflow: 'hidden', boxShadow: '0 0 0 1px rgba(0,0,0,.08), 0 24px 60px -20px rgba(0,0,0,.25)', background: '#fff', position: 'relative' }}>
        {children}
      </div>
    </div>
  );
}

function useViewport() {
  const [vp, setVp] = useState({ w: window.innerWidth, h: window.innerHeight });
  useEffect(() => { const f = () => setVp({ w: window.innerWidth, h: window.innerHeight }); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  return vp;
}

const PAGE_LABELS = { home: '대시보드 홈', refs: 'SNS 레퍼런스', creators: '해외 크리에이터', url: 'URL 직접 분석', approve: '결재함', reels: '릴스 콘텐츠 분석', carousel: '캐러셀 제작', calendar: '일정', ranking: '콘텐츠 랭킹', blog: '블로그 콘텐츠 관리', notion: '드쥬르', brain: '세컨드 브레인', ylstudio: '크레인', planner: '플래너', payment: '고정지출', appsheet: '고객관리', sugarchat: '설탕이 채팅방', resource: '리소스', settings: '설정' };

function ProtoView({ cfg, setCfg, device }) {
  const vp = useViewport();
  const d = DEVICES[device];
  const availW = vp.w - 48, availH = vp.h - 56 - 40;
  let scale, h;
  if (device === 'desktop') { scale = Math.min(1, availW / d.w); h = Math.max(720, availH / scale); }
  else { scale = Math.min(1, availH / d.h, availW / d.w); h = d.h; }
  return (
    <div style={{ height: '100%', display: 'grid', placeItems: 'center', padding: '20px 24px', overflow: 'hidden' }}>
      <DeviceFrame bp={device} scale={scale} h={h}>
        <DJApp key={device} cfg={cfg} setCfg={setCfg} bp={device} persistKey={`dj.page.${device}`} />
      </DeviceFrame>
    </div>
  );
}

const CANVAS_ROWS = [
  { title: 'PC · 1440', bp: 'desktop', scale: 0.4, items: [
    { n: '01', label: 'PC 메인 대시보드', page: 'home' },
    { n: '02', label: 'PC 레퍼런스 수집', page: 'refs' },
    { n: '03', label: 'PC 릴스 분석', page: 'reels' },
    { n: '04', label: 'PC 캐러셀 제작', page: 'carousel' },
  ] },
  { title: '모바일 · 390', bp: 'mobile', scale: 0.62, items: [
    { n: '05', label: '모바일 메인 대시보드', page: 'home' },
    { n: '06a', label: '모바일 · 슬라이드 메뉴', page: 'home', menu: true },
    { n: '06b', label: '모바일 · 레퍼런스 카드 목록', page: 'refs' },
    { n: '06c', label: '모바일 · 릴스 분석', page: 'reels' },
    { n: '06d', label: '모바일 · 캐러셀 검수', page: 'carousel' },
    { n: '06e', label: '모바일 · URL 분석', page: 'url' },
  ] },
  { title: '태블릿 · 768', bp: 'tablet', scale: 0.5, items: [
    { n: 'T1', label: '태블릿 대시보드 (2열, 아이콘 사이드바)', page: 'home' },
    { n: 'T2', label: '태블릿 레퍼런스 수집', page: 'refs' },
  ] },
];

function CanvasView({ cfg, setCfg, onOpen }) {
  return (
    <div style={{ height: '100%', overflow: 'auto', padding: '32px 40px 80px' }}>
      {CANVAS_ROWS.map((row) => (
        <section key={row.title} style={{ marginBottom: 48 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 16 }}>
            <h2 style={{ margin: 0, fontSize: 15, fontWeight: 650, color: '#1c1b19' }}>{row.title}</h2>
            <span style={{ fontSize: 12, color: '#8b867d' }}>클릭해서 조작 가능 · 제목을 누르면 크게 열기</span>
          </div>
          <div style={{ display: 'flex', gap: 28, flexWrap: 'wrap', alignItems: 'flex-start' }}>
            {row.items.map((it) => (
              <figure key={it.n} style={{ margin: 0 }}>
                <figcaption style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, fontSize: 12.5, whiteSpace: 'nowrap' }}>
                  <span style={{ fontFamily: 'var(--mono)', color: '#8b867d' }}>{it.n}</span>
                  <button onClick={() => onOpen(row.bp, it.page)} style={{ fontWeight: 600, color: '#1c1b19', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    {it.label}<Icon n="Maximize2" s={12} style={{ color: '#a29e96' }} />
                  </button>
                </figcaption>
                <DeviceFrame bp={row.bp} scale={row.scale}>
                  <DJApp cfg={cfg} setCfg={setCfg} bp={row.bp} initialPage={it.page} initialMenu={!!it.menu} />
                </DeviceFrame>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

const ACCENTS = ['#ff5fa8', '#ff8fc0', '#3f5b4c', '#33496b'];

function DJTweaks({ cfg, setCfg, view, setView }) {
  return (
    <TweaksPanel title="Tweaks">
      <TweakSection label="브랜드" />
      <TweakText label="대시보드 이름" value={cfg.brandName} onChange={(v) => setCfg('brandName', v)} />
      <TweakText label="보조 문구" value={cfg.brandSub} onChange={(v) => setCfg('brandSub', v)} />
      <TweakText label="로고 글자" value={cfg.logoText} onChange={(v) => setCfg('logoText', v.slice(0, 2))} />

      <TweakSection label="색상 · 배경" />
      <TweakColor label="포인트 컬러" value={cfg.accent} options={ACCENTS} onChange={(v) => setCfg('accent', v)} />
      <TweakSelect label="배경 톤" value={cfg.background} options={[{ value: 'pink', label: '핑크' }, { value: 'warm', label: '웜 그레이' }, { value: 'cool', label: '쿨 그레이' }, { value: 'white', label: '화이트' }, { value: 'sand', label: '샌드' }]} onChange={(v) => setCfg('background', v)} />

      <TweakSection label="타이포그래피" />
      <TweakSelect label="폰트" value={cfg.font} options={[{ value: 'pretendard', label: 'Pretendard' }, { value: 'plex', label: 'IBM Plex Sans KR' }, { value: 'gothic', label: 'Gothic A1' }, { value: 'nanum', label: '나눔고딕' }]} onChange={(v) => setCfg('font', v)} />
      <TweakSlider label="기본 글자 크기" value={cfg.fontSize} min={12} max={17} step={0.5} unit="px" onChange={(v) => setCfg('fontSize', v)} />

      <TweakSection label="레이아웃" />
      <TweakSlider label="대시보드 열 개수" value={cfg.columns} min={2} max={6} onChange={(v) => setCfg('columns', v)} />
      <TweakSlider label="카드 간격" value={cfg.gap} min={8} max={32} unit="px" onChange={(v) => setCfg('gap', v)} />
      <TweakSlider label="모서리 둥글기" value={cfg.radius} min={0} max={20} unit="px" onChange={(v) => setCfg('radius', v)} />

      <TweakSection label="사이드바" />
      <TweakRadio label="표시" value={cfg.sbState} options={[{ value: 'expanded', label: '펼침' }, { value: 'collapsed', label: '아이콘' }, { value: 'hidden', label: '숨김' }]} onChange={(v) => setCfg('sbState', v)} />
      <TweakSlider label="사이드바 폭" value={cfg.sidebarWidth} min={200} max={300} unit="px" onChange={(v) => setCfg('sidebarWidth', v)} />
      <TweakToggle label="메뉴 그룹 제목 표시" value={cfg.groupMenus} onChange={(v) => setCfg('groupMenus', v)} />

      <TweakSection label="모바일 메뉴 배치" />
      <TweakRadio label="내비게이션" value={cfg.mobileNav} options={[{ value: 'tabbar', label: '하단 탭 + 메뉴' }, { value: 'hamburger', label: '햄버거만' }]} onChange={(v) => setCfg('mobileNav', v)} />

      <TweakSection label="대시보드 카드 표시" />
      {cfg.widgets.map((w) => (
        <TweakToggle key={w.id} label={w.title || WIDGET_LIB[w.type].title} value={w.visible}
          onChange={(v) => setCfg('widgets', cfg.widgets.map((x) => x.id === w.id ? { ...x, visible: v } : x))} />
      ))}
      <TweakButton label="카드 레이아웃 초기화" secondary onClick={() => setCfg('widgets', DEFAULT_WIDGETS)} />
      <TweakButton label="전체 설정 초기화" secondary onClick={() => { setCfg(window.__DJ_DEFAULTS); }} />
    </TweaksPanel>
  );
}

function mergeMenus(defaults, saved) {
  if (!Array.isArray(saved) || !saved.length) return defaults;
  const defBy = new Map(defaults.map((m) => [m.id, m]));
  const out = [];
  const seen = new Set();
  for (const m of saved) {
    const d = defBy.get(m && m.id);
    if (!d) continue;
    const oldPay = d.id === 'payment' && (m.label === '페이먼트' || m.label === 'Fixed expenses' || m.label === 'Payment');
    const oldName = m.label === '앱시트 관리' || m.label === 'Dejour';
    out.push({ ...d, label: oldPay ? '고정지출' : (oldName ? d.label : (typeof m.label === 'string' ? m.label : d.label)), visible: d.id === 'home' ? true : m.visible !== false });
    seen.add(d.id);
  }
  defaults.forEach((d, i) => {
    if (seen.has(d.id)) return;
    let at = out.length;
    for (let j = i - 1; j >= 0; j--) {
      const k = out.findIndex((x) => x.id === defaults[j].id);
      if (k >= 0) { at = k + 1; break; }
    }
    out.splice(at, 0, d);
    seen.add(d.id);
  });
  return out;
}

function loadCfg() {
  const base = window.__DJ_DEFAULTS_LOADED;
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem('dj.cfg') || 'null'); } catch (e) { saved = null; }
  if (!saved || typeof saved !== 'object') return base;
  const next = { ...base, ...saved, menus: mergeMenus(base.menus || [], saved.menus) };
  if (!saved.brainAboveWork) {
    const menus = next.menus.slice();
    const bi = menus.findIndex((m) => m.id === 'brain');
    const wi = menus.findIndex((m) => m.id === 'work');
    if (bi >= 0 && wi >= 0 && bi !== wi - 1) {
      const [b] = menus.splice(bi, 1);
      menus.splice(menus.findIndex((m) => m.id === 'work'), 0, b);
      next.menus = menus;
    }
    next.brainAboveWork = 1;
    try { localStorage.setItem('dj.cfg', JSON.stringify(next)); } catch (e) {}
  }
  if (!saved.pinkUi) {
    if (!saved.accent || saved.accent === '#8e4b52') next.accent = base.accent;
    if (!saved.background || saved.background === 'cool') next.background = base.background;
    next.pinkUi = 1;
    try { localStorage.setItem('dj.cfg', JSON.stringify(next)); } catch (e) {}
  }
  if ((saved.cfgRev || 0) < (base.cfgRev || 0)) {
    next.mobileTabs = base.mobileTabs;
    next.cfgRev = base.cfgRev;
    try { localStorage.setItem('dj.cfg', JSON.stringify(next)); } catch (e) {}
  }
  return next;
}

function Root() {
  const vp = useViewport();
  const phone = vp.w > 0 && vp.w < 760;
  const [cfg, setCfgState] = useState(loadCfg);
  const setTweak = useCallback((k, v) => setCfgState((p) => {
    const n = { ...p, ...(typeof k === 'object' ? k : { [k]: v }) };
    try { localStorage.setItem('dj.cfg', JSON.stringify(n)); } catch (e) {}
    return n;
  }), []);
  const setCfg = useCallback((k, v) => {
    if (typeof k === 'object') setTweak(k);
    else setTweak(k, v);
  }, [setTweak]);
  const [view, setViewS] = useState(() => localStorage.getItem('dj.view') || 'proto');
  const [device, setDeviceS] = useState(() => localStorage.getItem('dj.device') || 'desktop');
  const setView = (v) => { setViewS(v); localStorage.setItem('dj.view', v); };
  const setDevice = (v) => { setDeviceS(v); localStorage.setItem('dj.device', v); };
  const openFromCanvas = (bp, page) => { localStorage.setItem(`dj.page.${bp}`, page); setDevice(bp); setView('proto'); };
  const proto = typeof location !== 'undefined' && new URLSearchParams(location.search).get('proto') === '1';
  if (phone || !proto) {
    return (
      <div style={{ width: '100vw', height: '100dvh', maxWidth: 'none', overflow: 'hidden', background: '#fff' }}>
        <DJApp cfg={cfg} setCfg={setCfg} bp={phone ? 'mobile' : 'desktop'} persistKey={phone ? 'dj.page.mobile' : 'dj.page.desktop'} />
      </div>
    );
  }
  return (
    <div style={{ height: '100vh', display: 'grid', gridTemplateRows: '56px 1fr', background: '#e9e7e2', fontFamily: FONTS.pretendard }}>
      <div className="dj-viewerbar">
        <div className="dj-row" style={{ gap: 10 }}>
          <span className="dj-logo" style={{ width: 26, height: 26, fontSize: 12, borderRadius: 7, background: cfg.accent }}>{cfg.logoText}</span>
          <b style={{ fontSize: 13.5 }}>{cfg.brandName}</b>
          <span style={{ fontSize: 12, color: '#8b867d' }}>UI 프로토타입 v1</span>
        </div>
        <div className="dj-vseg">
          <button className={view === 'proto' ? 'is-active' : ''} onClick={() => setView('proto')}><Icon n="MousePointerClick" s={14} />프로토타입</button>
          <button className={view === 'canvas' ? 'is-active' : ''} onClick={() => setView('canvas')}><Icon n="LayoutGrid" s={14} />전체 화면 캔버스</button>
        </div>
        <div className="dj-vseg" style={{ visibility: view === 'proto' ? 'visible' : 'hidden' }}>
          {Object.entries(DEVICES).map(([k, d]) => (
            <button key={k} className={device === k ? 'is-active' : ''} onClick={() => setDevice(k)}>
              <Icon n={k === 'desktop' ? 'Monitor' : k === 'tablet' ? 'Tablet' : 'Smartphone'} s={14} />{d.label}
            </button>
          ))}
        </div>
      </div>
      <div style={{ minHeight: 0 }}>
        {view === 'proto' ? <ProtoView cfg={cfg} setCfg={setCfg} device={device} /> : <CanvasView cfg={cfg} setCfg={setCfg} onOpen={openFromCanvas} />}
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<Root />);

