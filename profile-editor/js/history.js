// 설정 기억·되돌리기의 순수 부분 (화면과 무관). 사진은 다루지 않고, 설정 글자(JSON)만 다룬다
const SettingsStore = (() => {
  const KEY = 'profileEditor.v1', CAP = 50;
  // 스냅샷(글자) 목록. 같은 것이 연달아 오면 무시, 되돌린 뒤 새로 기록하면 다시하기 목록은 지운다
  function createHistory(first, cap = CAP) {
    let list = [first], at = 0;
    return {
      push(s) { if (s === list[at]) return false; list = list.slice(0, at + 1); list.push(s); if (list.length > cap) list.shift(); at = list.length - 1; return true; },
      undo() { return at > 0 ? list[--at] : null; },
      redo() { return at < list.length - 1 ? list[++at] : null; },
      canUndo: () => at > 0, canRedo: () => at < list.length - 1,
    };
  }
  // src 에서 target 에 이미 있는 항목만 값을 옮긴다 (객체 자리는 그대로 두고 안을 채움: 화면 부품이 그 객체를 붙들고 있어서)
  function fill(target, src) {
    for (const k of Object.keys(target)) {
      if (!src || src[k] === undefined) continue;
      if (target[k] && typeof target[k] === 'object') fill(target[k], src[k]); else target[k] = src[k];
    }
    return target;
  }
  const serialize = (profile, balloon, banner) => JSON.stringify({ v: 1, profile, balloon, banner });
  const num = (v, a, b) => typeof v === 'number' && v >= a && v <= b;
  // 막대 범위 밖 값은 거른다. validateState 는 프로필 모양이라 풍선은 빠진 칸을 기본값으로 채워서 검사한다
  // 막대 범위는 app.js 의 막대 정의와 같게 둔다 (확대 프로필 0.5~3 / 풍선 0.3~3, 두께 2~24, 개수 0~60, 자막 높이 0.1~0.95)
  const extra = (s, maxText, zmin, wide) => !(num(s.offsetX, -1, 1) && num(s.offsetY, -1, 1) && num(s.zoom, zmin, 3) && num(s.caption.y, 0.1, 0.95) && num(s.particle.count, 0, 60)
    && (!wide || num(s.border.width, 2, 24)) && s.caption.text.length <= maxText);
  const numberOk = (n) => typeof n.text === 'string' && (n.text === '' || (/^[1-9]\d{0,4}$/.test(n.text) && +n.text <= 30000)) && num(n.x, 0, 1) && num(n.y, 0, 1);
  // 색은 #rrggbb (또는 #rgb) 만 저장된다. 아니면 반쪽을 통째로 버려서 긴 글자가 글자 그림 캐시 이름으로 들어가지 못하게 한다
  const hexOk = (v) => typeof v === 'string' && /^#([0-9a-f]{6}|[0-9a-f]{3})$/i.test(v);
  const colorsOk = (s, bg) => hexOk(s.particle.color) && hexOk(s.caption.color) && hexOk(s.caption.outline) && (!bg || (hexOk(s.border.color) && (hexOk(s.bg) || s.bg === 'transparent')));
  function parse(text, validateState, base) {
    let o; try { o = JSON.parse(text); } catch (e) { return null; }
    if (!o || o.v !== 1) return null;
    const out = {}, p = o.profile, b = o.balloon;
    if (p && typeof p === 'object' && !validateState(p).length && !extra(p, 20, 0.5, true) && colorsOk(p, true)) out.profile = p;
    if (b && typeof b === 'object' && b.caption && b.particle && b.number) {
      const m = Object.assign(JSON.parse(JSON.stringify(base)), { offsetX: b.offsetX, offsetY: b.offsetY, zoom: b.zoom, particle: b.particle, caption: b.caption }), n = b.number;
      if (!validateState(m).length && !extra(m, 12, 0.3, false) && colorsOk(m, false) && numberOk(n)) out.balloon = b;
    }
    const n = o.banner;
    if (n && typeof n === 'object' && n.caption && n.particle && n.frame && n.other) {
      const m = Object.assign(JSON.parse(JSON.stringify(base)), { offsetX: n.offsetX, offsetY: n.offsetY, zoom: n.zoom, bg: n.bg, particle: n.particle, caption: n.caption }), q = n.other;
      if (!validateState(m).length && !extra(m, 20, 0.5, false) && colorsOk(m, false) && hexOk(n.bg) && hexOk(n.frame.color) && num(n.frame.width, 0, 12)
        && (n.size === 'bottom' || n.size === 'float') && num(q.offsetX, -1, 1) && num(q.offsetY, -1, 1) && num(q.zoom, 0.5, 3) && num(q.x, 0, 1) && num(q.y, 0.1, 0.95) && num(q.k, 0.5, 2)) out.banner = n;
    }
    return out.profile || out.balloon || out.banner ? out : null;
  }
  return { KEY, CAP, createHistory, fill, serialize, parse };
})();
if (typeof module !== 'undefined') module.exports = { SettingsStore };
