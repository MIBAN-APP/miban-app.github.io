// 기본 상태(은빛 꾸밈), 값 검사
const { BASE_STATE, validateState } = (() => {
  const L = typeof module !== 'undefined'
    ? Object.assign({}, require('./particles.js'), require('./draw.js'), require('./fonts.js'))
    : { PARTICLE_KINDS, PARTICLE_AREAS, BORDER_STYLES, CAPTION_ANIMS, CAPTION_STYLES, MOTIONS, FONTS };
  const base = {
    mode: 'profile', offsetX: 0, offsetY: 0, zoom: 1, bg: '#eef1f6',
    border: { style: 'glow', color: '#c9cfdb', width: 10 },
    particle: { kind: 'sparkle', count: 30, color: '#ffffff', area: 'all' },
    caption: { text: '', color: '#ffffff', outline: '#8f98ab', x: 0.5, y: 0.82, anim: 'twinkle', font: 'jua', style: 'outline', k: 1, line: true, show: true },
    motion: 'shine',
  };
  function validateState(s) {
    const bad = [], isStr = (v) => typeof v === 'string', inList = (v, a) => a.includes(v);
    if (!s || typeof s !== 'object') return ['상태가 없습니다'];
    if (!inList(s.mode, ['profile', 'balloon'])) bad.push('mode: ' + s.mode);
    for (const k of ['offsetX', 'offsetY']) if (typeof s[k] !== 'number' || !isFinite(s[k])) bad.push(k + ' 는 숫자여야 합니다');
    if (typeof s.zoom !== 'number' || !(s.zoom > 0)) bad.push('zoom 은 0보다 큰 숫자여야 합니다');
    if (!isStr(s.bg)) bad.push('bg 는 문자열');
    const b = s.border || {}, p = s.particle || {}, c = s.caption || {};
    if (!inList(b.style, L.BORDER_STYLES)) bad.push('border.style: ' + b.style);
    if (!isStr(b.color)) bad.push('border.color 는 문자열');
    if (!Number.isFinite(b.width) || b.width < 0) bad.push('border.width 는 0 이상 숫자');
    if (!inList(p.kind, L.PARTICLE_KINDS)) bad.push('particle.kind: ' + p.kind);
    if (!Number.isFinite(p.count) || p.count < 0 || p.count > 60) bad.push('particle.count 는 0~60');
    if (!isStr(p.color)) bad.push('particle.color 는 문자열');
    if (p.area !== undefined && !inList(p.area, L.PARTICLE_AREAS)) bad.push('particle.area: ' + p.area);
    if (!isStr(c.text)) bad.push('caption.text 는 문자열');
    if (!isStr(c.color) || !isStr(c.outline)) bad.push('caption 색은 문자열');
    if (!Number.isFinite(c.y) || c.y < 0 || c.y > 1) bad.push('caption.y 는 0~1');
    if (c.x !== undefined && (!Number.isFinite(c.x) || c.x < 0 || c.x > 1)) bad.push('caption.x 는 0~1');
    if (!inList(c.font, L.FONTS.map(f => f.id))) bad.push('caption.font: ' + c.font);
    if (c.style !== undefined && !inList(c.style, L.CAPTION_STYLES)) bad.push('caption.style: ' + c.style);
    if (c.k !== undefined && !(Number.isFinite(c.k) && c.k >= 0.5 && c.k <= 2)) bad.push('caption.k 는 0.5~2');
    if (c.line !== undefined && typeof c.line !== 'boolean') bad.push('caption.line 은 참/거짓');
    if (!inList(c.anim, L.CAPTION_ANIMS)) bad.push('caption.anim: ' + c.anim);
    if (!inList(s.motion, L.MOTIONS)) bad.push('motion: ' + s.motion);
    return bad;
  }
  return { BASE_STATE: base, validateState };
})();
if (typeof module !== 'undefined') module.exports = { BASE_STATE, validateState };
