// ── 세컨드 브레인 (SB-2·7·8) ── 왼쪽 메뉴 '세컨드 브레인'
// 뇌지도(2D/3D 군집) ↔ 탐색기(계층·목록) + 통합 검색 + 출처 필터(전체/노션/GitHub) + 오른쪽 상세 + 대표 직접 연결.
// 데이터: /api/brain/graph · search · node · mappings. 선: 실선 = 포함(DB·폴더), 점선 = relation·본문 링크, 금색 = 대표 연결.
// 검색 결과는 선을 만들지 않는다. 가운데는 실제 길잡이 파일(second-brain/AGENTS.md)이 있으면 그것, 없으면 가상 묶음.

const SB_BG = '#070b16';
const SB_COLORS = { work: '#3d9eff', log: '#c084fc', ref: '#ff4f9a', yl: '#f5b942', bmad: '#ff9a6b', ghskill: '#7c8cff', guide: '#ffd84d', hub: '#f4f7ff', manual: '#ffe08a', drive: '#64b994' };
const SB_LABEL = { work: 'WORKSPACE', ref: 'CONTENT LIBRARY', log: 'AI WORK LOG', yl: 'YL CRANE', bmad: 'GitHub BMAD', ghskill: 'GitHub 스킬', guide: '길잡이 파일', hub: 'Brain', drive: 'Google Drive' };
const SB_FACE = {
  work: { label: 'WORKSPACE', icon: 'Layers', color: '#3d9eff' },
  ref: { label: 'CONTENT LIBRARY', icon: 'BookOpen', color: '#ff4f9a' },
  log: { label: 'AI WORK LOG', icon: 'Cpu', color: '#c084fc' },
  yl: { label: 'YL CRANE', icon: 'crane', color: '#f5b942' },
  hub: { label: 'Brain', icon: 'Brain', color: '#f7f8fc' },
};
// 6묶음 배치: 위 WORKSPACE·CONTENT LIBRARY, 양옆 GitHub·Google Drive, 아래 AI WORK LOG·YL CRANE.
// 각도(도). 거리는 구슬 크기에 맞춰 정한다(큰 구슬일수록 멀리) — 구슬끼리 겹치지 않게.
const SB_SPOT = { work: -120, ref: -60, drive: 0, yl: 60, log: 120, bmad: 180, ghskill: 180, guide: 180 };
const SB_GROUP_LABEL = { bmad: 'GITHUB', ghskill: 'GITHUB', guide: 'GITHUB', drive: 'GOOGLE DRIVE' };
const SB_GROUP_ORIGIN = { GITHUB: 'github', 'GOOGLE DRIVE': 'drive' };
const SB_MAP_TYPES = ['참고자료', '관련 스킬', '관련 문서', '상위 업무', '기타'];
const SB_TYPE = { hub: '가상 묶음', database: '데이터베이스', work: '업무', document: '문서', skill: '스킬', group: '분야 묶음', repo: '저장소', folder: '폴더', guide: '길잡이', pr: 'PR' };
const sbFile = (n) => n && !['hub', 'database', 'repo', 'folder', 'group', 'pr'].includes(n.type);
// 검색어를 주황색으로 표시. 글자 사이 공백은 무시하고 대소문자 구분 안 함.
function sbMark(text, q) {
  const t = String(text || ''), k = String(q || '').replace(/\s+/g, '');
  if (!k) return t;
  const re = new RegExp('(' + [...k].map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s*') + ')', 'gi');
  return t.split(re).map((part, i) => (i % 2 ? <mark key={i} className="sb-mark">{part}</mark> : part));
}
const sbResId = (r) => (r.origin === 'notion' ? 'notion:page:' + r.id : r.id);
const SB_HUB = 'hub:second-brain';
const SB_WHERE = { title: '제목', tag: '태그·속성', body: '본문', file: '파일명', pdf: 'PDF' };

async function sbGet(path, body) {
  let r;
  try { r = await fetch('/api/' + path, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : undefined); } catch (e) { throw new Error('서버에 연결하지 못했습니다'); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error === 'changed' ? '다른 곳에서 먼저 바뀌었어요. 새로 불러온 뒤 다시 해 주세요' : d.error === 'node_not_found' ? '연결할 자료를 찾을 수 없어요 (색인 밖·권한 밖·스킬 보관함)' : d.error === 'no_map_page' ? '연결 저장소가 아직 설정되지 않았어요' : d.error === 'locked' ? '로그인이 필요합니다' : d.error === 'no_token' ? '노션 열쇠가 아직 등록되지 않았습니다' : '불러오지 못했습니다 (' + (d.error || r.status) + ')');
  return d;
}

// 노드 → 원본 키(업무 관리 등). DB 노드는 sourceId로 찾는다.
function sbKeyOf(n, dbKey) {
  if (n.type === 'hub') return 'hub';
  if (n.cluster) return n.cluster;
  if (n.type === 'database') return dbKey[n.sourceId];
  if (n.work) return n.work.statusSource;
  return 'ref';
}

// 군집 배치: 원본마다 구(球)에 피보나치 점으로 고르게. 가운데는 실제 길잡이 라우터(있으면) 또는 가상 묶음.
function sbLayout(graph) {
  const dbKey = {};
  (graph.sources || []).forEach((s) => { const n = graph.nodes.find((x) => x.type === 'database' && x.title === s.title); if (n) dbKey[n.sourceId] = s.key; });
  const router = graph.nodes.find((n) => n.router);
  const anchorOf = (k) => k === 'guide' ? router : graph.nodes.find((x) => x.anchor && sbKeyOf(x, dbKey) === k);
  const groups = {};
  for (const n of graph.nodes) {
    if (n.type === 'hub') continue;
    const k = sbKeyOf(n, dbKey);
    if (!k || anchorOf(k) === n) continue;
    (groups[k] = groups[k] || []).push(n);
  }
  const ring = ['work', 'ref', 'log', 'yl', 'bmad', 'ghskill', 'drive', ...(router ? [] : ['guide'])].filter((k) => groups[k] || anchorOf(k));
  const extras = ring.filter((k) => !SB_SPOT[k]);
  const pos = {}, labels = {};
  const sphere = (k, list, cx, cy, R) => list.forEach((n, i) => {
    const t = (i + 0.5) / list.length, phi = Math.acos(1 - 2 * t), th = Math.PI * (1 + Math.sqrt(5)) * i;
    pos[n.id] = { x: cx + R * Math.sin(phi) * Math.cos(th), y: cy + R * Math.sin(phi) * Math.sin(th), z: R * Math.cos(phi), key: k };
  });
  // 묶음 하나 = 꽉 찬 구슬 하나. GitHub의 BMAD·스킬·길잡이는 한 구슬에 모은다(점 색은 원래대로).
  const spots = {};
  ring.forEach((k) => {
    const name = SB_GROUP_LABEL[k] || k;
    const spot = spots[name] || (spots[name] = { deg: SB_SPOT[k], extra: extras.indexOf(k), key: k, items: [] });
    for (const n of groups[k] || []) spot.items.push([n, k]);
    const an = anchorOf(k);
    if (an && !SB_GROUP_LABEL[k]) spot.anchor = an;
  });
  for (const [name, spot] of Object.entries(spots)) {
    const list = spot.items, R = 30 + Math.sqrt(list.length) * 6.5, d = 230 + R;
    const [cx, cy] = spot.deg == null ? [0, 420 + spot.extra * 70] : [Math.cos(spot.deg * Math.PI / 180) * d, Math.sin(spot.deg * Math.PI / 180) * d];
    list.forEach(([n, k], i) => {
      const t = (i + 0.5) / list.length, phi = Math.acos(1 - 2 * t), th = Math.PI * (1 + Math.sqrt(5)) * i;
      pos[n.id] = { x: cx + R * Math.sin(phi) * Math.cos(th), y: cy + R * Math.sin(phi) * Math.sin(th), z: R * Math.cos(phi), key: k };
    });
    if (spot.anchor) pos[spot.anchor.id] = { x: cx, y: cy, z: 0, key: spot.key, r: R };
    else if (SB_GROUP_LABEL[spot.key]) labels[name] = { x: cx, y: cy, cy, key: spot.key, r: R };
  }
  if (router) { const list = groups.guide || []; const R = 24 + Math.sqrt(list.length) * 6; pos[router.id] = { x: 0, y: 0, z: 0, key: 'guide', r: R }; sphere('guide', list, 0, 0, R); }
  else pos[SB_HUB] = { x: 0, y: 0, z: 0, key: 'hub' };
  return { pos, dbKey, labels };
}

// 가상 묶음(전체)은 늘 두되, 실제 길잡이 라우터가 있으면 뇌지도에는 그리지 않는다(라우터가 가운데).
// 라우터가 없을 때만 가상 묶음 → 원본 묶음점으로 '분류' 선(kind: guide)을 긋는다. 실제 관계가 아니다.
function sbWithHub(graph) {
  const hub = { id: SB_HUB, type: 'hub', title: 'Brain', virtual: true, url: '', sourceId: '' };
  const router = graph.nodes.some((n) => n.router);
  const anchors = graph.nodes.filter((n) => n.anchor);
  return { ...graph, nodes: [hub, ...graph.nodes], edges: [...(router ? [] : anchors.map((d) => ({ id: 'guide|' + d.id, from: SB_HUB, to: d.id, kind: 'guide', evidence: { type: 'guide', ref: '분류' } }))), ...graph.edges] };
}

function sbShape(ctx, type, x, y, r) {
  ctx.beginPath();
  if (['database', 'repo', 'folder'].includes(type)) ctx.rect(x - r, y - r, r * 2, r * 2);
  else if (type === 'skill') { ctx.moveTo(x, y - r * 1.3); ctx.lineTo(x + r * 1.3, y); ctx.lineTo(x, y + r * 1.3); ctx.lineTo(x - r * 1.3, y); ctx.closePath(); }
  else ctx.arc(x, y, r, 0, Math.PI * 2);
}

function sbFace(n, key) {
  if (!n) return null;
  if (n.type === 'hub' || n.router) return SB_FACE.hub;
  if (n.anchor || n.type === 'database') return SB_FACE[key || n.cluster] || null;
  return null;
}

function sbGlyph(ctx, icon, x, y, s, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.6, s * 0.075);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const stroke = (draw) => { ctx.beginPath(); draw(); ctx.stroke(); };
  if (icon === 'Layers') {
    const w = s * 0.46, h = s * 0.16, g = s * 0.22;
    for (let i = -1; i <= 1; i++) stroke(() => { const yy = i * g; ctx.moveTo(-w, yy); ctx.lineTo(0, yy - h); ctx.lineTo(w, yy); ctx.lineTo(0, yy + h); ctx.closePath(); });
  } else if (icon === 'BookOpen') {
    const w = s * 0.42, h = s * 0.46;
    stroke(() => { ctx.moveTo(0, -h * 0.15); ctx.lineTo(-w, -h); ctx.lineTo(-w, h * 0.72); ctx.lineTo(0, h * 0.28); ctx.lineTo(w, h * 0.72); ctx.lineTo(w, -h); ctx.closePath(); });
    stroke(() => { ctx.moveTo(0, -h * 0.15); ctx.lineTo(0, h * 0.28); });
  } else if (icon === 'Cpu') {
    const r = s * 0.28;
    stroke(() => ctx.rect(-r, -r, r * 2, r * 2));
    [-0.45, 0.45].forEach((t) => {
      stroke(() => { ctx.moveTo(-r, t * r); ctx.lineTo(-r - s * 0.16, t * r); });
      stroke(() => { ctx.moveTo(r, t * r); ctx.lineTo(r + s * 0.16, t * r); });
      stroke(() => { ctx.moveTo(t * r, -r); ctx.lineTo(t * r, -r - s * 0.16); });
      stroke(() => { ctx.moveTo(t * r, r); ctx.lineTo(t * r, r + s * 0.16); });
    });
  } else if (icon === 'crane') {
    stroke(() => { ctx.moveTo(-s * 0.06, s * 0.42); ctx.lineTo(-s * 0.06, -s * 0.2); ctx.lineTo(s * 0.48, -s * 0.2); });
    stroke(() => { ctx.moveTo(-s * 0.06, -s * 0.2); ctx.lineTo(-s * 0.34, -s * 0.2); });
    stroke(() => { ctx.moveTo(s * 0.32, -s * 0.2); ctx.lineTo(s * 0.32, s * 0.08); });
    stroke(() => { ctx.arc(s * 0.32, s * 0.16, s * 0.08, Math.PI, 0); });
    stroke(() => ctx.rect(-s * 0.18, -s * 0.06, s * 0.16, s * 0.12));
  } else {
    const r = s * 0.34;
    stroke(() => { ctx.moveTo(0, -r); ctx.bezierCurveTo(-s * 0.55, -r, -s * 0.55, r, 0, r); ctx.bezierCurveTo(s * 0.55, r, s * 0.55, -r, 0, -r); });
    stroke(() => { ctx.moveTo(0, -r * 0.72); ctx.lineTo(0, r * 0.72); });
    stroke(() => { ctx.moveTo(-s * 0.22, -s * 0.02); ctx.quadraticCurveTo(-s * 0.02, s * 0.08, -s * 0.16, s * 0.2); });
    stroke(() => { ctx.moveTo(s * 0.22, -s * 0.02); ctx.quadraticCurveTo(s * 0.02, s * 0.08, s * 0.16, s * 0.2); });
  }
  ctx.restore();
}

const SB_SPRITE = {
  Brain: 'sb-icon-brain.png',
  BookOpen: 'sb-icon-book.png',
};
function sbSprite(icon) {
  const file = SB_SPRITE[icon];
  if (!file) return null;
  if (!sbSprite.cache) sbSprite.cache = {};
  if (!sbSprite.cache[file]) {
    const img = new Image();
    img.onload = () => window.dispatchEvent(new Event('sb-icons'));
    img.src = file;
    sbSprite.cache[file] = img;
  }
  return sbSprite.cache[file];
}

function SbMarkIcon({ face, s = 16 }) {
  if (!face) return null;
  if (face.icon === 'Brain' || face.icon === 'BookOpen') {
    return <img className="sb-face" src={SB_SPRITE[face.icon]} alt="" width={s} height={s} style={{ width: s, height: s }} />;
  }
  if (face.icon === 'crane') return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={face.color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none' }} aria-hidden="true">
      <path d="M9 21V5" /><path d="M5 5h13" /><path d="M15 5v7" /><path d="M13.5 14a1.6 1.6 0 1 0 3.2 0" /><rect x="6.2" y="7" width="3.2" height="2.4" />
    </svg>
  );
  return <Icon n={face.icon} s={s} style={{ color: face.color }} />;
}

function BrainMap({ graph, layout, selected, hits, dim3, onPick, keyOf }) {
  const ref = useRef(null);
  const cam = useRef({ x: 0, y: 0, k: 0, rx: 0, ry: 0 });
  const proj = useRef({});
  const labelHits = useRef([]);
  const [hover, setHover] = useState(null);
  const [tick, setTick] = useState(0);
  const redraw = () => setTick((t) => t + 1);

  useEffect(() => {
    const f = () => redraw();
    window.addEventListener('sb-icons', f);
    sbSprite('Brain'); sbSprite('BookOpen');
    return () => window.removeEventListener('sb-icons', f);
  }, []);
  useEffect(() => { cam.current.k = 0; redraw(); }, [layout]); // 필터를 바꾸면 다시 맞춤
  useEffect(() => {
    const p = selected && layout.pos[selected];
    if (!p) return;
    cam.current.x = -p.x; cam.current.y = -p.y;
    redraw();
  }, [selected]);

  const near = useMemo(() => {
    if (!selected) return null;
    const s = new Set([selected]);
    graph.edges.forEach((e) => { if (e.from === selected) s.add(e.to); if (e.to === selected) s.add(e.from); });
    return s;
  }, [selected, graph]);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = SB_BG; ctx.fillRect(0, 0, W, H);
    const c = cam.current, P = {};
    if (!c.k) { // 처음엔 실제로 놓인 점 전체가 들어오게 (바깥 고리의 GitHub 저장소 포함)
      let mx = 390, my = 340;
      for (const p of Object.values(layout.pos)) { mx = Math.max(mx, Math.abs(p.x) + (p.r || 0) + 40); my = Math.max(my, Math.abs(p.y) + (p.r || 0) + 90); }
      for (const l of Object.values(layout.labels || {})) mx = Math.max(mx, Math.abs(l.x) + 260); // 옆 묶음의 저장소·폴더 이름표가 잘리지 않게
      c.k = Math.min(W / (mx * 2), H / (my * 2));
    }
    const cy = Math.cos(c.ry), sy = Math.sin(c.ry), cx = Math.cos(c.rx), sx = Math.sin(c.rx);
    for (const [id, p] of Object.entries(layout.pos)) {
      let x = p.x, y = p.y, z = dim3 ? p.z : 0;
      if (dim3) { const x1 = x * cy + z * sy, z1 = -x * sy + z * cy; const y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx; x = x1; y = y1; z = z2; }
      const f = dim3 ? 900 / (900 + z) : 1;
      P[id] = { x: W / 2 + (x + c.x) * c.k * f, y: H / 2 + (y + c.y) * c.k * f, f, key: p.key, r: p.r };
    }
    proj.current = P;
    // GitHub·Drive 묶음 이름표와 빛무리 (실제 노드가 아니라 클릭 대상에서 뺀다)
    const project = (x0, y0) => {
      let x = x0, y = y0;
      if (dim3) { const x1 = x * cy, z1 = -x * sy; x = x1; y = y * cx - z1 * sx; }
      return [W / 2 + (x + c.x) * c.k, H / 2 + (y + c.y) * c.k];
    };
    const groupLabels = Object.entries(layout.labels || {}).map(([text, l]) => ({ text, key: l.key, r: l.r, at: project(l.x, l.y), mid: project(l.x, l.cy) }));
    labelHits.current = groupLabels;
    for (const l of groupLabels) {
      const R = l.r * c.k * 1.35, col = SB_COLORS[l.key];
      const g = ctx.createRadialGradient(l.mid[0], l.mid[1], 0, l.mid[0], l.mid[1], R);
      g.addColorStop(0, col + '40'); g.addColorStop(0.6, col + '18'); g.addColorStop(1, col + '00');
      ctx.globalAlpha = near || hits ? 0.5 : 1; ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(l.mid[0], l.mid[1], R, 0, Math.PI * 2); ctx.fill();
    }
    const lit = (id) => (!near && !hits) || (near && near.has(id)) || (hits && hits.has(id));
    // 군집 빛무리 (원본 DB마다)
    for (const p of Object.values(P)) {
      if (!p.r) continue;
      const R = p.r * c.k * 1.35 * p.f, col = SB_COLORS[p.key];
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, R);
      g.addColorStop(0, col + '40'); g.addColorStop(0.6, col + '18'); g.addColorStop(1, col + '00');
      ctx.globalAlpha = near || hits ? 0.5 : 1; ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, R, 0, Math.PI * 2); ctx.fill();
    }
    // 선: 길잡이(굵은 곡선) · 포함(실선, 옅게) · 참조(점선)
    for (const e of graph.edges) {
      const a = P[e.from], b = P[e.to];
      if (!a || !b) continue;
      const touch = e.from === selected || e.to === selected;
      const col = SB_COLORS[b.key] || '#999';
      ctx.setLineDash(e.kind === 'references' ? [4, 4] : []);
      ctx.strokeStyle = e.kind === 'references' ? '#ffffff' : col;
      if (e.kind === 'manual') { ctx.setLineDash([6, 4]); ctx.strokeStyle = SB_COLORS.manual; ctx.globalAlpha = touch ? 1 : near || hits ? 0.12 : 0.85; ctx.lineWidth = touch ? 2.6 : 2; }
      else if (e.kind === 'guide') { ctx.globalAlpha = touch || !near ? 0.7 : 0.15; ctx.lineWidth = 1.6; }
      else { ctx.globalAlpha = touch ? 0.9 : near || hits ? 0.02 : e.kind === 'contains' ? 0.05 : 0.14; ctx.lineWidth = touch ? 1.4 : 0.7; }
      ctx.beginPath(); ctx.moveTo(a.x, a.y);
      if (e.kind === 'guide') ctx.quadraticCurveTo((a.x + b.x) / 2 + (b.y - a.y) * 0.15, (a.y + b.y) / 2 - (b.x - a.x) * 0.15, b.x, b.y);
      else ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    // 노드
    const order = graph.nodes.slice().sort((a, b) => (P[a.id] ? P[a.id].f : 0) - (P[b.id] ? P[b.id].f : 0));
    for (const n of order) {
      const p = P[n.id];
      if (!p || n.type === 'hub' || n.router || n.anchor) continue;
      const col = SB_COLORS[p.key] || '#aaa', on = lit(n.id), isSel = n.id === selected || n.id === hover;
      const r = ((isSel ? 5 : n.type === 'repo' ? 5 : 3) * Math.min(1.6, Math.max(0.75, c.k))) * p.f;
      ctx.globalAlpha = on ? (dim3 ? 0.7 + 0.3 * Math.min(1, p.f) : 1) : 0.18;
      ctx.fillStyle = col;
      if (on && (isSel || (hits && hits.has(n.id)))) { ctx.shadowColor = col; ctx.shadowBlur = isSel ? 14 : 6; }
      sbShape(ctx, n.type, p.x, p.y, r); ctx.fill(); ctx.shadowBlur = 0;
      if (isSel) { ctx.globalAlpha = 1; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; sbShape(ctx, n.type, p.x, p.y, r + 3); ctx.stroke(); }
    }
    ctx.textBaseline = 'middle';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0.12em';
    for (const l of groupLabels) {
      ctx.globalAlpha = 1; ctx.font = '600 15px Pretendard, sans-serif'; ctx.textAlign = 'center';
      ctx.lineWidth = 4; ctx.strokeStyle = SB_BG; ctx.strokeText(l.text, l.at[0], l.at[1]);
      ctx.fillStyle = '#f7f8fc'; ctx.fillText(l.text, l.at[0], l.at[1]);
      ctx.textAlign = 'start';
    }
    let labels = 0;
    for (const n of graph.nodes) {
      const p = P[n.id];
      if (!p) continue;
      const face = sbFace(n, p.key);
      if (face && (n.type === 'hub' || n.router || n.anchor)) {
        const s = (n.type === 'hub' || n.router ? 34 : 26) * Math.min(1.35, Math.max(0.85, c.k));
        ctx.font = (n.type === 'hub' || n.router ? '600 22px ' : '600 15px ') + 'Pretendard, sans-serif';
        const sprite = sbSprite(face.icon);
        const drawn = sprite && sprite.complete && sprite.naturalWidth;
        const iw = s * (face.icon === 'Brain' ? 1.15 : face.icon === 'BookOpen' ? 1.05 : 1);
        const ih = drawn ? iw * sprite.naturalHeight / sprite.naturalWidth : iw;
        const tw = ctx.measureText(face.label).width;
        const gap = 10, x0 = p.x - (iw + gap + tw) / 2;
        ctx.globalAlpha = 1;
        if (drawn) ctx.drawImage(sprite, x0, p.y - ih / 2, iw, ih);
        else sbGlyph(ctx, face.icon, x0 + iw / 2, p.y, s, face.color);
        ctx.lineWidth = 4; ctx.strokeStyle = SB_BG; ctx.strokeText(face.label, x0 + iw + gap, p.y);
        ctx.fillStyle = '#f7f8fc'; ctx.fillText(face.label, x0 + iw + gap, p.y);
        continue;
      }
      const big = n.type === 'hub' || n.router || n.anchor;
      const mid = n.type === 'hub' || n.router;
      const show = big || n.id === selected || n.id === hover || (near && near.has(n.id)) || (hits && hits.has(n.id) && labels++ < 40) || (c.k > 2.4 && !near && !hits);
      if (!show) continue;
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
      ctx.font = big ? '600 13px Pretendard, sans-serif' : '12px Pretendard, sans-serif';
      ctx.globalAlpha = big || n.id === selected || n.id === hover ? 1 : 0.75;
      const t = (n.title || '').length > 28 ? n.title.slice(0, 27) + '…' : n.title || '(제목 없음)';
      const tx = mid ? p.x - ctx.measureText(t).width / 2 : p.x + 12, ty = mid ? p.y + 26 : p.y;
      ctx.lineWidth = 3; ctx.strokeStyle = SB_BG; ctx.strokeText(t, tx, ty);
      ctx.fillStyle = '#f3eef6'; ctx.fillText(t, tx, ty);
    }
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    ctx.globalAlpha = 1;
  }, [graph, layout, selected, hits, near, hover, dim3, tick]);

  // 확대·이동·회전·선택
  const drag = useRef(null);
  const pickAt = (ev) => {
    const b = ref.current.getBoundingClientRect(), x = ev.clientX - b.left, y = ev.clientY - b.top;
    let best = null, bd = 14 * 14;
    for (const [id, p] of Object.entries(proj.current)) { const d = (p.x - x) ** 2 + (p.y - y) ** 2; if (d < bd) { bd = d; best = id; } }
    // GITHUB·GOOGLE DRIVE 이름표를 누르면 그 출처 탐색기로 간다.
    const label = !best && labelHits.current.find((l) => Math.abs(l.at[0] - x) < 70 && Math.abs(l.at[1] - y) < 16);
    return best || (label ? 'group:' + SB_GROUP_ORIGIN[label.text] : null);
  };
  const hn = hover && graph.nodes.find((n) => n.id === hover), hp = hover && proj.current[hover];
  return (
    <>
      <canvas ref={ref} className="sb-canvas" tabIndex={0} aria-label="세컨드 브레인 지식 지도. 목록 보기에서도 같은 자료를 찾을 수 있습니다."
        onWheel={(e) => { const c = cam.current; c.k = Math.min(8, Math.max(0.25, c.k * (e.deltaY < 0 ? 1.12 : 0.89))); redraw(); }}
        onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY, moved: false }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) { const h = pickAt(e); if (h !== hover) setHover(h); return; }
          const dx = e.clientX - d.x, dy = e.clientY - d.y;
          if (Math.abs(dx) + Math.abs(dy) > 3) d.moved = true;
          const c = cam.current;
          if (dim3 && !e.shiftKey) { c.ry += dx * 0.006; c.rx += dy * 0.006; } else { c.x += dx / c.k; c.y += dy / c.k; }
          d.x = e.clientX; d.y = e.clientY; redraw();
        }}
        onPointerLeave={() => setHover(null)}
        onPointerUp={(e) => { const d = drag.current; drag.current = null; if (d && !d.moved) onPick(pickAt(e)); }}
        onDoubleClick={() => { Object.assign(cam.current, { x: 0, y: 0, k: 0, rx: 0, ry: 0 }); redraw(); }}
        onKeyDown={(e) => { const c = cam.current; if (e.key === '+' || e.key === '=') c.k *= 1.2; else if (e.key === '-') c.k /= 1.2; else if (e.key === '0') Object.assign(c, { x: 0, y: 0, k: 0, rx: 0, ry: 0 }); else return; redraw(); }}
      />
      {hn && hp && hover !== selected && (
        <div className="sb-tip" style={{ left: hp.x + 14, top: hp.y + 10 }}>
          <b>{hn.title || '(제목 없음)'}</b>
          <span>{SB_LABEL[keyOf(hn)] || ''} · {SB_TYPE[hn.type]}</span>
          <small>눌러서 자세히 보기</small>
        </div>
      )}
    </>
  );
}

// 계층뷰: 길잡이 → 원본 DB → 분야 묶음 → 문서 (→ 하위 페이지). 카드를 눌러 펼치고, 눈 모양을 누르면 오른쪽에 내용.
// 분야 묶음은 노션 '분야' 칸으로 나눈 것(가상)이라 점선 테두리로 구분한다.
const SB_PAGE = 30;
function sbTree(graph, keyOf, byId) {
  const kids = {};
  const add = (p, c) => { const l = (kids[p] = kids[p] || []); if (!l.includes(c)) l.push(c); };
  // 실제 길잡이: 라우터에서 Markdown 링크를 따라 분야 → 주제 → 원본. 처음 만난 곳 아래에만 둔다.
  const router = graph.nodes.find((n) => n.router);
  if (router) {
    add(SB_HUB, router.id);
    const seen = new Set([router.id]), q = [[router.id, 0]];
    while (q.length) {
      const [cur, d] = q.shift();
      for (const e of graph.edges) {
        if (e.from !== cur || e.kind !== 'references' || !byId[e.to] || seen.has(e.to)) continue;
        seen.add(e.to); add(cur, e.to);
        // 길잡이 파일만 더 따라간다. 전체목록·연결은 모아 보기라 원본을 먼저 가져가지 않게 잎으로 둔다.
        const t = byId[e.to];
        if (d + 1 < 4 && t.cluster === 'guide' && !/(전체목록|연결)\.md$/.test(t.path || '')) q.push([e.to, d + 1]);
      }
    }
  }
  for (const db of graph.nodes.filter((n) => n.type === 'database')) {
    add(SB_HUB, db.id);
    const groups = {};
    for (const e of graph.edges) {
      if (e.from !== db.id || e.kind !== 'contains') continue;
      const n = byId[e.to];
      if (!n) continue;
      const g = 'group:' + db.id + ':' + (n.domain || '분야 없음');
      if (!groups[g]) { groups[g] = { id: g, type: 'group', title: n.domain || '분야 없음', key: keyOf(db) }; add(db.id, g); }
      add(g, n.id);
    }
    Object.assign(byId, groups);
  }
  for (const r of graph.nodes.filter((n) => n.type === 'repo')) add(SB_HUB, r.id);
  for (const e of graph.edges) if (e.kind === 'contains' && byId[e.from] && byId[e.from].type !== 'database') add(e.from, e.to);
  for (const list of Object.values(kids)) list.sort((a, b) => String((byId[b] || {}).sourceUpdatedAt || '').localeCompare(String((byId[a] || {}).sourceUpdatedAt || '')) || String((byId[a] || {}).title).localeCompare(String((byId[b] || {}).title)));
  const parent = {};
  for (const [p, list] of Object.entries(kids)) for (const c of list) if (!parent[c]) parent[c] = p;
  return { kids, parent };
}

function BrainTree({ graph, keyOf, byId, selected, onPick, onExpand }) {
  const tree = useMemo(() => sbTree(graph, keyOf, byId), [graph]);
  const [open, setOpen] = useState(() => new Set([SB_HUB]));
  const [shown, setShown] = useState({});
  const [view, setView] = useState({ x: 0, y: 90, k: 1 });
  const box = useRef(null);
  // 지도·검색에서 고른 문서까지 가는 길을 펼친다
  useEffect(() => {
    if (!selected) return;
    const s = new Set(open);
    for (let p = tree.parent[selected]; p; p = tree.parent[p]) s.add(p);
    setOpen(s);
  }, [selected]);
  const path = useMemo(() => { const s = new Set(); for (let p = selected; p; p = tree.parent[p]) s.add(p); return s; }, [selected, tree]);
  // 배치: 잎마다 한 칸, 부모는 자식들 가운데
  const W = 168, H = 50, GX = 22, GY = 96;
  const items = [], lines = [];
  let col = 0;
  const place = (id, depth, par = '') => {
    const all = depth > 12 ? [] : tree.kids[id] || [];
    const lim = shown[id] || SB_PAGE;
    const vis = open.has(id) ? all.slice(0, lim) : [];
    const xs = vis.map((c) => place(c, depth + 1, par + '>' + id));
    if (open.has(id) && all.length > lim) { xs.push(col * (W + GX)); items.push({ more: id, key: par + '>' + id + '>more', x: col * (W + GX), y: (depth + 1) * GY, left: all.length - lim }); col++; }
    const x = xs.length ? (xs[0] + xs[xs.length - 1]) / 2 : col++ * (W + GX);
    const y = depth * GY;
    items.push({ id, key: par + '>' + id, x, y, n: id === SB_HUB ? { id, type: 'hub', title: 'Brain' } : byId[id], count: all.length, depth });
    vis.forEach((c, i) => lines.push({ from: { x, y }, to: { x: xs[i], y: (depth + 1) * GY }, on: path.has(c) && path.has(id) }));
    if (open.has(id) && all.length > lim) lines.push({ from: { x, y }, to: { x: xs[xs.length - 1], y: (depth + 1) * GY }, on: false });
    return x;
  };
  const rootX = place(SB_HUB, 0);
  // 펼치거나 접은 카드는 화면에서 제자리에 둔다 (나머지가 그 둘레로 다시 놓인다)
  const xOf = (id) => { const it = items.find((i) => i.id === id); return it ? it.x - rootX : 0; };
  const anchor = useRef(null);
  React.useLayoutEffect(() => {
    const a = anchor.current;
    if (!a) return;
    anchor.current = null;
    const d = (xOf(a.id) - a.x) * view.k;
    if (d) setView((v) => ({ ...v, x: v.x - d }));
  });
  const toggle = (id) => {
    anchor.current = { id, x: xOf(id) };
    const s = new Set(open);
    if (s.has(id)) s.delete(id); else { s.add(id); onExpand(byId[id]); }
    setOpen(s);
  };
  const drag = useRef(null);
  return (
    <div className="sb-treeview" ref={box}
      onWheel={(e) => setView((v) => ({ ...v, k: Math.min(2.5, Math.max(0.3, v.k * (e.deltaY < 0 ? 1.1 : 0.9))) }))}
      onPointerDown={(e) => { if (e.target.closest('.sb-tree-reset')) return; e.preventDefault(); /* 글자 선택·끌어 놓기가 이동을 끊지 않게 */ drag.current = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false }; }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        if (!d.moved && Math.abs(e.clientX - d.sx) + Math.abs(e.clientY - d.sy) < 5) return; // 살짝 누른 건 클릭
        if (!d.moved) { d.moved = true; e.currentTarget.setPointerCapture(e.pointerId); }
        const dx = e.clientX - d.x, dy = e.clientY - d.y; // 먼저 계산 (아래 setView는 나중에 실행됨)
        d.x = e.clientX; d.y = e.clientY;
        setView((v) => ({ ...v, x: v.x + dx, y: v.y + dy }));
      }}
      onPointerUp={() => { const d = drag.current; drag.current = null; if (d && d.moved) { box.current.dataset.dragged = '1'; setTimeout(() => { if (box.current) delete box.current.dataset.dragged; }, 0); } }}
      onClickCapture={(e) => { if (box.current && box.current.dataset.dragged) { e.stopPropagation(); e.preventDefault(); } }}
      onKeyDown={(e) => { const st = 60, m = { ArrowLeft: [st, 0], ArrowRight: [-st, 0], ArrowUp: [0, st], ArrowDown: [0, -st] }[e.key]; if (m) { e.preventDefault(); setView((v) => ({ ...v, x: v.x + m[0], y: v.y + m[1] })); } }}
      tabIndex={0}>
      <button className="sb-tree-reset" onClick={() => { setOpen(new Set([SB_HUB])); setShown({}); setView({ x: 0, y: 90, k: 1 }); }}>모두 접기</button>
      <div className="sb-tree-canvas" style={{ transform: `translate(${view.x - (rootX + W / 2) * view.k}px, ${view.y}px) scale(${view.k})` }}>
        <svg className="sb-tree-lines" style={{ overflow: 'visible' }} width="1" height="1">
          {lines.map((l, i) => {
            const x1 = l.from.x + W / 2, y1 = l.from.y + H, x2 = l.to.x + W / 2, y2 = l.to.y, m = (y1 + y2) / 2;
            return <path key={i} d={`M${x1},${y1} C${x1},${m} ${x2},${m} ${x2},${y2}`} className={l.on ? 'is-on' : ''} />;
          })}
        </svg>
        {items.map((it) => it.more ? (
          <button key={it.key} className="sb-card sb-card--more" style={{ left: it.x, top: it.y, width: W, height: H }} onClick={() => setShown({ ...shown, [it.more]: (shown[it.more] || SB_PAGE) + SB_PAGE })}>+ {it.left}개 더 보기</button>
        ) : it.n && (
          <div key={it.key} className={'sb-card sb-card--' + (it.n.router ? 'router' : it.n.type) + (path.has(it.id) ? ' is-path' : '') + (it.id === selected ? ' is-sel' : '')}
            style={{ left: it.x, top: it.y, width: it.n.type === 'hub' ? H * 2 : W, height: it.n.type === 'hub' ? H * 2 : H, marginLeft: it.n.type === 'hub' ? W / 2 - H : 0, marginTop: it.n.type === 'hub' ? -H : 0, '--c': SB_COLORS[it.n.key || keyOf(it.n)] }}>
            <button className="sb-card__main" onClick={() => {
              if (it.count || sbDriveFolder(it.n)) toggle(it.id);
              if (!it.count) onPick(it.id);
            }} title={it.n.title}>
              {sbFace(it.n, it.n.key || keyOf(it.n)) ? <SbMarkIcon face={sbFace(it.n, it.n.key || keyOf(it.n))} s={it.n.type === 'hub' ? 22 : 15} /> : <Icon n={it.n.router || it.n.type === 'guide' ? 'Compass' : it.n.type === 'database' ? 'Database' : it.n.type === 'repo' ? 'GitBranch' : ['group', 'folder'].includes(it.n.type) ? 'Folder' : it.n.type === 'skill' ? 'Sparkles' : 'FileText'} s={14} />}
              <span>{(sbFace(it.n, it.n.key || keyOf(it.n)) || {}).label || it.n.title || '(제목 없음)'}</span>
            </button>
            {it.n.type !== 'group' && <button className="sb-card__eye" onClick={() => onPick(it.id)} aria-label="내용 보기"><Icon n="Eye" s={12} /></button>}
            {it.count > 0 && <button className="sb-card__count" onClick={() => toggle(it.id)}>{open.has(it.id) ? '−' : '+'} {it.count}</button>}
          </div>
        ))}
      </div>
      <p className="sb-tree-help">카드를 누르면 펼치기·접기 · 눈 모양은 내용 보기 · 끌어서 이동 · 휠로 확대</p>
    </div>
  );
}

// 본문 주소로 연결된 Drive 자료: 파일이면 그 미리보기, 폴더면 안의 이미지·영상 썸네일(최대 12개)을 보여 준다.
function SbDriveLinked({ id, onOpen }) {
  const [state, setState] = useState(null);
  useEffect(() => {
    const ac = new AbortController();
    const get = (u) => fetch(u, { signal: ac.signal, cache: 'no-store' }).then((r) => r.ok ? r.json() : Promise.reject(r.status));
    get('/api/brain/drive/item?id=' + encodeURIComponent(id)).then(async (item) => {
      if (!item.folder) return setState({ item, files: item.preview ? [item] : [] });
      const list = await get('/api/brain/drive/list?id=' + encodeURIComponent(id));
      setState({ item, files: (list.items || []).filter((f) => f.type === 'document').slice(0, 12).map((f) => ({ id: f.sourceId, title: f.title })) });
    }).catch((e) => { if (e?.name !== 'AbortError') setState({ error: true }); });
    return () => ac.abort();
  }, [id]);
  const thumb = { width: '100%', aspectRatio: '1', objectFit: 'cover', borderRadius: 6, background: '#111' };
  if (!state) return <p className="sb-muted">Drive 자료 불러오는 중…</p>;
  if (state.error) return <button onClick={onOpen}>Drive 자료 (열 수 없음 · 승인 폴더 밖일 수 있어요)</button>;
  return (
    <div style={{ gridColumn: '1 / -1' }}>
      <button onClick={onOpen} style={{ fontWeight: 600 }}>{state.item.folder ? '📁 ' : ''}{state.item.title}</button>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(88px, 1fr))', gap: 6, marginTop: 4 }}>
        {state.files.map((f) => {
          const src = '/api/brain/drive/preview?id=' + encodeURIComponent(f.id);
          return /\.(mp4|mov|webm)$/i.test(f.title || '') || f.preview?.type?.startsWith('video/')
            ? <video key={f.id} src={src} muted preload="metadata" style={thumb} title={f.title} />
            : <img key={f.id} src={src} alt={f.title || ''} title={f.title} loading="lazy" style={thumb} onError={(e) => { e.currentTarget.style.display = 'none'; }} />;
        })}
      </div>
    </div>
  );
}

function BrainDetail({ node, graph, byId, keyOf, onPick, onClose, visible, mode, onMode, maps, mapsOn, onChanged, toast, q, folderPage, onFolderMore }) {
  const [body, setBody] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    setBody(null); setErr('');
    if (!sbFile(node) || node.source === 'drive') return;
    let on = true;
    sbGet('brain/node?id=' + encodeURIComponent(node.source === 'github' ? node.id : node.sourceId)).then((d) => on && setBody(d), (e) => on && setErr(e.message));
    return () => { on = false; };
  }, [node && node.id]);
  if (!node) return null;
  const out = graph.edges.filter((e) => e.from === node.id && !['contains', 'manual'].includes(e.kind));
  const inn = graph.edges.filter((e) => e.to === node.id && !['contains', 'manual'].includes(e.kind));
  const mine = graph.edges.filter((e) => e.kind === 'manual' && (e.from === node.id || e.to === node.id));
  const gh = node.source === 'github';
  const drive = node.source === 'drive';
  const parent = graph.edges.find((e) => e.to === node.id && e.kind === 'contains');
  const kids = ['database', 'hub'].includes(node.type) ? graph.edges.filter((e) => e.from === node.id).length : 0;
  const key = keyOf(node);
  const driveOut = node.source === 'drive' ? [] : out.map((e) => byId[e.to]).filter((o) => o && o.source === 'drive' && o.type !== 'folder' && o.type !== 'repo');
  // 저장소·폴더·DB를 누르면 안에 든 파일을 바로 보여 준다(폴더 먼저, 이름순).
  const children = ['repo', 'folder', 'database', 'group'].includes(node.type)
    ? graph.edges.filter((e) => e.from === node.id && e.kind === 'contains').map((e) => byId[e.to]).filter(Boolean)
      .sort((a, b) => (['repo', 'folder', 'group'].includes(b.type) - ['repo', 'folder', 'group'].includes(a.type)) || String(a.title).localeCompare(String(b.title), 'ko'))
    : [];
  const LinkList = ({ title, edges, side }) => (
    <div className="sb-links">
      <h4>{title} {edges.length}</h4>
      {!edges.length && <p className="sb-muted">없음</p>}
      {edges.slice(0, 50).map((e) => { const o = byId[e[side]]; return o && (
        <button key={e.id} onClick={() => onPick(o.id, !visible.has(o.id))}><i style={{ background: SB_COLORS[keyOf(o)] }} />{o.title || '(제목 없음)'}<small>{!visible.has(o.id) ? '필터에 숨김 · 전체에서 보기' : e.evidence.type === 'relation' ? e.evidence.ref : e.evidence.type === 'guide' ? '분류' : e.evidence.type === 'link' ? '문서 링크' : '본문 링크'}</small></button>
      ); })}
    </div>
  );
  return (
    <aside className="sb-panel">
      <div className="sb-panel__head">
        <span className="sb-chip" style={{ borderColor: SB_COLORS[key], color: SB_COLORS[key] }}>{node.type === 'hub' ? 'Brain (가상 묶음)' : node.router ? '길잡이 라우터 (실제 파일)' : `${gh ? "GitHub · " : ""}${SB_LABEL[key] || ''} · ${SB_TYPE[node.type]}`}</span>
        <button className="sb-x" onClick={onClose} aria-label="닫기"><Icon n="X" s={16} /></button>
      </div>
      <h3>{sbMark(node.title || '(제목 없음)', q)}</h3>
      <code className="sb-path">{drive ? node.path : gh ? `${node.repo}/${node.path}` : node.type === 'hub' ? 'Brain — 세컨드 브레인 전체 묶음 (가상, 실제 파일 아님)' : <>{'세컨드 브레인 / '}{SB_LABEL[key]}{parent && byId[parent.from] && byId[parent.from].type !== 'database' ? ' / ' + byId[parent.from].title : ''} / {node.title}</>}</code>
      <dl className="sb-meta">
        {node.type !== 'hub' && <><dt>수정</dt><dd>{node.sourceUpdatedAt ? new Date(node.sourceUpdatedAt).toLocaleString('ko-KR') : '확인 안 됨'}</dd></>}
        <dt>링크</dt><dd>{node.type === 'database' ? `항목 ${kids}` : `나감 ${out.length} · 들어옴 ${inn.length}`}</dd>
        {node.work && <><dt>상태</dt><dd>{[].concat(node.work.rawStatus || []).join(', ') || '확인 안 됨'} <small className="sb-muted">({SB_LABEL[node.work.statusSource]} 원문)</small></dd>
          <dt>담당</dt><dd>{node.work.ownerRef || '확인 안 됨'}</dd></>}
        {node.domain && <><dt>분야</dt><dd>{node.domain}</dd></>}
        {gh && <><dt>버전</dt><dd>{node.version ? node.version.slice(0, 7) : '확인 안 됨'}{node.stale && <small className="sb-warn"> · 최근 갱신 실패(원본 확인 필요)</small>}</dd></>}
      </dl>
      <div className="sb-actions">{node.url && <a className="sb-open" href={node.url} target="_blank" rel="noopener noreferrer"><Icon n="ExternalLink" s={14} /> Page</a>}
      {sbFile(node) && <SplitAdd source={node.source} raw={gh || drive ? node.id : node.sourceId} title={node.title} sourceUrl={node.url} sourceMenu="세컨드 브레인" label={<><Icon n="Eye" s={13} /> View</>} className="sb-mode" />}
      {node.type !== 'hub' && <button className="sb-mode" onClick={() => onMode(mode === 'map' ? 'tree' : 'map')}><Icon n={mode === 'map' ? 'ListTree' : 'Orbit'} s={13} /> {mode === 'map' ? '탐색기에서 보기' : '뇌지도에서 위치 보기'}</button>}</div>
      {children.length > 0 && <div className="sb-links">
        <h4>안에 든 항목 {children.length}</h4>
        {children.slice(0, 100).map((o) => (
          <button key={o.id} onClick={() => onPick(o.id, !visible.has(o.id))}><i style={{ background: SB_COLORS[keyOf(o)] }} />{['repo', 'folder', 'group'].includes(o.type) ? '📁 ' : ''}{o.title || '(제목 없음)'}<small>{SB_TYPE[o.type] || ''}</small></button>
        ))}
        {children.length > 100 && <p className="sb-muted">… {children.length - 100}개 더 있어요. 탐색기에서 보거나 검색해 주세요.</p>}
      </div>}
      {node.type === 'hub' && (
        <div className="sb-body">
          <p className="sb-b sb-b--heading_2">업무·자료 길잡이</p>
          <p className="sb-b">세컨드 브레인 전체를 묶어 보여 주는 가상 묶음이에요(실제 파일 아님). AI가 실제로 읽는 길잡이는 🧭 라우터예요.</p>
          <div className="sb-tbl">{graph.nodes.filter((n) => n.router || n.type === 'database' || n.type === 'repo').map((n) => <button key={n.id} onClick={() => onPick(n.id, !visible.has(n.id))}><span>{n.router ? '🧭 ' : ''}{n.title}</span><span>{n.router ? '실제 길잡이' : graph.edges.filter((x) => x.from === n.id && x.kind === 'contains').length + '개'}</span></button>)}</div>
        </div>
      )}
      {drive && <div className="sb-body">
        {sbDriveFolder(node) && folderPage?.cursor !== null && <button className="sb-mode" type="button" disabled={folderPage?.busy} onClick={() => onFolderMore(node)}>
          {folderPage?.busy ? '불러오는 중…' : folderPage?.cursor ? '폴더 항목 더 보기' : '폴더 펼치기'}
        </button>}
        {folderPage?.message && <p className="sb-warn" role="status">{folderPage.message}</p>}
        <DrivePane key={node.id} id={node.sourceId} actions folders={graph.nodes.filter((n) => n.source === 'drive' && ['repo', 'folder'].includes(n.type))} onChanged={onChanged} />
        {node.type === 'repo' && <DriveTrash onChanged={onChanged} />}
      </div>}
      {!drive && sbFile(node) && (
        <div className="sb-body">
          {err && <p className="sb-muted">미리보기: {err}</p>}
          {!err && !body && <p className="sb-muted">본문 불러오는 중…</p>}
          {body && !body.blocks.length && <p className="sb-muted">본문 없음</p>}
          {body && body.blocks && (window.DocBlocks
            ? <window.DocBlocks blocks={body.blocks} mark={(t) => sbMark(t, q)} />
            : body.blocks.map((b, i) => <p key={i}>{b.text}</p>))}
          {body && body.more && <p className="sb-muted">… 나머지는 원본에서</p>}
        </div>
      )}
      {!drive && sbFile(node) && <BrainMapLinks node={node} mine={mine} byId={byId} keyOf={keyOf} visible={visible} onPick={onPick} maps={maps} mapsOn={mapsOn} onChanged={onChanged} toast={toast} />}
      {driveOut.length > 0 && <div className="sb-links">
        <h4>연결된 Drive 자료 {driveOut.length}</h4>
        <div className="sb-drive-thumbs" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(96px, 1fr))', gap: 8 }}>
          {driveOut.slice(0, 12).map((o) => <SbDriveLinked key={o.id} id={o.sourceId} onOpen={() => onPick(o.id, !visible.has(o.id))} />)}
        </div>
        <p className="sb-muted">승인된 업무 폴더 밖의 파일은 열리지 않아요.</p>
      </div>}
      <LinkList title="나가는 링크" edges={out} side="to" />
      <LinkList title="들어오는 링크" edges={inn} side="from" />
    </aside>
  );
}

// 대표 직접 연결: 지금 문서와 다른 자료(노션·GitHub)를 잇거나 푼다. 저장은 서버가 확인해야 성공으로 친다.
function BrainMapLinks({ node, mine, byId, keyOf, visible, onPick, maps, mapsOn, onChanged, toast }) {
  const [adding, setAdding] = useState(false);
  const [q, setQ] = useState('');
  const [found, setFound] = useState(null);
  const [to, setTo] = useState(null);
  const [type, setType] = useState(SB_MAP_TYPES[0]);
  const [tags, setTags] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  useEffect(() => { setAdding(false); setTo(null); setQ(''); setFound(null); setMsg(''); }, [node.id]);
  useEffect(() => {
    if (!adding || !q.trim()) { setFound(null); return; }
    let on = true;
    const t = setTimeout(() => sbGet('brain/search?limit=8&q=' + encodeURIComponent(q.trim())).then((d) => on && setFound(d.results.filter((r) => r.origin !== 'drive' && sbResId(r) !== node.id && byId[sbResId(r)])), () => on && setFound([])), 250);
    return () => { on = false; clearTimeout(t); };
  }, [q, adding]);
  const save = async () => {
    setBusy(true); setMsg('');
    try {
      const r = await sbGet('brain/mappings', { from: node.id, to: to.id, relationType: type, tags: tags.split(',').map((x) => x.trim()).filter(Boolean), note });
      await onChanged(); // 저장소에서 다시 읽어 실제로 남았는지 확인
      toast(r.duplicate ? '이미 있는 연결이에요' : '연결을 저장했어요');
      setAdding(false); setTo(null); setQ(''); setTags(''); setNote('');
    } catch (e) { setMsg(e.message); } finally { setBusy(false); }
  };
  const unlink = async (e) => {
    if (!window.confirm('이 연결을 풀까요? (원본 자료는 그대로예요)')) return;
    const m = maps.find((x) => x.id === e.mappingId);
    setBusy(true); setMsg('');
    try { await sbGet('brain/mappings/delete', { id: e.mappingId, revision: m && m.revision }); await onChanged(); toast('연결을 풀었어요'); }
    catch (err) { setMsg(err.message); await onChanged(); } finally { setBusy(false); }
  };
  return (
    <div className="sb-links sb-manual">
      <h4>대표 연결 {mine.length} {mapsOn && <button className="sb-add" onClick={() => setAdding(!adding)} disabled={busy}>{adding ? '닫기' : '＋ 연결 추가'}</button>}</h4>
      {!mapsOn && <p className="sb-muted">연결 저장소가 아직 설정되지 않았어요</p>}
      {mine.map((e) => { const o = byId[e.from === node.id ? e.to : e.from]; return o && (
        <div key={e.id} className="sb-manual__row">
          <button onClick={() => onPick(o.id, !visible.has(o.id))}><i style={{ background: SB_COLORS[keyOf(o)] }} />{o.title}<small>{e.evidence.type}{e.tags && e.tags.length ? ' · #' + e.tags.join(' #') : ''}</small></button>
          {e.evidence.ref && <p className="sb-muted">{e.evidence.ref}</p>}
          <button className="sb-unlink" onClick={() => unlink(e)} disabled={busy} aria-label="연결 풀기">풀기</button>
        </div>); })}
      {adding && (
        <div className="sb-form">
          {!to ? <>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="연결할 자료 검색 (노션·GitHub)" autoFocus aria-label="연결할 자료 검색" />
            {found && !found.length && <p className="sb-muted">결과 없음</p>}
            {found && found.map((r) => <button key={r.id} className="sb-pick" onClick={() => setTo(byId[sbResId(r)])}><b>{r.title}</b><small>{r.origin === 'github' ? 'GitHub · ' + r.path : '·'}</small></button>)}
          </> : <>
            <p className="sb-pickd">→ <b>{to.title}</b> <button onClick={() => setTo(null)}>바꾸기</button></p>
            <label>관계 <select value={type} onChange={(e) => setType(e.target.value)}>{SB_MAP_TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
            <label>태그 <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="쉼표로 (최대 5개)" /></label>
            <label>메모 <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} placeholder="왜 연결하는지 (선택)" /></label>
            <button className="sb-save" onClick={save} disabled={busy}>{busy ? '저장 중…' : '저장'}</button>
          </>}
        </div>
      )}
      {msg && <p className="sb-warn">{msg}</p>}
    </div>
  );
}

function BrainSearchResults({ res, onPick, onMore, byId, q, pending }) {
  const [fold, setFold] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 }); // 머리줄을 끌어 옮긴 거리
  const drag = useRef(null);
  if (!res) return null;
  return (
    <div className={'sb-results' + (fold ? ' is-fold' : '')} style={{ transform: `translate(${pos.x}px, ${pos.y}px)` }}>
      <div className="sb-results__head" title="끌어서 옮기기"
        onPointerDown={(e) => { if (e.target.closest('button')) return; drag.current = { x: e.clientX - pos.x, y: e.clientY - pos.y }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { const d = drag.current; if (d) setPos({ x: e.clientX - d.x, y: e.clientY - d.y }); }}
        onPointerUp={() => { drag.current = null; }}
        onDoubleClick={() => setPos({ x: 0, y: 0 })}>
        <Icon n="GripVertical" s={14} />
        결과 {res.total}건 <DriveStateNote state={res.driveStatus} /> {!res.indexed && <span className="sb-warn">본문·PDF 색인 전 — 제목·속성만 검색</span>}
        <button className="sb-fold" onClick={() => setFold(!fold)} aria-label={fold ? '결과 펼치기' : '결과 접기'} title={fold ? '펼치기' : '접기'}><Icon n={fold ? 'ChevronDown' : 'ChevronUp'} s={14} /></button>
      </div>
      {res.results.map((r) => (
        <button key={r.id} onClick={() => onPick(sbResId(r))} className={byId[sbResId(r)] ? '' : 'is-off'}>
          <b><span className={'sb-org sb-org--' + r.origin} title={r.origin === 'drive' ? 'Google Drive' : r.origin === 'github' ? 'GitHub' : '노션'}>{r.origin === 'drive' ? 'Drive' : r.origin === 'github' ? 'GitHub' : '·'}</span>{sbMark(r.title || '(제목 없음)', q)}</b>
          <span className="sb-hit">{r.hits.filter((h) => h.where !== 'title').slice(0, 3).map((h, i) => (
            <em key={i} className={h.kind === 'exact' ? '' : 'is-syn'}>{SB_WHERE[h.where]}{h.page ? ` ${h.page}쪽` : ''}{h.fileName && h.where !== 'file' ? ` · ${h.fileName}` : ''}{h.kind === 'synonym' ? ' · 다른 표기' : ''}</em>
          ))}</span>
          {r.hits[0] && r.hits[0].where !== 'title' && <small>{sbMark(r.hits[0].snippet, q)}</small>}
        </button>
      ))}
      {res.nextCursor !== null && <button className="sb-more" disabled={pending} onClick={() => onMore(false)}>더 보기</button>}
      {res.driveCursor && <button className="sb-more" disabled={pending} onClick={() => onMore(true)}>Drive 이어서 검색</button>}
      {res.error && <p className="sb-warn" role="status">검색 결과를 불러오지 못했어요.</p>}
    </div>
  );
}

const sbDriveFolder = (node) => node?.source === 'drive' && ['repo', 'folder'].includes(node.type);

function BrainView() {
  const { bp, toastMsg } = useApp();
  const [graph, setGraph] = useState(null);
  const [maps, setMaps] = useState([]);
  const [origin, setOrigin] = useState('');
  const [err, setErr] = useState('');
  const [mode, setMode] = useState('map');
  const [dim3, setDim3] = useState(false);
  const [openFolders, setOpenFolders] = useState(() => new Set());
  const [sel, setSel] = useState(null);
  const [q, setQ] = useState('');
  const [res, setRes] = useState(null);
  const [refresh, setRefresh] = useState(0);
  const [full, setFull] = useState(false);
  const [folderPages, setFolderPages] = useState({});
  const [searchingMore, setSearchingMore] = useState(false);
  const folderReads = useRef(new Map());
  const loadedFolders = useRef(new Map()); // 펼쳐 본 Drive 폴더 → 새로고침 뒤 다시 불러온다
  const graphSeq = useRef(0);
  const load = () => {
    const generation = ++graphSeq.current;
    setErr(''); setRefresh((n) => n + 1);
    for (const read of folderReads.current.values()) read.abort();
    folderReads.current.clear();
    setFolderPages((pages) => Object.fromEntries(Object.entries(pages).map(([id, page]) => [id, { ...page, busy: false }])));
    return Promise.all([sbGet('brain/graph'), sbGet('brain/mappings').catch(() => ({ mappings: [] }))]).then(([g, m]) => {
      if (generation !== graphSeq.current) return;
      setFolderPages(Object.fromEntries(Object.entries(g.drive?.folders || {}).map(([id, cursor]) => [id, { cursor }])));
      setGraph(g); setMaps(m.mappings || []);
      // shortcut: 펼쳤던 폴더는 첫 페이지만 다시 읽는다. 더 보기로 늘린 항목은 다시 눌러야 한다.
      for (const folder of loadedFolders.current.values()) loadFolder(folder, false, true);
    }, (e) => { if (generation === graphSeq.current) setErr(e.message); });
  };
  useEffect(() => {
    load();
    return () => { graphSeq.current++; for (const read of folderReads.current.values()) read.abort(); folderReads.current.clear(); };
  }, []);
  const loadFolder = async (folder, more = false, fresh = false) => {
    if (!sbDriveFolder(folder)) return;
    const id = folder.sourceId;
    const page = fresh ? undefined : folderPages[id];
    if (folderReads.current.has(id) || (page && (!more || page.cursor === null))) return;
    const generation = graphSeq.current;
    const ac = new AbortController();
    folderReads.current.set(id, ac);
    setFolderPages((pages) => ({ ...pages, [id]: { ...page, busy: true, message: '' } }));
    try {
      const data = await driveRead('list', id, ac.signal, page?.cursor ? { cursor: page.cursor } : {});
      if (ac.signal.aborted || generation !== graphSeq.current) return;
      setGraph((g) => {
        const nodes = new Map(g.nodes.map((n) => [n.id, n]));
        const edges = new Map(g.edges.map((e) => [e.id, e]));
        for (const item of data.items) {
          nodes.set(item.id, item);
          const key = folder.id + '|' + item.id;
          edges.set(key, { id: key, from: folder.id, to: item.id, kind: 'contains', evidence: { type: 'path', ref: 'drive' } });
        }
        const list = [...nodes.values()];
        return { ...g, nodes: list, edges: [...edges.values()],
          sources: g.sources.map((s) => s.key === 'drive' ? { ...s, count: list.filter((n) => n.source === 'drive').length } : s) };
      });
      loadedFolders.current.set(id, folder);
      setFolderPages((pages) => ({ ...pages, [id]: { cursor: data.nextPageToken } }));
    } catch (e) {
      if (!ac.signal.aborted) setFolderPages((pages) => ({ ...pages, [id]: { ...page, message: driveMessage(e) } }));
    } finally {
      if (folderReads.current.get(id) === ac) folderReads.current.delete(id);
    }
  };
  // 검색: 0.3초 기다렸다가, 늦게 온 옛 응답은 버린다
  const seq = useRef(0);
  const searchPage = useRef(null);
  useEffect(() => {
    const term = q.trim();
    const my = ++seq.current;
    searchPage.current = null; setSearchingMore(false); setRes(null);
    if (!term) return;
    const t = setTimeout(() => sbGet('brain/search?q=' + encodeURIComponent(term) + (origin ? '&origin=' + origin : '')).then((d) => my === seq.current && setRes(d), (e) => my === seq.current && setRes({ total: 0, results: [], nextCursor: null, error: e.message })), 300);
    return () => { seq.current++; clearTimeout(t); };
  }, [q, origin, refresh]);
  const more = async (drive) => {
    if (searchPage.current) return;
    const page = {};
    searchPage.current = page;
    setSearchingMore(true);
    const params = new URLSearchParams({ q: q.trim(), origin,
      ...(drive ? { driveCursor: res.driveCursor } : { cursor: res.nextCursor }) });
    try {
      const data = await sbGet('brain/search?' + params);
      if (searchPage.current !== page) return;
      setRes((prev) => {
        const results = [...new Map([...prev.results, ...data.results].map((r) => [r.id, r])).values()];
        const indexTotal = drive ? prev.indexTotal : data.indexTotal;
        const paging = drive ? { driveCursor: data.driveStatus === 'error' ? prev.driveCursor : data.driveCursor,
          driveStatus: data.driveStatus, driveNodes: (prev.driveNodes || []).concat(data.driveNodes || []) } : { nextCursor: data.nextCursor };
        return { ...prev, ...paging, results, indexTotal, total: indexTotal + results.filter((r) => r.origin === 'drive').length, error: '' };
      });
    } catch (e) {
      if (searchPage.current === page) setRes((prev) => ({ ...prev, error: e.message }));
    } finally {
      if (searchPage.current === page) { searchPage.current = null; setSearchingMore(false); }
    }
  };
  const gx = useMemo(() => graph && sbWithHub(graph), [graph]);
  // 출처 필터: 보이는 노드만 남기고 양쪽이 다 보이는 선만. 배치는 그대로(같은 자리).
  const vg = useMemo(() => {
    if (!gx || !origin) return gx;
    const keep = new Set(gx.nodes.filter((n) => n.type === 'hub' || n.source === origin).map((n) => n.id));
    return { ...gx, nodes: gx.nodes.filter((n) => keep.has(n.id)), edges: gx.edges.filter((e) => keep.has(e.from) && keep.has(e.to)) };
  }, [gx, origin]);
  const hits = useMemo(() => res && res.results.length ? new Set(res.results.map(sbResId)) : null, [res]);
  // 뇌지도는 저장소·Drive 승인 폴더의 첫 단계까지만 펼치고, 폴더를 누르면 한 단계씩 더 펼친다.
  const mapGraph = useMemo(() => {
    if (!vg) return vg;
    const open = new Set(openFolders);
    // 저장소·승인 폴더는 첫 단계까지 펼치되, 항목이 많은 폴더(예: 이미지 창고)는 누를 때만 펼친다.
    const kids = {};
    for (const e of vg.edges) if (e.kind === 'contains') kids[e.from] = (kids[e.from] || 0) + 1;
    for (const n of vg.nodes) if (n.type === 'repo' && (kids[n.id] || 0) <= 60) open.add(n.id);
    const extra = hits ? [...hits] : [];
    // 가운데 길잡이(second-brain) 라우터와 길잡이 파일은 늘 보인다.
    for (const n of vg.nodes) if (n.router || n.cluster === 'guide') extra.push(n.id);
    if (sel) extra.push(sel);
    return DocView.foldMap(vg, open, extra);
  }, [vg, openFolders, hits, sel]);
  const layout = useMemo(() => mapGraph && sbLayout(mapGraph), [mapGraph]);
  const visible = useMemo(() => new Set((vg ? vg.nodes : []).map((n) => n.id)), [vg]);
  const pick = (id, showAll) => { if (showAll) setOrigin(''); setSel(id); if (sbDriveFolder(byId[id])) loadFolder(byId[id]); };
  const byId = useMemo(() => Object.fromEntries([...(res?.driveNodes || []), ...(gx?.nodes || [])].map((n) => [n.id, n])), [gx, res]);
  const keyOf = (n) => sbKeyOf(n, layout ? layout.dbKey : {});
  const node = sel && byId[sel];
  const mobile = bp === 'mobile';

  if (err) return <div className="sb-wrap sb-wrap--msg"><p>{err}</p><Btn kind="outline" icon="RefreshCw" onClick={load}>다시 시도</Btn></div>;
  if (!graph) return <div className="sb-wrap sb-wrap--msg"><p>지식 지도를 불러오는 중…</p></div>;
  const ix = graph.index || {};
  const counts = graph.sources.filter((s) => s.key !== 'drive' || s.status === 'ok').map((s) => `${SB_LABEL[s.key] || s.title} ${s.count}${s.status !== 'ok' ? ' (' + (s.status === 'unavailable' ? '못 읽음' : '일부') + ')' : ''}`).join(' · ');
  const docNodes = vg.nodes.filter(sbFile);
  const ghs = (ix.github || []).map((g) => `GitHub ${g.files}${g.status === 'stale' ? ' (이전 색인)' : g.status !== 'ok' ? ' (못 읽음)' : ''}`).join(' · ');
  return (
    <div className={'sb-wrap' + (full ? ' is-full' : '') + (mobile ? ' is-mobile' : '')}>
      <div className="sb-top">
        <div className="sb-stat">
          <b className="sb-brandline">Dejour Studio <span>|</span> Second Brain</b>
          <br />{counts}{ghs ? ' · ' + ghs : ''} · 연결 {graph.edges.filter((e) => e.kind !== 'contains').length}{graph.mappings && graph.mappings.available ? ` (대표 ${graph.mappings.count})` : ''}
          <br /><span className={ix.available ? '' : 'sb-warn'}>{ix.available ? `본문·PDF 색인 ${new Date(ix.generatedAt).toLocaleString('ko-KR')} (${ix.docs}건)${ix.notionStatus === 'stale' ? ' · 노션 이전 색인' : ''}` : '본문·PDF 색인 아직 없음 — 제목·속성만 검색'}</span>
          <div><DriveStateNote state={graph.sources.find((s) => s.key === 'drive')?.status} />
            {graph.drive && <DriveSync key={graph.drive.syncKey} syncKey={graph.drive.syncKey} onChanged={load} />}
          </div>
        </div>
        <div className="sb-tools">
          <label className="sb-search"><Icon n="Search" s={14} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="제목·본문·PDF 검색" aria-label="세컨드 브레인 검색" />{q && <button onClick={() => setQ('')} aria-label="지우기"><Icon n="X" s={12} /></button>}</label>
          <div className="sb-seg" aria-label="출처">{[['', '전체'], ['notion', '노션'], ['github', 'GitHub'], ...(graph.sources.some((s) => s.key === 'drive') ? [['drive', 'Drive']] : [])].map(([v, l]) => <button key={l} className={origin === v ? 'is-on' : ''} onClick={() => setOrigin(v)}>{l}</button>)}</div>
          <div className="sb-seg" aria-label="보기">{[['map', '뇌지도'], ['tree', '탐색기']].map(([v, l]) => <button key={v} className={(v === 'map') === (mode === 'map') ? 'is-on' : ''} onClick={() => setMode(v === 'map' ? 'map' : mode === 'map' ? 'tree' : mode)}>{l}</button>)}</div>
          {mode !== 'map' && <div className="sb-seg">{[['tree', '계층'], ['list', '목록']].map(([v, l]) => <button key={v} className={mode === v ? 'is-on' : ''} onClick={() => setMode(v)}>{l}</button>)}</div>}
          {mode === 'map' && <div className="sb-seg">{[[false, '2D'], [true, '3D']].map(([v, l]) => <button key={l} className={dim3 === v ? 'is-on' : ''} onClick={() => setDim3(v)}>{l}</button>)}</div>}
          <button className="sb-icon" onClick={load} title="노션에서 다시 읽기"><Icon n="RefreshCw" s={14} /></button>
          <button className="sb-icon" onClick={() => setFull(!full)} title={full ? '작게' : '전체화면'}><Icon n={full ? 'Minimize2' : 'Maximize2'} s={14} /></button>
        </div>
        {res && <BrainSearchResults res={res} q={q.trim()} byId={byId} onPick={(id) => pick(id, !visible.has(id))} onMore={more} pending={searchingMore} />}
      </div>
      {mode === 'map' && <BrainMap graph={mapGraph} layout={layout} selected={sel} hits={hits} dim3={dim3} keyOf={keyOf} onPick={(id) => {
        if (!id) return;
        if (id.startsWith('group:')) { setOrigin(id.slice(6)); setMode('tree'); return; }
        const n = byId[id];
        setSel(id);
        if (n && (n.type === 'repo' || n.type === 'folder')) {
          if (!openFolders.has(id)) loadFolder(n);
          setOpenFolders((cur) => { const next = new Set(cur); next.has(id) ? next.delete(id) : next.add(id); return next; });
        }
      }} />}
      {mode === 'tree' && <BrainTree key={origin} graph={vg} keyOf={keyOf} byId={byId} selected={sel} onPick={setSel} onExpand={loadFolder} />}
      {mode === 'list' && (
        <div className="sb-list">
          <table>
            <thead><tr><th>제목</th><th>출처</th><th>상태·경로</th><th>수정</th></tr></thead>
            <tbody>{docNodes.slice().sort((a, b) => String(b.sourceUpdatedAt).localeCompare(String(a.sourceUpdatedAt))).map((n) => (
              <tr key={n.id} className={n.id === sel ? 'is-on' : ''} onClick={() => setSel(n.id)} tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && setSel(n.id)}>
                <td>{n.title || '(제목 없음)'}</td><td>{SB_LABEL[keyOf(n)]}</td><td>{n.work ? [].concat(n.work.rawStatus || []).join(', ') : n.path || ''}</td><td>{n.sourceUpdatedAt ? n.sourceUpdatedAt.slice(0, 10) : ''}</td>
              </tr>))}</tbody>
          </table>
        </div>
      )}
      {mode === 'map' && (
        <div className="sb-legend">
          {Object.entries(SB_LABEL).filter(([k]) => k !== 'hub' && (!origin || (origin === 'drive' ? k === 'drive' : k !== 'drive' && (origin === 'github') === ['bmad', 'ghskill', 'guide'].includes(k))) && (k !== 'drive' || graph.sources.some((s) => s.key === 'drive'))).map(([k, l]) => <span key={k}><i style={{ background: SB_COLORS[k] }} />{l}</span>)}
          <span>■ DB·폴더 ● 문서·업무 ◆ 스킬</span><span>── 포함 ┄┄ relation·본문 링크</span><span style={{ color: SB_COLORS.manual }}>┅┅ 대표 연결</span>
        </div>
      )}
      {node && <BrainDetail node={node} graph={gx} byId={byId} keyOf={keyOf} onPick={pick} onClose={() => setSel(null)} visible={visible} mode={mode} onMode={setMode} maps={maps} mapsOn={!!(graph.mappings && graph.mappings.available)} onChanged={load} toast={toastMsg} q={q.trim()} folderPage={folderPages[node.sourceId]} onFolderMore={(folder) => loadFolder(folder, true)} />}
    </div>
  );
}

// 왼쪽 메뉴 '세컨드 브레인' 화면 (자료실과 같은 꽉 찬 틀)
function BrainPage() {
  return <div className="dj-page dj-dejour-pc"><BrainView /></div>;
}

Object.assign(window, { BrainView, BrainPage });
