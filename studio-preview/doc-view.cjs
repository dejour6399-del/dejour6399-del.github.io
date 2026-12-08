// 공통 문서 열람 상태. 화면과 시험이 같은 규칙을 쓴다.
// 본문은 여기에 저장하지 않는다. 칸은 최대 3개, 같은 문서 ID는 한 칸만.
(function (root) {
  'use strict';
  const MAX = 3;
  const GH = /^gh:[\w.-]+\/[\w.-]+:[^\s<>"]{1,300}$/;

  function canonicalId(source, raw) {
    const s = String(raw || '');
    if (source === 'drive' || s.startsWith('drive:')) {
      const id = s.replace(/^drive:/, '');
      return /^[a-zA-Z0-9_-]{1,150}$/.test(id) ? 'drive:' + id : null;
    }
    if (source === 'github' || s.startsWith('gh:')) return GH.test(s) ? s : null;
    const m = s.split('?')[0].replace(/-/g, '').match(/[0-9a-f]{32}(?![0-9a-f])/gi);
    return m ? 'notion:page:' + m[m.length - 1].toLowerCase() : null;
  }

  function safeSourceUrl(source, url) {
    let u;
    try { u = new URL(String(url || '')); } catch (e) { return ''; }
    if (u.protocol !== 'https:') return '';
    const h = u.hostname;
    if (source === 'drive') return ['drive.google.com', 'docs.google.com'].includes(h) ? u.href : '';
    if (source === 'github') return h === 'github.com' ? u.href : '';
    if (h === 'app.notion.com' || h === 'www.notion.so' || h === 'notion.so') return u.href;
    return '';
  }

  function safeDocHref(url) {
    let u;
    try { u = new URL(String(url || '')); } catch (e) { return ''; }
    if (u.protocol !== 'https:') return '';
    const ok = ['github.com', 'app.notion.com', 'www.notion.so', 'notion.so', 'drive.google.com', 'docs.google.com'];
    return ok.includes(u.hostname) ? u.href : '';
  }

  // 뇌지도: 노션과 저장소는 처음부터 보이고, GitHub 파일은 그 폴더를 열어야 보인다.
  function foldMap(graph, openIds, extraIds) {
    const nodes = (graph && graph.nodes) || [];
    const edges = (graph && graph.edges) || [];
    const open = openIds instanceof Set ? openIds : new Set(openIds || []);
    const kids = {}, parent = {};
    for (const e of edges) {
      if (!e || e.kind !== 'contains') continue;
      (kids[e.from] = kids[e.from] || []).push(e.to);
      if (!parent[e.to]) parent[e.to] = e.from;
    }
    const keep = new Set();
    for (const n of nodes) {
      if (!n) continue;
      if (!['github', 'drive'].includes(n.source) || n.type === 'repo' || n.type === 'hub' || n.type === 'database') keep.add(n.id);
    }
    let grew = true;
    while (grew) {
      grew = false;
      for (const id of [...keep]) {
        if (!open.has(id)) continue;
        for (const c of kids[id] || []) if (!keep.has(c)) { keep.add(c); grew = true; }
      }
    }
    for (const id of extraIds || []) {
      if (!id) continue;
      keep.add(id);
      for (let p = parent[id]; p; p = parent[p]) keep.add(p);
    }
    return {
      ...graph,
      nodes: nodes.filter((n) => keep.has(n.id)),
      edges: edges.filter((e) => keep.has(e.from) && keep.has(e.to)),
    };
  }

  function empty() {
    return { open: false, slots: 1, focus: 0, fullscreen: false, docs: [], pending: null };
  }

  function pack(doc) {
    const id = canonicalId(doc.source, doc.canonicalId || doc.raw);
    if (!id) return null;
    const source = id.startsWith('drive:') ? 'drive' : id.startsWith('gh:') ? 'github' : 'notion';
    return {
      canonicalId: id,
      source,
      title: String(doc.title || '').trim().slice(0, 200),
      sourceMenu: String(doc.sourceMenu || '').slice(0, 40),
      sourceUrl: safeSourceUrl(source, doc.sourceUrl),
      pinned: false,
    };
  }

  function addDocument(state, doc) {
    const next = pack(doc);
    if (!next) return { state, status: 'bad' };
    const have = state.docs.findIndex((d) => d.canonicalId === next.canonicalId);
    if (have >= 0) {
      return { state: { ...state, open: true, focus: have, slots: Math.max(state.slots, Math.min(MAX, have + 1)), pending: null }, status: 'focus' };
    }
    if (state.docs.length < MAX) {
      const docs = state.docs.concat(next);
      return { state: { ...state, open: true, docs, focus: docs.length - 1, slots: Math.max(state.slots, docs.length), pending: null }, status: 'added' };
    }
    const choices = state.docs.map((d, i) => (d.pinned ? -1 : i)).filter((i) => i >= 0);
    if (!choices.length) return { state: { ...state, open: true, pending: null }, status: 'pinned-full' };
    return { state: { ...state, open: true, pending: { doc: next, choices } }, status: 'replace' };
  }

  function replaceDocument(state, index) {
    if (!state.pending || state.docs[index] == null || state.docs[index].pinned) return state;
    if (!state.pending.choices.includes(index)) return state;
    const docs = state.docs.slice();
    docs[index] = state.pending.doc;
    return { ...state, docs, focus: index, pending: null, open: true };
  }

  function closeDocument(state, index) {
    if (state.docs[index] == null) return state;
    const docs = state.docs.filter((_, i) => i !== index);
    return { ...state, docs, pending: null, focus: Math.min(state.focus, Math.max(0, docs.length - 1)), slots: Math.min(state.slots, Math.max(1, docs.length || 1)) };
  }

  function pinDocument(state, index, pinned) {
    if (state.docs[index] == null) return state;
    return { ...state, docs: state.docs.map((d, i) => (i === index ? { ...d, pinned: !!pinned } : d)) };
  }

  function setSlots(state, n) {
    const slots = Math.min(MAX, Math.max(1, Number(n) || 1));
    return { ...state, slots, focus: Math.min(state.focus, slots - 1) };
  }

  function takeSearch(seq, latest, ok, data) {
    if (seq !== latest) return { drop: true };
    if (!ok || !data || typeof data !== 'object' || !Array.isArray(data.results)) {
      return { error: (data && data.error) || 'bad_body' };
    }
    return { rows: data.results };
  }

  function safeMermaidSource(text) {
    const source = String(text || '').trim();
    return !!source && !/^(?:---)|%%\s*\{|<\/?[a-z!]|javascript\s*:|\bon[a-z]+\s*=/i.test(source);
  }

  function normalizeBody(d) {
    if (!d || typeof d !== 'object' || !Array.isArray(d.blocks)) return null;
    return {
      url: typeof d.url === 'string' ? d.url : '',
      title: typeof d.title === 'string' ? d.title.slice(0, 200) : '',
      more: !!d.more,
      blocks: d.blocks.filter((b) => b && typeof b.type === 'string').slice(0, 400).map((b) => {
        const block = { type: String(b.type).slice(0, 40), text: String(b.text == null ? '' : b.text).slice(0, 20000) };
        if (block.type === 'image' && /^gh:[\w.-]+\/[\w.-]+:[^\s<>"]+$/.test(b.href) && !String(b.href).includes('..')) block.href = String(b.href);
        if (typeof b.lang === 'string' && /^[a-z0-9+-]{0,20}$/i.test(b.lang)) block.lang = b.lang.toLowerCase();
        return block;
      }),
    };
  }

  function uniqueSearch(rows) {
    const seen = new Set();
    const out = [];
    for (const r of rows || []) {
      if (!r || !r.id) continue;
      const source = r.origin === 'drive' ? 'drive' : r.origin === 'github' || String(r.id).startsWith('gh:') ? 'github' : 'notion';
      const id = canonicalId(source, r.id) || String(r.id);
      const title = String(r.title || '').normalize('NFKC').replace(/\s+/g, '').toLowerCase();
      const key = title && source !== 'drive' ? source + '\n' + title : '';
      if (seen.has(id) || (key && seen.has(key))) continue;
      seen.add(id);
      if (key) seen.add(key);
      out.push(r);
    }
    return out;
  }

  const api = { MAX, canonicalId, safeSourceUrl, safeDocHref, foldMap, empty, addDocument, replaceDocument, closeDocument, pinDocument, setSlots, takeSearch, safeMermaidSource, normalizeBody, uniqueSearch };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.DocView = api;
})(typeof window !== 'undefined' ? window : globalThis);
