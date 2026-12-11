// 자막 그리기: 움직임 25 × 꾸밈 10 (아무거나 조합). 브라우저 전용 캔버스를 쓰지만 Node 에서 불러와도 에러 없이 노출만 한다.
// 글자 한 개 그림(스프라이트)을 글자·글꼴·꾸밈·색별로 한 번만 구워 두고 매 프레임에는 옮겨 그리기만 한다 (네온·글리터·그라데이션도 미리 굽기).
const CAPTION_ANIMS = ['none', 'bounce', 'twinkle', 'rainbow', 'wobble', 'wave', 'typing', 'fadein', 'pop', 'marquee', 'jump', 'neon', 'spinchar', 'stretch', 'shake', 'sparkle',
  'flyleft', 'flyright', 'flytop', 'flybottom', 'flydiag', 'spinin', 'zoomin', 'gather', 'stagger'];
const CAPTION_STYLES = ['outline', 'double', 'shadow', 'neon', 'gradient', 'block3d', 'rainbowoutline', 'glitter', 'bubble', 'ribbon'];

const TEXT_FX = (() => {
  const FL = typeof module !== 'undefined' ? require('./fonts.js').FONTS : FONTS;
  const TAU = Math.PI * 2, FALLBACK = '"Malgun Gothic", sans-serif';
  // 글꼴 id -> CSS font (불러온 글꼴은 id 이름으로 등록됨, 아직이면 기본 글꼴로 대신 그림)
  const fontOf = (id, fs) => id && id !== 'default' && FL.some(f => f.id === id) ? `${fs}px "${id}", ${FALLBACK}` : `bold ${fs}px ${FALLBACK}`;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const hash = (n) => { n = Math.imul(n ^ 61, 2654435761) >>> 0; n = Math.imul(n ^ (n >>> 15), 2246822519) >>> 0; return (n >>> 0) / 4294967296; };
  const bump = (x, a, b) => x < a || x > b ? 0 : Math.pow(Math.sin(Math.PI * (x - a) / (b - a)), 2);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const hex = (col) => { const m = /^#([0-9a-f]{6})$/i.exec(col); return m ? [0, 2, 4].map(i => parseInt(m[1].substr(i, 2), 16)) : null; };
  const shade = (col, t) => { const v = hex(col); if (!v) return col; const to = t > 0 ? 255 : 0, a = Math.abs(t); return `rgb(${v.map(x => Math.round(x + (to - x) * a)).join(',')})`; }; // t>0 밝게, t<0 어둡게
  const lum = (col) => { const v = hex(col); return v ? (0.299 * v[0] + 0.587 * v[1] + 0.114 * v[2]) / 255 : 0.5; };

  // 등장 움직임: 루프의 0~35% 들어옴, 35~80% 멈춤, 80~100% 사라짐. 시작·끝은 투명이라 루프가 끊김 없이 이어진다
  const ENTER = { flyleft: [-1, 0], flyright: [1, 0], flytop: [0, -1], flybottom: [0, 1], flydiag: [-0.7, -0.7] };
  const isEnter = (a) => a in ENTER || a === 'spinin' || a === 'zoomin' || a === 'gather' || a === 'stagger';
  const back = (u) => { u = Math.pow(clamp(u, 0, 1), 2.3); return 1 + 2.4 * Math.pow(u - 1, 3) + 1.4 * Math.pow(u - 1, 2); }; // 살짝 튕기는 도착. 앞쪽을 천천히 (u^2.3) 시작해 날아오는 게 보이게

  // ---------- 폭·스프라이트 캐시 (개수 제한) ----------
  const widths = new Map(), sprites = new Map(), tiles = new Map();
  function charW(ctx, ch) {
    const k = ctx.font + ch; if (!widths.has(k)) { if (widths.size > 400) widths.clear(); widths.set(k, ctx.measureText(ch).width); }
    return widths.get(k);
  }
  const clearAll = () => { widths.clear(); sprites.clear(); }; // 글꼴이 막 불러와지면 폭·글자 그림 다시 만들기
  if (typeof document !== 'undefined' && document.fonts) document.fonts.addEventListener('loadingdone', clearAll);

  // 글리터 무늬 타일 (색·크기별 1회): 바탕색 위에 알록달록한 점·십자 반짝
  function glitterTile(base, fs) {
    const S = Math.max(8, Math.round(fs * 0.42)), key = base + '|' + S;
    if (tiles.has(key)) return tiles.get(key);
    if (tiles.size > 32) tiles.clear();
    const cv = mk(S, S), c = cv.getContext('2d'), u = S / 18; c.fillStyle = base; c.fillRect(0, 0, S, S);
    const cols = ['#ffb300', '#ff5fa8', '#3db8ff', '#ffffff', '#a678ff'];
    for (let i = 0; i < 5; i++) {
      const x = hash(i * 3 + 1) * S, y = hash(i * 3 + 2) * S, r = (0.8 + hash(i * 3 + 3) * 0.7) * u; c.fillStyle = cols[i % 5];
      c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
      if (i < 1) { c.fillRect(x - r * 2.4, y - 0.5 * u, r * 4.8, u); c.fillRect(x - 0.5 * u, y - r * 2.4, u, r * 4.8); } // 십자 반짝
    }
    const pat = c.createPattern(cv, 'repeat'); tiles.set(key, pat); return pat;
  }

  // 글자 하나를 가운데 기준으로 스프라이트에 굽는다. style 'plain' 은 말풍선·리본 위 글자(어두운 테두리), 'mask' 는 반짝이 띠용 흰 모양
  function paint(c, ch, fs, style, fill, outline, idx, line) {
    const oc = outline || '#8f98ab', lw = (k) => { c.lineWidth = fs * k; };
    const ring = (col, k, dx, dy) => { if (!line && style !== 'neon') return; lw(k); c.strokeStyle = col; c.strokeText(ch, dx || 0, dy || 0); };
    if (style === 'mask') { c.fillStyle = lum(fill) > 0.8 ? '#ffc933' : '#fff'; c.fillText(ch, 0, 0); return; } // 흰 글자 위에선 흰 띠가 안 보여서 금빛
    if (style === 'plain') { ring(shade(oc, -0.45), 0.16); c.fillStyle = fill; c.fillText(ch, 0, 0); return; }
    if (style === 'outline') { if (outline) ring(outline, 0.2); c.fillStyle = fill; c.fillText(ch, 0, 0); return; }
    if (style === 'double') { ring('#ffffff', 0.44); ring(oc, 0.24); c.fillStyle = fill; c.fillText(ch, 0, 0); return; }
    if (style === 'shadow') {
      c.fillStyle = 'rgba(30,20,60,.34)'; ring('rgba(30,20,60,.34)', 0.2, fs * 0.07, fs * 0.1); c.fillText(ch, fs * 0.07, fs * 0.1);
      ring(oc, 0.18); c.fillStyle = fill; c.fillText(ch, 0, 0); return;
    }
    if (style === 'neon') { // 빛 번짐은 글자 그림에 한 번만 굽는다
      c.shadowColor = oc; c.shadowBlur = fs * 0.5; ring(oc, 0.12); ring(oc, 0.12); c.shadowBlur = 0;
      ring(shade(oc, -0.25), 0.14); c.fillStyle = lum(fill) > 0.8 ? fill : shade(fill, 0.55); c.fillText(ch, 0, 0); return;
    }
    if (style === 'gradient') {
      ring(shade(oc, -0.2), 0.2); const g = c.createLinearGradient(0, -fs * 0.5, 0, fs * 0.5), white = lum(fill) > 0.9; // 흰 글자는 아래로 갈수록 테두리 색이 번진다
      g.addColorStop(0, white ? '#ffffff' : fill); g.addColorStop(1, white ? shade(oc, 0.3) : shade(fill, 0.7)); c.fillStyle = g; c.fillText(ch, 0, 0); return;
    }
    if (style === 'block3d') {
      const dark = shade(oc, -0.5);
      for (let k = 7; k >= 1; k--) { ring(dark, 0.2, 0, k * fs * 0.035); c.fillStyle = dark; c.fillText(ch, 0, k * fs * 0.035); }
      ring(oc, 0.2); c.fillStyle = fill; c.fillText(ch, 0, 0); return;
    }
    if (style === 'rainbowoutline') { ring(`hsl(${(idx * 47) % 360},95%,60%)`, 0.24); c.fillStyle = fill; c.fillText(ch, 0, 0); return; }
    if (style === 'glitter') { ring(shade(oc, -0.3), 0.2); c.fillStyle = glitterTile(fill, fs); c.fillText(ch, 0, 0); return; }
  }
  function sprite(ch, font, fs, w, style, fill, outline, idx, line = true) {
    const key = `${font}|${style}|${fill}|${outline}|${line}|${style === 'rainbowoutline' ? (idx * 47) % 360 : ''}|${ch}`;
    let s = sprites.get(key); if (s) return s;
    if (sprites.size >= 600) sprites.clear();
    const pad = Math.ceil(fs * 0.6), W = Math.ceil(w + fs * 0.4) + 2 * pad, H = Math.ceil(fs * 1.5) + 2 * pad, cv = mk(W, H), c = cv.getContext('2d');
    c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.translate(W / 2, H / 2);
    paint(c, ch, fs, style, fill, outline, idx, line); s = { cv, W, H }; sprites.set(key, s); return s;
  }

  // ---------- 배경 장식 (말풍선·리본): 매 프레임 간단한 도형만 그린다 ----------
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function drawBubble(ctx, x0, total, cy, fs, oc) {
    const px = fs * 0.55, h = fs * 1.55, x = x0 - px, w = total + 2 * px, y = cy - h / 2;
    ctx.fillStyle = oc; rr(ctx, x, y, w, h, h / 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + w * 0.2, y + h - 1); ctx.lineTo(x + w * 0.2 - fs * 0.15, y + h + fs * 0.45); ctx.lineTo(x + w * 0.2 + fs * 0.5, y + h - 1); ctx.closePath(); ctx.fill();
    ctx.lineWidth = Math.max(1.5, fs * 0.09); ctx.strokeStyle = 'rgba(255,255,255,.9)'; rr(ctx, x + ctx.lineWidth, y + ctx.lineWidth, w - 2 * ctx.lineWidth, h - 2 * ctx.lineWidth, h / 2); ctx.stroke();
  }
  function drawRibbon(ctx, x0, total, cy, fs, oc) {
    const px = fs * 0.7, tw = fs * 0.65, h = fs * 1.4, dh = fs * 0.3, xl = x0 - px, xr = x0 + total + px, top = cy - h / 2, bot = cy + h / 2;
    ctx.fillStyle = shade(oc, -0.25);
    for (const s of [-1, 1]) { // 뒤로 접힌 양끝 (끝이 제비꼬리 모양)
      const e = s < 0 ? xl : xr, o = e + s * tw, i = e - s * fs * 0.2;
      ctx.beginPath(); ctx.moveTo(i, top + dh); ctx.lineTo(o, top + dh); ctx.lineTo(o - s * fs * 0.3, cy + dh); ctx.lineTo(o, bot + dh); ctx.lineTo(i, bot + dh); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = shade(oc, -0.55); // 접히는 그림자 삼각형
    for (const s of [-1, 1]) { const e = s < 0 ? xl : xr; ctx.beginPath(); ctx.moveTo(e, bot); ctx.lineTo(e - s * fs * 0.2, bot); ctx.lineTo(e - s * fs * 0.2, bot + dh); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = oc; ctx.fillRect(xl, top, xr - xl, h);
    ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(xl, top, xr - xl, h * 0.28); // 윗면 빛
  }

  // 글자 크기를 폭에 맞게 줄이되 size 의 0.09 아래로는 안 내린다 (그보다 길면 양쪽이 잘린다)
  const capFs = (fs, total, limit, size) => Math.max(Math.min(fs, Math.round(size * 0.09)), Math.floor(fs * limit / total));
  // 이 자막이 최소 글자 크기로도 안 들어가 잘리는지 (입력할 때만 부르는 측정)
  function captionCut(ctx, size, cap) {
    const chars = Array.from((cap.text || '').trim()); if (!chars.length) return false;
    const fs = Math.round(size * 0.09), extra = cap.style === 'bubble' ? 1.1 : cap.style === 'ribbon' ? 2.7 : 0;
    ctx.save(); ctx.font = fontOf(cap.font, fs);
    const total = chars.reduce((a, ch) => a + charW(ctx, ch), 0); ctx.restore();
    return total + extra * fs > size * (extra ? 0.96 : 0.9);
  }
  // ---------- 자막 한 줄 ----------
  // 글자 크기·폭 맞추기 (그릴 때와 상자를 잴 때 같이 쓴다). 끝나면 ctx.font 가 맞춘 글꼴이다
  function fit(ctx, size, cap, chars) {
    const style = cap.style || 'outline';
    let fs = Math.round(size * 0.15 * (cap.k || 1)); // cap.k: 아이콘용 글자 키우기(보통 없음)
    ctx.font = fontOf(cap.font, fs);
    let total = chars.reduce((a, ch) => a + charW(ctx, ch), 0);
    if (total > size * 0.9) { fs = capFs(fs, total, size * 0.9, size); ctx.font = fontOf(cap.font, fs); total = chars.reduce((a, ch) => a + charW(ctx, ch), 0); }
    const extra = style === 'bubble' ? 1.1 : style === 'ribbon' ? 2.7 : 0; // 배경이 캔버스 밖으로 안 나가게 글자를 더 줄인다
    if (extra && total + extra * fs > size * 0.96) { fs = capFs(fs, total + extra * fs, size * 0.96, size); ctx.font = fontOf(cap.font, fs); total = chars.reduce((a, ch) => a + charW(ctx, ch), 0); }
    const w = total + (extra || 0.3) * fs, x = cap.x == null ? 0.5 : cap.x; // w: 꾸밈 배경(없으면 외곽선 여유)까지 포함한 폭
    // 위·아래 여유: 글자 위쪽 0.85fs(네온은 빛 번짐까지 1.2fs)+1px, 아래쪽은 말풍선 꼬리·리본 접힘·입체 두께까지. 가운데 y 도 x 처럼 안 잘리게 제한 (풍선은 cap.h 가 영역 높이)
    const up = (style === 'neon' ? 1.2 : 0.85) * fs + 1, dn = up + (style === 'bubble' ? 0.45 : style === 'ribbon' ? 0.3 : style === 'block3d' ? 0.25 : 0) * fs, H = cap.h || size;
    return { fs, total, extra, w, up, dn, cx: w >= size ? size / 2 : clamp(x * size, w / 2, size - w / 2), cy: clamp(cap.y * size, up, H - dn) }; // 가운데 x: 상자가 캔버스 밖으로 안 나가게 제한
  }
  // 자막 상자 {x, y, w, h} (꾸밈 배경 포함, 움직임 없는 위치 기준). 글자가 없으면 null. 누른 곳 판단용이라 눌렀을 때만 부른다
  function captionBox(size, cap, ctx) {
    const chars = Array.from((cap.text || '').trim()); if (!chars.length || cap.show === false) return null;
    const old = ctx.font, r = fit(ctx, size, cap, chars), cy = r.cy, up = r.up, down = r.dn; ctx.font = old;
    if (cap.anim === 'marquee') return { x: 0, y: cy - up, w: size, h: up + down }; // 흐르는 자막은 가로 전체가 움직이는 자리
    return { x: r.cx - r.w / 2, y: cy - up, w: r.w, h: up + down };
  }
  function drawCaption(ctx, size, cap, t, loop) {
    const chars = Array.from(cap.text.trim()); if (!chars.length || cap.show === false) return;
    const style = cap.style || 'outline', anim = cap.anim, bgS = style === 'bubble' || style === 'ribbon', oc = cap.outline || '#8f98ab';
    const { fs, total, cx, cy } = fit(ctx, size, cap, chars);
    const font = ctx.font, ws = chars.map(ch => charW(ctx, ch)), n = chars.length, f = t / loop, fr = f - Math.floor(f);
    const gstyle = bgS ? 'plain' : style;
    const ent = isEnter(anim), e = ent ? back(fr / 0.35) : 1, ex = ent ? smooth((fr - 0.8) / 0.2) : 0, ga = ent ? smooth(fr / 0.15) * (1 - ex) : 1; // e: 들어온 정도, ex: 사라지는 정도, ga: 전체 투명도
    ctx.save();
    if (ENTER[anim]) { const d = ENTER[anim], k = 1 - e, x4 = size * 0.04 * ex, sx0 = clamp(d[0] * size * 0.3, size * 0.05 - cx, size * 0.95 - cx), sy0 = clamp(d[1] * size * 0.3, size * 0.05 - cy, size * 0.95 - cy); ctx.translate(sx0 * k - d[0] * x4, sy0 * k - d[1] * x4); } // 시작 자리가 그림 안(0.05~0.95)에 있게 맞춘다
    else if (anim === 'spinin' || anim === 'zoomin') { const s = anim === 'spinin' ? 0.2 + 0.8 * e : 0.08 + 0.92 * e; ctx.translate(cx, cy); if (anim === 'spinin') ctx.rotate(-TAU * (1 - e)); ctx.scale(s, s); ctx.translate(-cx, -cy); }
    ctx.globalAlpha = ga;
    if (anim === 'marquee') { ctx.beginPath(); ctx.rect(size * 0.05, 0, size * 0.9, size); ctx.clip(); } // 원 폭 안에서만 흐른다
    const P = total + size * 0.12; // 마키: 한 바퀴 거리 = 글자 폭 + 간격 (복사본이 이어져 끊김 없음)
    const x0 = (anim === 'marquee' ? size / 2 : cx) - total / 2, shift = anim === 'marquee' ? fr * P : 0;
    if (bgS) (style === 'bubble' ? drawBubble : drawRibbon)(ctx, x0, total, cy, fs, oc);
    for (let k = -1; k <= 1; k++) {
      const base = x0 + shift + (anim === 'marquee' ? k * P : 0);
      if (anim !== 'marquee' && k) continue;
      if (anim === 'marquee' && (base > size * 0.95 || base + total < size * 0.05)) continue;
      let x = base;
      const typed = anim === 'typing' ? Math.min(n, Math.floor(fr / 0.6 * n) + 1) : n;
      for (let i = 0; i < n; i++) {
        const ch = chars[i], w = ws[i], gx = x + w / 2; x += w;
        if (i >= typed || !ch.trim()) continue;
        let dx = 0, dy = 0, rot = 0, a = 1, sx = 1, sy = 1, fill = cap.color, lit = false;
        const g = (((fr - i * 0.04) % 1) + 1) % 1, s0 = i / n * 0.7; // g: 글자마다 조금씩 늦는 진행도, s0: 한 글자씩 차례로 할 때의 시작 시점
        if (anim === 'bounce') dy = -Math.abs(Math.sin(Math.PI * (2 * f - i * 0.1))) * size * 0.05;
        else if (anim === 'wobble') rot = 0.2 * Math.sin(TAU * (2 * f + i * 0.1));
        else if (anim === 'twinkle') { const s = Math.sin(TAU * (2 * f + i * 0.13)); a = 0.65 + 0.35 * s; sx = sy = 1 + 0.1 * s; }
        else if (anim === 'rainbow') fill = `hsl(${Math.round(((f * 360 + i * 50) % 360) / 20) * 20 % 360},95%,65%)`; // 20도 단위로 나눠 글자 그림을 재사용 (글자가 많아도 600개 캐시 안에)
        else if (anim === 'wave') dy = Math.sin(TAU * (2 * f - i * 0.12)) * size * 0.035;
        else if (anim === 'typing') { const u = fr / 0.6 * n - i; if (u < 1) sx = sy = 0.55 + 0.45 * (1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2)); }
        else if (anim === 'fadein') a = smooth(g / 0.3) * smooth((1 - g) / 0.3);
        else if (anim === 'pop') { const u = g / 0.4; sx = sy = g < 0.4 ? 0.2 + 0.8 * (1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2)) : g < 0.85 ? 1 : 1 - 0.8 * smooth((g - 0.85) / 0.15); a = clamp(sx * 3, 0, 1); }
        else if (anim === 'jump') { const b = bump(fr, s0, s0 + 0.3); dy = -b * size * 0.09; sy = 1 + 0.1 * b; sx = 1 - 0.06 * b; }
        else if (anim === 'neon') a = hash(Math.floor(fr * 20) * 31 + i * 7) < 0.16 ? 0.25 : 0.92 + 0.08 * Math.sin(TAU * f);
        else if (anim === 'spinchar') { const u = (fr - s0) / 0.3; if (u >= 0 && u <= 1) { const c = Math.cos(TAU * u); sx = Math.abs(c) < 0.04 ? 0.04 : c; } }
        else if (anim === 'stretch') { const s = Math.sin(TAU * (2 * f - i * 0.06)); sx = 1 + 0.22 * s; sy = 1 - 0.22 * s; }
        else if (anim === 'shake') { const st = Math.floor(fr * 30) % 30; dx = (hash(st * 17 + i * 5 + 1) - 0.5) * size * 0.014; dy = (hash(st * 17 + i * 5 + 2) - 0.5) * size * 0.014; rot = (hash(st * 17 + i * 5 + 3) - 0.5) * 0.12; }
        else if (anim === 'sparkle') lit = true;
        else if (anim === 'gather') { const ang = hash(i * 13 + 5) * TAU, dist = size * (0.2 + 0.2 * hash(i * 13 + 9)); dx = clamp(Math.cos(ang) * dist, size * 0.05 - gx, size * 0.95 - gx) * (1 - e); dy = clamp(Math.sin(ang) * dist, size * 0.05 - cy, size * 0.95 - cy) * (1 - e); rot = (hash(i * 13 + 7) - 0.5) * 3 * (1 - e); }
        else if (anim === 'stagger') { const u = (fr - i / n * 0.16) / 0.19; dy = size * 0.18 * (1 - back(u)); a = smooth(u / 0.4) * (1 - ex); }
        const sp = sprite(ch, font, fs, w, gstyle, fill, cap.outline, i, cap.line !== false);
        ctx.save(); ctx.translate(Math.round(gx + dx), Math.round(cy + dy)); if (rot) ctx.rotate(rot); if (sx !== 1 || sy !== 1) ctx.scale(sx, sy); ctx.globalAlpha = a * (anim === 'stagger' ? 1 : ga);
        ctx.drawImage(sp.cv, -sp.W / 2, -sp.H / 2);
        if (lit) { // 밝은 띠(비스듬한 두 겹)가 왼쪽에서 오른쪽으로 지나간다. 글자 모양 안에서만 보이도록 흰 모양 그림을 띠 모양으로 잘라 얹는다
          const ph = fr / 0.65, bw = fs * 0.8, c = x0 - bw + ph * (total + 2 * bw) - gx, sk = fs * 0.35, h = fs;
          if (ph <= 1 && c > -w / 2 - bw - sk && c < w / 2 + bw + sk) {
            const mk2 = sprite(ch, font, fs, w, 'mask', fill, '', i);
            for (const [wd, al] of [[bw, 0.45], [bw * 0.45, 0.9]]) {
              ctx.save(); ctx.beginPath(); ctx.moveTo(c - wd / 2 + sk, -h); ctx.lineTo(c + wd / 2 + sk, -h); ctx.lineTo(c + wd / 2 - sk, h); ctx.lineTo(c - wd / 2 - sk, h); ctx.closePath(); ctx.clip();
              ctx.globalAlpha = a * al * ga; ctx.drawImage(mk2.cv, -mk2.W / 2, -mk2.H / 2); ctx.restore();
            }
          }
        }
        ctx.restore();
      }
    }
    ctx.restore();
  }
  return { drawCaption, clearAll, captionCut, capFs, captionBox };
})();
if (typeof module !== 'undefined') module.exports = { CAPTION_ANIMS, CAPTION_STYLES, drawCaption: TEXT_FX.drawCaption, clearAll: TEXT_FX.clearAll, captionCut: TEXT_FX.captionCut, capFs: TEXT_FX.capFs, captionBox: TEXT_FX.captionBox };
