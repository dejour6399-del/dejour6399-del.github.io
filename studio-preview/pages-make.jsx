// ── 제작: 릴스 콘텐츠 분석 / 캐러셀 제작 ──

const SEG_TONE = { hook: 'var(--t-rose)', body: 'var(--t-blue)', cta: 'var(--t-green)' };
const SEG_LABEL = { hook: '후킹', body: '본문', cta: 'CTA' };

function ReelsPage() {
  const { bp, go, toastMsg } = useApp();
  const R = DJ_DATA.REEL;
  const [t, setT] = useState(1.2);
  const [playing, setPlaying] = useState(false);
  const [tab, setTab] = useState('script');
  const [lang, setLang] = useState('both');
  const [pick, setPick] = useState('r01');
  const mobile = bp === 'mobile';
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setT((x) => { const n = x + 0.1; if (n >= R.duration) { setPlaying(false); return R.duration; } return n; }), 100);
    return () => clearInterval(id);
  }, [playing]);
  const curSeg = R.segments.find((s) => t >= s.s && t < s.e) || R.segments[R.segments.length - 1];
  const fmtT = (x) => `0:${String(Math.floor(x)).padStart(2, '0')}`;
  const queue = DJ_DATA.REFS.filter((r) => r.duration > 0).slice(0, 6);

  const player = (
    <div className="dj-card" style={{ padding: 14 }}>
      <Thumb ratio="9/16" tone="dark" style={{ width: '100%', maxWidth: mobile ? 240 : 'none', margin: '0 auto' }}>
        <div style={{ position: 'absolute', left: 12, right: 12, bottom: 44, color: '#fff', fontWeight: 600, fontSize: 14, lineHeight: 1.4, textShadow: '0 1px 3px rgba(0,0,0,.6)', textAlign: 'center' }}>
          {curSeg.ko}
        </div>
        <span className="dj-thumb__label" style={{ top: 10, bottom: 'auto' }}>원본 영상 · {R.account}</span>
        <button onClick={() => setPlaying(!playing)} style={{ position: 'absolute', left: '50%', top: '42%', transform: 'translate(-50%,-50%)', width: 56, height: 56, borderRadius: 28, background: 'rgba(255,255,255,.18)', color: '#fff', display: 'grid', placeItems: 'center', backdropFilter: 'blur(6px)' }} aria-label="재생">
          <Icon n={playing ? 'Pause' : 'Play'} s={22} />
        </button>
        <div style={{ position: 'absolute', left: 12, right: 12, bottom: 14, display: 'flex', alignItems: 'center', gap: 8, color: '#ddd', fontSize: 11 }} className="dj-num">
          <span>{fmtT(t)}</span>
          <div style={{ flex: 1, height: 3, background: 'rgba(255,255,255,.25)', borderRadius: 2 }}><div style={{ width: `${(t / R.duration) * 100}%`, height: '100%', background: '#fff', borderRadius: 2 }} /></div>
          <span>{fmtT(R.duration)}</span>
        </div>
      </Thumb>
      <div className="dj-row" style={{ marginTop: 12, justifyContent: 'space-between' }}>
        <div className="dj-row" style={{ gap: 6 }}><PlatformTag id="ig" full /><span className="dj-muted" style={{ fontSize: 12 }}>· 128만 조회</span></div>
        <IconBtn icon="ExternalLink" s={14} title="원본 링크" />
      </div>
    </div>
  );

  const timeline = (
    <Card title="초 단위 타임라인" sub={`현재 ${t.toFixed(1)}초 · ${SEG_LABEL[curSeg.type]} 구간`}
      actions={!mobile && <div className="dj-row" style={{ gap: 12, fontSize: 12 }}>{Object.keys(SEG_TONE).map((k) => <span key={k} className="dj-row" style={{ gap: 5 }}><i style={{ width: 8, height: 8, borderRadius: 2, background: SEG_TONE[k] }} />{SEG_LABEL[k]}</span>)}</div>}>
      <div style={{ position: 'relative', paddingTop: 4 }}>
        <div style={{ display: 'flex', gap: 2, height: 34, cursor: 'pointer' }}
          onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setT(((e.clientX - r.left) / r.width) * R.duration); }}>
          {R.segments.map((s, i) => (
            <div key={i} title={`${s.s}–${s.e}초 · ${s.scene}`} style={{ flex: s.e - s.s, borderRadius: 5, background: `color-mix(in oklch, ${SEG_TONE[s.type]} ${curSeg === s ? 32 : 14}%, white)`, boxShadow: curSeg === s ? `inset 0 0 0 1.5px ${SEG_TONE[s.type]}` : 'none', display: 'flex', alignItems: 'center', padding: '0 6px', overflow: 'hidden', fontSize: 11, fontWeight: 600, color: SEG_TONE[s.type], whiteSpace: 'nowrap' }}>
              {!mobile && (s.type !== 'body' ? SEG_LABEL[s.type] : `#${i}`)}
            </div>
          ))}
        </div>
        <div style={{ position: 'absolute', top: 0, bottom: 18, left: `${(t / R.duration) * 100}%`, width: 2, background: 'var(--ink)', borderRadius: 1, pointerEvents: 'none', transform: 'translateX(-1px)' }} />
        <div className="dj-num dj-subtle" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, marginTop: 6 }}>
          {[0, 5, 10, 15, 20, 25, 31].map((x) => <span key={x}>{x}s</span>)}
        </div>
      </div>
      <div className="dj-section-title">장면별 이미지</div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${mobile ? 4 : 7}, minmax(0,1fr))`, gap: 8 }}>
        {R.segments.map((s, i) => (
          <button key={i} onClick={() => setT(s.s + 0.01)} style={{ textAlign: 'left' }}>
            <Thumb ratio="9/16" style={{ width: '100%', outline: curSeg === s ? '2px solid var(--accent)' : 'none', outlineOffset: 2 }} label={`${s.s}s`} />
            {!mobile && <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 6, lineHeight: 1.3 }}>{s.scene}</div>}
          </button>
        ))}
      </div>
    </Card>
  );

  const analysis = (
    <Card pad={false}>
      <div style={{ padding: '6px 20px 0' }}>
        <Tabs items={[{ value: 'script', label: '번역 대본' }, { value: 'hook', label: '후킹 분석' }, { value: 'cta', label: 'CTA 분석' }]} value={tab} onChange={setTab} />
      </div>
      <div style={{ padding: mobile ? 16 : 20 }}>
        {tab === 'script' && (
          <>
            <div className="dj-row" style={{ justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap' }}>
              <Seg items={[{ value: 'both', label: '원문+번역' }, { value: 'ko', label: '번역만' }, { value: 'en', label: '원문만' }]} value={lang} onChange={setLang} />
              {!mobile && <Btn kind="ghost" size="sm" icon="Copy" onClick={() => toastMsg('대본을 복사했습니다')}>대본 복사</Btn>}
            </div>
            <div style={{ display: 'grid', gap: 2 }}>
              {R.segments.map((s, i) => (
                <button key={i} onClick={() => setT(s.s + 0.01)} style={{ display: 'grid', gridTemplateColumns: '54px 1fr', gap: 12, padding: '10px 12px', borderRadius: 'var(--r-sm)', textAlign: 'left', background: curSeg === s ? 'var(--surface-2)' : 'transparent', boxShadow: curSeg === s ? 'inset 2px 0 0 var(--accent)' : 'none' }}>
                  <div>
                    <div className="dj-num" style={{ fontSize: 12, fontWeight: 600 }}>{fmtT(s.s)}</div>
                    <div style={{ fontSize: 10.5, fontWeight: 600, color: SEG_TONE[s.type], marginTop: 2 }}>{SEG_LABEL[s.type]}</div>
                  </div>
                  <div>
                    {lang !== 'en' && <div style={{ fontWeight: 500, lineHeight: 1.5 }}>{s.ko}</div>}
                    {lang !== 'ko' && <div className={lang === 'both' ? 'dj-muted' : ''} style={{ fontSize: lang === 'both' ? '0.893em' : '1em', marginTop: lang === 'both' ? 2 : 0 }}>{s.en}</div>}
                  </div>
                </button>
              ))}
            </div>
          </>
        )}
        {tab === 'hook' && (
          <div style={{ display: 'grid', gap: 16 }}>
            <div className="dj-row" style={{ gap: 16, alignItems: 'center' }}>
              <div style={{ width: 76, height: 76, borderRadius: '50%', background: `conic-gradient(var(--accent) ${R.hook.score}%, var(--line-2) 0)`, display: 'grid', placeItems: 'center', flex: 'none' }}>
                <div style={{ width: 62, height: 62, borderRadius: '50%', background: 'var(--surface)', display: 'grid', placeItems: 'center' }}><b className="dj-num" style={{ fontSize: 22 }}>{R.hook.score}</b></div>
              </div>
              <div>
                <div className="dj-muted" style={{ fontSize: 12 }}>후킹 유형 · {R.hook.first}</div>
                <div style={{ fontSize: '1.15em', fontWeight: 700 }}>{R.hook.pattern}</div>
                <div className="dj-muted" style={{ fontSize: 12, marginTop: 2 }}>같은 키워드 상위 10% 수준</div>
              </div>
            </div>
            <div>
              <div className="dj-section-title" style={{ marginTop: 0 }}>잘 작동한 이유</div>
              <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 6 }}>{R.hook.reasons.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
            <div>
              <div className="dj-section-title">드쥬르 버전 후킹 문장 제안</div>
              {['13년 차 원장이 첫 브라질리언 손님께 꼭 하는 말', '왁싱 전날, 이거 하면 두 배로 아파요', '대구에서 왁싱 처음이라면 이것부터 확인하세요'].map((x, i) => (
                <div key={i} className="dj-row" style={{ padding: '10px 12px', borderRadius: 'var(--r-sm)', background: 'var(--surface-2)', marginBottom: 6, justifyContent: 'space-between' }}>
                  <span>{x}</span><IconBtn icon="Copy" s={14} title="복사" onClick={() => toastMsg('복사했습니다')} />
                </div>
              ))}
            </div>
          </div>
        )}
        {tab === 'cta' && (
          <div style={{ display: 'grid', gap: 16 }}>
            <dl className="dj-kv">
              <dt>CTA 유형</dt><dd><b>{R.cta.type}</b></dd>
              <dt>위치</dt><dd className="dj-num">{R.cta.position}</dd>
              <dt>강도</dt><dd className="dj-row"><b className="dj-num">{R.cta.strength}</b><Bar v={R.cta.strength} tone="var(--t-green)" /></dd>
            </dl>
            <div>
              <div className="dj-section-title" style={{ marginTop: 0 }}>분석 메모</div>
              <ul style={{ margin: 0, paddingLeft: 18, display: 'grid', gap: 6 }}>{R.cta.notes.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          </div>
        )}
      </div>
    </Card>
  );

  return (
    <div className="dj-page">
      <PageHead title="릴스 콘텐츠 분석" desc={mobile ? null : R.title + ' · ' + R.account}
        actions={<>
          {!mobile && <Select label="대상" value={pick} options={queue.map((q) => ({ v: q.id, l: q.ko.slice(0, 18) + '…' }))} onChange={setPick} />}
          <Btn kind="primary" icon="GalleryHorizontalEnd" style={mobile ? { flex: 1 } : null} onClick={() => go('carousel')}>캐러셀로 제작</Btn>
        </>} />
      {mobile ? (
        <div className="dj-stackv">{player}{timeline}{analysis}</div>
      ) : bp === 'tablet' ? (
        <div className="dj-stackv">
          <div className="dj-split" style={{ gridTemplateColumns: '240px 1fr' }}>{player}{analysis}</div>
          {timeline}
        </div>
      ) : (
        <div className="dj-split" style={{ gridTemplateColumns: '300px minmax(0,1fr) minmax(0,1.05fr)' }}>
          {player}
          <div className="dj-stackv">{timeline}</div>
          {analysis}
        </div>
      )}
    </div>
  );
}

// ── 캐러셀 제작 ──
function CarouselSlide({ c, size = 'lg', palette }) {
  const big = size === 'lg';
  const cover = c.kind === '표지', cta = c.kind === 'CTA';
  const bg = cover ? 'var(--accent)' : cta ? 'var(--ink)' : '#fbf8f4';
  const fg = cover || cta ? '#fff' : 'var(--ink)';
  return (
    <div style={{ aspectRatio: '4/5', width: '100%', background: bg, color: fg, borderRadius: big ? 12 : 6, padding: big ? '9%' : '10%', display: 'flex', flexDirection: 'column', justifyContent: cover ? 'flex-end' : 'space-between', position: 'relative', overflow: 'hidden', boxShadow: '0 0 0 1px var(--line)', containerType: 'inline-size' }}>
      <div style={{ fontSize: '3.4cqw', opacity: 0.7, fontFamily: 'var(--mono)', position: cover ? 'absolute' : 'static', top: '9%', left: '9%' }}>DEJOUR · {String(c.n).padStart(2, '0')}/07</div>
      {!cover && !cta && <Thumb ratio="16/10" style={{ width: '100%', margin: '6% 0', borderRadius: '2cqw' }} label={big ? '이미지 · 시술 컷' : ''} />}
      <div>
        <div style={{ fontSize: cover ? '8.6cqw' : '7cqw', fontWeight: 700, lineHeight: 1.25, letterSpacing: '-0.03em', whiteSpace: 'pre-line' }}>{c.title}</div>
        <div style={{ fontSize: '4cqw', marginTop: '4%', opacity: cover || cta ? 0.8 : 0.72, lineHeight: 1.55, whiteSpace: 'pre-line' }}>{c.body}</div>
      </div>
    </div>
  );
}

function CarouselPage() {
  const { bp, toastMsg } = useApp();
  const [cards, setCards] = useState(DJ_DATA.CAROUSEL.map((c) => ({ ...c, ok: c.n <= 2 })));
  const [idx, setIdx] = useState(0);
  const [ref, setRef] = useState('r01');
  const [save, setSave] = useState('saved');
  const [step, setStep] = useState(2);
  const mobile = bp === 'mobile';
  const c = cards[idx];
  const upd = (p) => { setCards(cards.map((x, i) => i === idx ? { ...x, ...p } : x)); setSave('dirty'); };
  useEffect(() => { if (save !== 'dirty') return; const t = setTimeout(() => setSave('saving'), 600); return () => clearTimeout(t); }, [cards]);
  useEffect(() => { if (save !== 'saving') return; const t = setTimeout(() => setSave('saved'), 700); return () => clearTimeout(t); }, [save]);
  const okN = cards.filter((x) => x.ok).length;
  const saveLabel = { saved: '저장됨 · 방금', dirty: '변경 사항 있음', saving: '저장 중…' }[save];
  const steps = ['레퍼런스 선택', '구성 생성', '수정 · 검수', '내보내기'];
  const refOptions = DJ_DATA.REFS.filter((r) => ['waiting', 'producing', 'analyzing'].includes(r.status)).slice(0, 5);

  const stepper = (
    <div className="dj-row" style={{ gap: 0, marginBottom: 'var(--gap)', overflowX: 'auto' }}>
      {steps.map((s, i) => (
        <React.Fragment key={s}>
          <button onClick={() => setStep(i)} className="dj-row" style={{ gap: 8, padding: '4px 0', whiteSpace: 'nowrap', color: i <= step ? 'var(--ink)' : 'var(--subtle)', fontWeight: i === step ? 650 : 500 }}>
            <span style={{ width: 22, height: 22, borderRadius: 11, display: 'grid', placeItems: 'center', fontSize: 11, fontWeight: 700, background: i < step ? 'var(--accent)' : i === step ? 'var(--accent-soft)' : 'var(--line-2)', color: i < step ? '#fff' : i === step ? 'var(--accent)' : 'var(--subtle)', boxShadow: i === step ? 'inset 0 0 0 1.5px var(--accent)' : 'none' }}>
              {i < step ? <Icon n="Check" s={12} w={2.5} /> : i + 1}
            </span>
            {(!mobile || i === step) && s}
          </button>
          {i < steps.length - 1 && <span style={{ flex: '1 0 16px', maxWidth: 56, height: 1, background: 'var(--line)', margin: '0 10px' }} />}
        </React.Fragment>
      ))}
    </div>
  );

  const refPanel = (
    <Card title="제작할 레퍼런스" sub="분석이 끝난 콘텐츠에서 선택" pad={false}>
      {refOptions.map((r) => (
        <button key={r.id} onClick={() => { setRef(r.id); toastMsg('레퍼런스를 변경했습니다'); }} className="dj-row" style={{ width: '100%', padding: '10px 16px', gap: 10, textAlign: 'left', background: ref === r.id ? 'var(--accent-soft)' : 'transparent', borderTop: '1px solid var(--line-2)' }}>
          <input type="radio" readOnly checked={ref === r.id} className="dj-check" />
          <Thumb w={30} h={40} />
          <span style={{ flex: 1, minWidth: 0 }}>
            <b style={{ display: 'block', fontWeight: 600, fontSize: '0.929em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.ko}</b>
            <span className="dj-row dj-muted" style={{ fontSize: 11.5, gap: 6 }}><PlatformTag id={r.platform} />{DJ_DATA.fmt(r.views)}</span>
          </span>
        </button>
      ))}
    </Card>
  );

  const preview = (
    <div className="dj-card" style={{ padding: mobile ? 14 : 20 }}>
      <div style={{ width: '100%', maxWidth: mobile ? 'none' : 420, margin: '0 auto', position: 'relative' }}>
        <CarouselSlide c={c} />
        {c.ok && <span style={{ position: 'absolute', top: 12, right: 12 }}><Badge tone="green" dot>검수 완료</Badge></span>}
      </div>
      <div className="dj-row" style={{ justifyContent: 'center', marginTop: 14, gap: 12 }}>
        <IconBtn icon="ChevronLeft" title="이전" onClick={() => setIdx(Math.max(0, idx - 1))} />
        <span className="dj-num" style={{ minWidth: 48, textAlign: 'center' }}>{idx + 1} / {cards.length}</span>
        <IconBtn icon="ChevronRight" title="다음" onClick={() => setIdx(Math.min(cards.length - 1, idx + 1))} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cards.length}, minmax(0, 1fr))`, gap: mobile ? 4 : 8, marginTop: 14 }}>
        {cards.map((x, i) => (
          <button key={x.n} onClick={() => setIdx(i)} style={{ position: 'relative', borderRadius: 7, outline: i === idx ? '2px solid var(--accent)' : 'none', outlineOffset: 2 }}>
            <CarouselSlide c={x} size="sm" />
            {x.ok && <span style={{ position: 'absolute', bottom: -4, right: -4, width: 16, height: 16, borderRadius: 8, background: 'var(--t-green)', color: '#fff', display: 'grid', placeItems: 'center', boxShadow: '0 0 0 2px var(--surface)' }}><Icon n="Check" s={10} w={3} /></span>}
          </button>
        ))}
      </div>
    </div>
  );

  const editor = (
    <Card title={`카드 ${c.n} 편집`} sub={c.kind}
      actions={<span className="dj-row dj-muted" style={{ fontSize: 12, gap: 5 }}><Icon n={save === 'saved' ? 'CloudCheck' : 'Cloud'} s={14} />{saveLabel}</span>}>
      <div style={{ display: 'grid', gap: 14 }}>
        <div><div className="dj-label">제목</div><textarea className="dj-textarea" rows={2} value={c.title} onChange={(e) => upd({ title: e.target.value })} /></div>
        <div><div className="dj-label">본문</div><textarea className="dj-textarea" rows={4} value={c.body} onChange={(e) => upd({ body: e.target.value })} /></div>
        <div className="dj-row" style={{ justifyContent: 'space-between', fontSize: 12 }}>
          <span className="dj-muted">제목 {c.title.length}자 · 본문 {c.body.length}자</span>
          <span style={{ color: c.body.length > 70 ? 'var(--t-rose)' : 'var(--t-green)' }}>{c.body.length > 70 ? '본문이 길어요 (권장 70자)' : '적정 길이'}</span>
        </div>
        <div>
          <div className="dj-label">검수 체크리스트</div>
          {['맞춤법 · 띄어쓰기', '의료법 표현 (치료/완치 등) 없음', '브랜드 톤앤매너 일치', '이미지 저작권 확인'].map((x, i) => (
            <label key={x} className="dj-row" style={{ padding: '7px 0', cursor: 'pointer' }}>
              <input type="checkbox" className="dj-check" defaultChecked={c.ok || i < 2} />{x}
            </label>
          ))}
        </div>
        <div>
          <div className="dj-label">검수 코멘트</div>
          <div style={{ padding: 12, borderRadius: 'var(--r-sm)', background: 'var(--surface-2)', fontSize: '0.929em' }}>
            <div className="dj-row" style={{ gap: 8, marginBottom: 4 }}><span className="dj-avatar dj-avatar--sm">박</span><b>박수정</b><span className="dj-subtle" style={{ fontSize: 11 }}>12분 전</span></div>
            "노더블딥" 용어 첫 등장 시 짧은 설명 추가해주세요.
          </div>
        </div>
      </div>
      <div className="dj-row" style={{ marginTop: 18, gap: 8 }}>
        <Btn kind="outline" icon="Wand2" onClick={() => toastMsg('문장을 다듬었습니다')}>문장 다듬기</Btn>
        <Btn kind={c.ok ? 'soft' : 'primary'} icon={c.ok ? 'Undo2' : 'Check'} style={{ flex: 1 }} onClick={() => { upd({ ok: !c.ok }); if (!c.ok && idx < cards.length - 1) setTimeout(() => setIdx(idx + 1), 250); }}>{c.ok ? '검수 취소' : '검수 완료 · 다음'}</Btn>
      </div>
    </Card>
  );

  return (
    <div className="dj-page">
      <PageHead title="캐러셀 제작" desc={mobile ? null : '첫 브라질리언 전, 아무도 말해주지 않는 5가지 · 7장'}
        actions={<>
          {!mobile && <span className="dj-row dj-muted" style={{ fontSize: 13, marginRight: 4 }}>검수 <b className="dj-num" style={{ color: 'var(--ink)' }}>{okN}/{cards.length}</b></span>}
          {!mobile && <Btn kind="outline" icon="Send" onClick={() => toastMsg('원장님께 검수를 요청했습니다')}>검수 요청</Btn>}
          <Btn kind="primary" icon="Download" style={mobile ? { flex: 1 } : null} disabled={okN < cards.length} onClick={() => toastMsg('PNG 7장으로 내보냈습니다')}>{okN < cards.length ? `내보내기 (${okN}/${cards.length})` : '내보내기'}</Btn>
        </>} />
      {stepper}
      {mobile ? (
        <div className="dj-stackv">{preview}{editor}</div>
      ) : bp === 'tablet' ? (
        <div className="dj-split" style={{ gridTemplateColumns: '1fr 1fr' }}>{preview}{editor}</div>
      ) : (
        <div className="dj-split" style={{ gridTemplateColumns: '280px minmax(0,1.1fr) minmax(0,1fr)' }}>{refPanel}{preview}{editor}</div>
      )}
    </div>
  );
}

Object.assign(window, { ReelsPage, CarouselPage, CarouselSlide });


