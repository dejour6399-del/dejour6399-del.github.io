// ── 콘텐츠 결재함 — 노션 「드쥬르 결재함 DB」. 드쥬르 오피스 결재함과 같은 화면·같은 규칙. 고정지출(payment)과 다른 화면. ──

// 일정 화면의 예시 자료. 결재함은 이 자료를 쓰지 않는다 (일정은 아직 노션 연결 전).
function approveSeed() {
  const refs = (window.DJ_DATA && DJ_DATA.REFS) || [];
  const blogs = (window.DJ_DATA && DJ_DATA.BLOGS) || [];
  const ref = (id) => refs.find((r) => r.id === id);
  const blog = (id) => blogs.find((b) => b.id === id);
  const r02 = ref('r02');
  const r10 = ref('r10');
  const r12 = ref('r12');
  const b2 = blog('b2');
  const b3 = blog('b3');
  const b5 = blog('b5');
  return [
    {
      id: 'r02', title: (r02 && r02.ko) || '첫 왁싱 통증 줄이는 3단계 루틴',
      kind: '릴스', channel: '인스타그램', stage: '기획', status: '결재 대기',
      assignee: '릴스 담당', approver: '대표', when: '',
      script: '시술 전 안내만 다룹니다. 통증 없음을 단정하지 않습니다.',
      review: '의료 표현이 있으면 빼 주세요.',
      history: '이전 승인 없음', planApproved: false, finalApproved: false,
    },
    {
      id: 'r10', title: (r10 && r10.ko) || '남성 왁싱, 어디까지 해봤니?',
      kind: '쇼츠', channel: '쇼츠', stage: '최종', status: '결재 대기',
      assignee: '영상 담당', approver: '대표', when: '',
      script: '기획 대본은 승인된 상태입니다. 완성본 자막을 확인합니다.',
      review: '자막과 음성이 맞는지 봐 주세요.',
      history: '기획 승인', planApproved: true, finalApproved: false,
    },
    {
      id: 'c-cover', title: '첫 브라질리언 전, 아무도 말해주지 않는 5가지',
      kind: '캐러셀', channel: '인스타그램', stage: '기획', status: '결재 대기',
      assignee: '캐러셀 담당', approver: '대표', when: '',
      script: '7장. 마지막 장은 예약 안내. 가격 문구는 매장 안내와 같게.',
      review: '혜택 기간이 지난 문장은 빼 주세요.',
      history: '이전 승인 없음', planApproved: false, finalApproved: false,
    },
    {
      id: 'b3', title: (b3 && b3.title) || '인그로운 헤어, 홈케어로 해결될까?',
      kind: '블로그', channel: '브랜드 블로그', stage: '기획', status: '고쳐 줘',
      assignee: '블로그 담당', approver: '대표', when: '11-14',
      script: '홈케어 범위만 적습니다. 치료 효과를 단정하지 않습니다.',
      review: '체험단 표기가 빠졌습니다.',
      history: '고쳐 줘 · 11-14', planApproved: false, finalApproved: false,
    },
    {
      id: 'b5', title: (b5 && b5.title) || '하드왁스와 소프트왁스 차이',
      kind: '블로그', channel: '브랜드 블로그', stage: '기획', status: '결재 대기',
      assignee: '블로그 담당', approver: '대표', when: '',
      script: '두 왁스의 쓰임만 비교합니다.',
      review: '아직 검수 전입니다.',
      history: '이전 승인 없음', planApproved: false, finalApproved: false,
    },
    {
      id: 'b2', title: (b2 && b2.title) || '수성구 왁싱샵 고르는 체크리스트 7',
      kind: '블로그', channel: '브랜드 블로그', stage: '기획', status: '승인함',
      assignee: '블로그 담당', approver: '대표', when: '11-08',
      script: '체크리스트 7개. 키워드 접미사는 그대로 둡니다.',
      review: '체험단 표기를 확인했습니다.',
      history: '기획 승인 · 11-08', planApproved: true, finalApproved: false,
    },
    {
      id: 'r12', title: (r12 && r12.ko) || '왁싱 주기, 몇 주가 가장 좋을까',
      kind: '릴스', channel: '유튜브 쇼츠', stage: '최종', status: '승인함',
      assignee: '영상 담당', approver: '대표', when: '11-06',
      script: '주기 안내만 다룹니다. 개인 결과를 약속하지 않습니다.',
      review: '최종본을 확인했습니다.',
      history: '최종 승인 · 11-06', planApproved: true, finalApproved: true,
    },
  ];
}

const AP_DB = 'https://app.notion.com/p/42b327150f2f81e2adc2cf4d98d17d39';
const AP_WAIT = '결재 대기';
const AP_OPEN = [AP_WAIT, '재검토', '보류']; // 아직 결재할 수 있는 상태
const AP_CLS = { '결재 대기': 'wait', '승인': 'ok', '수정요청': 'redo', '재검토': 'again', '보류': 'hold' };
const AP_CARDS = [ // 재검토는 결재 대기에 함께 센다. 진행중 = 승인 전 전부
  { key: 'work', name: '진행중', en: 'WORKING', states: [AP_WAIT, '재검토', '수정요청', '보류'] },
  { key: 'wait', name: '결재 대기', en: 'PENDING', states: [AP_WAIT, '재검토'] },
  { key: 'redo', name: '수정요청', en: 'REVISION', states: ['수정요청'] },
  { key: 'ok', name: '승인', en: 'APPROVED', states: ['승인'] },
  { key: 'hold', name: '보류', en: 'HOLD', states: ['보류'] },
];
const AP_ERR = {
  not_shared: '결재함 DB 에 연결이 추가되지 않았어요', no_token: '노션 열쇠가 아직 등록되지 않았어요',
  locked: '로그인이 필요해요. 새로고침해 주세요', already: '이미 처리된 건이에요', need_note: '수정할 내용을 적어 주세요',
};
const apRank = (s) => (s === AP_WAIT || s === '재검토' ? 0 : s === '보류' ? 1 : 2);
const apDay = (s) => { const d = new Date(s); return !s || isNaN(d) ? '' : d.toLocaleDateString('sv').slice(5); };

async function apFetch(path, body) {
  const r = await fetch('/api/approve/' + path, body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : undefined);
  const d = await r.json().catch(() => null);
  if (!r.ok || !d) throw new Error(AP_ERR[d && d.error] || '노션 결재함을 읽지 못했어요 (' + ((d && d.error) || r.status) + ')');
  return d;
}

async function apLoad() {
  const d = await apFetch('list');
  const items = d.items.slice().sort((a, b) => apRank(a.state) - apRank(b.state));
  window.__djApproveWaiting = items.filter((x) => apRank(x.state) === 0).length;
  window.dispatchEvent(new CustomEvent('dj-approve'));
  return items;
}

function ApPill({ state }) {
  return <span className={'dj-ap-pill ' + (AP_CLS[state] || '')}>{state}</span>;
}

function ApprovePage() {
  const { bp, toastMsg } = useApp();
  const mobile = bp === 'mobile';
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('');
  const [selected, setSelected] = useState(() => {
    try { return localStorage.getItem('dj.approve.focus') || ''; } catch (e) { return ''; }
  });
  const [showDetail, setShowDetail] = useState(false);
  const [drafts, setDrafts] = useState({});
  const [saving, setSaving] = useState(false);
  const seq = useRef(0); // 늦게 온 옛 응답이 새 상태를 덮지 않게
  const noteRef = useRef(null);
  const wantNote = useRef(false);

  async function refresh() {
    const n = ++seq.current;
    try {
      const next = await apLoad();
      if (n !== seq.current) return;
      setItems((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
      setError('');
    } catch (e) {
      if (n === seq.current) setError(e.message);
    }
  }
  useEffect(() => { // 노션에서 고친 것 반영: 화면이 보일 때 6초마다
    refresh();
    const t = setInterval(() => { if (!document.hidden) refresh(); }, 6000);
    return () => { clearInterval(t); seq.current++; };
  }, []);

  const rows = items || [];
  const card = AP_CARDS.find((c) => c.key === filter);
  const list = card ? rows.filter((x) => card.states.includes(x.state)) : rows;
  const current = list.find((x) => x.id === selected) || list[0];
  const open = !!current && AP_OPEN.includes(current.state);
  const note = current ? (drafts[current.id] ?? current.note) : '';

  useEffect(() => {
    if (wantNote.current && noteRef.current) { wantNote.current = false; noteRef.current.focus(); noteRef.current.scrollIntoView({ block: 'center' }); }
  });

  function pick(id) { setSelected(id); if (mobile) setShowDetail(true); }

  async function decide(row, state, text) {
    if (state === '수정요청' && !text) { toastMsg('수정할 내용을 적어 주세요'); if (noteRef.current) noteRef.current.focus(); return; }
    const ask = state === '승인' || state === '수정요청' ? state + '할까요?' : state + '(으)로 둘까요?';
    if (!window.confirm('「' + row.title + '」 ' + ask)) return;
    setSaving(true);
    try {
      await apFetch('decide', { id: row.id, state, note: text });
      setDrafts((d) => { const next = Object.assign({}, d); delete next[row.id]; return next; });
      toastMsg('노션 결재함에 「' + state + '」으로 남겼어요');
    } catch (e) {
      toastMsg('저장 실패: ' + e.message);
    }
    await refresh();
    setSaving(false);
  }

  const dbLink = <a href={AP_DB} target="_blank" rel="noopener">노션 결재함 DB ↗</a>;
  const section = (name, text) => (<React.Fragment><h5>{name}</h5><p>{text || <span className="dj-muted">없음</span>}</p></React.Fragment>);

  return (
    <div className="dj-page dj-ap">
      <div className="dj-ap-cards">
        {AP_CARDS.map((c) => {
          const n = rows.filter((x) => c.states.includes(x.state)).length;
          return (
            <div key={c.key} className={'dj-ap-card ' + c.key + (filter === c.key ? ' on' : '')}>
              <button type="button" aria-pressed={filter === c.key} aria-label={c.name + ' ' + n + '건 보기'} onClick={() => { setFilter(filter === c.key ? '' : c.key); setShowDetail(false); }}>
                <b>{c.name}</b><strong>{items ? n : '–'}</strong><small>{c.en}</small>
              </button>
              {c.key === 'work' && <a className="more" href={AP_DB} target="_blank" rel="noopener" aria-label="노션 결재함 DB 열기" title="노션 결재함 DB 열기">···</a>}
            </div>
          );
        })}
      </div>
      {error && <p className="dj-ap-box" role="alert">{error} · {dbLink}</p>}
      {!items && !error && <p className="dj-ap-box">노션 결재함을 읽는 중이에요…</p>}
      {items && !current && <p className="dj-ap-box">{card ? card.name + ' 건이 없어요 (카드를 다시 누르면 전체)' : '올라온 결재가 없어요'} · {dbLink}</p>}
      {current && (
        <div className="dj-ap-cols">
          {(!mobile || !showDetail) && (
            <div className="dj-ap-box">
              {list.map((x) => (
                <div key={x.id} className={'dj-ap-row' + (x.id === current.id ? ' on' : '')}>
                  <button type="button" className="pick" aria-current={x.id === current.id} onClick={() => pick(x.id)}>
                    <ApPill state={x.state} /><b>{x.title}</b><small>{x.who || '담당 없음'} → 대표</small>
                  </button>
                  {AP_OPEN.includes(x.state) ? (
                    <span>
                      <button type="button" className="act yes" disabled={saving} onClick={() => decide(x, '승인', (drafts[x.id] || '').trim())}>승인</button>
                      <button type="button" className="act" onClick={() => { wantNote.current = true; pick(x.id); setDrafts((d) => Object.assign({}, d)); toastMsg('수정할 내용을 적고 아래 「수정요청」을 눌러 주세요'); }}>수정요청</button>
                    </span>
                  ) : <small>{apDay(x.decided || x.created)}</small>}
                </div>
              ))}
            </div>
          )}
          {(!mobile || showDetail) && (
            <div className="dj-ap-box dj-ap-view">
              {mobile && <button type="button" className="act" onClick={() => setShowDetail(false)}>목록</button>}
              <h4><a href={/^https:/.test(current.url) ? current.url : AP_DB} target="_blank" rel="noopener" title="노션에서 열기">{current.title}</a></h4>
              <small>{current.who || '담당 없음'} → 대표{current.channel ? ' · ' + current.channel : ''}</small>
              <div><ApPill state={current.state} /></div>
              {section('단계', current.step)}
              {section('기획 결과', current.result)}
              {section('검수 의견', current.review)}
              {section('이력', current.state !== AP_WAIT ? (apDay(current.decided) + ' ' + current.state).trim() : current.note ? '이전 의견이 있어요' : '이전 승인 없음')}
              {open ? (
                <React.Fragment>
                  <label>대표 의견
                    <textarea ref={noteRef} rows={3} maxLength={2000} placeholder="수정할 내용이나 메모를 적습니다." value={note} onChange={(e) => setDrafts(Object.assign({}, drafts, { [current.id]: e.target.value }))} />
                  </label>
                  <div className="dj-ap-acts">
                    <button type="button" className="act yes" disabled={saving} onClick={() => decide(current, '승인', (drafts[current.id] || '').trim())}>승인</button>
                    {['수정요청', '재검토', '보류'].filter((s) => s !== current.state).map((s) => (
                      <button key={s} type="button" className="act" disabled={saving} onClick={() => decide(current, s, note.trim())}>{s}</button>
                    ))}
                  </div>
                </React.Fragment>
              ) : section('대표 의견', current.note)}
              <footer>여기서 누르면 노션 결재함의 상태가 바뀌어요. 승인해도 제작이 자동으로 시작되지는 않아요.</footer>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

apLoad().catch(() => {}); // 왼쪽 메뉴의 결재함 숫자

Object.assign(window, { ApprovePage });
