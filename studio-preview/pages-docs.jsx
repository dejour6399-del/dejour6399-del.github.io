// 문서 열람. 세컨드 브레인·업무관리·레퍼런스·드쥬르는 화면 아래 공통 창.
// 크레인은 CraneSplit 이 자기 상태만 쓰고, 본문은 /api/office/yl-page 만 읽는다.
// 공통 창 본문은 /api/brain/node. 토큰·임의 HTML·iframe 안 긁기는 하지 않는다.

const DOC_ERR = {
  outside_db: '이 문서는 열람이 허용된 원본이 아닙니다.',
  not_indexed: '색인에 없는 GitHub 문서입니다.',
  not_shared: '노션에서 이 연결에 공유되지 않았습니다.',
  locked: '로그인이 필요합니다.',
  no_token: '노션 열쇠가 아직 등록되지 않았습니다.',
  bad_link: '문서 주소가 올바르지 않습니다.',
  bad_body: '본문 형식이 올바르지 않아 숨겼습니다.',
};

function docErrText(e) {
  const code = e && (e.code || e.message);
  return DOC_ERR[code] || (typeof e === 'string' ? e : '본문을 불러오지 못했습니다.');
}

const docScroll = Object.create(null);

async function loadDocNode(id, signal, endpoint) {
  const r = await fetch((endpoint || '/api/brain/node?id=') + encodeURIComponent(id), { signal });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw { code: d.error || ('http_' + r.status) };
  const body = DocView.normalizeBody(d);
  if (!body) throw { code: 'bad_body' };
  return body;
}

function DocInline({ text, mark }) {
  const src = String(text || '');
  const out = [];
  const re = /\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g;
  let i = 0, m;
  while ((m = re.exec(src))) {
    out.push(mark ? mark(src.slice(i, m.index)) : src.slice(i, m.index));
    const href = DocView.safeDocHref(m[2]);
    out.push(href ? <a key={m.index} href={href} target="_blank" rel="noopener noreferrer">{mark ? mark(m[1]) : m[1]}</a> : (mark ? mark(m[1]) : m[1]));
    i = m.index + m[0].length;
  }
  out.push(mark ? mark(src.slice(i)) : src.slice(i));
  return out;
}

function MermaidBlock({ text }) {
  const [diagram, setDiagram] = useState('');
  const [err, setErr] = useState('');
  useEffect(() => {
    let on = true;
    let objectUrl;
    setDiagram('');
    setErr('');
    const draw = async () => {
      if (!window.mermaid) { if (on) setErr('설계도 그리기를 불러오지 못했습니다. 원본에서 여세요.'); return; }
      if (!DocView.safeMermaidSource(text)) {
        setErr('이 설계도는 안전하지 않아 그리지 않았습니다. 원본에서 여세요.');
        return;
      }
      try {
        window.mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', htmlLabels: false });
        const id = 'sbm' + Math.random().toString(36).slice(2);
        const out = await window.mermaid.render(id, text);
        const svg = String((out && out.svg) || '');
        if (!on) return;
        if (!svg) { setErr('이 설계도는 안전하지 않아 그리지 않았습니다. 원본에서 여세요.'); return; }
        objectUrl = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
        setDiagram(objectUrl);
      } catch (e) { if (on) setErr('설계도를 그리지 못했습니다. 원본에서 여세요.'); }
    };
    draw();
    return () => {
      on = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [text]);
  return (
    <div className="dj-doc__mermaid">
      {err && <p className="dj-doc__miss">{err}</p>}
      {diagram && <img className="dj-doc__img" alt="Mermaid 설계도" src={diagram} />}
      {err && <pre className="dj-doc__code">{text}</pre>}
    </div>
  );
}

function DocBlock({ block, mark }) {
  const t = block.type;
  if (t === 'divider') return <hr />;
  if (t === 'mermaid') return <MermaidBlock text={block.text} />;
  if (t === 'code') return <pre className="dj-doc__code">{block.text}</pre>;
  if (t === 'image' && block.href) {
    return (
      <figure className="dj-doc__fig">
        <img className="dj-doc__img" alt={block.text || ''} src={'/api/brain/github-raw?id=' + encodeURIComponent(block.href)} onError={(e) => { e.currentTarget.style.display = 'none'; const n = e.currentTarget.nextSibling; if (n) n.hidden = false; }} />
        <p className="dj-doc__miss" hidden>이 그림은 열 수 없습니다. 원본에서 여세요.</p>
        {block.text && <figcaption>{block.text}</figcaption>}
      </figure>
    );
  }
  if (t === 'image' || t === 'file' || t === 'pdf') {
    return <p className="dj-doc__miss"><Icon n="Paperclip" s={12} /> {block.text || t} — 미리보기에 내용이 없습니다. 원본에서 여세요.</p>;
  }
  const known = ['paragraph', 'heading_1', 'heading_2', 'heading_3', 'bulleted_list_item', 'numbered_list_item', 'quote', 'callout', 'to_do', 'toggle'];
  if (!known.includes(t)) return <p className="dj-doc__miss">{t} 블록은 미리보기에서 지원하지 않습니다. 원본에서 여세요.</p>;
  return <p className={'dj-doc__b dj-doc__b--' + t}><DocInline text={block.text} mark={mark} /></p>;
}

function DocBlocks({ blocks, mark }) {
  const out = [];
  const list = blocks || [];
  for (let i = 0; i < list.length; i++) {
    if (list[i].type !== 'table_row') { out.push(<DocBlock key={i} block={list[i]} mark={mark} />); continue; }
    const rows = [];
    const start = i;
    while (i < list.length && list[i].type === 'table_row') {
      rows.push(String(list[i].text || '').split(' | '));
      i++;
    }
    i--;
    out.push(
      <table key={'t' + start} className="dj-doc__table"><tbody>
        {rows.map((row, r) => <tr key={r}>{row.map((c, cidx) => <td key={cidx}><DocInline text={c} mark={mark} /></td>)}</tr>)}
      </tbody></table>
    );
  }
  return out;
}

function DocPane({ doc, ...props }) {
  if (doc.source === 'drive') return (
    <section className={`dj-doc__pane${props.active ? ' is-on' : ''}`} onMouseDown={props.onFocus}>
      <div className="dj-doc__scroll">
        <p className="dj-doc__from">Google Drive</p>
        <h3>{doc.title}</h3>
        <DrivePane id={doc.canonicalId.slice(6)} reloadKey={props.reloadKey} />
      </div>
    </section>
  );
  return <TextDocPane doc={doc} {...props} />;
}

function TextDocPane({ doc, active, onFocus, reloadKey, endpoint }) {
  const [body, setBody] = useState(null);
  const [err, setErr] = useState('');
  const [when, setWhen] = useState('');
  const [pulse, setPulse] = useState(0);
  const scRef = useRef(null);
  useEffect(() => { setBody(null); setErr(''); setWhen(''); }, [doc.canonicalId]);
  useEffect(() => {
    const kick = () => { if (document.visibilityState === 'visible') setPulse((n) => n + 1); };
    window.addEventListener('focus', kick);
    document.addEventListener('visibilitychange', kick);
    return () => { window.removeEventListener('focus', kick); document.removeEventListener('visibilitychange', kick); };
  }, []);
  useEffect(() => {
    const ac = new AbortController();
    let live = true;
    loadDocNode(doc.canonicalId, ac.signal, endpoint).then((d) => {
      if (!live) return;
      d.url = DocView.safeSourceUrl(doc.source, d.url) || doc.sourceUrl || '';
      setBody(d);
      setErr('');
      setWhen(new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }));
    }, (e) => {
      if (!live || e.name === 'AbortError') return;
      setBody(null);
      setErr(docErrText(e));
    });
    return () => { live = false; ac.abort(); };
  }, [doc.canonicalId, reloadKey, pulse, endpoint]);
  useEffect(() => {
    const el = scRef.current;
    if (el && docScroll[doc.canonicalId]) el.scrollTop = docScroll[doc.canonicalId];
  }, [doc.canonicalId, body]);
  const url = (body && body.url) || doc.sourceUrl;
  return (
    <section className={`dj-doc__pane${active ? ' is-on' : ''}`} onMouseDown={onFocus}>
      <div className="dj-doc__scroll" ref={scRef} onScroll={(e) => { docScroll[doc.canonicalId] = e.currentTarget.scrollTop; }}>
        <p className="dj-doc__from">{doc.source === 'github' ? 'GitHub' : '노션'}{doc.sourceMenu ? ' · ' + doc.sourceMenu : ''}</p>
        <h3>{(body && body.title) || doc.title || '(제목 없음)'}</h3>
        {url && <a className="dj-doc__open" href={url} target="_blank" rel="noopener noreferrer">원본 열기</a>}
        {err && <p className="dj-doc__miss">{err}</p>}
        {!err && !body && <p className="dj-muted">불러오는 중…</p>}
        {body && !body.blocks.length && <p className="dj-muted">본문이 없습니다.</p>}
        {body && <DocBlocks blocks={body.blocks} />}
        {body && body.more && <p className="dj-doc__miss">뒤에는 더 있습니다. 표·첨부 일부는 미리보기에 없습니다. 나머지는 원본에서 여세요.</p>}
        {when && !err && <p className="dj-doc__when">불러온 시각 {when}</p>}
      </div>
    </section>
  );
}

function DocSearch({ onPick, placeholder }) {
  const [q, setQ] = useState('');
  const [rows, setRows] = useState(null);
  const [err, setErr] = useState('');
  const gen = useRef(0);
  useEffect(() => {
    const text = q.trim();
    if (!text) { setRows(null); setErr(''); return; }
    const ac = new AbortController();
    const seq = ++gen.current;
    const t = setTimeout(() => {
      fetch('/api/brain/search?q=' + encodeURIComponent(text) + '&limit=8', { signal: ac.signal })
        .then((r) => r.json().catch(() => ({})).then((d) => ({ ok: r.ok, d })))
        .then(({ ok, d }) => {
          const out = DocView.takeSearch(seq, gen.current, ok, d);
          if (out.drop) return;
          if (out.error) throw { code: out.error };
          const bad = new Set(['hub', 'database', 'repo', 'folder', 'group']);
          setRows(DocView.uniqueSearch((out.rows || []).filter((x) => x && x.id && !bad.has(x.type))));
          setErr('');
        })
        .catch((e) => {
          if (e.name === 'AbortError' || seq !== gen.current) return;
          setRows([]);
          setErr(docErrText(e));
        });
    }, 250);
    return () => { clearTimeout(t); ac.abort(); };
  }, [q]);
  return (
    <div className="dj-doc__find">
      <input className="dj-input" value={q} placeholder={placeholder || '제목으로 승인된 문서 찾기'} onChange={(e) => setQ(e.target.value)} />
      {err && <p className="dj-doc__miss">{err}</p>}
      {rows && !rows.length && <p className="dj-muted">없습니다.</p>}
      {rows && rows.map((r) => (
        <button key={r.origin + r.id} type="button" onClick={() => onPick(r)}>{r.title || '(제목 없음)'}<small>{r.origin === 'drive' ? 'Drive' : r.origin === 'github' ? 'GitHub' : '노션'}</small></button>
      ))}
    </div>
  );
}

function docFromSearch(r, menu) {
  return { source: r.origin === 'drive' ? 'drive' : r.origin === 'github' ? 'github' : 'notion', canonicalId: r.id, title: r.title, sourceUrl: r.url, sourceMenu: menu };
}

function DocumentWorkspace(props) {
  const app = useApp();
  const bp = (props && props.bp) || app.bp;
  const docs = (props && props.docs) || app.docs;
  const docsSet = (props && props.docsSet) || app.docsSet;
  const docsAdd = (props && props.docsAdd) || app.docsAdd;
  const endpoint = (props && props.endpoint) || '/api/brain/node?id=';
  const embedded = !!(props && props.embedded);
  const crane = props && props.finder === 'crane';
  const mobile = bp === 'mobile';
  const frame = useRef(null);
  const [box, setBox] = useState(null);
  const drag = useRef(null);
  const [widths, setWidths] = useState(null);
  const visible = mobile ? (docs.docs[docs.focus] ? [docs.docs[docs.focus]] : []) : docs.docs.slice(0, docs.slots);
  const clampBox = (b) => {
    const w = Math.min(Math.max(280, b.w), window.innerWidth - 16);
    const h = Math.min(Math.max(160, b.h), window.innerHeight - 16);
    const keep = 120;
    const x = Math.min(Math.max(keep - w, b.x), Math.max(8, window.innerWidth - keep));
    const y = Math.min(Math.max(8, b.y), Math.max(8, window.innerHeight - keep));
    return { x, y, w, h };
  };
  const place = () => {
    const el = frame.current;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height };
  };
  const startMove = (e, mode) => {
    if (embedded || docs.fullscreen) return;
    if (mode === 'move' && e.target.closest('button')) return;
    e.preventDefault();
    const start = box || place();
    if (!start) return;
    const sx = e.clientX, sy = e.clientY;
    const onMove = (ev) => {
      const dx = ev.clientX - sx, dy = ev.clientY - sy;
      const next = { ...start };
      if (mode === 'move') { next.x += dx; next.y += dy; }
      if (mode === 'e' || mode === 'se') next.w = start.w + dx;
      if (mode === 's' || mode === 'se') next.h = start.h + dy;
      if (mode === 'w') { next.w = start.w - dx; next.x = start.x + dx; }
      if (mode === 'n') { next.h = start.h - dy; next.y = start.y + dy; }
      if (next.w < 280) { if (mode === 'w') next.x += next.w - 280; next.w = 280; }
      if (next.h < 160) { if (mode === 'n') next.y += next.h - 160; next.h = 160; }
      setBox(clampBox(next));
    };
    const up = () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', up);
  };
  useEffect(() => { setWidths(null); }, [docs.slots, mobile, docs.docs.length]);
  useEffect(() => {
    if (!docs.open || embedded || box) return;
    const w = Math.max(280, window.innerWidth - 16);
    const h = Math.min(560, Math.max(160, Math.round(window.innerHeight * 0.52)));
    setBox({ x: 8, y: Math.max(8, window.innerHeight - h - 8), w, h });
  }, [docs.open, embedded, box]);
  useEffect(() => {
    if (!docs.open) return;
    const onKey = (e) => {
      if (e.key !== 'Escape' || e.__djDocs) return;
      e.__djDocs = 1;
      if (docs.fullscreen) docsSet((s) => ({ ...s, fullscreen: false }));
      else if (docs.pending) docsSet((s) => ({ ...s, pending: null }));
      else docsSet((s) => ({ ...s, open: false }));
    };
    window.addEventListener('keydown', onKey, embedded);
    return () => window.removeEventListener('keydown', onKey, embedded);
  }, [docs.open, docs.fullscreen, docs.pending, embedded]);
  const onDrag = (i, e) => {
    if (mobile) return;
    const wrap = e.currentTarget.closest('.dj-docs__panes');
    const rect = wrap.getBoundingClientRect();
    drag.current = { i, x: e.clientX, widths: widths || visible.map(() => 1) };
    const move = (ev) => {
      if (!drag.current) return;
      const dx = (ev.clientX - drag.current.x) / rect.width * visible.length;
      const w = drag.current.widths.slice();
      const a = Math.max(0.55, w[i] + dx);
      const b = Math.max(0.55, w[i + 1] - dx);
      if (a === 0.55 && dx < 0) return;
      if (b === 0.55 && dx > 0) return;
      w[i] = a;
      w[i + 1] = b;
      setWidths(w);
    };
    const up = () => { drag.current = null; window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
  if (!docs.open) return null;
  const flex = widths || visible.map(() => 1);
  const floated = !!(box && !embedded && !docs.fullscreen);
  const frameStyle = docs.fullscreen
    ? { position: 'fixed', left: 0, top: 0, right: 0, bottom: 0, width: '100vw', height: '100dvh', maxHeight: 'none', zIndex: 200, borderRadius: 0, margin: 0 }
    : (floated ? { position: 'fixed', left: box.x, top: box.y, width: box.w, height: box.h, right: 'auto', bottom: 'auto', maxHeight: 'none', zIndex: 80 } : null);
  return (
    <div ref={frame} className={`dj-docs${docs.fullscreen ? ' is-full' : ''}${embedded ? ' is-in' : ''}${floated ? ' is-float' : ''}`} role="region" aria-label={crane ? '크레인 문서 열람' : '문서 열람'} style={frameStyle}>
      {!embedded && !docs.fullscreen && <>
        <div className="dj-docs__rz dj-docs__rz--n" onPointerDown={(e) => startMove(e, 'n')} />
        <div className="dj-docs__rz dj-docs__rz--s" onPointerDown={(e) => startMove(e, 's')} />
        <div className="dj-docs__rz dj-docs__rz--e" onPointerDown={(e) => startMove(e, 'e')} />
        <div className="dj-docs__rz dj-docs__rz--w" onPointerDown={(e) => startMove(e, 'w')} />
        <div className="dj-docs__rz dj-docs__rz--se" onPointerDown={(e) => startMove(e, 'se')} />
      </>}
      <div className="dj-docs__bar" title="끌어서 옮기기" onPointerDown={(e) => startMove(e, 'move')}>
        {!embedded && !docs.fullscreen && <span className="dj-docs__grip" aria-hidden="true">⋮⋮</span>}
        <strong>문서 {docs.docs.length}/3</strong>
        {!mobile && [1, 2, 3].map((n) => (
          <button key={n} type="button" className={docs.slots === n ? 'is-on' : ''} onClick={() => docsSet((s) => DocView.setSlots(s, n))}>{n}분할</button>
        ))}
        <div className="dj-docs__tabs">
          {docs.docs.map((d, i) => (
            <button key={d.canonicalId} type="button" className={i === docs.focus ? 'is-on' : ''} onClick={() => docsSet((s) => ({ ...s, focus: i, slots: mobile ? s.slots : Math.max(s.slots, Math.min(3, i + 1)) }))}>
              {d.pinned ? '고정 ' : ''}{d.title || '문서'}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => docsSet((s) => ({ ...s, fullscreen: !s.fullscreen }))}>{docs.fullscreen ? '복귀' : '전체 화면'}</button>
        <button type="button" onClick={() => docsSet((s) => ({ ...s, open: false, fullscreen: false }))}>접기</button>
      </div>
      {docs.pending && (
        <div className="dj-docs__ask">
          <p>3칸이 찼습니다. 바꿀 문서를 고르세요. 고정된 칸은 바뀌지 않습니다.</p>
          {docs.pending.choices.map((i) => (
            <button key={docs.docs[i].canonicalId} type="button" onClick={() => docsSet((s) => DocView.replaceDocument(s, i))}>{docs.docs[i].title || '문서'} 바꾸기</button>
          ))}
          <button type="button" onClick={() => docsSet((s) => ({ ...s, pending: null }))}>취소</button>
        </div>
      )}
      <div className="dj-docs__panes" onDoubleClick={() => setWidths(null)}>
        {visible.map((d, i) => {
          const real = docs.docs.indexOf(d);
          return (
            <div key={d.canonicalId} className="dj-docs__col" style={mobile ? null : { flex: flex[i] || 1 }}>
              <div className="dj-docs__tools">
                <button type="button" onClick={() => docsSet((s) => DocView.pinDocument(s, real, !d.pinned))}>{d.pinned ? '고정 해제' : '고정'}</button>
                <button type="button" onClick={() => docsSet((s) => DocView.closeDocument(s, real))}>닫기</button>
              </div>
              <DocPane doc={d} active={real === docs.focus} endpoint={endpoint} onFocus={() => docsSet((s) => ({ ...s, focus: real }))} />
              {!mobile && i < visible.length - 1 && <div className="dj-docs__split" onPointerDown={(e) => onDrag(i, e)} title="너비 조절. 두 번 누르면 같게" />}
            </div>
          );
        })}
        {!mobile && docs.docs.length > 0 && visible.length < docs.slots && (
          <div className="dj-docs__col" style={{ flex: 1 }}>
            {crane ? <CranePick onPick={docsAdd} /> : <DocSearch placeholder="빈 칸에 넣을 문서" onPick={(r) => docsAdd(docFromSearch(r, '검색'))} />}
          </div>
        )}
        {!docs.docs.length && (crane ? <CranePick onPick={docsAdd} /> : <DocSearch placeholder="열어 둘 문서 검색" onPick={(r) => docsAdd(docFromSearch(r, '검색'))} />)}
      </div>
    </div>
  );
}

function SplitAdd({ source, raw, title, sourceUrl, sourceMenu, label = '열람', className = 'dj-splitadd' }) {
  const { docsAdd } = useApp();
  if (!raw) return null;
  return (
    <button type="button" className={className} onClick={(e) => { e.preventDefault(); e.stopPropagation(); docsAdd({ source, canonicalId: raw, title, sourceUrl, sourceMenu }); }}>
      {label}
    </button>
  );
}

const CRANE_VIEWS = [
  ['할 일', 'e83bad5b6ea4421eab7a70ac64602c24'],
  ['정보성', 'd6182c7569734db4b4899beeb63f58f5'],
  ['블로그', '132d4f225ded4d3aa754261beeb0361a'],
  ['일정', '3f0327150f2f803db27f000c35056261'],
];

function craneTitle(row) {
  for (const k of ['할 일', '제목', '이름', '항목', '콘텐츠', '작업', ' Task']) {
    if (row && row[k]) return String(row[k]).replace(/<[^>]+>/g, '').slice(0, 120);
  }
  return '(제목 없음)';
}

function CranePick({ onPick }) {
  const [bag, setBag] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    let live = true;
    Promise.all(CRANE_VIEWS.map(([label, id]) => fetch('/api/office/view?view=' + encodeURIComponent('?v=' + id))
      .then((r) => r.json().catch(() => ({})).then((d) => ({ ok: r.ok, d, label })))))
      .then((parts) => {
        if (!live) return;
        const bad = parts.find((p) => !p.ok);
        if (bad) throw { code: (bad.d && bad.d.error) || 'bad' };
        setBag(parts.map((p) => ({ label: p.label, rows: (p.d.results || []).slice(0, 12) })));
        setErr('');
      })
      .catch((e) => { if (live) { setBag([]); setErr(docErrText(e)); } });
    return () => { live = false; };
  }, []);
  return (
    <div className="dj-doc__find">
      <p className="dj-muted">크레인 일정·할 일·블로그만 고릅니다. 매출·계정은 열지 않습니다.</p>
      {err && <p className="dj-doc__miss">{err}</p>}
      {!bag && !err && <p className="dj-muted">불러오는 중…</p>}
      {bag && bag.every((g) => !g.rows.length) && <p className="dj-muted">문서가 없습니다.</p>}
      {bag && bag.map((g) => g.rows.map((row, i) => (
        <button key={g.label + (row.url || i)} type="button" onClick={() => onPick({ source: 'notion', canonicalId: row.url, title: craneTitle(row), sourceUrl: row.url, sourceMenu: '크레인 ' + g.label })}>
          {craneTitle(row)}<small>{g.label}</small>
        </button>
      )))}
    </div>
  );
}

function CraneSplit() {
  const { bp } = useApp();
  const [docs, setDocs] = useState(() => (window.DocView ? DocView.empty() : { open: false, slots: 1, focus: 0, fullscreen: false, docs: [], pending: null }));
  const docsSet = useCallback((fn) => setDocs((s) => (typeof fn === 'function' ? fn(s) : fn)), []);
  const docsAdd = useCallback((doc) => {
    setDocs((s) => {
      const r = DocView.addDocument(s, doc);
      return r.state;
    });
  }, []);
  return (
    <div className="dj-crane-own">
      {!docs.open && (
        <div className="dj-crane-docs">
          <p>크레인 문서는 이 화면 안에서만, 최대 3개로 읽습니다. 다른 메뉴의 열람창과는 따로입니다.</p>
          <button type="button" onClick={() => docsSet((s) => ({ ...s, open: true }))}>크레인 문서 열기 {docs.docs.length}/3</button>
        </div>
      )}
      <DocumentWorkspace bp={bp} docs={docs} docsSet={docsSet} docsAdd={docsAdd} endpoint="/api/office/yl-page?id=" embedded finder="crane" />
    </div>
  );
}

Object.assign(window, { DocumentWorkspace, SplitAdd, CraneSplit, docFromSearch, DocBlocks });
