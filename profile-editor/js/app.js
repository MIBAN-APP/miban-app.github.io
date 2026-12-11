// 화면 연결: 상태(state) 하나만 고치고, 그리기는 requestAnimationFrame 반복 하나가 맡는다.
(function () {
  const $ = (id) => document.getElementById(id);
  const h = (tag, props, ...kids) => { const e = document.createElement(tag); Object.assign(e, props || {}); e.append(...kids); return e; };
  // 카드 그림 전용 색: 사이트 색에서 가져온다. 사용자가 고른 색은 미리보기와 저장에만 쓰이고 카드에는 영향이 없다
  const IC = { hi: '#e4e8f0', silver: '#c9cfdb', shade: '#8f98ab', sakura: '#d49cb0', ink: '#172c40' };
  const ICON_SAKURA = ['heart', 'petal', 'rose', 'pixelheart', 'bubbleheart', 'strawberry', 'cherry', 'candy', 'ribbon', 'hearts', 'bow'];
  const ICON_SILVER = ['sparkle', 'star', 'firefly', 'crown', 'diamond', 'firework', 'moon', 'sun', 'shooting', 'glitter', 'note', 'pixelstar', 'balloon', 'bolt'];
  const SIZE = LIMITS.profile.size, ICON = 64, CAPICON = 116, CAPH = 156; // 자막 카드 그림 칸 (58×78 의 2배)
  const NAMES = {
    border: { none: '없음', solid: '단색', double: '이중선', dots: '점선', glow: '빛', rainbow: '무지개', lace: '레이스', deco: '꽃장식',
      gradient: '그라데', neon: '네온', checker: '체크', candy: '사탕', pearl: '진주', bow: '리본', hearts: '하트띠', pixel: '픽셀',
      zigzag: '지그재그', starband: '별띠', cloud: '구름', wave: '물결' },
    particle: { none: '없음', sparkle: '반짝', heart: '하트', snow: '눈꽃', star: '별', petal: '꽃잎', bubble: '방울', note: '음표', firefly: '반딧불',
      butterfly: '나비', ribbon: '리본', crown: '왕관', diamond: '다이아', clover: '클로버', maple: '단풍잎', rain: '빗방울', confetti: '색종이', firework: '폭죽', moon: '초승달', sun: '해님', paw: '발바닥', cloud: '구름', candy: '사탕', strawberry: '딸기', cherry: '체리',
      shooting: '별똥별', glitter: '글리터', rose: '장미', pixelheart: '도트하트', pixelstar: '도트별', bubbleheart: '말풍선', balloon: '풍선', bolt: '번개', acorn: '도토리', feather: '깃털' },
    anim: { none: '가만히', bounce: '통통', twinkle: '반짝', rainbow: '무지개', wobble: '흔들', wave: '물결', typing: '타자', fadein: '스르륵', pop: '팡', marquee: '흐르기', jump: '점프', neon: '네온깜빡', spinchar: '빙글글자', stretch: '젤리', shake: '덜덜', sparkle: '반짝띠',
      flyleft: '왼쪽등장', flyright: '오른등장', flytop: '위등장', flybottom: '아래등장', flydiag: '대각등장', spinin: '빙글등장', zoomin: '다가오기', gather: '모이기', stagger: '한자씩' },
    area: { all: '전체', inside: '원 안', ring: '테두리', top: '위쪽', bottom: '아래쪽', sides: '양옆', topleft: '좌상', topright: '우상', bottomleft: '좌하', bottomright: '우하' },
    style: { outline: '외곽선', double: '이중선', shadow: '그림자', neon: '네온', gradient: '그라데', block3d: '입체', rainbowoutline: '무지개선', glitter: '글리터', bubble: '말풍선', ribbon: '리본' },
    motion: { none: '없음', spin: '빙글', breathe: '숨쉬기', shine: '빛스침',
      heartbeat: '두근두근', bounce: '통통', sway: '흔들흔들', quake: '지진', twirl: '한바퀴', neonflicker: '네온깜빡', aurora: '오로라', flash: '플래시', float: '둥실', jelly: '젤리', vhs: 'VHS', pulse: '빛펄스', slowzoom: '느린줌', colorshift: '색변화', pendulum: '시계추', bloom: '별빛' },
  };
  // 카드에는 짧은 이름(4글자까지)만 보이고, 읽어 주기·말풍선(title)에는 원래 이름을 쓴다
  const FULL = { border: { '그라데': '그라데이션', '지그재그': '지그재그 테두리', '별띠': '별 띠 테두리', '구름': '구름 테두리', '물결': '물결 테두리' }, particle: { '도트하트': '픽셀 하트', '도트별': '픽셀 별', '말풍선': '말풍선 하트' },
    anim: { '네온깜빡': '네온 깜빡', '빙글글자': '글자 빙글', '반짝띠': '반짝 띠',
      '왼쪽등장': '왼쪽에서 날아오기', '오른등장': '오른쪽에서 날아오기', '위등장': '위에서 떨어지기', '아래등장': '아래에서 솟아오르기', '대각등장': '대각선에서 날아오기', '빙글등장': '빙글 돌며 등장', '다가오기': '멀리서 다가오기', '모이기': '흩어졌다 모이기', '한자씩': '한 글자씩 날아오기' }, area: { '테두리': '테두리 주변', '좌상': '왼쪽 위', '우상': '오른쪽 위', '좌하': '왼쪽 아래', '우하': '오른쪽 아래' }, style: { '그라데': '그라데이션' },
    motion: { '빛스침': '빛 스침', '빛펄스': '빛 펄스', '두근두근': '심장 박동', '한바퀴': '빙글 한 바퀴', '네온깜빡': '네온 깜빡', '느린줌': '느린 확대', '색변화': '색 변하기', '별빛': '별빛 번짐' } };
  const FONT_SHORT = { nanumpen: '나눔펜', cutefont: '귀여운' };
  const state = JSON.parse(JSON.stringify(BASE_STATE));
  // 시그니처 풍선: 이미지는 프로필과 같이 쓰지만 위치·크기는 따로 (영역이 직사각형이라). zoom 0.7 이라 모서리가 비어 있다
  const bstate = {
    offsetX: 0, offsetY: 0, zoom: 0.7, particle: { kind: 'none', count: 12, color: '#ffe066', area: 'all' },
    caption: { text: '', color: '#ffffff', outline: '#8f98ab', x: 0.5, y: 0.82, anim: 'none', font: 'default', style: 'outline', k: 1, line: true, show: true },
    number: { text: '100', x: 0.5, y: 0.4 },
  };
  // 배너: 사진 확대·위치와 자막 위치·크기는 크기마다 따로 (other 에 쉬는 쪽을 맡겨 두고 바꿀 때 맞바꾼다)
  const nstate = {
    size: 'bottom', offsetX: 0, offsetY: 0, zoom: 1, bg: '#172c40', frame: { color: '#ffffff', width: 0 }, particle: { kind: 'none', count: 12, color: '#ffffff', area: 'all' },
    caption: { text: '', color: '#ffffff', outline: '#8f98ab', x: 0.5, y: 0.82, anim: 'none', font: 'default', style: 'outline', k: 1, line: true, show: true },
    other: { offsetX: 0, offsetY: 0, zoom: 1, x: 0.5, y: 0.82, k: 1 },
  };
  let hov = null; // 미리보기에 점선으로 보여 줄 자막 상자. 자막이 바뀌면 지운다 (오래된 상자가 남지 않게)
  let mode = 'profile', host = $('controls');
  const hist = { profile: null, balloon: null, banner: null }; let saveTimer = 0, commitTimer = 0; // 되돌리기 기록(탭마다)·저장 예약. 아래 맨 끝에서 채운다
  let img = null;            // {bitmaps, tl, cum, loopMs, t0}
  let saving = false, raf = 0, tick = 0, iconsDirty = true, bdirty = true; // bdirty: 풍선 미리보기를 다시 그려야 함
  const syncers = [], liveSyncers = [], iconDrawers = [], fontState = {}, fontP = {}; // fontP: 글꼴별 불러오기 약속(Promise). 저장 때 기다린다
  let balloonHalf = () => 0; // 풍선 자막 가로 절반. bcap 이 만들어진 뒤에 채운다 (그 전에 changed 가 불려도 안전하게)
  const pctx = $('preview').getContext('2d');

  const setStatus = (msg, warn) => { const s = $('status'); s.textContent = msg; s.classList.toggle('warn', !!warn); };
  const live = () => liveSyncers.forEach((f) => f()); // 끄는 동안: 막대·숫자·칸 표시만 가볍게 맞춘다
  // 아이콘은 미리보기 반복이 멈춰 있어도(화면 밖) 바뀐 뒤 곧 다시 그린다
  let iconTimer = 0;
  const dirtyIcons = () => { iconsDirty = true; if (!raf && !iconTimer) iconTimer = setTimeout(() => { iconTimer = 0; if (iconsDirty) { iconsDirty = false; iconDrawers.forEach((f) => f()); } }, 60); };
  const changed = (user) => { dirtyIcons(); bdirty = true; syncers.forEach((f) => f()); if (user === true) commit(); }; // user: 사용자가 누른 것이면 되돌리기 기록·저장

  // ---------- 글꼴: 고를 때만 불러온다 ----------
  function useFont(id) {
    const f = FONTS.find((x) => x.id === id);
    if (!f || !f.file || fontState[id] === 'loading' || fontState[id] === 'ok') return; // 실패한 글꼴은 다시 고르면 재시도
    fontState[id] = 'loading';
    const ff = new FontFace(id, `url(${f.file})`);
    fontP[id] = ff.load().then(() => { document.fonts.add(ff); fontState[id] = 'ok'; drawFrame.clearWidths(); })
      .catch(() => {
        fontState[id] = 'fail';
        if (state.caption.font === id) state.caption.font = 'default';
        if (bstate.caption.font === id) bstate.caption.font = 'default';
        if (nstate.caption.font === id) nstate.caption.font = 'default';
        setStatus('글꼴을 불러오지 못해서 기본 글꼴로 보여 드려요. (인터넷 주소로 열면 잘 돼요)', true);
      }).finally(changed);
  }

  // ---------- 조작판 부품 ----------
  function opt(label, onclick, extra) {
    const b = h('button', { type: 'button', className: 'opt ' + (extra || '') });
    b.setAttribute('aria-label', label); b.title = label; b.onclick = onclick;
    return b;
  }
  // 접었다 펼 수 있는 묶음 (<details>). open: 처음에 펼칠지. 펼칠 때 아이콘을 다시 그린다 (접힌 동안은 그리지 않음)
  function section(title, desc, open, ...kids) {
    const s = h('details', { className: 'grp', open: open && !matchMedia('(max-width: 720px)').matches }, h('summary', null, title, h('span', { className: 'desc' }, desc)), ...kids); s.addEventListener('toggle', dirtyIcons); host.append(s); return s;
  }
  const sub = (t) => h('h3', { className: 'sub' }, t);
  // 고르기 버튼 묶음. items: [id...], name(id), 캔버스 아이콘이 있으면 icon(id)->state
  function pick(items, names, get, set, icon, cls, isz) {
    const wrap = h('div', { className: 'opts' });
    const btns = items.map((id) => {
      const nm = names[id] || id, grp = Object.keys(NAMES).find((k) => NAMES[k] === names), full = (FULL[grp] || {})[nm] || nm, b = opt(full, () => { set(id); changed(true); }, cls);
      if (icon) { const sz = isz || ICON, ch = isz ? CAPH : sz, cv = h('canvas', { width: sz, height: ch }); b.append(cv); iconDrawers.push(() => {
        if (cv.offsetParent === null || (cv.drew && names !== NAMES.anim)) return; cv.drew = true; const c = cv.getContext('2d'); // 움직임 카드만 현재 꾸밈(cap.style)에 따라 바뀐다. 나머지는 처음 보일 때 한 번만 그린다
         c.filter = 'saturate(.6)'; // 무지개·색종이처럼 원래 알록달록한 효과도 차분하게
        const st = icon(id, nm); if (typeof st === 'function') { c.clearRect(0, 0, sz, ch); st(c, sz, ch); } else drawFrame(c, sz, null, st, 300, 1000); // 함수면 직접 그리는 아이콘
        c.setTransform(1, 0, 0, 1, 0, 0); c.filter = 'none';
      }); } // 접힌 곳은 건너뜀
      b.append(h('span', { className: 'lbl' }, nm)); wrap.append(b); return b; // cap 카드는 .lbl 을 CSS 로 숨긴다 (이름은 아이콘 안에)
    });
    syncers.push(() => btns.forEach((b, i) => { const on = get() === items[i]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }));
    return wrap;
  }
  function range(label, min, max, step, get, set, kind, after) {
    const i = h('input', { type: 'range', min, max, step }), o = h('output', { className: 'num' }); i.setAttribute('aria-label', label); o.setAttribute('aria-hidden', 'true');
    i.oninput = () => { set(+i.value); bdirty = true; o.textContent = fmtRange(kind, +i.value); i.setAttribute('aria-valuetext', o.textContent); if (after) after(); }; i.onchange = commit; // 끌기가 끝날 때 한 번만 기록
    const sy = () => { i.value = get(); o.textContent = fmtRange(kind, get()); i.setAttribute('aria-valuetext', o.textContent); }; syncers.push(sy); liveSyncers.push(sy);
    return h('label', { className: 'row' }, label, i, o);
  }
  function colorIn(label, get, set) {
    const i = h('input', { type: 'color' }); i.setAttribute('aria-label', label);
    i.oninput = () => { set(i.value); bdirty = true; }; i.onchange = commit;
    syncers.push(() => { if (/^#/.test(get())) i.value = get(); });
    return i;
  }
  const color = (label, get, set) => h('label', { className: 'row' }, label, colorIn(label, get, set));
  const pair = (...kids) => h('div', { className: 'row pair' }, ...kids);
  // 글자: 자막 전체를 보이기/숨기기 (입력한 글은 남는다)
  const showToggle = (cap) => {
    const on = h('input', { type: 'checkbox' }); on.setAttribute('aria-label', '자막 글자 켜기');
    on.onchange = () => { cap.show = on.checked; bdirty = true; changed(true); };
    syncers.push(() => { on.checked = cap.show !== false; });
    return h('label', { className: 'linetoggle' }, '글자', on);
  };
  const lineToggle = (cap) => {
    const on = h('input', { type: 'checkbox' }); on.setAttribute('aria-label', '자막 외곽선 켜기');
    on.onchange = () => { cap.line = on.checked; bdirty = true; changed(true); };
    syncers.push(() => { on.checked = cap.line !== false; });
    return h('label', { className: 'linetoggle' }, '외곽선', on);
  };
  // 글자 색·외곽선 색을 한 줄에: [■ 글자] [■ 외곽선]
  const colorPair = (cap) => h('div', { className: 'row colors' }, h('span', { className: 'lbl0' }, '색'), h('div', { className: 'colpair' },
    h('span', { className: 'cc' }, colorIn('글자 색', () => cap.color, (v) => { cap.color = v; }), showToggle(cap)), h('span', { className: 'cc' }, colorIn('외곽선 색', () => cap.outline, (v) => { cap.outline = v; }), lineToggle(cap))));
  // 파티클 범위 아이콘: 범위를 금색으로 칠한 원 (원은 프로필 테두리 위치)
  const areaIcon = (id) => (c, z) => {
    const R = (x, y, w, h) => c.rect(x * z, y * z, w * z, h * z);
    c.fillStyle = '#172c40'; c.fillRect(0, 0, z, z); c.fillStyle = 'rgba(201,207,219,.8)'; c.beginPath();
    if (id === 'all') R(0, 0, 1, 1); else if (id === 'inside') c.arc(z / 2, z / 2, 0.46 * z, 0, 7);
    else if (id === 'ring') { c.arc(z / 2, z / 2, 0.52 * z, 0, 7); c.moveTo(z * 0.9, z / 2); c.arc(z / 2, z / 2, 0.4 * z, 0, 7); }
    else if (id.length > 6 && /left|right/.test(id)) R(/right/.test(id) ? 0.5 : 0, /bottom/.test(id) ? 0.5 : 0, 0.5, 0.5);
    else if (id === 'top') R(0, 0, 1, 0.4); else if (id === 'bottom') R(0, 0.6, 1, 0.4); else { R(0, 0, 0.3, 1); R(0.7, 0, 0.3, 1); }
    c.fill('evenodd'); c.strokeStyle = '#e4e8f0'; c.lineWidth = 1.5; c.beginPath(); c.arc(z / 2, z / 2, 0.46 * z, 0, 7); c.stroke();
  };
  const areaPick = (p) => [sub('범위'), pick(PARTICLE_AREAS, NAMES.area, () => p.area, (v) => { p.area = v; }, areaIcon)];
  // 자막 위치: 3x3 칸 + 높이·좌우 막대. half: 자막 가로 절반(0~1)을 돌려주는 함수. 끌기와 같게 화면 안으로 맞춘다
  const POS_NAMES = ['왼쪽 위', '위', '오른쪽 위', '왼쪽', '가운데', '오른쪽', '왼쪽 아래', '아래', '오른쪽 아래'];
  const posGrid = (cap, half) => {
    const btns = POS_NAMES.map((n, k) => {
      const b = h('button', { type: 'button', className: 'pos', title: n }); b.setAttribute('aria-label', '자막 위치 ' + n);
      b.onclick = () => { const c = capCell(Math.floor(k / 3), k % 3), hf = half(); if (cap.anim !== 'marquee') cap.x = Math.max(hf, Math.min(1 - hf, c.x)); cap.y = c.y; changed(true); };
      return b;
    });
    const sync = () => { const hf = cap.anim === 'marquee' ? 0 : half(); btns.forEach((b, k) => { const on = capCellOn(Math.floor(k / 3), k % 3, cap.x, cap.y, cap.anim === 'marquee', hf); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); };
    syncers.push(sync); liveSyncers.push(sync);
    return [h('div', { className: 'row' }, h('span', { className: 'lbl0' }, '위치'), h('div', { className: 'posgrid' }, ...btns)), sync];
  };
  // 자막 크기
  const capExtra = (cap) => [range('크기', 0.5, 2, 0.05, () => cap.k, (v) => { cap.k = v; }, 'zoom', () => { hov = null; })];
  const capPos = (cap, half) => { const [grid, sync] = posGrid(cap, half); return [
    grid,
    range('높이', 0.1, 0.95, 0.01, () => cap.y, (v) => { cap.y = v; }, 'pct', sync),
    range('좌우', 0, 1, 0.01, () => cap.x, (v) => { cap.x = v; }, 'pct', sync)]; };
  const iconState = (over) => Object.assign({
    mode: 'profile', offsetX: 0, offsetY: 0, zoom: 1, bg: '#172c40', motion: 'none',
    border: { style: 'none', color: '#999', width: 10 }, particle: { kind: 'none', count: 0, color: '#fc0' },
    caption: { text: '', color: '#fff', outline: '#555', y: 0.5, anim: 'none', font: 'default', style: 'outline' },
  }, over);
  // 자막 카드 그림: 카드의 짧은 이름을 그 효과로 한 장면(다 들어온 때). 글꼴은 화면 기본 글꼴이라 글꼴 파일을 받지 않는다
  const capIcon = (cap, over) => (id, nm) => (c, w, hh) => {
    c.fillStyle = IC.ink; c.fillRect(0, 0, w, hh); c.save(); c.translate(0, (hh - w) / 2);
    const cp = Object.assign({ text: nm, color: IC.hi, outline: IC.shade, y: 0.5, k: 1.8, anim: 'none', font: 'default', style: cap.style }, over(id));
    TEXT_FX.drawCaption(c, w, cp, cp.anim === 'marquee' ? 0 : 450, 1000);
    c.restore(); // 450: 등장은 다 들어온 뒤, 네온 깜빡임은 꺼지지 않은 때
  };

  // 글자·글꼴·꾸밈·움직임·위치가 막대나 버튼으로 바뀌면 낡은 점선 상자는 지운다 (다음 마우스 움직임에 다시 잰다)
  syncers.push(() => { hov = null; });

  // ---------- 조작판 만들기 ----------
  section('이미지', '크기와 위치 맞추기', true,
    range('확대', 0.5, 3, 0.01, () => state.zoom, (v) => { state.zoom = v; }, 'zoom'),
    range('좌우', -1, 1, 0.01, () => state.offsetX, (v) => { state.offsetX = v; }, 'offset'),
    range('상하', -1, 1, 0.01, () => state.offsetY, (v) => { state.offsetY = v; }, 'offset'),
    pair(color('배경 색', () => state.bg, (v) => { state.bg = v; }), (() => {
      const b = h('button', { type: 'button', onclick: () => { state.bg = state.bg === 'transparent' ? '#ffffff' : 'transparent'; changed(true); } }, '투명 배경');
      syncers.push(() => { const on = state.bg === 'transparent'; b.setAttribute('aria-pressed', on); }); return b;
    })()));
  // 자막이 최소 글자 크기(size 의 0.09)로도 안 들어가면 안내. 글자·글꼴·꾸밈이 바뀔 때만 잰다
  const capNote = (cap, size) => { const e = h('span', { className: 'capnote', hidden: true, textContent: '자막이 길어서 잘려요' }); syncers.push(() => { e.hidden = !TEXT_FX.captionCut(pctx, size, cap); }); return e; };
  const txt = h('input', { type: 'text', maxLength: 20, placeholder: '예: 미반' });
  txt.setAttribute('aria-label', '자막 글자'); txt.oninput = () => { if (txt.value.length > 20) txt.value = Array.from(txt.value).slice(0, 20).join(''); state.caption.text = txt.value; if (txt.value) useFont(state.caption.font); syncers.forEach((f) => f()); saveSoon(); }; txt.onchange = commit;
  $('actsP').append(txt, capNote(state.caption, SIZE));
  const capStyles = (cap) => pick(CAPTION_STYLES, NAMES.style, () => cap.style, (v) => { cap.style = v; }, capIcon(cap, (id) => ({ style: id })), 'cap', CAPICON);
  const fontRow = (cap) => {
    const btns = FONTS.map((f) => { const b = opt(f.name, () => { cap.font = f.id; useFont(f.id); changed(true); }, 'font'); b.append(h('img', { src: 'assets/fontprev-' + f.id + '.png', alt: '', width: 54, height: 54 }), h('span', { className: 'lbl' }, FONT_SHORT[f.id] || f.name.split(' (')[0])); return b; });
    syncers.push(() => btns.forEach((b, i) => {
      const f = FONTS[i], on = cap.font === f.id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
      b.classList.toggle('busy', fontState[f.id] === 'loading'); b.setAttribute('aria-busy', fontState[f.id] === 'loading');
    }));
    return h('div', { className: 'opts', style: 'margin-top:6px' }, ...btns);
  };
  section('자막', '글자 넣고 꾸미기', true,
    colorPair(state.caption), ...capExtra(state.caption),
    ...capPos(state.caption, () => { const b = TEXT_FX.captionBox(SIZE, state.caption, pctx); return b ? b.w / 2 / SIZE : 0; }),
    sub('움직임'), pick(CAPTION_ANIMS, NAMES.anim, () => state.caption.anim, (v) => { state.caption.anim = v; }, capIcon(state.caption, (id) => ({ anim: id })), 'cap', CAPICON),
    sub('꾸밈'), capStyles(state.caption),
    sub('글꼴'), fontRow(state.caption));
  section('테두리', '가장자리 장식', false,
    pick(BORDER_STYLES, NAMES.border, () => state.border.style, (v) => { state.border.style = v; },
      (id) => iconState({ border: { style: id, color: ICON_SAKURA.includes(id) ? IC.sakura : IC.silver, width: 18 } })),
    pair(color('색', () => state.border.color, (v) => { state.border.color = v; }), range('두께', 2, 24, 1, () => state.border.width, (v) => { state.border.width = v; }, 'int')));
  section('파티클', '떠다니는 장식', false,
    pick(PARTICLE_KINDS, NAMES.particle, () => state.particle.kind, (v) => { state.particle.kind = v; },
      (id) => iconState({ bg: '#172c40', particle: { kind: id, count: 7, color: ICON_SAKURA.includes(id) ? IC.sakura : ICON_SILVER.includes(id) ? IC.silver : IC.hi } })),
    pair(color('색', () => state.particle.color, (v) => { state.particle.color = v; }), range('개수', 0, 60, 1, () => state.particle.count, (v) => { state.particle.count = v; }, 'count')), ...areaPick(state.particle));
  section('연출', '전체 움직임', false, pick(MOTIONS, NAMES.motion, () => state.motion, (v) => { state.motion = v; },
    (id) => { const st = iconState({ bg: '#172c40', motion: id === 'colorshift' ? 'none' : id, border: { style: 'solid', color: IC.silver, width: 14 } });
      return id !== 'colorshift' ? st : (c, z) => { drawFrame(c, z, null, st, 300, 1000); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.3; c.fillStyle = IC.shade; c.fillRect(0, 0, z, z); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }; })); // 색변화 카드: 색이 돌아가는 실제 모습 대신 은색 덮개 (카드는 은색 규칙)
  changed();

  // ---------- 파일 불러오기 ----------
  const placeholder = (() => {
    const c = h('canvas', { width: 120, height: 120 }), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 120, 120);
    g.addColorStop(0, '#e4e8f0'); g.addColorStop(1, '#c9defe'); x.fillStyle = g; x.fillRect(0, 0, 120, 120);
    x.fillStyle = '#6b5b8a'; x.beginPath(); x.arc(44, 52, 6, 0, 7); x.arc(76, 52, 6, 0, 7); x.fill();
    x.strokeStyle = '#6b5b8a'; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.arc(60, 66, 20, 0.2, Math.PI - 0.2); x.stroke();
    return c;
  })();
  async function openFile(file) {
    if (!file || saving) return;
    setStatus('불러오는 중…');
    try {
      const r = await loadFrames(file, { maxFrames: 150, maxMs: 10000, maxSide: 450 });
      if (saving) { r.bitmaps.forEach((b) => b.close()); setStatus('저장 중이라 이미지를 바꾸지 못했어요. 저장이 끝나면 다시 골라 주세요.', true); return; }
      const tl = buildTimeline(r.delays), cum = []; let sum = 0;
      for (const f of tl.frames) cum.push(sum += f.delay);
      const old = img;
      img = { bitmaps: r.bitmaps, tl, cum, loopMs: sum, t0: performance.now() };
      if (old) old.bitmaps.forEach((b) => b.close());
      state.offsetX = state.offsetY = 0; state.zoom = 1;
      Object.assign(bstate, { offsetX: 0, offsetY: 0, zoom: 0.7 }); Object.assign(nstate, { offsetX: 0, offsetY: 0, zoom: 1 }); Object.assign(nstate.other, { offsetX: 0, offsetY: 0, zoom: 1 }); $('save').disabled = false; decNote(); layout(); changed();
      setStatus(`${file.name} (${r.width}×${r.height}${r.bitmaps.length > 1 ? ', 움짤 ' + r.bitmaps.length + '장' : ''}) 불러왔어요.` + (r.truncated || tl.truncated ? ' 앞 10초만 사용했어요.' : '') + (r.firstFrameOnly ? ' 움직이는 GIF는 크롬·엣지에서 읽을 수 있어요. 지금은 첫 장면만 써요.' : ''), r.firstFrameOnly);
    } catch (e) { setStatus('이 파일은 읽을 수 없어요. 이미지(PNG·JPG·WebP)나 GIF를 골라 주세요.', true); }
  }
  const input = $('file');
  input.onchange = () => { openFile(input.files[0]); input.value = ''; };
  $('pick').onclick = () => input.click();
  document.addEventListener('click', (e) => document.querySelectorAll('.help[open]').forEach((d) => { if (!d.contains(e.target)) d.open = false; })); // 바깥을 누르면 ? 안내 닫기
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') document.querySelectorAll('.help[open]').forEach((d) => { d.open = false; }); }); // ? 안내를 Esc 로 닫기
  $('drop').onclick = () => input.click();
  for (const id of ['bmobile', 'bpc', 'banner']) $(id).addEventListener('click', () => { if (!img) input.click(); }); // 빈 틀
  $('drop').onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } };
  const stage = $('stage'), over = (on) => { for (const id of ['drop', 'view', 'bview', 'nview']) $(id).classList.toggle('over', on); };
  window.addEventListener('dragover', (e) => e.preventDefault());
  window.addEventListener('drop', (e) => e.preventDefault());
  stage.addEventListener('dragover', (e) => { e.preventDefault(); over(true); });
  stage.addEventListener('dragleave', () => over(false));
  stage.addEventListener('drop', (e) => { e.preventDefault(); over(false); openFile(e.dataTransfer.files[0]); });

  // ---------- 미리보기에서 끌기·휠 ----------
  // 누른 곳이 자막 상자(여유 포함) 안이면 자막을, 아니면 이미지를 끈다. 손가락(휴대폰)은 자막만 끌고 나머지는 페이지 스크롤.
  // 자막 상자를 재는 건 포인터 이벤트 때뿐이다 (매 프레임 아님). hov: 점선으로 보여 줄 상자 — 미리보기 캔버스에만 그리고 저장 그림에는 안 들어간다
  const view = $('view'), pv = $('preview'), clampN = (v, a, b) => Math.max(a, Math.min(b, v)), DASH = [5, 4]; let drag = null;
  const hit = (b, px, py, m) => b && px >= b.x - m && px <= b.x + b.w + m && py >= b.y - m && py <= b.y + b.h + m;
  function capHit(e) {
    const r = pv.getBoundingClientRect(); if (!r.width) return null;
    const b = TEXT_FX.captionBox(SIZE, state.caption, pctx);
    return hit(b, (e.clientX - r.left) / r.width * SIZE, (e.clientY - r.top) / r.height * SIZE, SIZE * (e.pointerType === 'touch' ? 0.05 : 0.02)) ? b : null;
  }
  function hoverBox(ctx, b, ox, oy) { ctx.save(); ctx.strokeStyle = '#e8d08c'; ctx.lineWidth = 1.5; ctx.setLineDash(DASH); ctx.strokeRect(ox + b.x - 3, oy + b.y - 3, b.w + 6, b.h + 6); ctx.restore(); }
  view.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    const b = capHit(e);
    if (!b && e.pointerType === 'touch') return;
    try { view.setPointerCapture(e.pointerId); } catch (err) { return; } // 잡을 수 없으면 끌기를 시작하지 않는다
    if (b) { e.preventDefault(); drag = { cap: true, mq: state.caption.anim === 'marquee', x: e.clientX, y: e.clientY, cx: (b.x + b.w / 2) / SIZE, cy: state.caption.y, half: b.w / 2 / SIZE }; hov = b; view.style.cursor = 'grabbing'; }
    else drag = { x: e.clientX, y: e.clientY, ox: state.offsetX, oy: state.offsetY };
  });
  // 손가락이 자막 위에서 시작하면 스크롤을 막는다 (스크롤 여부는 터치 시작 때 정해져서 pointerdown 만으로는 못 막는다)
  view.addEventListener('touchstart', (e) => { const t = e.touches[0]; if (e.touches.length === 1 && capHit({ clientX: t.clientX, clientY: t.clientY, pointerType: 'touch' })) e.preventDefault(); }, { passive: false });
  view.addEventListener('pointermove', (e) => {
    const w = pv.getBoundingClientRect().width || SIZE;
    if (!drag) { if (e.pointerType === 'touch') return; hov = capHit(e); view.style.cursor = hov ? 'grab' : ''; return; }
    if (drag.cap) {
      if (!drag.mq) state.caption.x = clampN(drag.cx + (e.clientX - drag.x) / w, drag.half, 1 - drag.half); // 흐르는 자막은 높이만 바뀐다
      state.caption.y = clampN(drag.cy + (e.clientY - drag.y) / w, 0.1, 0.95);
      hov = TEXT_FX.captionBox(SIZE, state.caption, pctx); live(); return;
    }
    state.offsetX = Math.max(-1, Math.min(1, drag.ox + (e.clientX - drag.x) / w));
    state.offsetY = Math.max(-1, Math.min(1, drag.oy + (e.clientY - drag.y) / w)); live();
  });
  view.addEventListener('pointerup', () => { const was = drag && drag.cap; if (drag) commit(); drag = null; view.style.cursor = ''; syncers.forEach((f) => f()); if (was) hov = TEXT_FX.captionBox(SIZE, state.caption, pctx); }); // 끝날 때 한 번만 막대 위치를 맞춘다
  view.addEventListener('pointercancel', () => { if (drag) commit(); drag = null; view.style.cursor = ''; });
  view.addEventListener('pointerleave', () => { if (!drag) hov = null; });
  view.addEventListener('wheel', (e) => { e.preventDefault(); state.zoom = Math.max(0.5, Math.min(3, state.zoom * Math.exp(-e.deltaY * 0.0015))); syncers.forEach((f) => f()); commitSoon(); }, { passive: false });

  // ---------- 반복 하나: 미리보기 + 아이콘(바뀔 때만) ----------
  let lastDraw = -Infinity;
  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (!frameDue(now, lastDraw)) return;
    lastDraw = nextDraw(now, lastDraw);
    const loopMs = img ? img.loopMs : 2000, t = img ? (now - img.t0) % loopMs : now % loopMs;
    let bmp = placeholder;
    if (img) { let i = 0; while (i < img.cum.length - 1 && t >= img.cum[i]) i++; bmp = img.bitmaps[img.tl.frames[i].src]; if (!$('view').hidden) drawFrame(pctx, SIZE, bmp, state, t, loopMs); if (hov && state.caption.text) hoverBox(pctx, hov, 0, 0); }
    tick++;
    if (mode === 'banner' && img && bdirty) { bdirty = false; drawBanner(nctx, img.bitmaps[0], nstate); const b = nhov && ncap(); if (b) hoverBox(nctx, b, 0, 0); }
    if (mode === 'balloon' && img && bdirty) { bdirty = false; drawBalloon(bctx.mobile, 'mobile', img.bitmaps[0], bstate); drawBalloon(bctx.pc, 'pc', img.bitmaps[0], bstate);
      if (bhov) for (const g of ['mobile', 'pc']) { const n = bhov === 'num' && bstate.number.text ? drawFrame.numberBox(bctx[g], g, bstate) : null, b = n ? { x: n.x - n.hw, y: n.y - n.hh, w: n.hw * 2, h: n.hh * 2 } : bhov === 'cap' && bcap(g); if (b) hoverBox(bctx[g], b, BL[g].area.x, BL[g].area.y); } }
    if (iconsDirty && tick % 3 === 0) { iconsDirty = false; iconDrawers.forEach((f) => f()); }
  }
  // 미리보기가 화면 밖이거나 탭이 숨겨지거나 저장 중이면 그리기를 멈춘다 (저장은 자기 캔버스를 쓴다)
  let onScreen = true;
  const runSync = () => {
    const want = onScreen && !document.hidden && !saving;
    if (want && !raf) { bdirty = iconsDirty = true; raf = requestAnimationFrame(loop); } else if (!want && raf) { cancelAnimationFrame(raf); raf = 0; dirtyIcons(); }
  };
  if ('IntersectionObserver' in window) new IntersectionObserver((es) => { onScreen = es[es.length - 1].isIntersecting; runSync(); }).observe($('stageMain'));
  document.addEventListener('visibilitychange', runSync);
  runSync();

  // ---------- 시그니처 풍선 탭 ----------
  const BL = LIMITS.balloon, bctx = { mobile: $('bmobile').getContext('2d'), pc: $('bpc').getContext('2d') };
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  // 저장 전에 쓸 글꼴이 다 준비될 때까지 기다린다 (안 기다리면 숫자가 맑은 고딕으로 그려진다)
  async function fontsReady(ids) {
    const wait = ids.some((id) => fontState[id] === 'loading'); if (wait) setStatus('글꼴 불러오는 중…');
    await Promise.all(ids.map((id) => fontP[id])); drawFrame.clearWidths();
    if (wait) setStatus('');
  }
  const numOk = () => +bstate.number.text >= 1 && +bstate.number.text <= 30000;
  const syncSaveB = () => { $('saveB').disabled = saving || !img || !numOk(); const l = $('lockB'); l.hidden = !!img && numOk(); l.textContent = !img ? '먼저 이미지나 움짤을 넣어 주세요' : '숫자를 1~30000 으로 넣어 주세요'; };
  host = $('controlsB');
  const numIn = h('input', { type: 'text', inputMode: 'numeric', maxLength: 5, className: 'num', value: bstate.number.text });
  numIn.setAttribute('aria-label', '숫자 (1~30000)'); $('actsB').append(numIn);
  numIn.oninput = () => { // 숫자만, 1~30000. 그 밖의 글자는 조용히 버린다
    let v = numIn.value.replace(/\D/g, '').replace(/^0+/, ''); if (+v > 30000) v = bstate.number.text;
    numIn.value = bstate.number.text = v; changed(); saveSoon();
  };
  numIn.onchange = commit;
  const fontNote = h('p', { className: 'note' });
  syncers.push(() => {
    const jua = fontState.jua === 'ok';
    fontNote.classList.toggle('warn', fontState.jua === 'fail');
    fontNote.textContent = jua ? '' : fontState.jua === 'fail' ? '숫자 글꼴을 불러오지 못했어요. 새로고침해 주세요.' : '숫자 글꼴을 불러오는 중이에요.';
    fontNote.hidden = !fontNote.textContent; // 안내할 말이 없으면 줄을 감춘다
    syncSaveB();
  });
  host.append(
    h('p', { className: 'note' }, '별풍선 숫자는 SOOP 가이드 글꼴(배민 주아체)로 그려지고, 크기·색·테두리는 규격으로 고정돼요.'),
    fontNote);
  section('이미지', '크기와 위치 맞추기', true,
    range('확대', 0.3, 3, 0.01, () => bstate.zoom, (v) => { bstate.zoom = v; }, 'zoom'),
    range('좌우', -1, 1, 0.01, () => bstate.offsetX, (v) => { bstate.offsetX = v; }, 'offset'),
    range('상하', -1, 1, 0.01, () => bstate.offsetY, (v) => { bstate.offsetY = v; }, 'offset'),
    h('p', { className: 'note' }, '모서리 그림이 잘리면 안 돼서, 처음엔 이미지를 조금 작게 넣어요. 움짤은 첫 장면만 써요.'));
  const btxt = h('input', { type: 'text', maxLength: 12, placeholder: '예: GOOD!' });
  btxt.setAttribute('aria-label', '풍선 자막 글자'); btxt.oninput = () => { bstate.caption.text = btxt.value; bdirty = true; syncers.forEach((f) => f()); saveSoon(); }; btxt.onchange = commit;
  $('actsB').append(btxt, capNote(bstate.caption, LIMITS.balloon.pc.w));
  section('자막', '넣고 싶을 때만', false,
    colorPair(bstate.caption), ...capExtra(bstate.caption),
    ...capPos(bstate.caption, () => balloonHalf()),
    sub('꾸밈'), capStyles(bstate.caption), sub('글꼴'), fontRow(bstate.caption));
  section('파티클', '장식 한 장면', false,
    pick(PARTICLE_KINDS, NAMES.particle, () => bstate.particle.kind, (v) => { bstate.particle.kind = v; },
      (id) => iconState({ bg: '#172c40', particle: { kind: id, count: 7, color: ICON_SAKURA.includes(id) ? IC.sakura : ICON_SILVER.includes(id) ? IC.silver : IC.hi } })),
    pair(color('색', () => bstate.particle.color, (v) => { bstate.particle.color = v; }), range('개수', 0, 60, 1, () => bstate.particle.count, (v) => { bstate.particle.count = v; }, 'count')), ...areaPick(bstate.particle));
  // ---------- 배너 탭 ----------
  const ncv = $('banner'), nctx = ncv.getContext('2d'), NB = LIMITS.banner;
  const ncap = () => TEXT_FX.captionBox(NB[nstate.size].w, drawFrame.bannerCaption(nstate.size, nstate.caption), nctx);
  let ndr = null, nhov = false;
  host = $('controlsN');
  section('이미지', '크기와 위치 맞추기', true,
    range('확대', 0.5, 3, 0.01, () => nstate.zoom, (v) => { nstate.zoom = v; }, 'zoom'),
    range('좌우', -1, 1, 0.01, () => nstate.offsetX, (v) => { nstate.offsetX = v; }, 'offset'),
    range('상하', -1, 1, 0.01, () => nstate.offsetY, (v) => { nstate.offsetY = v; }, 'offset'),
    color('바탕 색', () => nstate.bg, (v) => { nstate.bg = v; }));
  const ntxt = h('input', { type: 'text', maxLength: 20, placeholder: '예: 미반 방송' });
  ntxt.setAttribute('aria-label', '배너 자막 글자'); ntxt.oninput = () => { nstate.caption.text = ntxt.value; if (ntxt.value) useFont(nstate.caption.font); bdirty = true; syncers.forEach((f) => f()); saveSoon(); }; ntxt.onchange = commit;
  const ncut = h('span', { className: 'capnote', hidden: true, textContent: '자막이 길어서 잘려요' });
  syncers.push(() => { const b = ncap(); ncut.hidden = !(b && b.w > NB[nstate.size].w); });
  $('actsN').append(ntxt, ncut);
  section('자막', '글자 넣고 꾸미기', true,
    colorPair(nstate.caption), ...capExtra(nstate.caption),
    ...capPos(nstate.caption, () => { const b = ncap(); return b ? Math.min(0.5, b.w / 2 / NB[nstate.size].w) : 0; }),
    sub('꾸밈'), capStyles(nstate.caption), sub('글꼴'), fontRow(nstate.caption));
  section('테두리', '두께 0이면 없음', false,
    pair(color('색', () => nstate.frame.color, (v) => { nstate.frame.color = v; }), range('두께', 0, 12, 1, () => nstate.frame.width, (v) => { nstate.frame.width = v; }, 'int')));
  section('파티클', '장식 한 장면', false,
    pick(PARTICLE_KINDS, NAMES.particle, () => nstate.particle.kind, (v) => { nstate.particle.kind = v; },
      (id) => iconState({ bg: '#172c40', particle: { kind: id, count: 7, color: ICON_SAKURA.includes(id) ? IC.sakura : ICON_SILVER.includes(id) ? IC.silver : IC.hi } })),
    pair(color('색', () => nstate.particle.color, (v) => { nstate.particle.color = v; }), range('개수', 0, 60, 1, () => nstate.particle.count, (v) => { nstate.particle.count = v; }, 'count')), ...areaPick(nstate.particle));

  // 크기 바꾸기: 지금 값과 맡겨 둔 값을 맞바꾼다
  const swapSize = (size) => {
    if (size === nstate.size) return;
    const o = nstate.other, c = nstate.caption, now = { offsetX: nstate.offsetX, offsetY: nstate.offsetY, zoom: nstate.zoom, x: c.x, y: c.y, k: c.k };
    Object.assign(nstate, { size, offsetX: o.offsetX, offsetY: o.offsetY, zoom: o.zoom }); Object.assign(c, { x: o.x, y: o.y, k: o.k }); Object.assign(o, now);
  };
  document.querySelectorAll('#nsizes button').forEach((b) => { b.onclick = () => { if (saving) return; swapSize(b.dataset.size); nhov = false; changed(true); }; });
  syncers.push(() => {
    const T = NB[nstate.size]; if (ncv.width !== T.w || ncv.height !== T.h) { ncv.width = T.w; ncv.height = T.h; }
    ncv.classList.toggle('float', nstate.size === 'float');
    document.querySelectorAll('#nsizes button').forEach((b) => { const on = b.dataset.size === nstate.size; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    $('saveN').disabled = saving || !img; $('lockN').hidden = !!img; $('lockN').textContent = '먼저 이미지나 움짤을 넣어 주세요';
  });

  // 끌기: 자막 위면 자막, 아니면 이미지 (손가락은 자막만). 휠은 이미지 크기
  const nPoint = (e) => { const r = ncv.getBoundingClientRect(), T = NB[nstate.size]; return { px: (e.clientX - r.left) / r.width * T.w, py: (e.clientY - r.top) / r.height * T.h, k: T.w / r.width, T }; };
  const nHit = (e) => { const p = nPoint(e), b = ncap(); return hit(b, p.px, p.py, (e.pointerType === 'touch' ? 12 : 4) * p.k) ? b : null; };
  ncv.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !img) return;
    const b = nHit(e); if (!b && e.pointerType === 'touch') return;
    try { ncv.setPointerCapture(e.pointerId); } catch (err) { return; }
    const T = NB[nstate.size];
    ndr = b ? { cap: true, x: e.clientX, y: e.clientY, cx: (b.x + b.w / 2) / T.w, cy: nstate.caption.y, half: Math.min(0.5, b.w / 2 / T.w) } : { x: e.clientX, y: e.clientY, ox: nstate.offsetX, oy: nstate.offsetY };
    nhov = !!b;
  });
  ncv.addEventListener('touchstart', (e) => { const t = e.touches[0]; if (e.touches.length === 1 && nHit({ clientX: t.clientX, clientY: t.clientY, pointerType: 'touch' })) e.preventDefault(); }, { passive: false });
  ncv.addEventListener('pointermove', (e) => {
    if (!ndr) { if (e.pointerType === 'touch' || !img) return; const on = !!nHit(e); ncv.style.cursor = on ? 'grab' : ''; if (on !== nhov) { nhov = on; bdirty = true; } return; }
    const { k, T } = nPoint(e), dx = (e.clientX - ndr.x) * k, dy = (e.clientY - ndr.y) * k; bdirty = true;
    if (ndr.cap) { nstate.caption.x = clampN(ndr.cx + dx / T.w, ndr.half, 1 - ndr.half); nstate.caption.y = clampN(ndr.cy + dy / T.h, 0.1, 0.95); }
    else { nstate.offsetX = clampN(ndr.ox + dx / T.w, -1, 1); nstate.offsetY = clampN(ndr.oy + dy / T.h, -1, 1); }
    live();
  });
  const nDone = () => { if (ndr) { commit(); ndr = null; syncers.forEach((f) => f()); } };
  ncv.addEventListener('pointerup', nDone); ncv.addEventListener('pointercancel', nDone);
  ncv.addEventListener('pointerleave', () => { if (!ndr && nhov) { nhov = false; bdirty = true; } });
  ncv.addEventListener('wheel', (e) => { if (!img) return; e.preventDefault(); nstate.zoom = clampN(nstate.zoom * Math.exp(-e.deltaY * 0.0015), 0.5, 3); bdirty = true; syncers.forEach((f) => f()); commitSoon(); }, { passive: false });

  let bannerUrl = '';
  $('saveN').onclick = async () => {
    if (!img || saving) return;
    saving = true; syncers.forEach((f) => f());
    const out = $('saveTextN'), snapN = JSON.parse(JSON.stringify(nstate)), bmp = img.bitmaps[0], T = NB[snapN.size];
    if (bannerUrl) URL.revokeObjectURL(bannerUrl); bannerUrl = '';
    out.className = ''; out.textContent = '만드는 중…';
    try {
      await fontsReady([snapN.caption.font]);
      const cv = h('canvas', { width: T.w, height: T.h }); drawBanner(cv.getContext('2d'), bmp, snapN);
      const r = await fitImage(cv, NB.maxBytes), name = 'banner_' + snapN.size + '.' + r.ext;
      bannerUrl = URL.createObjectURL(r.blob);
      const a = h('a', { href: bannerUrl, download: name }); document.body.append(a); a.click(); a.remove();
      out.replaceChildren('저장했어요: ', h('a', { href: bannerUrl, download: name, textContent: name + ' 내려받기' }), ` ${T.w}×${T.h}px · ${(r.blob.size / 1024).toFixed(0)}KB` + (r.overLimit ? ' — 200KB보다 커요.' : ''));
      out.className = r.overLimit ? 'warn' : '';
    } catch (e) { out.textContent = '저장 중 문제가 생겼어요. 다시 시도해 주세요.'; out.className = 'warn'; }
    saving = false; syncers.forEach((f) => f());
  };
  host = $('controls'); changed();
  const decNote = () => { $('decNote').hidden = typeof ImageDecoder !== 'undefined'; }; // 파이어폭스·사파리 안내
  decNote(); layout();

  function layout() {
    const bal = mode === 'balloon', ban = mode === 'banner', pro = mode === 'profile';
    document.querySelectorAll('.tab').forEach((b) => { const on = b.dataset.mode === mode; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
    $('actsP').hidden = !pro; $('actsB').hidden = !bal; $('actsN').hidden = !ban; $('controls').hidden = $('saveBox').hidden = !pro; $('controlsB').hidden = $('saveBoxB').hidden = !bal; $('controlsN').hidden = $('saveBoxN').hidden = !ban;
    $('lock').hidden = !!img; $('lock').textContent = '먼저 이미지나 움짤을 넣어 주세요';
    updateBtns(); $('drop').hidden = !!img; $('view').hidden = $('hint').hidden = !pro || !img; $('bview').hidden = !bal; $('bhint').hidden = !bal || !img; $('nview').hidden = !ban; $('nhint').hidden = !ban || !img;
    if (!pro) $('drop').hidden = true; // 풍선·배너는 결과 모양의 빈 틀을 대신 보여 준다
    $('stage').classList.toggle('noimg', !img); // 위쪽 버튼은 늘 보이고 눌린다. 고른 값은 이미지를 넣으면 그대로 적용된다
  }
  document.querySelectorAll('.tab').forEach((b) => {
    b.onclick = () => { if (saving) { setStatus('저장 중이라 탭을 바꿀 수 없어요. 끝나면 바꿀 수 있어요.', true); return; } const ae = document.activeElement; if (commitTimer || (ae && ae.matches && ae.matches('input[type=text]'))) commit(); mode = b.dataset.mode; if (mode === 'balloon' && fontState.jua !== 'fail') useFont('jua'); layout(); changed(); };
  });
  document.querySelectorAll('#bbg button').forEach((b) => {
    b.onclick = () => { bdirty = true; $('bcanvases').className = b.dataset.bg; document.querySelectorAll('#bbg button').forEach((x) => x.classList.toggle('on', x === b)); };
  });
  // 숫자 끌기: 누른 곳이 숫자의 가운데가 된다 (영역 안 0~1 비율). 휠은 이미지 크기.
  // 풍선 자막 끌기: 누른 곳이 숫자 상자면 숫자가 우선, 자막 상자면 자막, 둘 다 아니면 숫자가 그곳으로 간다
  let ndrag = false, cdrag = null, pdrag = null, bhov = false; // bhov: 'num' | 'cap' | false (점선으로 보여 줄 것)
  const bcap = (g) => { const a = BL[g].area, c = bstate.caption; return TEXT_FX.captionBox(a.w, Object.assign({}, c, { y: c.y * a.h / a.w, h: a.h }), bctx[g]); }; // 영역 기준 픽셀
  balloonHalf = () => Math.max(0, ...['mobile', 'pc'].map((g) => { const b = bcap(g); return b ? b.w / 2 / BL[g].area.w : 0; }));
  function bHit(e, g) {
    const T = BL[g], a = T.area, r = e.currentTarget.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * T.w - a.x, py = (e.clientY - r.top) / r.height * T.h - a.y;
    if (bstate.number.text) { const n = drawFrame.numberBox(bctx[g], g, bstate); if (Math.abs(px - n.x) <= n.hw && Math.abs(py - n.y) <= n.hh) return 'num'; }
    const b = bcap(g); return hit(b, px, py, e.pointerType === 'touch' ? 12 : 4) ? b : null; // 숫자 우선 -> 자막 -> 그 외(null)는 이미지
  }
  const numTo = (e, target) => {
    bdirty = true; const T = BL[target], r = e.currentTarget.getBoundingClientRect(), a = T.area;
    bstate.number.x = clamp01(((e.clientX - r.left) / r.width * T.w - a.x) / a.w); bstate.number.y = clamp01(((e.clientY - r.top) / r.height * T.h - a.y) / a.h);
  };
  [['bmobile', 'mobile'], ['bpc', 'pc']].forEach(([id, target]) => {
    const cv = $(id);
    const done = (e) => { if (ndrag || cdrag || pdrag) commit(); ndrag = false; cdrag = null; pdrag = null; cv.style.cursor = ''; syncers.forEach((f) => f());
      if (e.type === 'pointerup' && e.pointerType !== 'touch') { const h0 = bHit(e, target), on = h0 === 'num' ? 'num' : h0 ? 'cap' : false; if (on) cv.style.cursor = 'grab'; bhov = on; bdirty = true; } }; // 끝난 자리에서 호버를 다시 잰다
    cv.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || !img) return;
      const b = bHit(e, target);
      if (!b && e.pointerType === 'touch') return; // 빈 곳은 페이지 스크롤
      try { cv.setPointerCapture(e.pointerId); } catch (err) { return; }
      if (b === 'num') { e.preventDefault(); ndrag = true; bhov = 'num'; cv.style.cursor = 'grabbing'; numTo(e, target); }
      else if (b) { const a = BL[target].area; cdrag = { x: e.clientX, y: e.clientY, cx: (b.x + b.w / 2) / a.w, cy: bstate.caption.y, half: b.w / 2 / a.w }; bhov = 'cap'; cv.style.cursor = 'grabbing'; }
      else { pdrag = { x: e.clientX, y: e.clientY, ox: bstate.offsetX, oy: bstate.offsetY }; cv.style.cursor = 'grabbing'; }
    });
    // 손가락이 숫자·자막 위에서 시작할 때만 스크롤을 막는다
    cv.addEventListener('touchstart', (e) => { const t = e.touches[0]; if (e.touches.length === 1 && bHit({ clientX: t.clientX, clientY: t.clientY, pointerType: 'touch', currentTarget: cv }, target)) e.preventDefault(); }, { passive: false });
    cv.addEventListener('pointermove', (e) => {
      if (pdrag) { // 화면 픽셀 -> 영역 비율 (두 캔버스 같은 비율). 범위는 좌우·상하 막대와 같은 -1~1
        const T = BL[target], a = T.area, k = T.w / cv.getBoundingClientRect().width; bdirty = true;
        bstate.offsetX = clampN(pdrag.ox + (e.clientX - pdrag.x) * k / a.w, -1, 1); bstate.offsetY = clampN(pdrag.oy + (e.clientY - pdrag.y) * k / a.h, -1, 1); live(); return;
      }
      if (ndrag) { numTo(e, target); live(); return; }
      if (cdrag) { // 화면 픽셀 -> 영역 픽셀 -> 영역 비율
        const T = BL[target], a = T.area, k = T.w / cv.getBoundingClientRect().width; bdirty = true;
        bstate.caption.x = clampN(cdrag.cx + (e.clientX - cdrag.x) * k / a.w, cdrag.half, 1 - cdrag.half); bstate.caption.y = clampN(cdrag.cy + (e.clientY - cdrag.y) * k / a.h, 0.1, 0.95); live(); return;
      }
      if (e.pointerType === 'touch' || !img) return;
      const h0 = bHit(e, target), on = h0 === 'num' ? 'num' : h0 ? 'cap' : false; cv.style.cursor = on ? 'grab' : 'move'; if (on !== bhov) { bhov = on; bdirty = true; }
    });
    cv.addEventListener('pointerup', done);
    cv.addEventListener('pointercancel', done);
    cv.addEventListener('pointerleave', () => { if (!cdrag && bhov) { bhov = false; bdirty = true; } });
    cv.addEventListener('wheel', (e) => { if (!img) return; e.preventDefault(); bstate.zoom = Math.max(0.3, Math.min(3, bstate.zoom * Math.exp(-e.deltaY * 0.0015))); bdirty = true; syncers.forEach((f) => f()); commitSoon(); }, { passive: false });
  });

  let balloonUrls = [];
  $('saveB').onclick = async () => {
    if (!img || saving || !numOk()) return;
    saving = true; syncSaveB();
    const out = $('saveTextB'), snap = JSON.parse(JSON.stringify(bstate)), bmp = img.bitmaps[0], rows = []; let over = false;
    balloonUrls.forEach((u) => URL.revokeObjectURL(u)); balloonUrls = []; // 지난 저장분은 이번 저장 때 치운다
    out.className = ''; out.textContent = '만드는 중…';
    try {
      await fontsReady([snap.caption.font, 'jua']);
      for (const [target, name] of [['mobile', 'balloon_mobile.png'], ['pc', 'balloon_pc.png']]) {
        const T = BL[target], cv = h('canvas', { width: T.w, height: T.h });
        drawBalloon(cv.getContext('2d', { willReadFrequently: true }), target, bmp, snap);
        const r = await fitPng(cv, BL.maxBytes), url = URL.createObjectURL(r.blob); balloonUrls.push(url);
        const a = h('a', { href: url, download: name }); document.body.append(a); a.click(); a.remove();
        // 브라우저가 두 번째 내려받기를 막을 수 있어서, 파일마다 다시 누를 수 있는 링크를 남긴다
        rows.push(h('a', { href: url, download: name, textContent: `${name} (${(r.blob.size / 1024).toFixed(0)}KB) 내려받기` }),
          `  ${T.w}×${T.h}px` + (r.colors ? ` (색 ${r.colors}개로 줄임)` : '') + (r.overLimit ? ' — 50KB보다 커요. 이미지를 작게 하거나 파티클을 줄여 보세요.' : '') + '\n');
        over = over || r.overLimit;
        await new Promise((res) => setTimeout(res, 300));
      }
      out.replaceChildren('저장했어요 (내려받기가 막히면 아래 링크를 눌러 주세요)\n', ...rows); out.className = over ? 'warn' : '';
    } catch (e) { out.textContent = '저장 중 문제가 생겼어요. 다시 시도해 주세요.'; out.className = 'warn'; }
    saving = false; syncSaveB();
  };

  // ---------- 저장 ----------
  // 저장 크기: SOOP 규격 또는 직접 입력(정사각형 100~1000px)
  const sizeSel = $('sizeSel'), sizeNum = $('sizeNum');
  const outSize = () => (sizeSel.value ? Math.min(1000, Math.max(100, Math.round(+sizeNum.value) || LIMITS.profile.size)) : LIMITS.profile.size);
  sizeSel.onchange = () => { $('sizeCustom').hidden = !sizeSel.value; };
  sizeNum.onchange = () => { sizeNum.value = outSize(); };
  $('save').onclick = async () => {
    if (!img || saving) return;
    saving = true; runSync();
    const btn = $('save'), bar = $('progress'), txtEl = $('saveText'), snap = JSON.parse(JSON.stringify(state)), im = img;
    btn.disabled = true; bar.hidden = txtEl.hidden = false; bar.removeAttribute('value'); txtEl.textContent = '그리는 중…';
    const cv = h('canvas'), ctx = cv.getContext('2d', { willReadFrequently: true });
    let attempt = 0, last = 0; const want = outSize();
    const render = async (size) => { // 프레임을 출력 크기로 다시 그려 픽셀로 읽는다
      cv.width = cv.height = size; const frames = [], delays = []; let t = 0;
      for (let i = 0; i < im.tl.frames.length; i++) {
        const f = im.tl.frames[i]; drawFrame(ctx, size, im.bitmaps[f.src], snap, t, im.loopMs);
        frames.push(ctx.getImageData(0, 0, size, size).data); delays.push(f.delay); t += f.delay;
        if (i % 10 === 9) await new Promise((r) => setTimeout(r, 0));
      }
      return { frames, delays };
    };
    const onProgress = (done, total) => { // 재시도마다 0부터 다시 시작하니 시도 번호를 같이 보여 준다
      if (done <= last) attempt++; if (attempt === 0) attempt = 1; last = done;
      bar.max = total; bar.value = done;
      txtEl.textContent = attempt === 1 ? `만드는 중… (${done}/${total})` : `줄이는 중… (${attempt}번째 시도, ${done}/${total})`;
    };
    try {
      await fontsReady([snap.caption.font]);
      const r = await fitGif(render, { size: want, maxBytes: LIMITS.profile.maxBytes, transparent: true, onProgress });
      const url = URL.createObjectURL(new Blob([r.bytes], { type: 'image/gif' }));
      const a = h('a', { href: url, download: 'profile.gif' }); document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      const kb = (r.bytes.length / 1024).toFixed(0), notes = [];
      if (r.size < want) notes.push('크기를 줄였어요');
      if (r.frameStep > 1) notes.push('프레임을 절반으로 줄였어요');
      if (r.colors < 256) notes.push(`색을 ${r.colors}개로 줄였어요`);
      const line = `저장했어요: ${r.size}×${r.size}px · ${kb}KB` + (notes.length ? ' (' + notes.join(', ') + ')' : '');
      setStatus(r.overLimit ? `${line}. 그래도 ${LIMITS.profile.maxBytes / 1024 / 1024}MB 제한보다 커요. 파티클이나 자막을 줄여 보세요.` : line, r.overLimit);
      if (im.tl.truncated) txtEl.textContent = '긴 움짤이라 앞 10초만 사용했어요.'; else txtEl.hidden = true;
    } catch (e) { setStatus('저장 중 문제가 생겼어요. 다시 시도해 주세요.', true); txtEl.hidden = true; }
    bar.hidden = true; saving = false; btn.disabled = false; runSync();
  };

  // ---------- 설정 기억 · 되돌리기 ----------
  // 탭마다 따로 50칸까지 기록한다 (사진·저장 상태·탭은 건드리지 않고, 설정 글자만 둔다). 설정은 localStorage 한 키에 0.5초 모아서 저장
  const tabState = () => (mode === 'balloon' ? bstate : mode === 'banner' ? nstate : state), snap = (o) => JSON.stringify(o);
  const DEF = { profile: snap(state), balloon: snap(bstate), banner: snap(nstate) };
  const store = (fn) => { try { fn(localStorage); } catch (e) { /* 저장소가 막혀도 편집은 그대로 된다 */ } };
  function saveNow() { clearTimeout(saveTimer); saveTimer = 0; store((ls) => ls.setItem(SettingsStore.KEY, SettingsStore.serialize(state, bstate, nstate))); }
  function saveSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(saveNow, 500); }
  function updateBtns() { const h0 = hist[mode]; if (!h0) return; $('undo').disabled = !h0.canUndo(); $('redo').disabled = !h0.canRedo(); }
  function commit() { clearTimeout(commitTimer); commitTimer = 0; hist[mode].push(snap(tabState())); updateBtns(); saveSoon(); }
  function commitSoon() { clearTimeout(commitTimer); commitTimer = setTimeout(commit, 400); } // 휠처럼 계속 이어지는 조작은 멈춘 뒤 한 번
  function go(dir) {
    const a = document.activeElement; if (commitTimer || (a && a.matches && a.matches('input[type=text]'))) commit(); // 쓰는 중인 글자도 먼저 기록 (사파리는 버튼을 눌러도 입력칸에서 안 벗어난다)
    const s = dir < 0 ? hist[mode].undo() : hist[mode].redo(); if (s === null) return;
    const t = tabState(); SettingsStore.fill(t, JSON.parse(s)); bhov = false;
    if (t.caption.text) useFont(t.caption.font);
    changed(); updateBtns(); saveSoon();
  }
  let startSaved = null;
  store((ls) => { startSaved = SettingsStore.parse(ls.getItem(SettingsStore.KEY), validateState, BASE_STATE); });
  if (startSaved) { if (startSaved.profile) SettingsStore.fill(state, startSaved.profile); if (startSaved.balloon) SettingsStore.fill(bstate, startSaved.balloon); if (startSaved.banner) SettingsStore.fill(nstate, startSaved.banner); state.mode = 'profile'; }
  [state, bstate, nstate].forEach((t) => { if (t.caption.text) useFont(t.caption.font); });
  syncers.push(() => { // 되돌리기·불러오기로 글자가 바뀌면 입력칸도 맞춘다 (같을 땐 건드리지 않아 입력 중 커서가 안 튄다)
    if (txt.value !== state.caption.text) txt.value = state.caption.text;
    if (btxt.value !== bstate.caption.text) btxt.value = bstate.caption.text;
    if (numIn.value !== bstate.number.text) numIn.value = bstate.number.text;
    if (ntxt.value !== nstate.caption.text) ntxt.value = nstate.caption.text;
  });
  hist.profile = SettingsStore.createHistory(snap(state)); hist.balloon = SettingsStore.createHistory(snap(bstate)); hist.banner = SettingsStore.createHistory(snap(nstate));
  changed(); updateBtns();
  $('undo').onclick = () => go(-1);
  $('redo').onclick = () => go(1);
  $('resetAll').onclick = () => {
    clearTimeout(commitTimer); commitTimer = 0; clearTimeout(saveTimer); saveTimer = 0;
    SettingsStore.fill(state, JSON.parse(DEF.profile)); SettingsStore.fill(bstate, JSON.parse(DEF.balloon)); SettingsStore.fill(nstate, JSON.parse(DEF.banner)); bhov = nhov = false;
    hist.profile.push(snap(state)); hist.balloon.push(snap(bstate)); hist.banner.push(snap(nstate)); store((ls) => ls.removeItem(SettingsStore.KEY));
    changed(); updateBtns(); if (!saving) setStatus('설정을 처음 상태로 돌렸어요. 이미지는 그대로예요.');
  };
  document.addEventListener('keydown', (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    const k = e.code === 'KeyZ' ? 'z' : e.code === 'KeyY' ? 'y' : e.key.toLowerCase(); if (k !== 'z' && k !== 'y') return; // 한글 입력 상태에선 key 가 달라서 code 도 본다
    if (e.target.matches && e.target.matches('input[type=text],textarea')) return; // 글자 입력 중엔 브라우저 기본 되돌리기를 살린다
    e.preventDefault(); go(k === 'y' || e.shiftKey ? 1 : -1);
  });
  // PC 화면에서는 미리보기 칸에 스크롤이 생기지 않게, 넘치는 만큼 미리보기를 줄인다 (끌기 좌표는 getBoundingClientRect 라 그대로 맞는다)
  const stageMain = $('stageMain'), fit = () => {
    const els = ['view', 'drop', 'bview', 'nview'].map($); els.forEach((e) => { e.style.zoom = ''; });
    const el = els.find((e) => e.offsetHeight), over = stageMain.scrollHeight - stageMain.clientHeight;
    if (el && over > 0 && matchMedia('(min-width: 721px)').matches) el.style.zoom = Math.max(0.5, (el.offsetHeight - over - 2) / el.offsetHeight);
  };
  const ro = new ResizeObserver(() => requestAnimationFrame(fit)); [stageMain, ...stageMain.children].forEach((e) => ro.observe(e));
  window.addEventListener('pagehide', () => { if (saveTimer) saveNow(); });
})();
