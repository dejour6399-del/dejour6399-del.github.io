// ── 콘텐츠 일정. 기존 플래너와 다른 화면. 노션 달력은 아직 연결하지 않음. ──

const CAL_KIND_KEY = 'dj.calendar.kinds';

function seoulNow() {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Seoul', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date());
  const n = (type) => Number(parts.find((p) => p.type === type).value);
  return { year: n('year'), month: n('month'), day: n('day') };
}

function daysInMonth(year, month) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function mondayOffset(year, month) {
  const weekday = new Date(Date.UTC(year, month - 1, 1, 3, 0, 0)).getUTCDay();
  return (weekday + 6) % 7;
}

function calendarSeed() {
  const rows = typeof approveSeed === 'function' ? approveSeed() : [];
  const byId = new Map(rows.map((row) => [row.id, row]));
  const pick = (id, day, state) => {
    const row = byId.get(id) || {};
    return { id, day, title: row.title || id, kind: row.kind || '릴스', state, link: '' };
  };
  return [
    pick('b2', 27, '배포 예정'),
    pick('r02', 28, '결재 대기'),
    pick('r10', 29, '배포 예정'),
    pick('c-cover', 30, '제작 중'),
  ];
}

const CAL_TONE = { '결재 대기': 'amber', '배포 예정': 'blue', '제작 중': 'violet', '발행': 'green' };

function CalendarPage() {
  const { bp, go } = useApp();
  const mobile = bp === 'mobile';
  const now = seoulNow();
  const [cursor, setCursor] = useState({ year: now.year, month: now.month });
  const [day, setDay] = useState(now.day);
  const [kinds, setKinds] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CAL_KIND_KEY) || 'null');
      if (saved && typeof saved === 'object') return { 릴스: true, 쇼츠: true, 캐러셀: true, 블로그: true, ...saved };
    } catch (e) {}
    return { 릴스: true, 쇼츠: true, 캐러셀: true, 블로그: true };
  });
  const events = calendarSeed().map((row) => (row.state === '발행' && !row.link ? Object.assign({}, row, { state: '배포 예정' }) : row));
  const shown = events.filter((row) => kinds[row.kind] && cursor.year === 2026 && cursor.month === 11);
  const cells = [];
  const offset = mondayOffset(cursor.year, cursor.month);
  const count = daysInMonth(cursor.year, cursor.month);
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let n = 1; n <= count; n++) cells.push(n);
  while (cells.length % 7) cells.push(null);
  const picked = shown.filter((row) => row.day === day);
  const today = cursor.year === now.year && cursor.month === now.month;

  useEffect(() => {
    try { localStorage.setItem(CAL_KIND_KEY, JSON.stringify(kinds)); } catch (e) {}
  }, [kinds]);

  function shift(by) {
    setCursor((cur) => {
      const month = cur.month + by;
      const year = cur.year + Math.floor((month - 1) / 12);
      const next = ((month - 1) % 12 + 12) % 12 + 1;
      return { year, month: next };
    });
    setDay(null);
  }

  function openItem(id) {
    try { localStorage.setItem('dj.approve.focus', id); } catch (e) {}
    go('approve');
  }

  return (
    <div>
      <PageHead
        title="일정"
        desc={mobile ? null : '영상·캐러셀을 기본으로 보고, 블로그도 같이 볼 수 있습니다. 노션 달력은 아직 연결하지 않았습니다.'}
        actions={(
          <div className="dj-row" style={{ gap: 8 }}>
            <Btn kind="outline" size="sm" onClick={() => shift(-1)}>이전</Btn>
            <b>{cursor.year}년 {cursor.month}월</b>
            <Btn kind="outline" size="sm" onClick={() => shift(1)}>다음</Btn>
          </div>
        )}
      />
      <div className="dj-row" style={{ gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        {['릴스', '쇼츠', '캐러셀', '블로그'].map((kind) => (
          <Btn key={kind} kind={kinds[kind] ? 'primary' : 'outline'} size="sm" onClick={() => setKinds(Object.assign({}, kinds, { [kind]: !kinds[kind] }))}>{kind}</Btn>
        ))}
      </div>
      <Card pad={false}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', borderBottom: '1px solid var(--line)', textAlign: 'center', fontSize: 12, color: 'var(--muted)' }}>
          {['월', '화', '수', '목', '금', '토', '일'].map((label) => <div key={label} style={{ padding: '8px 0' }}>{label}</div>)}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))' }}>
          {cells.map((n, i) => {
            const list = n ? shown.filter((row) => row.day === n) : [];
            const isToday = today && n === now.day;
            return (
              <button key={i} disabled={!n} onClick={() => n && setDay(n)} style={{ minHeight: mobile ? 64 : 92, padding: 6, textAlign: 'left', borderRight: '1px solid var(--line)', borderBottom: '1px solid var(--line)', background: n === day ? 'var(--surface-2)' : 'transparent', boxShadow: isToday ? 'inset 0 0 0 2px var(--accent)' : 'none' }}>
                <span style={{ fontSize: 12, fontWeight: isToday ? 700 : 500, color: n ? 'var(--ink)' : 'transparent' }}>{n || ''}</span>
                {list.map((row) => (
                  <span key={row.id} style={{ display: 'block', marginTop: 4, padding: '0 4px', borderRadius: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: 11, lineHeight: '18px', background: row.kind === '블로그' ? 'var(--line-2)' : 'var(--accent-soft)', color: 'var(--ink)' }}>{row.title}</span>
                ))}
              </button>
            );
          })}
        </div>
      </Card>
      <Card title={day ? cursor.month + '월 ' + day + '일' : '날짜를 고르세요'} style={{ marginTop: 16 }}>
        {picked.length === 0 && <p className="dj-muted" style={{ margin: 0 }}>이 날의 일정이 없습니다. 발행으로 표시하지 않습니다.</p>}
        {picked.map((row) => (
          <button key={row.id} onClick={() => openItem(row.id)} style={{ display: 'block', width: '100%', textAlign: 'left', marginTop: 8, padding: '10px 12px', borderRadius: 10, background: 'var(--surface-2)' }}>
            <span style={{ fontWeight: 650 }}>{row.title}</span>
            <span style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 6 }}>
              <Badge tone={CAL_TONE[row.state]}>{row.state}</Badge>
              <span className="dj-muted" style={{ fontSize: 13 }}>{row.kind}{row.link ? ' · ' + row.link : ' · 발행 링크 없음'}</span>
            </span>
          </button>
        ))}
      </Card>
    </div>
  );
}

Object.assign(window, { CalendarPage });
