// ── 크레인: 대표님 업무 공통 컴포넌트 (스튜디오 크레인 탭 + /crane 단독 페이지 공용) ──
// 드쥬르 메인 파일(data.js · pages-etc.jsx · ui.jsx)에 의존하지 않도록 독립 작성.
(function () {
  const { useState, useEffect, useRef, useCallback } = React;

  const YL_DB = {
    field: ['https://app.notion.com/p/6926eb07c6c8412eb61099e315299701', '132d4f225ded4d3aa754261beeb0361a', 'https://app.notion.com/p/6926eb07c6c8412eb61099e315299701'],
    info: ['https://app.notion.com/p/c24b0cef4c524d209b40422d9528ba10', 'd6182c7569734db4b4899beeb63f58f5', 'https://app.notion.com/p/c24b0cef4c524d209b40422d9528ba10'],
    sales: ['https://app.notion.com/p/3f0327150f2f80f0883bd69aa48e7558', '3f0327150f2f80f49ee2000cfc132727', 'https://app.notion.com/p/3f0327150f2f80f0883bd69aa48e7558?v=3f0327150f2f80f49ee2000cfc132727'],
    todo: ['https://app.notion.com/p/f2663ca99a64498dbfe090dfa2433fe0', 'e83bad5b6ea4421eab7a70ac64602c24', 'https://app.notion.com/p/f2663ca99a64498dbfe090dfa2433fe0?v=e83bad5b6ea4421eab7a70ac64602c24'],
    plan: ['https://app.notion.com/p/f2561f125bb64790b65d26a42a85022a', '3f0327150f2f803db27f000c35056261', 'https://app.notion.com/p/f2561f125bb64790b65d26a42a85022a'],
  };
  const YL_STAGES = new Set(['소재', '원고', '이미지', 'Aside', '임시저장']);
  const YL_TAX = 'https://app.notion.com/p/3f0327150f2f80f0883bd69aa48e7558?v=405327150f2f8023abb8000c5760e922';
  const YL_NAVER = 'https://app.notion.com/p/3f0327150f2f80f0883bd69aa48e7558?v=3f2327150f2f8100a5fc000c30712335';

  function ylPlain(s) {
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
  function ylYes(v) { return v === '__YES__' || v === true; }
  function ylDay(row, name) {
    const s = String((row && (row['date:' + name + ':start'] || row[name])) || '').slice(0, 10);
    return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : '';
  }
  function ylBits(v) {
    if (Array.isArray(v)) return v.map(ylPlain).filter(Boolean);
    const t = ylPlain(v);
    if (t.startsWith('[')) {
      try { const a = JSON.parse(t); if (Array.isArray(a)) return a.map(ylPlain).filter(Boolean); } catch (e) { /* 글자 그대로 */ }
    }
    return t ? [t] : [];
  }
  function ylNum(v) { const n = Number(String(v ?? '').replace(/,/g, '')); return Number.isFinite(n) ? n : 0; }
  function ylWon(n) { return Math.round(n).toLocaleString('ko-KR') + '원'; }
  function ylTodayKst() { return new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10); }
  function ylTodayLabel() {
    const e = new Date(Date.now() + 9 * 36e5);
    const p = (n) => String(n).padStart(2, '0');
    return 'TODAY · ' + e.getUTCFullYear() + '.' + p(e.getUTCMonth() + 1) + '.' + p(e.getUTCDate()) + ' (' + ['일', '월', '화', '수', '목', '금', '토'][e.getUTCDay()] + ')';
  }
  function ylSlash(day) { return day && day.length >= 10 ? day.slice(5, 7) + '/' + day.slice(8, 10) : ''; }
  function ylBlankTitle(t) { const s = String(t || '').replace(/\s/g, ''); return !s || s === '제목없음' || s === '(제목없음)'; }
  function ylPlanDone(r) { return String((r && r['상태']) || '').trim() === '완료' || ylYes(r && r['완료']); }

  function ylFail(e) {
    const c = e && e.code;
    if (c === 'locked') return '로그인이 필요합니다. 페이지를 새로고침해 주세요.';
    if (c === 'no_token') return '노션 연결 열쇠가 아직 설정되지 않았습니다.';
    if (c === 'not_shared' || c === 'outside_db') return "노션 원본 DB에 '내부 통합 시크릿' 연결이 필요해요.";
    if (c === 'crane_only') return '이 화면에서 허용되지 않은 요청입니다.';
    if (c === 'server_unavailable') return '서버와 연결하지 못했어요. 잠시 후 다시 시도해 주세요.';
    return '처리하지 못했어요. 다시 눌러 주세요.';
  }

  async function ylLoadView(db, v) {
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

  function ylPostOffice(path, body) {
    return fetch('/api/office/' + path, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body),
    }).then(async (r) => {
      const p = await r.json().catch(() => ({}));
      if (!r.ok) throw { code: p.error };
      return p;
    }).catch((e) => { throw e && e.code ? e : { code: 'server_unavailable' }; });
  }

  function YlMark({ text, sample }) {
    return (
      <span className={'nb-day' + (sample ? ' is-fixed' : '')}>
        {sample ? <span className="nb-day-size" aria-hidden="true">{sample}</span> : null}
        <span className="nb-day-text">{text || '—'}</span>
      </span>
    );
  }

  function YlStudioBoard({ style }) {
    const [bag, setBag] = useState(null);
    const [errs, setErrs] = useState({});
    const [todoText, setTodoText] = useState('');
    const [todoBusy, setTodoBusy] = useState('');
    const [todoErr, setTodoErr] = useState('');
    const [todoPick, setTodoPick] = useState('');
    const [planTitle, setPlanTitle] = useState('');
    const [planDate, setPlanDate] = useState(ylTodayKst);
    const [planBusy, setPlanBusy] = useState('');
    const [planErr, setPlanErr] = useState('');
    const [planDoneErr, setPlanDoneErr] = useState('');
    const [fieldBusy, setFieldBusy] = useState(false);
    const [fieldErr, setFieldErr] = useState('');
    const [salesBusy, setSalesBusy] = useState(false);
    const [salesErr, setSalesErr] = useState('');
    const gen = useRef(0);

    const loadKey = useCallback((k) => {
      return ylLoadView(YL_DB[k][0], YL_DB[k][1]).then(
        (rows) => {
          setBag((b) => ({ ...(b || {}), [k]: rows }));
          setErrs((m) => ({ ...m, [k]: '' }));
        },
        (e) => {
          setBag((b) => ({ ...(b || {}), [k]: (b && b[k]) || null }));
          setErrs((m) => ({ ...m, [k]: ylFail(e) }));
        },
      );
    }, []);

    const loadAll = useCallback(() => {
      const n = ++gen.current;
      const keys = Object.keys(YL_DB);
      Promise.all(keys.map((k) => ylLoadView(YL_DB[k][0], YL_DB[k][1]).then(
        (rows) => [k, rows, ''],
        (e) => [k, null, ylFail(e)],
      ))).then((triples) => {
        if (gen.current !== n) return;
        setBag((prev) => {
          const next = { ...(prev || {}) };
          triples.forEach(([k, rows]) => { if (rows !== null || !(k in next)) next[k] = rows; });
          return next;
        });
        setErrs(Object.fromEntries(triples.map(([k, , err]) => [k, err])));
      });
    }, []);

    useEffect(() => {
      loadAll();
      const t = setInterval(loadAll, 60000);
      const onVis = () => { if (document.visibilityState === 'visible') loadAll(); };
      document.addEventListener('visibilitychange', onVis);
      return () => { gen.current++; clearInterval(t); document.removeEventListener('visibilitychange', onVis); };
    }, [loadAll]);

    const month = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 7);
    const rows = (k) => (bag && Array.isArray(bag[k]) ? bag[k] : []);
    const miss = (k) => !bag || bag[k] == null;

    const info = rows('info').map((r) => ({
      marks: ylBits(r['AI 처리상태']),
      title: ylPlain(r['주제']) || '(제목 없음)',
      no: ylNum(r['번호']),
      done: ylYes(r['완료']),
      url: r.url || '',
    })).filter((r) => r.marks.length && !r.marks.includes('저장완료'))
      .sort((a, b) => Number(a.done) - Number(b.done) || b.no - a.no || a.title.localeCompare(b.title, 'ko'));
    const hero = info[0];
    const doneN = rows('info').filter((r) => ylYes(r['완료']) && ylDay(r, '완료일').startsWith(month)).length;

    const field = rows('field').filter((r) => YL_STAGES.has(String(r['현재 단계'] || ''))).map((r) => ({
      title: [ylPlain(r['현장명']), ylPlain(r['현장지역'])].filter(Boolean).join(' · ') || '(제목 없음)',
      stage: String(r['현재 단계'] || ''),
      day: ylDay(r, '작업일'),
      url: r.url || '',
    })).sort((a, b) => b.day.localeCompare(a.day));

    const salesRows = rows('sales').filter((r) => ylDay(r, '작업일').startsWith(month));
    const sum = salesRows.reduce((s, r) => s + ylNum(r['매출']), 0);
    const days = new Set(salesRows.map((r) => ylDay(r, '작업일')).filter(Boolean)).size;
    const tax = salesRows.filter((r) => ylYes(r['세금계산서'])).reduce((s, r) => s + ylNum(r['매출']) * 0.1, 0);
    const naverRows = salesRows.filter((r) => ylBits(r['유입']).includes('네이버'));
    const naverSum = naverRows.reduce((s, r) => s + ylNum(r['매출']), 0);
    const monthNote = Number(month.slice(0, 4)) + '년 ' + Number(month.slice(5, 7)) + '월';

    const todos = rows('todo')
      .filter((r) => !ylYes(r['완료']) && ylPlain(r['메모']))
      .map((r) => ({
        title: ylPlain(r['메모']),
        body: ylPlain(r['내용']),
        stamp: String(r['작성일'] || r['date:작성일:start'] || r.createdTime || ''),
        url: r.url || '',
      }))
      .sort((a, b) => b.stamp.localeCompare(a.stamp));

    const allPlans = rows('plan').map((r) => ({
      raw: r,
      title: ylPlain(r['항목']),
      day: ylDay(r, '날짜'),
      due: ylDay(r, '마감일') || ylDay(r, '최종날짜'),
      status: String(r['상태'] || '').trim(),
      done: ylPlanDone(r),
      url: r.url || '',
    })).filter((r) => !ylBlankTitle(r.title));

    const scheduledPlans = allPlans
      .filter((r) => !r.done && r.status !== '보류')
      .sort((a, b) => (a.day || '9999-99-99').localeCompare(b.day || '9999-99-99') || a.title.localeCompare(b.title, 'ko'));
    const completedPlans = allPlans
      .filter((r) => r.done)
      .sort((a, b) => (b.day || '').localeCompare(a.day || '') || a.title.localeCompare(b.title, 'ko'));

    const jump = (id) => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const addField = async () => {
      if (fieldBusy) return;
      const win = window.open('', '_blank', 'noopener');
      setFieldBusy(true); setFieldErr('');
      try {
        const p = await ylPostOffice('ylfield/add', {});
        if (p.url && win) win.location.href = p.url;
        else if (win) win.close();
        loadKey('field');
      } catch (e) {
        if (win) win.close();
        setFieldErr(ylFail(e));
      } finally { setFieldBusy(false); }
    };

    const addSales = async () => {
      if (salesBusy) return;
      const win = window.open('', '_blank', 'noopener');
      setSalesBusy(true); setSalesErr('');
      try {
        const p = await ylPostOffice('ylsales/add', {});
        if (p.url && win) win.location.href = p.url;
        else if (win) win.close();
        loadKey('sales');
      } catch (e) {
        if (win) win.close();
        setSalesErr(ylFail(e));
      } finally { setSalesBusy(false); }
    };

    const addTodo = async (e) => {
      if (e) e.preventDefault();
      const t = todoText.replace(/\r\n?/g, '\n').trim();
      if (!t || todoBusy) return;
      setTodoBusy('add'); setTodoErr('');
      try {
        const p = await ylPostOffice('yltodo/add', { text: t });
        setTodoText('');
        if (p.row) setBag((b) => ({ ...(b || {}), todo: [p.row, ...((b && b.todo) || [])] }));
        loadKey('todo');
      } catch (err) { setTodoErr(ylFail(err)); }
      finally { setTodoBusy(''); }
    };

    const actTodo = async (act, row) => {
      if (todoBusy || !row.url) return;
      setTodoBusy(act + ':' + row.url); setTodoErr('');
      try {
        await ylPostOffice('yltodo/' + act, { id: row.url });
        setTodoPick('');
        setBag((b) => ({ ...(b || {}), todo: ((b && b.todo) || []).filter((x) => x.url !== row.url) }));
        loadKey('todo');
      } catch (err) { setTodoErr(ylFail(err)); }
      finally { setTodoBusy(''); }
    };

    const addPlan = async (e) => {
      if (e) e.preventDefault();
      const title = planTitle.replace(/\s+/g, ' ').trim();
      if (!title || !planDate || planBusy) return;
      setPlanBusy('add'); setPlanErr('');
      try {
        const p = await ylPostOffice('ylplan/add', { title, date: planDate });
        setPlanTitle('');
        const created = p.row || { url: p.url, '항목': title, 'date:날짜:start': planDate, '상태': '예정' };
        setBag((b) => ({
          ...(b || {}),
          plan: [...((b && b.plan) || []).filter((x) => x.url !== created.url), created],
        }));
        loadKey('plan');
      } catch (err) { setPlanErr('일정을 등록하지 못했어요. ' + ylFail(err)); }
      finally { setPlanBusy(''); }
    };

    const togglePlanDone = async (item, toDone) => {
      if (planBusy || !item.url) return;
      const act = toDone ? 'done' : 'undo';
      setPlanBusy(act + ':' + item.url);
      setPlanErr(''); setPlanDoneErr('');
      const prevRows = (bag && bag.plan) || [];
      setBag((b) => ({
        ...(b || {}),
        plan: ((b && b.plan) || []).map((x) => (x.url === item.url ? { ...x, '상태': toDone ? '완료' : '예정' } : x)),
      }));
      try {
        await ylPostOffice('ylplan/' + act, { id: item.url });
        loadKey('plan');
      } catch (err) {
        setBag((b) => ({ ...(b || {}), plan: prevRows }));
        const msg = (toDone ? '일정을 완료로 바꾸지 못했어요. ' : '일정을 예정으로 되돌리지 못했어요. ') + ylFail(err);
        if (toDone) setPlanErr(msg); else setPlanDoneErr(msg);
      } finally { setPlanBusy(''); }
    };

    const deletePlan = async (item, fromDone) => {
      if (planBusy || !item.url) return;
      setPlanBusy('del:' + item.url);
      setPlanErr(''); setPlanDoneErr('');
      const prevRows = (bag && bag.plan) || [];
      setBag((b) => ({ ...(b || {}), plan: ((b && b.plan) || []).filter((x) => x.url !== item.url) }));
      try {
        await ylPostOffice('ylplan/delete', { id: item.url });
        loadKey('plan');
      } catch (err) {
        setBag((b) => ({ ...(b || {}), plan: prevRows }));
        const msg = '일정을 지우지 못했어요. ' + ylFail(err);
        if (fromDone) setPlanDoneErr(msg); else setPlanErr(msg);
      } finally { setPlanBusy(''); }
    };

    const waitText = (k, emptyText) => {
      if (errs[k] && miss(k)) return errs[k];
      if (miss(k)) return '불러오는 중…';
      return emptyText;
    };

    return (
      <div className="yl-studio" style={style}>
        <header className="yl-head">
          <p className="yl-today">{ylTodayLabel()}</p>
          <h1>대표님 <span className="yl-hl">업무</span></h1>
          <p className="yl-head-sub">제작 중 콘텐츠</p>
          {hero && (hero.url
            ? <a className="yl-head-line" href={hero.url} target="_blank" rel="noreferrer"><span className="yl-tri">▶</span><span>{(hero.done ? '완료' : hero.marks.join(' · ')) + ' ' + hero.title}</span></a>
            : <p className="yl-head-line"><span className="yl-tri">▶</span><span>{(hero.done ? '완료' : hero.marks.join(' · ')) + ' ' + hero.title}</span></p>)}
        </header>

        <div className="yl-stats">
          {[
            ['work', '진행중', bag && !miss('info') ? info.filter((r) => !r.done).length : '—', '제작 중 콘텐츠', 'WORKING', 'yl-info'],
            ['done', '완료', bag && !miss('info') ? doneN : '—', '이번 달 완료', 'DONE', 'yl-info'],
            ['todo', 'TO DO', bag && !miss('todo') ? todos.length : '—', '남은 할 일', 'TO DO', 'yl-todo'],
            ['plan', '일정', bag && !miss('plan') ? scheduledPlans.length : '—', '예정 일정', 'PLAN', 'yl-plan'],
          ].map(([tone, name, value, desc, en, id]) => (
            <button key={tone} type="button" className={'yl-stat is-' + tone} onClick={() => jump(id)}>
              <span className="yl-stat-name">{name}</span>
              <strong>{value}</strong>
              <span className="yl-stat-desc">{desc}</span>
              <span className="yl-stat-en">{en}</span>
            </button>
          ))}
        </div>

        <div className="notion-boards">
          <section className="win nb-win" id="yl-field">
            <div className="win-bar"><span>🚧 field.log</span><span className="window-controls">—　▢　✕</span></div>
            <div className="win-body">
              <p className="eyebrow">IN PROGRESS</p>
              <h2><a href={YL_DB.field[2]} target="_blank" rel="noreferrer">진행 중 현장</a></h2>
              <p className="nb-note">작업정보 블로그</p>
              <button type="button" className="yl-new-task" disabled={fieldBusy} onClick={addField}>{fieldBusy ? '새 작업 만드는 중…' : '＋ 새 작업 올리기'}</button>
              {fieldErr && <p className="yl-fail">{fieldErr}</p>}
              {waitText('field', field.length ? '' : '진행 중인 현장이 없어요.') && <p className="flow-empty">{waitText('field', field.length ? '' : '진행 중인 현장이 없어요.')}</p>}
              {!!field.length && (
                <ul className="nb-list nb-scroll">
                  {field.map((r) => (
                    <li key={r.url || r.title} className="nb-item">
                      <YlMark text={r.stage} sample="임시저장" />
                      {r.url ? <a className="nb-title" href={r.url} target="_blank" rel="noreferrer">{r.title}</a> : <span className="nb-title">{r.title}</span>}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <section className="win nb-win" id="yl-info">
            <div className="win-bar"><span>📘 info.log</span><span className="window-controls">—　▢　✕</span></div>
            <div className="win-body">
              <p className="eyebrow">IN PROGRESS</p>
              <h2><a href={YL_DB.info[2]} target="_blank" rel="noreferrer">제작 중 콘텐츠</a></h2>
              <p className="nb-note">정보성 블로그</p>
              {waitText('info', info.length ? '' : '제작 중인 콘텐츠가 없어요.') && <p className="flow-empty">{waitText('info', info.length ? '' : '제작 중인 콘텐츠가 없어요.')}</p>}
              {!!info.length && (
                <ul className="nb-list nb-scroll">
                  {info.map((r) => (
                    <li key={r.url || r.title} className={'nb-item' + (r.done ? ' is-done' : '')}>
                      <YlMark text={r.done ? '완료' : r.marks.join(' · ')} sample="원고완료" />
                      {r.url ? <a className="nb-title" href={r.url} target="_blank" rel="noreferrer">{r.title}</a> : <span className="nb-title">{r.title}</span>}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <section className="win nb-win" id="yl-sales">
            <div className="win-bar"><span>💰 month.sum</span><span className="window-controls">—　▢　✕</span></div>
            <div className="win-body">
              <div className="yl-sales">
                <div className="yl-card-copy">
                  <p className="eyebrow">THIS MONTH</p>
                  <h2><a href={YL_DB.sales[2]} target="_blank" rel="noreferrer">이번 달 합계</a></h2>
                  <p className="nb-note">{monthNote}</p>
                </div>
                <button type="button" className="yl-add-sales" disabled={salesBusy} onClick={addSales}>{salesBusy ? '여는 중…' : '＋ 매출 추가'}</button>
                {salesErr && <p className="yl-fail">{salesErr}</p>}
                {waitText('sales', '') && <p className="flow-empty">{waitText('sales', '')}</p>}
                {bag && !miss('sales') && (
                  <div className="yl-sales-grid">
                    <a className="yl-sales-tile" href={YL_DB.sales[2]} target="_blank" rel="noreferrer"><span className="yl-sales-name">매출</span><b>{ylWon(sum)}</b></a>
                    <a className="yl-sales-tile" href={YL_DB.sales[2]} target="_blank" rel="noreferrer"><span className="yl-sales-name">작업일</span><b>{days}일</b></a>
                    <a className="yl-sales-tile" href={YL_TAX} target="_blank" rel="noreferrer"><span className="yl-sales-name">세금계산서</span><b>{ylWon(tax)}</b></a>
                    <a className="yl-sales-tile" href={YL_NAVER} target="_blank" rel="noreferrer"><span className="yl-sales-name">네이버 <span>{naverRows.length}건</span></span><b>{ylWon(naverSum)}</b></a>
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="win nb-win" id="yl-todo">
            <div className="win-bar"><span>📝 todo.log</span><span className="window-controls">—　▢　✕</span></div>
            <div className="win-body">
              <p className="eyebrow">TO DO</p>
              <h2><a href={YL_DB.todo[2]} target="_blank" rel="noreferrer">TO DO</a></h2>
              <form className="yl-memo-form" onSubmit={addTodo}>
                <textarea className="yl-memo-input" rows={1} value={todoText} maxLength={2000} placeholder="할 일 적기 (Enter = 줄바꿈)" aria-label="할 일 적기"
                  onChange={(e) => setTodoText(e.target.value)} />
                <button type="submit" className="yl-memo-add" disabled={todoBusy === 'add' || !todoText.trim()}>{todoBusy === 'add' ? '…' : '추가'}</button>
              </form>
              {todoErr && <p className="yl-fail">{todoErr}</p>}
              {waitText('todo', todos.length ? '' : '할 일이 없어요. 위 칸에 적고 추가를 누르세요.') && <p className="flow-empty">{waitText('todo', todos.length ? '' : '할 일이 없어요. 위 칸에 적고 추가를 누르세요.')}</p>}
              {!!todos.length && (
                <ul className="nb-list nb-scroll">
                  {todos.map((r) => {
                    const picked = todoPick === r.url;
                    return (
                      <li key={r.url || r.title} className={'nb-item yl-memo-line' + (picked ? ' is-picked' : '')}>
                        <button type="button" className="yl-check" disabled={!!todoBusy} aria-label={picked ? '선택 취소' : '완료 또는 지우기'} onClick={() => setTodoPick(picked ? '' : r.url)}>{picked ? '✓' : ''}</button>
                        <div className="yl-memo-copy">
                          {r.url ? <a className="nb-title" href={r.url} target="_blank" rel="noreferrer">{r.title}</a> : <span className="nb-title">{r.title}</span>}
                          {r.body && <span className="yl-memo-body">{r.body}</span>}
                        </div>
                        {picked && (
                          <span className="yl-choice">
                            <button type="button" className="is-finish" disabled={!!todoBusy} onClick={() => actTodo('done', r)}>{todoBusy.startsWith('done:') ? '…' : '완료'}</button>
                            <button type="button" disabled={!!todoBusy} onClick={() => actTodo('delete', r)}>{todoBusy.startsWith('delete:') ? '…' : '지우기'}</button>
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>

          <section className="win nb-win" id="yl-plan">
            <div className="win-bar"><span>📅 plan</span><span className="window-controls">—　▢　✕</span></div>
            <div className="win-body">
              <p className="eyebrow">SCHEDULED</p>
              <h2>
                <a href={YL_DB.plan[2]} target="_blank" rel="noreferrer">예정 일정</a>
                {bag && !miss('plan') && <span className="yl-count-pill">{scheduledPlans.length}</span>}
              </h2>
              <form className="yl-plan-form" onSubmit={addPlan}>
                <input className="yl-plan-input" value={planTitle} maxLength={2000} placeholder="예정 일정 입력" aria-label="예정 일정 입력"
                  onChange={(e) => setPlanTitle(e.target.value)} />
                <input className="yl-plan-input" type="date" value={planDate} aria-label="일정 날짜"
                  onChange={(e) => setPlanDate(e.target.value)} />
                <button type="submit" className="yl-memo-add" disabled={planBusy === 'add' || !planTitle.trim() || !planDate}>
                  {planBusy === 'add' ? '등록 중…' : '＋ 일정 등록'}
                </button>
              </form>
              {planErr && <p className="yl-fail">{planErr}</p>}
              {waitText('plan', scheduledPlans.length ? '' : '예정된 일정이 없어요.') && <p className="flow-empty">{waitText('plan', scheduledPlans.length ? '' : '예정된 일정이 없어요.')}</p>}
              {!!scheduledPlans.length && (
                <ul className="nb-list nb-scroll">
                  {scheduledPlans.map((r) => (
                    <li key={r.url || r.title} className="nb-item yl-plan-line">
                      <button type="button" className="yl-check" disabled={!!planBusy} title="완료 처리" aria-label={r.title + ' 완료 처리'} onClick={() => togglePlanDone(r, true)} />
                      <span className="nb-day"><span className="nb-day-text">{ylSlash(r.day) || '—'}</span></span>
                      {r.url ? <a className="nb-title" href={r.url} target="_blank" rel="noreferrer">{r.title}</a> : <span className="nb-title">{r.title}</span>}
                      {r.due && <span className="nb-due">· {ylSlash(r.due)}</span>}
                      <button type="button" className="yl-del-btn" disabled={!!planBusy} title="일정 지우기" aria-label={r.title + ' 삭제'} onClick={() => deletePlan(r, false)}>✕</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <section className="win nb-win" id="yl-plan-done">
            <div className="win-bar"><span>✅ plan.done</span><span className="window-controls">—　▢　✕</span></div>
            <div className="win-body">
              <p className="eyebrow">COMPLETED</p>
              <h2>
                <a href={YL_DB.plan[2]} target="_blank" rel="noreferrer">완료 일정</a>
                {bag && !miss('plan') && <span className="yl-count-pill is-done">{completedPlans.length}</span>}
              </h2>
              {planDoneErr && <p className="yl-fail">{planDoneErr}</p>}
              {waitText('plan', completedPlans.length ? '' : '완료된 일정이 아직 없어요.') && <p className="flow-empty">{waitText('plan', completedPlans.length ? '' : '완료된 일정이 아직 없어요.')}</p>}
              {!!completedPlans.length && (
                <ul className="nb-list nb-scroll">
                  {completedPlans.map((r) => (
                    <li key={r.url || r.title} className="nb-item yl-plan-line is-done">
                      <button type="button" className="yl-check is-checked" disabled={!!planBusy} title="예정 일정으로 되돌리기" aria-label={r.title + ' 완료 해제'} onClick={() => togglePlanDone(r, false)}>✓</button>
                      <span className="nb-day"><span className="nb-day-text">{ylSlash(r.day) || '—'}</span></span>
                      {r.url ? <a className="nb-title" href={r.url} target="_blank" rel="noreferrer">{r.title}</a> : <span className="nb-title">{r.title}</span>}
                      {r.due && <span className="nb-due">· {ylSlash(r.due)}</span>}
                      <button type="button" className="yl-del-btn" disabled={!!planBusy} title="일정 지우기" aria-label={r.title + ' 삭제'} onClick={() => deletePlan(r, true)}>✕</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      </div>
    );
  }

  window.YlStudioBoard = YlStudioBoard;
})();
