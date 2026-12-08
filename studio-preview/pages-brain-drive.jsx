// 세컨드 브레인 상세·공통 열람창에서 사용하는 Drive 미리보기 및 관리.
const driveApi = (action, id, query = {}) => '/api/brain/drive/' + action + '?' +
  new URLSearchParams({ ...(id ? { id } : {}), ...query });

async function driveRead(action, id, signal, query) {
  const r = await fetch(driveApi(action, id, query), { signal, cache: 'no-store' });
  const body = await r.json();
  if (!r.ok) throw Object.assign(new Error(body.error || 'drive_unavailable'), { status: r.status });
  return body;
}

const driveStateLabels = {
  unconfigured: '연결 미설정',
  denied: '권한 없음',
  expired: '연결 만료(대표 재승인 필요)',
  error: '연결 상태를 확인하지 못했어요.',
};

function DriveStateNote({ state }) {
  return driveStateLabels[state] ? <span className="sb-warn" role="status">Drive {driveStateLabels[state]}</span> : null;
}

const driveChunkSize = 8 * 1024 * 1024;

async function driveUploadRequest(action, id, query, options) {
  const r = await fetch(driveApi(action, id, query), options);
  const result = await r.json();
  if (!r.ok) throw new Error(result.error || 'drive_unavailable');
  return result;
}

function DriveSync({ syncKey, onChanged }) {
  const [busy, setBusy] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [message, setMessage] = useState('');
  const active = useRef(null);
  const token = useRef(null);
  useEffect(() => {
    try { token.current = localStorage.getItem('dj.brain.drive.changes.' + syncKey); } catch { /* 저장소를 사용할 수 없는 브라우저 */ }
    return () => active.current?.abort();
  }, [syncKey]);
  const sync = async () => {
    if (active.current) return;
    const ac = new AbortController();
    active.current = ac;
    setBusy(true); setMessage('');
    const current = token.current;
    try {
      let page;
      try {
        page = await driveRead('changes', null, ac.signal, current ? { token: current } : {});
      } catch (e) {
        if (!current || ![400, 410].includes(e.status)) throw e;
        page = await driveRead('changes', null, ac.signal);
      }
      if (ac.signal.aborted) return;
      const next = page.nextPageToken || page.newStartPageToken || page.startPageToken;
      if (!next) throw new Error('drive_unavailable');
      token.current = next;
      try { localStorage.setItem('dj.brain.drive.changes.' + syncKey, next); } catch { /* 현재 화면에서 계속 사용할 수 있다. */ }
      setWaiting(!!page.nextPageToken);
      setMessage(page.startPageToken ? 'Drive 변경 확인 위치를 저장했어요.' : `Drive 변경 ${page.items.length}건을 확인했어요.`);
      if (current) await onChanged();
    } catch (e) {
      if (!ac.signal.aborted) setMessage(driveMessage(e));
    } finally {
      if (active.current === ac) active.current = null;
      if (!ac.signal.aborted) setBusy(false);
    }
  };
  return <><button className="sb-mode" type="button" disabled={busy} onClick={sync}>{waiting ? 'Drive 변경 이어 확인' : 'Drive 변경 확인'}</button>
    {message && <span role="status" className="sb-muted">{message}</span>}</>;
}

function DrivePreview({ item }) {
  if (!item.preview) return <p className="dj-muted">미리보기를 지원하지 않아요. 원본을 열어 주세요.</p>;
  const { url, type } = item.preview;
  if (type.startsWith('image/')) return <img className="dj-doc__img" src={url} alt={item.title} loading="lazy" />;
  if (type.startsWith('video/')) return <video className="dj-doc__img" src={url} controls preload="metadata" />;
  return <iframe className="dj-doc__img" height="300" width="100%" src={url} title={item.title} />;
}

function DrivePane({ id, actions = false, folders = [], onChanged, reloadKey }) {
  const [item, setItem] = useState(null);
  const [form, setForm] = useState(null);
  const [input, setInput] = useState({});
  const [history, setHistory] = useState(null);
  const [message, setMessage] = useState('');
  const [progress, setProgress] = useState(null);
  const [resume, setResume] = useState(null);
  const pending = useRef(null);
  const request = useRef(null);
  useEffect(() => {
    const ac = new AbortController();
    setItem(null); setForm(null); setInput({}); setHistory(null); setMessage(''); setProgress(null); setResume(null);
    driveRead('item', id, ac.signal).then(setItem, (e) => { if (e.name !== 'AbortError') setMessage(driveMessage(e)); });
    return () => { ac.abort(); request.current?.abort(); const write = pending.current; pending.current = null; write?.abort(); };
  }, [id, reloadKey]);
  if (!item) return <p className="dj-muted" role="status">{message || 'Drive 파일을 불러오는 중…'}</p>;

  const labels = { mkdir: '폴더 생성', upload: '업로드', copy: '복사', rename: '이름 수정', move: '이동',
    candidate: item.candidate ? '삭제 후보 해제' : '삭제 후보 등록', trash: '승인된 휴지통 이동', docs: '문서 작업본 편집', sheets: '시트 작업본 편집' };
  const choices = folders.filter((folder) => form !== 'move' || item.moveTargets.includes(folder.sourceId));
  const begin = async (action) => {
    request.current?.abort();
    const ac = new AbortController();
    request.current = ac;
    setMessage(''); setInput({ operation: crypto.randomUUID() });
    setForm(action); setResume(null);
    if (action === 'docs' || action === 'sheets') {
      try {
        const edit = await driveRead('edit', id, ac.signal);
        if (ac.signal.aborted) return;
        setInput((old) => ({ ...old, ...edit }));
      } catch (e) { if (!ac.signal.aborted) setMessage(driveMessage(e)); }
    }
  };
  const cellRange = input.sheet && input.cell ? "'" + input.sheet.replace(/'/g, "''") + "'!" + input.cell.toUpperCase() : '';
  const readCell = async () => {
    const range = cellRange;
    const signal = request.current?.signal;
    try {
      const current = await driveRead('edit', id, signal, { range });
      if (signal?.aborted) return;
      setInput((old) => ({ ...old, checkedRange: range, expected: current.value, value: String(current.value), version: current.version }));
    } catch (e) { if (!signal?.aborted) setMessage(driveMessage(e)); }
  };
  const saved = (next) => {
    // 새로 만든 항목(업로드·폴더 생성·복사)은 목록에만 넣고, 지금 보던 폴더·파일 화면은 그대로 둔다.
    if (!['upload', 'mkdir', 'copy'].includes(form)) setItem(next);
    setForm(null); setResume(null); setHistory(null); setMessage('Drive 저장을 확인했어요.'); onChanged?.();
  };
  const resumable = async (file) => {
    const ac = new AbortController();
    pending.current = ac;
    const mimeType = file.type || ({ mov: 'video/quicktime', mp4: 'video/mp4', webm: 'video/webm' })[file.name.split('.').at(-1).toLowerCase()] || 'application/octet-stream';
    let handle = resume?.handle;
    let offset = resume?.nextOffset || 0;
    setMessage('');
    setProgress(Math.floor(offset * 100 / file.size));
    try {
      const signal = () => AbortSignal.any([ac.signal, AbortSignal.timeout(30000)]);
      const send = (range, bytes) => driveUploadRequest('upload-chunk', null, { h: handle }, {
        method: 'PUT', headers: { 'Content-Range': range }, body: bytes, signal: signal(),
      });
      let result;
      if (handle) {
        result = await send('bytes */' + file.size);
      } else {
        result = await driveUploadRequest('upload-start', id, {}, {
          method: 'POST', signal: signal(),
          headers: { 'Content-Type': 'application/json', 'x-sb-operation': input.operation },
          body: JSON.stringify({ id, version: item.version, name: file.name, size: file.size, mimeType }),
        });
        handle = result.handle;
      }
      while (pending.current === ac && !ac.signal.aborted) {
        if (result.item) { saved(result.item); return; }
        const next = result.nextOffset;
        if (!handle || !Number.isSafeInteger(next) || next < 0 || next >= file.size) throw new Error('drive_uncertain');
        offset = next;
        setResume({ handle, nextOffset: offset });
        setProgress(Math.floor(offset * 100 / file.size));
        const end = Math.min(file.size, offset + driveChunkSize);
        result = await send(`bytes ${offset}-${end - 1}/${file.size}`, file.slice(offset, end));
        if (!result.item && result.nextOffset <= offset) throw new Error('drive_uncertain');
      }
    } catch (e) {
      if (pending.current !== ac) return;
      if (e.message === 'drive_upload_expired') setResume(null);
      setMessage(handle && e.message !== 'drive_upload_expired' && (ac.signal.aborted || ['TypeError', 'TimeoutError'].includes(e.name) || e.message === 'drive_uncertain')
        ? '전송이 중단됐어요. 이어하기를 누르면 확인된 위치부터 계속 올려요.' : driveMessage(e));
    } finally {
      if (pending.current === ac) { pending.current = null; setProgress(null); }
    }
  };
  const submit = (event) => {
    event.preventDefault();
    if (pending.current) return;
    if (['trash', 'move', 'docs', 'sheets'].includes(form) && !window.confirm(labels[form] + '을 실행할까요?')) return;
    if (form === 'upload' && input.file.size > driveChunkSize) { resumable(input.file); return; }
    const xhr = new XMLHttpRequest();
    pending.current = xhr;
    setProgress(0);
    const upload = form === 'upload';
    const payload = { id, version: input.version || item.version, name: upload ? input.file.name : input.name,
      destination: input.destination, find: input.find, value: input.value ?? '', revision: input.revision,
      range: cellRange, expected: input.expected,
      enabled: !item.candidate };
    xhr.open('POST', driveApi(form, id, upload ? { name: payload.name, version: payload.version } : {}));
    xhr.setRequestHeader('x-sb-operation', input.operation);
    xhr.setRequestHeader('Content-Type', upload ? input.file.type || 'application/octet-stream' : 'application/json');
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) setProgress(Math.round(e.loaded / e.total * 100)); };
    xhr.onloadend = () => {
      if (pending.current !== xhr) return;
      pending.current = null; setProgress(null);
      let result = {};
      try { result = JSON.parse(xhr.responseText); } catch { /* 취소 또는 네트워크 오류 */ }
      if (xhr.status >= 200 && xhr.status < 300 && result.item) {
        saved(result.item);
      } else {
        setMessage(xhr.status ? driveMessage(new Error(result.error || 'drive_unavailable'))
          : '전송이 중단됐어요. 다시 시도하면 같은 저장 요청을 확인해요.');
      }
    };
    xhr.send(upload ? input.file : JSON.stringify(payload));
  };
  const edit = form === 'docs' || form === 'sheets';
  return (
    <div>
      {!item.folder && <DrivePreview item={item} />}
      <div className={actions ? 'sb-actions' : 'dj-row'}>
        {item.download.map((d) => <a key={d.format} className="dj-doc__open" href={d.url}>{d.format} 다운로드</a>)}
        {!actions && <a className="dj-doc__open" href={item.url} target="_blank" rel="noopener noreferrer">Drive 원본 열기</a>}
        {!item.folder && <button type="button" onClick={async () => {
          try { setHistory(await driveRead('revisions', id, undefined, history?.nextPageToken ? { cursor: history.nextPageToken } : {})); }
          catch (e) { setMessage(driveMessage(e)); }
        }}>{history?.nextPageToken ? '이전 버전 더 보기' : '버전 기록'}</button>}
      </div>
      {item.sourceVersion && <p className="dj-muted">복사 원본 버전 {item.sourceVersion}</p>}
      {item.candidate && <p className="dj-muted">삭제 후보</p>}
      {history && <ul>{history.revisions?.map((revision) => <li key={revision.id}>{revision.id} · {revision.modifiedTime || ''}</li>)}</ul>}
      {actions && !item.trashed && <div className="sb-actions">
        {[...item.actions, ...(item.moveTargets.length ? ['move'] : [])].map((action) =>
          <button key={action} type="button" className="sb-mode" disabled={progress !== null} onClick={() => begin(action)}>{labels[action]}</button>)}
      </div>}
      {form && <form onSubmit={submit}>
        {['mkdir', 'copy', 'rename'].includes(form) && <label>이름 <input required className="dj-input" maxLength="200" value={input.name || ''} onChange={(e) => setInput({ ...input, name: e.target.value })} /></label>}
        {['copy', 'move'].includes(form) && <label>대상 폴더 <select required value={input.destination || ''} onChange={(e) => setInput({ ...input, destination: e.target.value })}>
          <option value="">폴더 선택</option>{choices.map((f) => <option key={f.id} value={f.sourceId}>{f.path}</option>)}</select></label>}
        {form === 'upload' && <label>파일 <input required type="file" disabled={progress !== null} onChange={(e) => {
          setResume(null); setMessage('');
          setInput({ ...input, file: e.target.files[0], operation: crypto.randomUUID() });
        }} /></label>}
        {form === 'docs' && <p className="dj-muted">문구를 일괄 치환해요. 다른 편집으로 문서 버전이 달라지면 저장을 막아요(409).</p>}
        {form === 'sheets' && <p className="dj-muted">셀 하나를 저장해요. 확인한 셀 값이 달라지면 저장을 막아요(409).</p>}
        {form === 'docs' && <label>바꿀 문구 <input required value={input.find || ''} onChange={(e) => setInput({ ...input, find: e.target.value })} /></label>}
        {form === 'sheets' && <><label>시트 <select required value={input.sheet || ''} onChange={(e) => setInput({ ...input, sheet: e.target.value })}>
          <option value="">시트 선택</option>{input.sheets?.map((title) => <option key={title}>{title}</option>)}</select></label>
          <label>셀 <input required placeholder="A1" value={input.cell || ''} onChange={(e) => setInput({ ...input, cell: e.target.value })} /></label>
          <button type="button" disabled={!cellRange || progress !== null} onClick={readCell}>현재 셀 불러오기</button></>}
        {edit && <label>저장할 텍스트 <textarea value={input.value || ''} onChange={(e) => setInput({ ...input, value: e.target.value })} /></label>}
        <button type="submit" disabled={progress !== null || (form === 'upload' && !input.file?.size) || (edit && !input.kind) || (form === 'sheets' && (!cellRange || input.checkedRange !== cellRange))}>{resume ? '이어하기' : '확인'}</button>
        <button type="button" onClick={() => {
          if (pending.current) pending.current.abort(); else { request.current?.abort(); setResume(null); setForm(null); }
        }}>{progress !== null && form === 'upload' ? '전송 중지' : '취소'}</button>
        {progress !== null && <><progress value={progress} max="100" aria-label="전송 진행률" /> <span>{progress}%</span></>}
      </form>}
      {message && <p className="dj-muted" role="status">{message}</p>}
    </div>
  );
}

function driveMessage(e) {
  const labels = {
    drive_changed: '다른 변경이 있어요. 파일을 다시 불러온 뒤 시도해 주세요.',
    drive_duplicate_name: '같은 이름의 파일이 이미 있어요.',
    drive_action_denied: '이 작업은 현재 권한으로 할 수 없어요.',
    drive_google_429: 'Drive 요청이 많아요. 잠시 후 다시 시도해 주세요.',
    drive_no_edit: '저장할 변경을 찾지 못했어요.',
    drive_quota: 'Drive 저장 공간이 부족해요.',
    drive_too_large: '파일 크기 한도를 초과했어요.',
    drive_uncertain: '저장 응답이 끊겼어요. 같은 요청으로 다시 시도할 수 있어요.',
    drive_upload_unconfigured: '대용량 업로드 연결이 미설정이에요.',
    drive_upload_expired: '업로드 세션이 만료됐어요. 확인을 눌러 다시 시작해 주세요.',
    drive_expired: driveStateLabels.expired,
    drive_denied: driveStateLabels.denied,
    drive_google_401: driveStateLabels.denied,
    drive_google_403: driveStateLabels.denied,
    drive_outside_scope: '현재 업무 폴더에서 이 파일을 열 수 없어요.',
  };
  return labels[e.message] || 'Drive 작업을 확인하지 못했어요. 다시 불러와 상태를 확인해 주세요.';
}

function DriveTrash({ onChanged }) {
  const [items, setItems] = useState(null);
  const [message, setMessage] = useState('');
  const open = async () => {
    try { setItems((await driveRead('trash-list')).items); }
    catch (e) { setMessage(driveMessage(e)); }
  };
  const restore = async (item) => {
    if (!window.confirm('승인된 파일을 복구할까요?')) return;
    const r = await fetch(driveApi('restore', item.id), {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-sb-operation': crypto.randomUUID() },
      body: JSON.stringify({ id: item.id, version: item.version }),
    }).catch(() => null);
    if (r?.ok) { setMessage('복구됐어요.'); await open(); onChanged(); }
    else setMessage('복구를 확인하지 못했어요. 새로고침 후 상태를 확인해 주세요.');
  };
  return <>{items === null && <button className="sb-mode" type="button" onClick={open}>복구 승인 항목</button>}
    {items?.length === 0 && <p className="sb-muted">복구 승인 항목이 없어요.</p>}
    {items?.map((item) => <button key={item.id} className="sb-mode" type="button" onClick={() => restore(item)}>{item.title} 복구</button>)}
    {message && <p className="sb-muted" role="status">{message}</p>}</>;
}
