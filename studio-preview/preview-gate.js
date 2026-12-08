// 검수용 임시 패스코드 게이트 (샘플 데이터 전용 프리뷰 보호).
window.DJ_PREVIEW_GATE = function (onUnlock) {
  const KEY = 'dj_preview_unlocked_v1';
  const EXPECTED_HASH = 'bf42836c'; // fnv1a('dejour2026')
  function fnv1a(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(16).padStart(8, '0');
  }
  function addBanner() {
    if (document.getElementById('dj-preview-pill')) return;
    const b = document.createElement('div');
    b.id = 'dj-preview-pill';
    b.textContent = '검수용 프리뷰 · 샘플 데이터 모드';
    b.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:9999;padding:6px 12px;border-radius:999px;border:1.5px solid #4a2b3c;background:#fff3b0;color:#4a2b3c;font:800 11.5px/1 "Pretendard Variable",sans-serif;box-shadow:3px 3px 0 #ff5fa840;pointer-events:none;';
    document.body.appendChild(b);
  }
  const params = new URLSearchParams(location.search);
  const qPass = params.get('pass') || '';
  if (sessionStorage.getItem(KEY) === '1' || (qPass && fnv1a(qPass.trim()) === EXPECTED_HASH)) {
    sessionStorage.setItem(KEY, '1');
    addBanner();
    onUnlock();
    return;
  }
  const root = document.getElementById('root');
  root.innerHTML = [
    '<div style="min-height:100dvh;display:grid;place-items:center;padding:20px;background:#fff4f8;background-image:radial-gradient(#ff9ac84d 1.5px,transparent 1.5px);background-size:22px 22px;font-family:\'Pretendard Variable\',Pretendard,sans-serif">',
    '  <form id="dj-gate-form" style="width:100%;max-width:360px;background:#fff;border:2px solid #4a2b3c;border-radius:16px;box-shadow:6px 6px 0 #ff5fa840;overflow:hidden">',
    '    <div style="background:linear-gradient(90deg,#ff8fc0,#c9b8ff);border-bottom:2px solid #4a2b3c;padding:10px 14px;color:#fff;font-size:13px;font-weight:900;display:flex;justify-content:space-between"><span>🔒 preview.gate</span><span>— ▢ ✕</span></div>',
    '    <div style="padding:20px 18px 22px">',
    '      <p style="margin:0 0 6px;font-size:11px;font-weight:900;letter-spacing:.08em;color:#ff5fa8">REVIEW PREVIEW</p>',
    '      <h1 style="margin:0 0 8px;font-size:20px;font-weight:900;color:#4a2b3c">드쥬르 스튜디오 검수 접속</h1>',
    '      <p style="margin:0 0 14px;font-size:12.5px;line-height:1.5;color:#8a6076">실제 고객·매출 데이터가 포함되지 않은 <b>샘플(더미) 데이터</b> 검수 화면입니다. 임시 비밀번호를 입력해 주세요.</p>',
    '      <input id="dj-gate-input" type="password" autocomplete="off" placeholder="임시 비밀번호 입력" aria-label="임시 비밀번호" style="width:100%;box-sizing:border-box;height:44px;padding:0 12px;border:1.5px solid #4a2b3c;border-radius:10px;font-size:14px;color:#4a2b3c;outline:none" />',
    '      <p id="dj-gate-err" style="margin:8px 0 0;min-height:18px;font-size:12px;font-weight:800;color:#c62828"></p>',
    '      <button type="submit" style="margin-top:8px;width:100%;height:44px;border:1.5px solid #4a2b3c;border-radius:10px;background:#fff3b0;color:#4a2b3c;font-size:14px;font-weight:900;cursor:pointer">검수 화면 열기</button>',
    '    </div>',
    '  </form>',
    '</div>',
  ].join('');
  const form = document.getElementById('dj-gate-form');
  const inp = document.getElementById('dj-gate-input');
  const err = document.getElementById('dj-gate-err');
  inp.focus();
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (fnv1a(inp.value.trim()) === EXPECTED_HASH) {
      sessionStorage.setItem(KEY, '1');
      root.innerHTML = '<div style="min-height:100dvh;display:grid;place-items:center;background:#fff4f8"><div style="width:72px;height:72px;border-radius:18px;background:#ffd1e5;color:#4a2b3c;border:2px solid #4a2b3c;display:grid;place-items:center;font:800 32px/1 \'Pretendard Variable\',sans-serif;box-shadow:4px 4px 0 #ff5fa833">D</div></div>';
      addBanner();
      onUnlock();
    } else {
      err.textContent = '비밀번호가 맞지 않습니다. 다시 입력해 주세요.';
      inp.select();
    }
  });
};
