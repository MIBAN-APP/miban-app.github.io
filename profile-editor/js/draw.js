// 프로필 그리기 (브라우저 전용: 캔버스 필요). Node 에서 불러와도 에러 없이 함수만 노출한다.
// offsetX/offsetY 는 size 에 대한 비율(-1~1), zoom 은 1=꽉 채움(cover).
const BORDER_STYLES = ['none', 'solid', 'double', 'dots', 'glow', 'rainbow', 'lace', 'deco', 'gradient', 'neon', 'checker', 'candy', 'pearl', 'bow', 'hearts', 'pixel', 'zigzag', 'starband', 'cloud', 'wave'];
const MOTIONS = ['none', 'spin', 'breathe', 'shine', 'heartbeat', 'bounce', 'sway', 'quake', 'twirl', 'neonflicker', 'aurora', 'flash', 'float', 'jelly', 'vhs', 'pulse', 'slowzoom', 'colorshift', 'pendulum', 'bloom'];

const drawFrame = (() => {
  const P = typeof module !== 'undefined' ? require('./particles.js') : { makeParticles, particleAt, CONFETTI_COLORS };
  const SH = typeof module !== 'undefined' ? require('./shapes.js').SHAPES : SHAPES;
  const TX = typeof module !== 'undefined' ? require('./text-fx.js') : TEXT_FX, drawCaption = TX.drawCaption; // 자막은 text-fx.js
  const TAU = Math.PI * 2;
  const mk = (w, h) => SH.mk(w, h);
  const cache = {};
  const memo = (key, make, max = 8) => {
    const bag = cache[key.split('|')[0]] || (cache[key.split('|')[0]] = new Map());
    if (!bag.has(key)) { if (bag.size >= max) bag.clear(); bag.set(key, make()); }
    return bag.get(key);
  };
  const partCache = {}; // 종류별 60개

  // ---------- 테두리 (스타일·색·굵기·크기별 1회) ----------
  const lacePath = (size) => memo('lace|' + size, () => {
    const p = new Path2D(), R = size * 0.46, a = size * 0.022, n = 18, c = size / 2;
    for (let i = 0; i <= 180; i++) {
      const t = i / 180 * TAU, r = R - a + a * Math.abs(Math.sin(n * t / 2));
      p[i ? 'lineTo' : 'moveTo'](c + r * Math.cos(t), c + r * Math.sin(t));
    }
    p.closePath(); return p;
  });
  const circlePath = (size) => memo('circle|' + size, () => { const p = new Path2D(); p.arc(size / 2, size / 2, size * 0.46, 0, TAU); return p; });
  // ---------- 파티클 스프라이트 (종류+색별 1회; 색종이는 입자마다 고정 6색) ----------
  const sprite = (kind, color) => memo(`spr|${kind}|${color}`, () => SH.makeSprite(kind, color), 96);
  const borderSprite = (style, color, w, size) => memo(`border|${style}|${color}|${Math.round(w)}|${size}`, () => SH.makeBorder(style, color, w, size, lacePath), 48);
  function drawParticles(ctx, kind, color, count, W, H, tMs, loop, area) {
    const ck = kind + '|' + (area || 'all'), list = partCache[ck] || (partCache[ck] = P.makeParticles(kind, 60, 1, area)); // 60개 한 번 만들고 앞에서 자름
    const conf = kind === 'confetti' ? P.CONFETTI_COLORS.map(c => sprite(kind, c)) : null, base = conf ? null : sprite(kind, color), unit = W * 0.13; // 스프라이트는 호출당 한 번만 찾는다
    for (let i = 0, n = Math.min(count, list.length); i < n; i++) {
      const p = list[i], q = P.particleAt(p, tMs, loop), d = unit * q.scale;
      ctx.globalAlpha = Math.max(0, Math.min(1, q.alpha));
      ctx.save(); ctx.translate(q.x * W, q.y * H); ctx.rotate(q.rot); if (q.sx !== 1) ctx.scale(q.sx, 1);
      ctx.drawImage(conf ? conf[p.ci] : base, -d / 2, -d / 2, d, d); ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  // ---------- 연출용 미리 그린 그림 (크기별 1회) ----------
  const auroraTile = (size) => memo('aurora|' + size, () => { // 가로로 이어 붙여도 끊기지 않는 반투명 색띠 (정수 파장)
    const cv = mk(size, size), c = cv.getContext('2d'), cols = ['255,80,170', '40,220,180', '110,110,255', '255,190,60']; // 겹쳐 하얗게 뜨지 않도록 띠를 가늘게
    cols.forEach((col, b) => {
      const y0 = size * (0.2 + 0.2 * b), h = size * 0.11, g = c.createLinearGradient(0, -h, 0, h);
      g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(0.5, `rgba(${col},.9)`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g;
      for (let x = 0; x < size; x += 3) { c.setTransform(1, 0, 0, 1, 0, y0 + size * 0.07 * Math.sin(TAU * (b % 2 + 1) * x / size + b)); c.fillRect(x, -h, 3, 2 * h); }
    });
    return cv;
  });
  const vhsLines = (size) => memo('vhs|' + size, () => {
    const cv = mk(size, size), c = cv.getContext('2d'), g = Math.max(1, Math.round(size / 150));
    for (let y = 0; y < size; y += g * 2) { c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(0, y, size, g); c.fillStyle = y % (g * 4) ? 'rgba(255,40,120,.08)' : 'rgba(40,220,255,.08)'; c.fillRect(0, y + g, size, g); }
    return cv;
  });
  const vhsBand = (size) => memo('vhsband|' + size, () => {
    const cv = mk(size, Math.ceil(size * 0.22)), c = cv.getContext('2d'), g = c.createLinearGradient(0, 0, 0, cv.height);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, size, cv.height); return cv;
  });
  const glowRing = (color, size) => memo(`glow|${color}|${size}`, () => { // 테두리 바깥으로 번지는 빛
    const cv = mk(size, size), c = cv.getContext('2d'), m = size / 2, g = c.createRadialGradient(m, m, size * 0.44, m, m, size * 0.5);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, color); g.addColorStop(1, 'rgba(255,255,255,0)'); // 최대 밝기는 원 가장자리(0.46) 바로 바깥
    c.fillStyle = g; c.fillRect(0, 0, size, size); return cv;
  });
  const hash = (n) => { n = Math.imul(n ^ 61, 2654435761) >>> 0; n = Math.imul(n ^ (n >>> 15), 2246822519) >>> 0; return (n >>> 0) / 4294967296; }; // 시드 고정 난수 (매 프레임 같은 입력 -> 같은 값)
  const bump = (x, a, b) => x < a || x > b ? 0 : Math.pow(Math.sin(Math.PI * (x - a) / (b - a)), 2);

  const bloomGlow = (size) => memo('bloom|' + size, () => { // 별빛 번짐: 하얀 방사형 빛 + 네 갈래 반짝 (한 번만 그림)
    const d = Math.ceil(size * 0.7), cv = mk(d, d), c = cv.getContext('2d'), m = d / 2, g = c.createRadialGradient(m, m, 0, m, m, m);
    g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(0.25, 'rgba(255,255,255,.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, d, d);
    c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath();
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; c.lineTo(m + m * 0.95 * Math.cos(a), m + m * 0.95 * Math.sin(a)); c.lineTo(m + m * 0.07 * Math.cos(a + Math.PI / 4), m + m * 0.07 * Math.sin(a + Math.PI / 4)); }
    c.closePath(); c.fill(); return cv;
  });

  // ---------- 빛줄기 ----------
  const shineStrip = (size) => memo('shine|' + size, () => {
    const w = Math.ceil(size * 0.3), h = Math.ceil(size * 1.8), cv = mk(w, h), c = cv.getContext('2d');
    const g = c.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h); return cv;
  });

  // ---------- 한 프레임 ----------
  // 연출 중 화면 전체가 움직이는 것들: 이동량은 최대 0.04*size 안쪽이라 원(반지름 0.46)이 캔버스 밖으로 잘리지 않는다
  function moveAll(ctx, motion, size, fr, f) {
    const c = size / 2; let tx = 0, ty = 0, rot = 0, sx = 1, sy = 1, py = c;
    if (motion === 'breathe') sx = sy = 1 + 0.04 * Math.sin(TAU * f);
    else if (motion === 'heartbeat') sx = sy = 1 + 0.07 * (bump(fr, 0, 0.14) + 0.7 * bump(fr, 0.2, 0.34)); // 두 번 빠르게 -> 쉼
    else if (motion === 'bounce') ty = -0.038 * size * Math.abs(Math.sin(TAU * fr));                            // 루프당 두 번 통통
    else if (motion === 'sway') { rot = 0.07 * Math.sin(TAU * f); py = size * 0.96; }                           // 아래 가운데를 축으로 좌우 기울기
    else if (motion === 'quake') { const st = Math.floor(fr * 30) % 30; tx = (hash(st * 2 + 1) - 0.5) * 0.02 * size; ty = (hash(st * 2 + 2) - 0.5) * 0.02 * size; }
    else if (motion === 'float') { ty = 0.03 * size * Math.sin(TAU * f); tx = 0.015 * size * Math.sin(2 * TAU * f); }
    else if (motion === 'slowzoom') sx = sy = 1 + 0.08 * (0.5 - 0.5 * Math.cos(TAU * f)); // 1 -> 1.08 -> 1 한 번 (원 반지름 0.46*1.08 < 0.5)
    else if (motion === 'pendulum') { rot = 0.1047 * Math.sin(TAU * f); py = size * 0.2; } // 윗부분 축으로 +-6도 (이 축이면 원 가장자리가 캔버스 밖으로 안 나감)
    else if (motion === 'jelly') { const a = Math.sin(2 * TAU * f) * (0.6 + 0.4 * Math.cos(TAU * f)); sx = 1 + 0.06 * a; sy = 1 - 0.06 * a; }
    else return false;
    ctx.translate(c + tx, py + ty); ctx.rotate(rot); ctx.scale(sx, sy); ctx.translate(-c, -py);
    return true;
  }
  const draw = function drawFrame(ctx, size, bitmap, state, tMs, loopMs) {
    const loop = loopMs > 0 ? loopMs : 1, f = tMs / loop, fr = f - Math.floor(f), k = size / 300;
    const { border, particle, caption, motion } = state, lace = border.style === 'lace';
    const twirl = motion === 'twirl' ? TAU * (fr - Math.sin(TAU * fr) / TAU) : 0; // 부드럽게 시작·끝나는 한 바퀴
    ctx.clearRect(0, 0, size, size);
    ctx.save();
    moveAll(ctx, motion, size, fr, f);
    if (motion === 'pulse') { // 테두리 바깥 빛 (테두리 아래에 깔림)
      const g = 0.5 + 0.5 * Math.sin(TAU * f), sc = 0.98 + 0.03 * g;
      ctx.save(); ctx.globalAlpha = 0.25 + 0.75 * g; ctx.translate(size / 2, size / 2); ctx.scale(sc, sc); ctx.drawImage(glowRing(border.color, size), -size / 2, -size / 2); ctx.restore();
    }
    ctx.save();
    ctx.clip(lace ? lacePath(size) : circlePath(size)); // 원 밖은 투명
    if (twirl) { ctx.translate(size / 2, size / 2); ctx.rotate(twirl); ctx.translate(-size / 2, -size / 2); }
    if (state.bg && state.bg !== 'transparent') { ctx.fillStyle = state.bg; ctx.fillRect(-size, -size, size * 3, size * 3); }
    let ix = 0, iy = 0, iw = 0, ih = 0;
    if (bitmap) {
      const sc = Math.max(size / bitmap.width, size / bitmap.height) * state.zoom; iw = bitmap.width * sc; ih = bitmap.height * sc;
      ix = (size - iw) / 2 + state.offsetX * size; iy = (size - ih) / 2 + state.offsetY * size; ctx.drawImage(bitmap, ix, iy, iw, ih);
    }
    if (motion === 'aurora') { // 이미지 위에 얹는 부드러운 색띠 (이미지는 또렷하게 보임)
      ctx.globalAlpha = 0.4; ctx.drawImage(auroraTile(size), -fr * size, 0); ctx.drawImage(auroraTile(size), (1 - fr) * size, 0); ctx.globalAlpha = 1;
    }
    if (motion === 'shine') {
      ctx.save(); ctx.translate(size / 2, size / 2); ctx.rotate(0.5);
      ctx.drawImage(shineStrip(size), (-0.95 + 1.9 * (f - Math.floor(f))) * size - size * 0.15, -size * 0.9); ctx.restore();
    }
    if (motion === 'vhs') { // 살짝 어긋난 잔상 + 가로 줄무늬 + 천천히 올라가는 밝은 띠
      if (bitmap) { ctx.globalAlpha = 0.3; ctx.drawImage(bitmap, ix + (0.008 + 0.008 * hash(Math.floor(fr * 12))) * size, iy, iw, ih); ctx.globalAlpha = 1; }
      ctx.drawImage(vhsLines(size), 0, 0); ctx.drawImage(vhsBand(size), 0, (1.2 - fr * 1.4) * size - size * 0.22);
    }
    if (motion === 'bloom') { // 오른쪽 위 모서리에서 커졌다 작아지는 빛
      const g = 0.5 - 0.5 * Math.cos(TAU * f), d = size * 0.7 * (0.45 + 0.55 * g);
      ctx.globalAlpha = 0.35 + 0.65 * g; ctx.drawImage(bloomGlow(size), size * 0.78 - d / 2, size * 0.22 - d / 2, d, d); ctx.globalAlpha = 1;
    }
    if (motion === 'flash') { ctx.globalAlpha = 0.8 * bump(fr, 0, 0.14); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, size, size); ctx.globalAlpha = 1; }
    ctx.restore(); // 테두리·파티클·자막은 원 밖으로 나와도 된다(캔버스 안에서)
    const neonOnly = motion === 'neonflicker' && border.style === 'none'; // 테두리가 없으면 깜빡일 가는 네온 링을 대신 그림
    if (neonOnly || (border.style !== 'none' && border.width > 0)) {
      const spr = neonOnly ? borderSprite('neon', border.color, 10 * k, size) : borderSprite(border.style, border.color, border.width * k, size);
      const flick = motion === 'neonflicker' ? (hash(Math.floor(fr * 24) % 24 + 7) < 0.3 ? 0.25 : 0.9 + 0.1 * Math.sin(3 * TAU * f)) : 1;
      ctx.globalAlpha = flick;
      if ((motion === 'spin' || border.style === 'rainbow' || twirl) && !lace && !neonOnly) { ctx.save(); ctx.translate(size / 2, size / 2); ctx.rotate(twirl || TAU * f); ctx.drawImage(spr, -size / 2, -size / 2); ctx.restore(); }
      else ctx.drawImage(spr, 0, 0);
      ctx.globalAlpha = 1;
    }
    if (motion === 'colorshift') { // 색상이 한 바퀴 도는 옅은 덮개: 그려진 부분(이미지·테두리) 위에만 얹힌다
      ctx.save(); ctx.clip(lace ? lacePath(size) : circlePath(size)); ctx.globalCompositeOperation = 'source-atop'; ctx.globalAlpha = 0.2;
      ctx.fillStyle = `hsl(${Math.round(fr * 360) % 360},85%,60%)`; ctx.fillRect(0, 0, size, size); ctx.restore();
    }
    if (particle.kind !== 'none' && particle.count > 0) drawParticles(ctx, particle.kind, particle.color, particle.count, size, size, tMs, loop, particle.area);
    if (caption && caption.text) drawCaption(ctx, size, caption, tMs, loop);
    ctx.restore();
  };
  // ---------- 시그니처 풍선 (투명 PNG, 움직임 없음) ----------
  // target: 'mobile' | 'pc'. 꾸밈 영역 밖(모바일 위 84px 등)에는 아무것도 그리지 않는다.
  draw.balloon = function drawBalloon(ctx, target, bitmap, st) {
    const B = (typeof module !== 'undefined' ? require('./limits.js') : LIMITS).balloon, T = B[target], a = T.area;
    ctx.clearRect(0, 0, T.w, T.h);
    ctx.save(); ctx.beginPath(); ctx.rect(a.x, a.y, a.w, a.h); ctx.clip(); ctx.translate(a.x, a.y);
    if (bitmap) {
      const sc = Math.max(a.w / bitmap.width, a.h / bitmap.height) * st.zoom, w = bitmap.width * sc, h = bitmap.height * sc;
      ctx.drawImage(bitmap, (a.w - w) / 2 + st.offsetX * a.w, (a.h - h) / 2 + st.offsetY * a.h, w, h);
    }
    const pt = st.particle;
    if (pt.kind !== 'none' && pt.count > 0) drawParticles(ctx, pt.kind, pt.color, pt.count, a.w, a.h, 0, 1, pt.area);
    if (st.caption.text) { // drawCaption 은 가로 기준(size)이라 높이 비율을 가로 기준으로 바꿔 넘긴다
      ctx.save(); drawCaption(ctx, a.w, Object.assign({}, st.caption, { anim: 'none', y: st.caption.y * a.h / a.w, h: a.h }), 0, 1); ctx.restore();
    }
    const num = st.number.text;
    if (num) { // 배민 주아(SOOP 글꼴) -> 맑은 고딕 순서. 글자+테두리 5px 가 영역 안에 다 들어오게 위치를 맞춘다
      ctx.font = `${T.fontPx}px jua, "Malgun Gothic", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      const { x, y } = draw.numberBox(ctx, target, st);
      ctx.strokeStyle = '#000'; ctx.lineWidth = 10; ctx.strokeText(num, x, y);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.strokeText(num, x, y);
      ctx.fillStyle = '#ff0000'; ctx.fillText(num, x, y);
    }
    ctx.restore();
    if (T.bar) { // shortcut: 막대 모양은 SOOP 가이드 그림을 보고 맞춘 근사값 (흰 채움, 안쪽 1px #B2B2B2, 모서리 6px)
      const b = T.bar, r = 6, rr = (x, y, w, h, rad) => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, rad) : ctx.rect(x, y, w, h); };
      rr(b.x, b.y, b.w, b.h, r); ctx.fillStyle = '#fff'; ctx.fill();
      rr(b.x + 0.5, b.y + 0.5, b.w - 1, b.h - 1, r - 0.5); ctx.strokeStyle = '#b2b2b2'; ctx.lineWidth = 1; ctx.stroke();
    }
  };
  // ---------- 방송국 배너 (멈춘 그림) ----------
  // 자막은 가로 기준으로 그리므로 높이 비율을 가로 기준으로 바꾸고, 크기는 capK 로 배너 모양에 맞춘다
  draw.bannerCaption = (kind, cap) => {
    const T = (typeof module !== 'undefined' ? require('./limits.js') : LIMITS).banner[kind];
    return Object.assign({}, cap, { anim: 'none', y: cap.y * T.h / T.w, h: T.h, k: (cap.k || 1) * T.capK });
  };
  draw.banner = function (ctx, bitmap, st) {
    const T = (typeof module !== 'undefined' ? require('./limits.js') : LIMITS).banner[st.size], w = T.w, h = T.h;
    ctx.save(); ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = st.bg; ctx.fillRect(0, 0, w, h); // JPG 는 투명이 없어서 바탕색을 항상 깐다
    if (bitmap) {
      const sc = Math.max(w / bitmap.width, h / bitmap.height) * st.zoom, iw = bitmap.width * sc, ih = bitmap.height * sc;
      ctx.drawImage(bitmap, (w - iw) / 2 + st.offsetX * w, (h - ih) / 2 + st.offsetY * h, iw, ih);
    }
    const pt = st.particle;
    if (pt.kind !== 'none' && pt.count > 0) drawParticles(ctx, pt.kind, pt.color, pt.count, w, h, 0, 1, pt.area);
    if (st.caption.text) { ctx.save(); drawCaption(ctx, w, draw.bannerCaption(st.size, st.caption), 0, 1); ctx.restore(); }
    const f = st.frame;
    if (f.width > 0) { ctx.strokeStyle = f.color; ctx.lineWidth = f.width; ctx.strokeRect(f.width / 2, f.width / 2, w - f.width, h - f.width); }
    ctx.restore();
  };
  // 숫자 상자 (영역 기준 가운데 x,y 와 반폭 hw·반높이 hh). 글자+테두리 5px 가 영역 안에 다 들어오게 맞춘다. 그릴 때와 누른 곳 판단에 같이 쓴다
  draw.numberBox = function (ctx, target, st) {
    const T = (typeof module !== 'undefined' ? require('./limits.js') : LIMITS).balloon[target], a = T.area;
    ctx.font = `${T.fontPx}px jua, "Malgun Gothic", sans-serif`;
    const hw = ctx.measureText(st.number.text).width / 2 + 5, hh = T.fontPx * 0.5 + 5;
    return { x: Math.max(hw, Math.min(a.w - hw, st.number.x * a.w)), y: Math.max(hh, Math.min(a.h - hh, st.number.y * a.h)), hw, hh };
  };
  draw.clearWidths = () => TX.clearAll(); // 글꼴이 막 등록되면 호출 (폴백 글꼴로 잰 폭 버리기)
  return draw;
})();
const drawBalloon = drawFrame.balloon, drawBanner = drawFrame.banner;
if (typeof module !== 'undefined') module.exports = { drawFrame, drawBalloon, drawBanner, BORDER_STYLES, CAPTION_ANIMS: require('./text-fx.js').CAPTION_ANIMS, CAPTION_STYLES: require('./text-fx.js').CAPTION_STYLES, MOTIONS };
