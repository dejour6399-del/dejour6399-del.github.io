// ── 드쥬르 공통 UI 프리미티브 ─────────────────────────────────────────────
const { useState, useEffect, useRef, useMemo, useCallback, useContext, createContext } = React;

const AppCtx = createContext(null);
const useApp = () => useContext(AppCtx);

// lucide 아이콘 노드 → React SVG
function Icon({ n, s = 16, w = 1.75, style }) {
  const L = window.lucide && (window.lucide.icons || window.lucide);
  let node = L && L[n];
  if (node && node[0] === 'svg') node = node[2];
  if (!node || !Array.isArray(node)) return <span style={{ width: s, height: s, display: 'inline-block', flex: 'none', ...style }} />;
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w}
      strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none', ...style }} aria-hidden="true">
      {node.map(([tag, attrs], i) => React.createElement(tag, { key: i, ...attrs }))}
    </svg>
  );
}

function Btn({ children, kind = 'ghost', size = 'md', icon, iconRight, onClick, active, title, style, className = '', disabled, type }) {
  return (
    <button type={type || 'button'} title={title} disabled={disabled} onClick={onClick}
      className={`dj-btn dj-btn--${kind} dj-btn--${size} ${active ? 'is-active' : ''} ${className}`} style={style}>
      {icon && <Icon n={icon} s={size === 'sm' ? 14 : 16} />}
      {children != null && children !== false && <span>{children}</span>}
      {iconRight && <Icon n={iconRight} s={14} />}
    </button>
  );
}

function IconBtn({ icon, onClick, title, active, s = 16, className = '', badge }) {
  return (
    <button type="button" className={`dj-iconbtn ${active ? 'is-active' : ''} ${className}`} onClick={onClick} title={title} aria-label={title}>
      <Icon n={icon} s={s} />
      {badge ? <span className="dj-iconbtn__badge">{badge}</span> : null}
    </button>
  );
}

function Badge({ tone = 'neutral', children, dot, style }) {
  return <span className={`dj-badge dj-badge--${tone}`} style={style}>{dot && <i />}{children}</span>;
}

function StatusBadge({ status }) {
  const s = DJ_DATA.STATUS[status] || { label: status, tone: 'neutral' };
  return <Badge tone={s.tone} dot>{s.label}</Badge>;
}

function PlatformTag({ id, full }) {
  const p = DJ_DATA.PLATFORMS.find((x) => x.id === id);
  if (!p) return null;
  return (
    <span className="dj-ptag" title={p.name}>
      <i style={{ background: p.color }} />{full ? p.name : p.short}
    </span>
  );
}

function Tabs({ items, value, onChange, size }) {
  return (
    <div className={`dj-tabs ${size === 'sm' ? 'dj-tabs--sm' : ''}`} role="tablist">
      {items.map((it) => (
        <button key={it.value} role="tab" aria-selected={value === it.value}
          className={`dj-tab ${value === it.value ? 'is-active' : ''}`} onClick={() => onChange(it.value)}>
          {it.label}{it.count != null && <span className="dj-tab__count">{it.count}</span>}
        </button>
      ))}
    </div>
  );
}

function Seg({ items, value, onChange }) {
  return (
    <div className="dj-seg">
      {items.map((it) => {
        const v = typeof it === 'object' ? it.value : it;
        const l = typeof it === 'object' ? it.label : it;
        return <button key={v} className={value === v ? 'is-active' : ''} onClick={() => onChange(v)}>{l}</button>;
      })}
    </div>
  );
}

// 줄무늬 플레이스홀더 — 실제 이미지/영상이 들어갈 자리
function Thumb({ label, ratio = '9/16', w, h, style, children, tone }) {
  return (
    <div className={`dj-thumb ${tone ? 'dj-thumb--' + tone : ''}`} style={{ aspectRatio: w || h ? undefined : ratio, width: w, height: h, ...style }}>
      {label && <span className="dj-thumb__label">{label}</span>}
      {children}
    </div>
  );
}

function Popover({ open, onClose, children, align = 'right', width, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const h = (e) => { if (ref.current && !ref.current.parentElement.contains(e.target)) onClose(); };
    const t = setTimeout(() => document.addEventListener('mousedown', h), 0);
    return () => { clearTimeout(t); document.removeEventListener('mousedown', h); };
  }, [open]);
  if (!open) return null;
  return <div ref={ref} className={`dj-pop dj-pop--${align} ${className}`} style={{ width }}>{children}</div>;
}

function Card({ title, sub, actions, children, className = '', pad = true, style }) {
  return (
    <section className={`dj-card ${className}`} style={style}>
      {(title || actions) && (
        <header className="dj-card__head">
          <div className="dj-card__titles">
            {title && <h3>{title}</h3>}
            {sub && <p>{sub}</p>}
          </div>
          {actions && <div className="dj-card__actions">{actions}</div>}
        </header>
      )}
      <div className={pad ? 'dj-card__body' : 'dj-card__body dj-card__body--flush'}>{children}</div>
    </section>
  );
}

function PageHead({ title, desc, actions, children }) {
  return (
    <div className="dj-pagehead">
      <div className="dj-pagehead__row">
        <div>
          {title ? <h1>{title}</h1> : null}
          {desc && <p>{desc}</p>}
        </div>
        {actions && <div className="dj-pagehead__actions">{actions}</div>}
      </div>
      {children}
    </div>
  );
}

function SearchInput({ value, onChange, placeholder = '검색', style }) {
  return (
    <label className="dj-search" style={style}>
      <Icon n="Search" s={15} />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      {value && <button onClick={() => onChange('')} aria-label="지우기"><Icon n="X" s={13} /></button>}
    </label>
  );
}

const DATE_PRESETS = [
  { v: 'today', l: '오늘' }, { v: '7d', l: '최근 7일' }, { v: '30d', l: '최근 30일' }, { v: '90d', l: '최근 90일' },
];
function DateRange({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState('2026-11-01');
  const [to, setTo] = useState('2026-11-12');
  const label = value === 'custom' ? `${from.slice(5).replace('-', '.')} – ${to.slice(5).replace('-', '.')}` : (DATE_PRESETS.find((p) => p.v === value) || {}).l;
  return (
    <div className="dj-rel">
      <Btn kind="outline" icon="Calendar" iconRight="ChevronDown" onClick={() => setOpen(!open)}>{label}</Btn>
      <Popover open={open} onClose={() => setOpen(false)} align="left" width={260}>
        <div className="dj-pop__list">
          {DATE_PRESETS.map((p) => (
            <button key={p.v} className={`dj-pop__item ${value === p.v ? 'is-active' : ''}`} onClick={() => { onChange(p.v); setOpen(false); }}>
              {p.l}{value === p.v && <Icon n="Check" s={14} />}
            </button>
          ))}
        </div>
        <div className="dj-pop__sep" />
        <div className="dj-pop__pad">
          <div className="dj-label">직접 지정</div>
          <div className="dj-daterow">
            <input type="date" className="dj-input" value={from} onChange={(e) => setFrom(e.target.value)} />
            <span>~</span>
            <input type="date" className="dj-input" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
          <Btn kind="primary" size="sm" style={{ width: '100%', marginTop: 8 }} onClick={() => { onChange('custom'); setOpen(false); }}>적용</Btn>
        </div>
      </Popover>
    </div>
  );
}

function Select({ value, options, onChange, icon, label }) {
  const [open, setOpen] = useState(false);
  const cur = options.find((o) => o.v === value);
  return (
    <div className="dj-rel">
      <Btn kind="outline" icon={icon} iconRight="ChevronDown" onClick={() => setOpen(!open)}>
        {label ? <><span className="dj-muted">{label}</span> {cur && cur.l}</> : cur && cur.l}
      </Btn>
      <Popover open={open} onClose={() => setOpen(false)} align="left" width={200}>
        <div className="dj-pop__list">
          {options.map((o) => (
            <button key={o.v} className={`dj-pop__item ${value === o.v ? 'is-active' : ''}`} onClick={() => { onChange(o.v); setOpen(false); }}>
              {o.l}{value === o.v && <Icon n="Check" s={14} />}
            </button>
          ))}
        </div>
      </Popover>
    </div>
  );
}

// 상세 슬라이드 패널 (앱 프레임 내부)
function Drawer({ open, onClose, title, children, footer, width = 440 }) {
  const { bp } = useApp();
  return (
    <>
      <div className={`dj-scrim ${open ? 'is-open' : ''}`} onClick={onClose} />
      <aside className={`dj-drawer ${open ? 'is-open' : ''} ${bp === 'mobile' ? 'dj-drawer--sheet' : ''}`} style={{ width: bp === 'mobile' ? '100%' : width }}>
        <header className="dj-drawer__head">
          <h3>{title}</h3>
          <IconBtn icon="X" onClick={onClose} title="닫기" />
        </header>
        <div className="dj-drawer__body">{children}</div>
        {footer && <footer className="dj-drawer__foot">{footer}</footer>}
      </aside>
    </>
  );
}

function Toast() {
  const { toast } = useApp();
  return <div className={`dj-toast ${toast ? 'is-on' : ''}`}><Icon n="Check" s={15} />{toast}</div>;
}

function Bar({ v, max = 100, tone }) {
  return <div className="dj-bar"><i style={{ width: `${Math.min(100, (v / max) * 100)}%`, background: tone }} /></div>;
}

function Empty({ text }) { return <div className="dj-empty">{text}</div>; }

Object.assign(window, { AppCtx, useApp, Icon, Btn, IconBtn, Badge, StatusBadge, PlatformTag, Tabs, Seg, Thumb, Popover, Card, PageHead, SearchInput, DateRange, Select, Drawer, Toast, Bar, Empty });


