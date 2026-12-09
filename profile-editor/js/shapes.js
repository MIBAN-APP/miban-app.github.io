// 파티클·테두리 모양 그리기 (스프라이트 1회 굽기용). 브라우저 전용 캔버스를 쓰지만 Node 에서 불러와도 에러 없이 노출만 한다.
const SHAPES = (() => {
  const TAU = Math.PI * 2, SPR = 64;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const hex = (col) => { const m = /^#([0-9a-f]{6})$/i.exec(col); return m ? [0, 2, 4].map(i => parseInt(m[1].substr(i, 2), 16)) : null; };
  // t>0 흰색 쪽, t<0 검정 쪽으로 섞기
  const shade = (col, t) => { const v = hex(col); if (!v) return col; const to = t > 0 ? 255 : 0, a = Math.abs(t); return `rgb(${v.map(x => Math.round(x + (to - x) * a)).join(',')})`; };
  function polyStar(c, cx, cy, ro, ri, n, rot) {
    c.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const r = i % 2 ? ri : ro, a = rot - Math.PI / 2 + i * Math.PI / n;
      c[i ? 'lineTo' : 'moveTo'](cx + r * Math.cos(a), cy + r * Math.sin(a));
    }
    c.closePath();
  }
  function shine(c, y0, y1) { // 색과 상관없이 위쪽을 밝게 (입체감)
    c.save(); c.globalCompositeOperation = 'source-atop';
    const g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, 'rgba(255,255,255,.65)'); g.addColorStop(0.6, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, SPR, SPR); c.restore();
  }
  function makeSprite(kind, color) {
    const cv = mk(SPR, SPR), c = cv.getContext('2d'), m = SPR / 2;
    c.lineJoin = c.lineCap = 'round'; c.fillStyle = c.strokeStyle = color;
    c.shadowColor = 'rgba(40,20,60,.28)'; c.shadowBlur = 3;
    if (EX[kind]) EX[kind](c, color);
    else if (kind === 'sparkle') { // 네 갈래 반짝이 + 하얀 중심
      c.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2, b = a + Math.PI / 4, a2 = a + Math.PI / 2;
        c.lineTo(m + 27 * Math.cos(a), m + 27 * Math.sin(a));
        c.quadraticCurveTo(m + 3 * Math.cos(b), m + 3 * Math.sin(b), m + 27 * Math.cos(a2), m + 27 * Math.sin(a2));
      }
      c.closePath(); c.fill(); c.shadowBlur = 0; c.fillStyle = '#fff'; c.beginPath(); c.arc(m, m, 5, 0, TAU); c.fill();
    } else if (kind === 'heart') {
      c.beginPath(); c.moveTo(m, 56);
      c.bezierCurveTo(2, 36, 8, 8, m, 20); c.bezierCurveTo(56, 8, 62, 36, m, 56); c.closePath(); c.fill();
      shine(c, 8, 50); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(19, 20, 5, 3, -0.7, 0, TAU); c.fill();
    } else if (kind === 'snow') { // 눈꽃 결정
      c.lineWidth = 4; c.strokeStyle = color;
      for (let i = 0; i < 6; i++) {
        c.save(); c.translate(m, m); c.rotate(i * Math.PI / 3);
        c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -26); c.moveTo(0, -15); c.lineTo(-7, -22); c.moveTo(0, -15); c.lineTo(7, -22); c.stroke(); c.restore();
      }
      c.beginPath(); c.arc(m, m, 4, 0, TAU); c.fill();
    } else if (kind === 'star') {
      polyStar(c, m, m + 2, 28, 13, 5, 0); c.lineWidth = 6; c.strokeStyle = color; c.stroke(); c.fill();
      shine(c, 4, 50); c.shadowBlur = 0; c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(m - 6, m - 6, 3, 0, TAU); c.fill();
    } else if (kind === 'petal') { // 끝이 살짝 갈라진 꽃잎
      c.beginPath(); c.moveTo(m, 58);
      c.bezierCurveTo(4, 44, 6, 12, 25, 6); c.quadraticCurveTo(m, 16, 39, 6); c.bezierCurveTo(58, 12, 60, 44, m, 58); c.closePath(); c.fill();
      shine(c, 6, 50);
    } else if (kind === 'bubble') {
      c.shadowBlur = 0; c.beginPath(); c.arc(m, m, 25, 0, TAU);
      const g = c.createRadialGradient(m, m, 10, m, m, 26); g.addColorStop(0, 'rgba(255,255,255,.05)'); g.addColorStop(1, 'rgba(255,255,255,.55)');
      c.fillStyle = g; c.fill(); c.lineWidth = 3; c.globalAlpha = 0.9; c.stroke(); c.globalAlpha = 1;
      c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 4; c.beginPath(); c.arc(m, m, 17, Math.PI * 1.05, Math.PI * 1.45); c.stroke();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(42, 42, 3, 0, TAU); c.fill();
    } else if (kind === 'note') { // ♪ (흰 테두리로 어디서나 또렷)
      const path = () => {
        c.beginPath(); c.ellipse(21, 48, 12, 9, -0.4, 0, TAU); c.moveTo(31, 46); c.lineTo(31, 10);
        c.quadraticCurveTo(36, 24, 52, 28);
      };
      c.strokeStyle = '#fff'; c.lineWidth = 11; path(); c.stroke();
      c.strokeStyle = color; c.lineWidth = 5; path(); c.stroke(); c.beginPath(); c.ellipse(21, 48, 12, 9, -0.4, 0, TAU); c.fill();
    } else { // firefly: 부드러운 빛 번짐
      c.shadowBlur = 0; const g = c.createRadialGradient(m, m, 0, m, m, 30);
      g.addColorStop(0, '#fff'); g.addColorStop(0.18, '#fff'); g.addColorStop(0.35, color); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.beginPath(); c.arc(m, m, 30, 0, TAU); c.fill();
    }
    return cv;
  }

  function flower(c, x, y, r, color) {
    c.fillStyle = '#fff'; c.strokeStyle = color; c.lineWidth = r * 0.25;
    for (let i = 0; i < 5; i++) { const a = i * TAU / 5; c.beginPath(); c.arc(x + r * 0.55 * Math.cos(a), y + r * 0.55 * Math.sin(a), r * 0.5, 0, TAU); c.fill(); c.stroke(); }
    c.fillStyle = color; c.beginPath(); c.arc(x, y, r * 0.38, 0, TAU); c.fill();
  }
  function makeBorder(style, color, bw, size, lacePath) {
    const cv = mk(size, size), c = cv.getContext('2d'), m = size / 2, R = size * 0.46;
    c.strokeStyle = c.fillStyle = color; c.lineCap = 'round'; c.lineJoin = 'round';
    const ring = (r, w) => { c.lineWidth = w; c.beginPath(); c.arc(m, m, r, 0, TAU); c.stroke(); };
    if (BX[style]) BX[style](c, color, bw, size, m, R, ring);
    else if (style === 'solid') ring(R - bw / 2, bw);
    else if (style === 'double') { ring(R - bw * 0.2, bw * 0.4); ring(R - bw * 0.8, bw * 0.4); }
    else if (style === 'dots') {
      const r = R - bw * 0.55, n = Math.max(8, Math.floor(TAU * r / (bw * 2)));
      for (let i = 0; i < n; i++) { const a = i * TAU / n; c.beginPath(); c.arc(m + r * Math.cos(a), m + r * Math.sin(a), bw * 0.45, 0, TAU); c.fill(); }
    } else if (style === 'glow') {
      c.shadowColor = color; c.shadowBlur = bw * 0.7; ring(R - bw * 0.35, bw * 0.55); ring(R - bw * 0.35, bw * 0.55);
      c.shadowBlur = 0; c.strokeStyle = 'rgba(255,255,255,.85)'; ring(R - bw * 0.35, bw * 0.2);
    } else if (style === 'rainbow') {
      const n = 120, r = R - bw / 2; c.lineCap = 'butt'; c.lineWidth = bw;
      for (let i = 0; i < n; i++) { c.strokeStyle = `hsl(${i / n * 360},90%,64%)`; c.beginPath(); c.arc(m, m, r, (i - 0.6) / n * TAU, (i + 1) / n * TAU); c.stroke(); }
    } else if (style === 'lace') {
      c.lineWidth = bw; c.stroke(lacePath(size));
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = Math.max(1, bw * 0.18); c.setLineDash([bw * 0.5, bw * 0.7]);
      c.beginPath(); c.arc(m, m, R - bw * 1.35, 0, TAU); c.stroke();
    } else if (style === 'deco') {
      ring(R - bw * 0.2, bw * 0.4);
      const n = 14, r = R - bw * 0.6;
      for (let i = 0; i < n; i++) {
        const a = i * TAU / n - Math.PI / 2, x = m + r * Math.cos(a), y = m + r * Math.sin(a);
        if (i % 2) flower(c, x, y, bw * 0.8, color);
        else { c.fillStyle = color; c.strokeStyle = '#fff'; c.lineWidth = bw * 0.2; polyStar(c, x, y, bw * 0.9, bw * 0.4, 5, a + Math.PI / 2); c.stroke(); c.fill(); }
      }
    }
    return cv;
  }

  // ---------- 새 파티클 모양 (64x64, 중심 32) ----------
  const heartPath = (c) => { c.moveTo(0, 0.8); c.bezierCurveTo(-1, 0.1, -0.8, -0.8, 0, -0.4); c.bezierCurveTo(0.8, -0.8, 1, 0.1, 0, 0.8); c.closePath(); };
  function bow(c, x, y, u, color) { // 리본 묶음 (파티클·테두리 공용). u = 단위 길이
    c.save(); c.translate(x, y); c.scale(u, u); c.lineWidth = 0.16; c.strokeStyle = 'rgba(255,255,255,.9)'; c.fillStyle = color;
    for (const d of [-1, 1]) {
      c.save(); c.scale(d, 1);
      c.beginPath(); c.moveTo(0, 0.2); c.lineTo(1.5, 2.5); c.lineTo(0.8, 2.15); c.lineTo(0.6, 2.9); c.lineTo(-0.1, 0.9); c.closePath(); c.fillStyle = shade(color, -0.12); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(0.6, -1.2, 2.3, -1.4, 2.3, 0); c.bezierCurveTo(2.3, 1.4, 0.6, 1.2, 0, 0); c.closePath(); c.fillStyle = color; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(0.7, -0.1); c.quadraticCurveTo(1.4, -0.8, 1.9, -0.3); c.strokeStyle = 'rgba(255,255,255,.6)'; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.9)';
      c.restore();
    }
    c.beginPath(); c.ellipse(0, 0, 0.55, 0.65, 0, 0, TAU); c.fillStyle = shade(color, 0.2); c.fill(); c.stroke(); c.restore();
  }
  const dot = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const px = (c, rows, cell, ox, oy, color, hl) => { // 픽셀 그림: 어두운 윤곽 -> 색 -> 하이라이트
    c.shadowBlur = 0; const cells = [];
    rows.forEach((r, j) => [...r].forEach((v, i) => { if (v === '1') cells.push([i, j]); }));
    c.fillStyle = shade(color, -0.55); cells.forEach(([i, j]) => c.fillRect(ox + i * cell - 2, oy + j * cell - 2, cell + 4, cell + 4));
    c.fillStyle = color; cells.forEach(([i, j]) => c.fillRect(ox + i * cell, oy + j * cell, cell, cell));
    c.fillStyle = shade(color, 0.6); hl.forEach(([i, j]) => c.fillRect(ox + i * cell, oy + j * cell, cell, cell));
  };
  const EX = {
    butterfly(c, color) {
      for (const d of [-1, 1]) {
        c.save(); c.translate(32, 0); c.scale(d, 1); c.translate(-32, 0);
        c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.9)'; c.fillStyle = color;
        c.beginPath(); c.moveTo(34, 30); c.bezierCurveTo(44, 2, 62, 4, 60, 20); c.bezierCurveTo(58, 33, 46, 36, 34, 34); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = shade(color, -0.12);
        c.beginPath(); c.moveTo(34, 35); c.bezierCurveTo(48, 36, 56, 46, 50, 56); c.bezierCurveTo(42, 60, 36, 50, 34, 35); c.closePath(); c.fill(); c.stroke();
        c.shadowBlur = 0; dot(c, 50, 16, 5, 'rgba(255,255,255,.75)'); dot(c, 46, 49, 3, 'rgba(255,255,255,.7)'); c.restore();
      }
      c.shadowBlur = 0; c.fillStyle = '#5a3d5c'; c.beginPath(); c.ellipse(32, 34, 2.8, 13, 0, 0, TAU); c.fill();
      c.strokeStyle = '#5a3d5c'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(31, 22); c.quadraticCurveTo(28, 12, 24, 10); c.moveTo(33, 22); c.quadraticCurveTo(36, 12, 40, 10); c.stroke();
    },
    ribbon(c, color) { bow(c, 32, 22, 11, color); },
    crown(c, color) {
      const dark = shade(color, -0.4);
      c.beginPath(); c.moveTo(10, 46); c.lineTo(7, 18); c.lineTo(22, 32); c.lineTo(32, 12); c.lineTo(42, 32); c.lineTo(57, 18); c.lineTo(54, 46); c.closePath();
      c.fill(); c.lineWidth = 3; c.strokeStyle = dark; c.stroke(); shine(c, 10, 46);
      c.shadowBlur = 0; c.fillStyle = shade(color, -0.18); c.fillRect(9, 44, 46, 9); c.strokeRect(9, 44, 46, 9);
      for (const [x, y] of [[7, 17], [32, 10], [57, 17]]) { dot(c, x, y, 4.5, '#fff'); c.strokeStyle = dark; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, 4.5, 0, TAU); c.stroke(); }
      dot(c, 20, 48.5, 2.6, '#ff7aa8'); dot(c, 32, 48.5, 2.6, '#fff'); dot(c, 44, 48.5, 2.6, '#7ad0ff');
    },
    diamond(c, color) {
      const P = (pts, f) => { c.beginPath(); pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.closePath(); c.fillStyle = f; c.fill(); };
      P([[18, 12], [46, 12], [58, 26], [32, 58], [6, 26]], color); c.shadowBlur = 0;
      P([[6, 26], [18, 12], [26, 26]], 'rgba(255,255,255,.4)'); P([[18, 12], [46, 12], [38, 26], [26, 26]], 'rgba(255,255,255,.18)');
      P([[46, 12], [58, 26], [38, 26]], 'rgba(0,0,60,.12)'); P([[6, 26], [32, 58], [26, 26]], 'rgba(255,255,255,.25)');
      P([[26, 26], [32, 58], [38, 26]], 'rgba(255,255,255,.45)'); P([[38, 26], [32, 58], [58, 26]], 'rgba(0,0,60,.2)');
      c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 2; c.beginPath(); c.moveTo(18, 12); c.lineTo(46, 12); c.lineTo(58, 26); c.lineTo(32, 58); c.lineTo(6, 26); c.closePath();
      c.moveTo(6, 26); c.lineTo(58, 26); c.stroke();
    },
    clover(c, color) {
      c.strokeStyle = shade(color, -0.35); c.lineWidth = 5; c.beginPath(); c.moveTo(32, 36); c.quadraticCurveTo(34, 52, 44, 60); c.stroke();
      for (let i = 0; i < 4; i++) {
        c.save(); c.translate(32, 32); c.rotate(i * Math.PI / 2); c.translate(0, -17); c.scale(19, 19);
        c.beginPath(); heartPath(c); c.rotate(0); c.fillStyle = color; c.fill(); c.lineWidth = 0.1; c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke();
        c.beginPath(); c.moveTo(0, 0.6); c.lineTo(0, -0.2); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 0.09; c.stroke(); c.restore();
      }
      shine(c, 4, 40);
    },
    maple(c, color) {
      const R = [[0, -28], [5, -17], [13, -21], [11, -8], [26, -12], [20, -1], [29, 5], [13, 9], [15, 17], [3, 14], [2, 28]];
      const pts = R.concat([[-2, 28]], R.slice(1, -1).reverse().map(([x, y]) => [-x, y]));
      c.save(); c.translate(32, 33); c.beginPath(); pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.closePath();
      c.fill(); c.lineWidth = 2.5; c.strokeStyle = shade(color, -0.3); c.stroke(); c.shadowBlur = 0;
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, 22); c.lineTo(0, -20); c.moveTo(0, 8); c.lineTo(-16, -6); c.moveTo(0, 8); c.lineTo(16, -6); c.moveTo(0, -4); c.lineTo(-8, -14); c.moveTo(0, -4); c.lineTo(8, -14); c.stroke(); c.restore();
    },
    rain(c, color) { // 오른쪽 아래로 떨어지는 방향(기울기 약 0.29)에 맞춰 기울임
      c.save(); c.translate(32, 30); c.rotate(-0.29); c.beginPath(); c.moveTo(0, -27); c.bezierCurveTo(3, -12, 9, -2, 9, 8); c.bezierCurveTo(9, 17, 4, 22, 0, 22);
      c.bezierCurveTo(-4, 22, -9, 17, -9, 8); c.bezierCurveTo(-9, -2, -3, -12, 0, -27); c.closePath(); c.fill(); shine(c, -27, 20);
      c.shadowBlur = 0; c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(-3.5, 9, 1.8, 5, 0.1, 0, TAU); c.fill(); c.restore();
    },
    confetti(c, color) {
      c.beginPath(); c.roundRect ? c.roundRect(14, 22, 36, 20, 4) : c.rect(14, 22, 36, 20); c.fill(); shine(c, 22, 42);
      c.shadowBlur = 0; c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(18, 26, 14, 3);
    },
    firework(c, color) {
      c.shadowBlur = 0; const g = c.createRadialGradient(32, 32, 0, 32, 32, 28);
      g.addColorStop(0, '#fff'); g.addColorStop(0.15, '#fff'); g.addColorStop(0.4, color); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.beginPath(); c.arc(32, 32, 28, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 3; c.beginPath(); c.moveTo(32, 12); c.lineTo(32, 52); c.moveTo(12, 32); c.lineTo(52, 32); c.stroke();
    },
    moon(c, color) {
      const ax = 28, ay = 34, ra = 24, bx = 40, by = 27, rb = 20, th = Math.atan2(by - ay, bx - ax), d = Math.hypot(bx - ax, by - ay);
      const al = Math.acos((ra * ra + d * d - rb * rb) / (2 * ra * d)), be = Math.acos((rb * rb + d * d - ra * ra) / (2 * rb * d));
      c.beginPath(); c.arc(ax, ay, ra, th + al, th + TAU - al, false); c.arc(bx, by, rb, th + Math.PI + be, th + Math.PI - be, true); c.closePath();
      c.fill(); c.lineWidth = 2.5; c.strokeStyle = shade(color, -0.25); c.stroke(); shine(c, 8, 50);
      c.shadowBlur = 0; c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(13, 26, 2.5, 6, 0.4, 0, TAU); c.fill();
      polyStar(c, 50, 46, 6, 2.4, 4, 0); c.fillStyle = '#fff'; c.fill();
    },
    sun(c, color) {
      c.save(); c.translate(32, 32);
      for (let i = 0; i < 10; i++) { c.rotate(TAU / 10); c.beginPath(); c.moveTo(-4, -20); c.lineTo(0, -29); c.lineTo(4, -20); c.closePath(); c.fill(); }
      c.restore(); c.beginPath(); c.arc(32, 32, 18, 0, TAU); c.fillStyle = shade(color, 0.25); c.fill(); c.lineWidth = 3; c.strokeStyle = color; c.stroke(); c.shadowBlur = 0;
      dot(c, 26, 30, 2, '#6b4a3a'); dot(c, 38, 30, 2, '#6b4a3a'); dot(c, 22, 36, 2.8, 'rgba(255,120,140,.45)'); dot(c, 42, 36, 2.8, 'rgba(255,120,140,.45)');
      c.strokeStyle = '#6b4a3a'; c.lineWidth = 1.8; c.beginPath(); c.arc(32, 34, 4.5, 0.25, Math.PI - 0.25); c.stroke();
    },
    paw(c, color) {
      c.beginPath(); c.moveTo(32, 30); c.bezierCurveTo(44, 30, 52, 42, 48, 50); c.bezierCurveTo(44, 57, 38, 52, 32, 52); c.bezierCurveTo(26, 52, 20, 57, 16, 50); c.bezierCurveTo(12, 42, 20, 30, 32, 30); c.fill();
      for (const [x, y, r] of [[13, 29, -0.5], [24, 17, -0.15], [40, 17, 0.15], [51, 29, 0.5]]) { c.beginPath(); c.ellipse(x, y, 6, 8, r, 0, TAU); c.fill(); }
      shine(c, 8, 56); c.shadowBlur = 0; c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(30, 42, 7, 4, 0, 0, TAU); c.fill();
    },
    cloud(c, color) {
      c.beginPath(); c.moveTo(14, 48); c.arc(15, 38, 10, Math.PI * 0.5, Math.PI * 1.45); c.arc(27, 28, 14, Math.PI * 1.05, Math.PI * 1.85); c.arc(43, 32, 12, Math.PI * 1.5, Math.PI * 2.2);
      c.arc(50, 41, 8, Math.PI * 1.7, Math.PI * 0.5); c.closePath(); c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.9)'; c.stroke(); shine(c, 14, 50);
      c.shadowBlur = 0; dot(c, 27, 40, 1.8, '#6b5a7a'); dot(c, 38, 40, 1.8, '#6b5a7a'); dot(c, 22, 44, 2.6, 'rgba(255,120,140,.4)'); dot(c, 43, 44, 2.6, 'rgba(255,120,140,.4)');
    },
    candy(c, color) {
      for (const d of [-1, 1]) { c.save(); c.translate(32, 32); c.scale(d, 1); c.beginPath(); c.moveTo(14, 0); c.lineTo(28, -12); c.lineTo(28, 12); c.closePath(); c.fillStyle = shade(color, 0.35); c.fill(); c.lineWidth = 2; c.strokeStyle = color; c.stroke(); c.restore(); }
      c.beginPath(); c.arc(32, 32, 15, 0, TAU); c.fillStyle = color; c.fill(); c.save(); c.clip(); c.shadowBlur = 0; c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 4.5;
      c.beginPath(); c.arc(32, 32, 4, 0, TAU * 1.5); c.arc(32, 32, 9, 0, TAU * 1.5); c.stroke(); c.restore();
      c.shadowBlur = 0; c.lineWidth = 2.5; c.strokeStyle = shade(color, -0.25); c.beginPath(); c.arc(32, 32, 15, 0, TAU); c.stroke(); dot(c, 26, 25, 2.5, 'rgba(255,255,255,.8)');
    },
    strawberry(c, color) {
      c.beginPath(); c.moveTo(32, 58); c.bezierCurveTo(8, 46, 4, 26, 14, 22); c.bezierCurveTo(21, 19, 26, 24, 32, 24); c.bezierCurveTo(38, 24, 43, 19, 50, 22); c.bezierCurveTo(60, 26, 56, 46, 32, 58); c.closePath();
      c.fill(); shine(c, 18, 56); c.shadowBlur = 0; c.fillStyle = '#fff3b0';
      for (const [x, y] of [[20, 32], [32, 34], [44, 32], [26, 42], [38, 42], [32, 50], [16, 40], [48, 40]]) { c.beginPath(); c.ellipse(x, y, 1.6, 2.4, 0, 0, TAU); c.fill(); }
      c.fillStyle = '#5cc26a'; c.strokeStyle = '#3f9c4e'; c.lineWidth = 1.4; polyStar(c, 32, 22, 15, 5, 5, 0.3); c.fill(); c.stroke();
      c.strokeStyle = '#3f9c4e'; c.lineWidth = 3; c.beginPath(); c.moveTo(32, 22); c.lineTo(34, 8); c.stroke();
    },
    cherry(c, color) {
      c.strokeStyle = '#4a9c55'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(20, 44); c.quadraticCurveTo(22, 20, 38, 8); c.moveTo(44, 46); c.quadraticCurveTo(42, 22, 38, 8); c.stroke();
      c.fillStyle = '#5cc26a'; c.beginPath(); c.moveTo(38, 8); c.quadraticCurveTo(48, 2, 58, 12); c.quadraticCurveTo(48, 16, 38, 8); c.fill();
      for (const [x, y] of [[20, 46], [44, 48]]) { c.fillStyle = color; c.beginPath(); c.arc(x, y, 11, 0, TAU); c.fill(); c.save(); c.translate(x, y); shine(c, -11, 11); c.restore(); dot(c, x - 4, y - 4, 2.5, 'rgba(255,255,255,.85)'); }
    },
    shooting(c, color) { // 꼬리는 왼쪽 위, 머리는 오른쪽 아래 (움직임 방향과 맞춤)
      const g = c.createLinearGradient(2, 2, 40, 40); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.6, shade(color, 0.3)); g.addColorStop(1, '#fff');
      c.shadowBlur = 0; c.fillStyle = g; c.beginPath(); c.moveTo(1, 1); c.lineTo(35, 53); c.lineTo(53, 35); c.closePath(); c.fill();
      c.strokeStyle = g; c.lineWidth = 3; c.beginPath(); c.moveTo(1, 14); c.lineTo(32, 38); c.moveTo(14, 1); c.lineTo(38, 32); c.stroke();
      c.shadowColor = color; c.shadowBlur = 6; c.fillStyle = color; polyStar(c, 45, 45, 19, 9, 5, 0.2); c.lineWidth = 3.5; c.strokeStyle = '#fff'; c.stroke(); c.fill();
      c.shadowBlur = 0; dot(c, 43, 42, 3.5, 'rgba(255,255,255,.9)');
    },
    glitter(c, color) {
      c.shadowColor = color; c.shadowBlur = 4;
      const sp = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; c.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); c.lineTo(x + r * 0.28 * Math.cos(a + Math.PI / 4), y + r * 0.28 * Math.sin(a + Math.PI / 4)); } c.closePath(); c.fill(); dot(c, x, y, r * 0.2, '#fff'); };
      sp(22, 24, 21, color); sp(47, 18, 13, '#fff'); sp(44, 46, 17, shade(color, 0.3)); sp(13, 50, 10, color);
      c.shadowBlur = 0; dot(c, 32, 38, 2.6, '#fff'); dot(c, 57, 32, 2.6, color); dot(c, 34, 8, 2.4, color);
    },
    rose(c, color) { // 장미 꽃잎: 아래는 좁고 위는 둥글게 말려 올라간 가장자리
      c.beginPath(); c.moveTo(32, 61); c.bezierCurveTo(18, 54, 6, 40, 7, 25); c.bezierCurveTo(8, 12, 22, 6, 32, 8); c.bezierCurveTo(42, 6, 56, 12, 57, 25); c.bezierCurveTo(58, 40, 46, 54, 32, 61); c.closePath();
      const g = c.createRadialGradient(32, 56, 4, 32, 30, 34); g.addColorStop(0, shade(color, -0.3)); g.addColorStop(0.6, color); g.addColorStop(1, shade(color, 0.2));
      c.fillStyle = g; c.fill(); c.lineWidth = 2; c.strokeStyle = shade(color, -0.25); c.stroke(); c.shadowBlur = 0;
      c.beginPath(); c.moveTo(9, 23); c.bezierCurveTo(12, 11, 24, 8, 32, 10); c.bezierCurveTo(40, 8, 52, 11, 55, 23); c.bezierCurveTo(47, 17, 39, 16, 32, 17); c.bezierCurveTo(25, 16, 17, 17, 9, 23); c.closePath();
      c.fillStyle = shade(color, 0.45); c.fill(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 1.5; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(32, 54); c.quadraticCurveTo(28, 38, 20, 26); c.moveTo(32, 54); c.quadraticCurveTo(36, 38, 44, 26); c.stroke();
    },
    pixelheart(c, color) {
      px(c, ['01100110', '11111111', '11111111', '11111111', '01111110', '00111100', '00011000'], 6, 8, 11, color, [[1, 1], [2, 1], [1, 2]]);
    },
    pixelstar(c, color) {
      px(c, ['000010000', '000111000', '000111000', '111111111', '011111110', '001111100', '001111100', '011000110', '110000011'], 6, 5, 5, color, [[4, 1], [3, 3], [4, 3]]);
    },
    balloon(c, color) {
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(32, 46); c.quadraticCurveTo(26, 52, 33, 57); c.quadraticCurveTo(38, 61, 32, 63); c.stroke();
      c.beginPath(); c.moveTo(32, 5); c.bezierCurveTo(52, 5, 56, 30, 44, 41); c.quadraticCurveTo(38, 45, 32, 46); c.quadraticCurveTo(26, 45, 20, 41); c.bezierCurveTo(8, 30, 12, 5, 32, 5); c.closePath();
      c.fill(); shine(c, 5, 44); c.lineWidth = 2; c.strokeStyle = shade(color, -0.25); c.stroke();
      c.shadowBlur = 0; c.fillStyle = shade(color, -0.25); c.beginPath(); c.moveTo(32, 44); c.lineTo(27, 50); c.lineTo(37, 50); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(21, 18, 3.5, 7, 0.5, 0, TAU); c.fill();
    },
    bolt(c, color) {
      c.beginPath(); c.moveTo(38, 3); c.lineTo(14, 36); c.lineTo(28, 36); c.lineTo(22, 61); c.lineTo(50, 24); c.lineTo(35, 24); c.closePath();
      c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke(); shine(c, 3, 45); c.shadowBlur = 0; c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.moveTo(36, 10); c.lineTo(26, 26); c.lineTo(31, 26); c.closePath(); c.fill();
    },
    acorn(c, color) {
      c.beginPath(); c.moveTo(14, 30); c.bezierCurveTo(14, 48, 24, 60, 32, 61); c.bezierCurveTo(40, 60, 50, 48, 50, 30); c.closePath(); c.fill(); shine(c, 28, 61);
      c.shadowBlur = 0; c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(24, 42, 2.6, 7, 0.3, 0, TAU); c.fill();
      c.fillStyle = shade(color, -0.4); c.strokeStyle = shade(color, -0.65); c.lineWidth = 2; c.beginPath(); c.moveTo(9, 30); c.bezierCurveTo(9, 14, 22, 12, 32, 12); c.bezierCurveTo(42, 12, 55, 14, 55, 30); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.5; c.beginPath(); for (const x of [18, 26, 34, 42]) { c.moveTo(x, 17); c.lineTo(x - 3, 28); } c.stroke();
      c.strokeStyle = shade(color, -0.65); c.lineWidth = 4; c.beginPath(); c.moveTo(32, 12); c.lineTo(34, 4); c.stroke();
    },
    feather(c, color) {
      c.save(); c.translate(32, 32); c.rotate(0.6); c.beginPath(); c.moveTo(0, 29); c.bezierCurveTo(-16, 18, -16, -14, 0, -29); c.bezierCurveTo(16, -14, 16, 18, 0, 29); c.closePath();
      c.fill(); shine(c, -29, 29); c.lineWidth = 2; c.strokeStyle = shade(color, -0.25); c.stroke(); c.shadowBlur = 0;
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, 34); c.lineTo(0, -24); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.4; c.beginPath(); for (let y = -16; y <= 14; y += 7) { c.moveTo(0, y + 3); c.lineTo(-9, y - 4); c.moveTo(0, y + 3); c.lineTo(9, y - 4); } c.stroke(); c.restore();
    },
    bubbleheart(c, color) {
      c.shadowBlur = 3; c.fillStyle = '#fff'; c.strokeStyle = color; c.lineWidth = 4;
      c.beginPath(); c.roundRect ? c.roundRect(6, 8, 52, 38, 15) : c.rect(6, 8, 52, 38); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(16, 42); c.lineTo(13, 58); c.lineTo(32, 43); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.roundRect ? c.roundRect(6, 8, 52, 38, 15) : c.rect(6, 8, 52, 38); c.fill(); c.stroke(); c.shadowBlur = 0; c.fillStyle = '#fff'; c.fillRect(17, 40, 14, 5); // 꼬리 이음매 가리기
      c.shadowBlur = 0; c.save(); c.translate(32, 27); c.scale(13, 13); c.beginPath(); heartPath(c); c.fillStyle = color; c.fill(); c.restore();
      dot(c, 27, 22, 1.8, 'rgba(255,255,255,.85)');
    },
  };

  // ---------- 새 테두리 모양 ----------
  const BX = {
    gradient(c, color, bw, size, m, R) { // 고른 색 -> 밝은 색 -> 고른 색 (위쪽이 가장 밝음)
      const n = 120, r = R - bw / 2; c.lineCap = 'butt'; c.lineWidth = bw;
      for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU; c.strokeStyle = shade(color, 0.65 * (0.5 - 0.5 * Math.sin(a))); c.beginPath(); c.arc(m, m, r, (i - 0.6) / n * TAU, (i + 1) / n * TAU); c.stroke(); } // 위쪽이 가장 밝음
    },
    neon(c, color, bw, size, m, R, ring) {
      const rs = [R - bw * 0.2, R - bw * 0.8], w = Math.max(1.5, bw * 0.2);
      c.shadowColor = color; c.shadowBlur = bw * 0.6; c.strokeStyle = color; rs.forEach(r => { ring(r, w * 1.6); ring(r, w * 1.6); });
      c.shadowBlur = 0; c.strokeStyle = '#fff'; rs.forEach(r => ring(r, w * 0.7));
    },
    checker(c, color, bw, size, m, R) {
      const r0 = R - bw, n = 2 * Math.max(6, Math.round(TAU * (R - bw / 2) / bw / 2));
      for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#fff' : color; c.beginPath(); c.arc(m, m, R, i * TAU / n, (i + 1) * TAU / n); c.arc(m, m, r0, (i + 1) * TAU / n, i * TAU / n, true); c.closePath(); c.fill(); }
      c.strokeStyle = color; c.lineWidth = Math.max(1, bw * 0.12); [R, r0].forEach(r => { c.beginPath(); c.arc(m, m, r, 0, TAU); c.stroke(); });
    },
    candy(c, color, bw, size, m, R) { // 비스듬한 사탕 줄무늬
      const r0 = R - bw, n = 2 * Math.max(6, Math.round(TAU * (R - bw / 2) / bw / 1.6)), sk = TAU / n * 0.9;
      const P = (r, a) => [m + r * Math.cos(a), m + r * Math.sin(a)];
      for (let i = 0; i < n; i++) {
        const a = i * TAU / n; c.fillStyle = i % 2 ? '#fff' : color; c.beginPath();
        c.moveTo(...P(r0, a)); c.lineTo(...P(R, a + sk)); c.lineTo(...P(R, a + sk + TAU / n)); c.lineTo(...P(r0, a + TAU / n)); c.closePath(); c.fill();
      }
      c.strokeStyle = shade(color, -0.2); c.lineWidth = Math.max(1, bw * 0.1); [R, r0].forEach(r => { c.beginPath(); c.arc(m, m, r, 0, TAU); c.stroke(); });
    },
    pearl(c, color, bw, size, m, R) {
      const rb = bw * 0.55, r = R - rb, n = Math.max(8, Math.floor(TAU * r / (rb * 2.05)));
      c.strokeStyle = shade(color, -0.3); c.lineWidth = Math.max(1, bw * 0.12); c.beginPath(); c.arc(m, m, r, 0, TAU); c.stroke();
      c.shadowColor = 'rgba(60,30,80,.3)'; c.shadowBlur = rb * 0.4;
      for (let i = 0; i < n; i++) {
        const a = i * TAU / n, x = m + r * Math.cos(a), y = m + r * Math.sin(a), g = c.createRadialGradient(x - rb * 0.35, y - rb * 0.4, rb * 0.1, x, y, rb);
        g.addColorStop(0, '#fff'); g.addColorStop(0.45, shade(color, 0.55)); g.addColorStop(1, color);
        c.fillStyle = g; c.beginPath(); c.arc(x, y, rb, 0, TAU); c.fill();
      }
    },
    bow(c, color, bw, size, m, R, ring) {
      ring(R - bw * 0.3, bw * 0.6); c.strokeStyle = 'rgba(255,255,255,.55)'; ring(R - bw * 0.3, Math.max(1, bw * 0.12));
      const u = Math.max(4, Math.min(bw * 0.9, size * 0.042)); bow(c, m, m + R - 2 * u, u, color); // 꼬리 끝이 캔버스 밖으로 안 잘리게
    },
    hearts(c, color, bw, size, m, R, ring) {
      const r = R - bw * 0.6, h = bw * 0.85, n = Math.max(6, Math.floor(TAU * r / (h * 1.7)));
      c.strokeStyle = shade(color, 0.3); ring(r, Math.max(1, bw * 0.12));
      c.lineWidth = 0.12; c.shadowColor = 'rgba(60,30,80,.25)'; c.shadowBlur = bw * 0.2;
      for (let i = 0; i < n; i++) {
        const a = i * TAU / n - Math.PI / 2; c.save(); c.translate(m + r * Math.cos(a), m + r * Math.sin(a)); c.rotate(a - Math.PI / 2 + Math.PI); c.scale(h, h);
        c.beginPath(); heartPath(c); c.fillStyle = color; c.fill(); c.shadowBlur = 0; c.strokeStyle = 'rgba(255,255,255,.9)'; c.stroke();
        c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-0.4, -0.35, 0.16, 0.1, -0.6, 0, TAU); c.fill(); c.restore(); c.shadowBlur = bw * 0.2;
      }
    },
    zigzag(c, color, bw, size, m, R) { // 삼각 톱니 모양으로 꺾이는 굵은 선
      const lw = Math.max(2, bw * 0.42), rc = R - bw / 2, n = Math.max(8, Math.round(TAU * rc / (bw * 1.3))), ro = R - lw / 2, ri = R - bw + lw / 2;
      const path = () => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, r = i % 2 ? ri : ro; c[i ? 'lineTo' : 'moveTo'](m + r * Math.cos(a), m + r * Math.sin(a)); } c.closePath(); };
      c.lineJoin = 'miter'; c.miterLimit = 2; c.strokeStyle = color; c.lineWidth = lw; path(); c.stroke();
      c.lineJoin = 'round'; c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = Math.max(1, lw * 0.25); path(); c.stroke();
    },
    starband(c, color, bw, size, m, R, ring) { // 가는 띠 위에 별을 일정 간격으로
      const r = R - bw * 0.5, n = Math.max(6, Math.floor(TAU * r / (bw * 1.5)));
      c.strokeStyle = shade(color, -0.1); ring(r, bw * 0.34); c.lineWidth = Math.max(1, bw * 0.14);
      for (let i = 0; i < n; i++) { const a = i * TAU / n - Math.PI / 2; c.fillStyle = color; c.strokeStyle = 'rgba(255,255,255,.9)'; polyStar(c, m + r * Math.cos(a), m + r * Math.sin(a), bw * 0.52, bw * 0.24, 5, a + Math.PI / 2); c.stroke(); c.fill(); }
    },
    cloud(c, color, bw, size, m, R, ring) { // 둥근 덩어리가 이어진 띠: 흰 윤곽을 먼저 깔고 그 위에 색을 채워 겹친 곳 선이 안 보임
      const rb = bw * 0.55, r = R - rb, n = Math.max(6, Math.floor(TAU * r / (rb * 1.5))), at = (i) => [m + r * Math.cos(i * TAU / n), m + r * Math.sin(i * TAU / n)];
      c.fillStyle = c.strokeStyle = '#fff'; c.lineWidth = bw * 0.22; ring(r, rb * 1.3);
      for (let i = 0; i < n; i++) { const [x, y] = at(i); c.beginPath(); c.arc(x, y, rb + bw * 0.1, 0, TAU); c.fill(); }
      c.fillStyle = c.strokeStyle = color; ring(r, rb * 1.3);
      for (let i = 0; i < n; i++) { const [x, y] = at(i); c.beginPath(); c.arc(x, y, rb, 0, TAU); c.fill(); }
      c.fillStyle = 'rgba(255,255,255,.6)';
      for (let i = 0; i < n; i++) { const [x, y] = at(i), a = i * TAU / n; c.beginPath(); c.arc(x + rb * 0.35 * Math.cos(a), y + rb * 0.35 * Math.sin(a), rb * 0.2, 0, TAU); c.fill(); }
    },
    wave(c, color, bw, size, m, R) { // 사인 물결 띠
      const rc = R - bw / 2, amp = bw * 0.2, n = Math.max(6, Math.round(TAU * rc / (bw * 2.4)));
      const path = (off) => { c.beginPath(); for (let i = 0; i <= 240; i++) { const t = i / 240 * TAU, r = rc + amp * Math.sin(n * t) + off; c[i ? 'lineTo' : 'moveTo'](m + r * Math.cos(t), m + r * Math.sin(t)); } c.closePath(); };
      c.lineCap = 'butt'; c.strokeStyle = color; c.lineWidth = bw * 0.58; path(0); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = Math.max(1, bw * 0.12); path(0); c.stroke();
    },
    pixel(c, color, bw, size, m, R) { // 계단식 원: 칸 단위로 채움, 바깥 칸은 밝게, 안쪽 칸은 어둡게
      const g = Math.max(2, Math.round(size / 56)), r0 = R - Math.max(bw, g * 1.8), lo = shade(color, -0.3), hi = shade(color, 0.35);
      for (let y = 0; y < size; y += g) for (let x = 0; x < size; x += g) {
        const d = Math.hypot(x + g / 2 - m, y + g / 2 - m);
        if (d > R || d < r0) continue;
        c.fillStyle = d > R - g * 1.2 ? hi : d < r0 + g * 1.2 ? lo : color; c.fillRect(x, y, g, g);
      }
    },
  };

  return { makeSprite, makeBorder, mk, TAU };
})();
if (typeof module !== 'undefined') module.exports = { SHAPES };
