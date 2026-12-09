// 파티클 데이터와 움직임 (그리기는 draw.js·shapes.js). 모든 움직임은 loopMs 주기로 끊김 없이 반복한다.
const PARTICLE_KINDS = ['none', 'sparkle', 'heart', 'snow', 'star', 'petal', 'bubble', 'note', 'firefly',
  'butterfly', 'ribbon', 'crown', 'diamond', 'clover', 'maple', 'rain', 'confetti', 'firework', 'moon', 'sun', 'paw', 'cloud', 'candy', 'strawberry', 'cherry',
  'shooting', 'glitter', 'rose', 'pixelheart', 'pixelstar', 'bubbleheart', 'balloon', 'bolt', 'acorn', 'feather'];
const CONFETTI_COLORS = ['#ffb3c7', '#ffd9a0', '#fff1a8', '#b8f0c8', '#a8d8ff', '#d4b8ff']; // 색종이: 입자마다 ci 번째 색
const FALL = ['ribbon', 'maple', 'rose', 'confetti', 'clover', 'candy', 'strawberry', 'cherry']; // 흔들리며 떨어짐
const RISE = ['crown', 'bubbleheart', 'pixelheart', 'balloon'];                                              // 둥실 떠오름
const TWINKLE2 = ['diamond', 'pixelstar', 'glitter'];                                             // 제자리 깜빡임

// 난수는 mulberry32(시드 고정). 위치(x,y)와 떨어지는 시작점(phase)은 황금비 수열 + 작은 흔들림이라
// 앞에서 몇 개를 잘라 써도(5~60개) 화면 전체에 고르게 퍼진다 (뭉침 없음).
function mulberry32(a) {
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// 범위: 'all' 은 기존 그대로. 나머지는 움직임이 끝난 위치를 그 범위로 옮겨 놓는다(particleAt 맨 끝). 한 점의 변환이라 끊김 없는 반복이 그대로 유지된다
const PARTICLE_AREAS = ['all', 'inside', 'ring', 'top', 'bottom', 'sides', 'topleft', 'topright', 'bottomleft', 'bottomright'];
const QUAD = { topleft: [0, 0], topright: [1, 0], bottomleft: [0, 1], bottomright: [1, 1] }; // 모서리 사분면: 0.5 칸을 절반으로 줄여 해당 모서리로
function makeParticles(kind, count, seed, area) {
  if (!PARTICLE_KINDS.includes(kind) || kind === 'none') return [];
  const n = Math.max(0, Math.min(60, Math.floor(count) || 0));
  const rnd = mulberry32(((seed >>> 0) || 1) * 2654435761 + PARTICLE_KINDS.indexOf(kind));
  const fr = (v) => v - Math.floor(v), ox = rnd(), oy = rnd(), op = rnd(), oc = Math.floor(rnd() * 6);
  const out = [];
  for (let i = 0; i < n; i++) {
    const jit = () => (rnd() - 0.5) * 0.04;
    out.push({
      kind, x: 0.05 + 0.9 * fr(ox + i * 0.7548776662466927 + jit()), y: 0.05 + 0.9 * fr(oy + i * 0.5698402909980532 + jit()),
      size: 0.6 + rnd() * 0.6, phase: fr(op + i * 0.6180339887 + jit()), cycles: rnd() < 0.35 ? 2 : 1, // 정수 배 주기라야 끊김 없음
      sway: 0.02 + rnd() * 0.04, rot: (rnd() - 0.5) * 1.2, tw: rnd() * Math.PI * 2,
      ci: (i + oc) % 6, // 색종이 색 번호 / 폭죽 터지는 자리 번호
      area: PARTICLE_AREAS.includes(area) ? area : 'all', side: i & 1, // side: 양옆일 때 왼쪽(0)/오른쪽(1)
    });
  }
  return out;
}

function place(p, q) { // 0~1 칸에서 계산한 위치를 범위 안으로 옮긴다
  const a = p.area;
  if (a === 'inside') { q.x = 0.175 + 0.65 * q.x; q.y = 0.175 + 0.65 * q.y; } // 원 안에 꼭 맞는 정사각형
  else if (a === 'top') q.y *= 0.4;
  else if (a === 'bottom') q.y = 0.6 + 0.4 * q.y;
  else if (a === 'sides') q.x = (p.side ? 0.72 : 0) + 0.28 * q.x;
  else if (QUAD[a]) { q.x = 0.5 * QUAD[a][0] + 0.5 * q.x; q.y = 0.5 * QUAD[a][1] + 0.5 * q.y; }
  else if (a === 'ring') { const th = 2 * Math.PI * q.x, r = 0.4 + 0.12 * Math.max(0, Math.min(1, q.y)); q.x = 0.5 + r * Math.cos(th); q.y = 0.5 + r * Math.sin(th); } // x 는 띠를 도는 각도, y 는 띠 폭 위치
  return q;
}
function particleAt(p, tMs, loopMs) {
  const q = motion(p, tMs, loopMs);
  return p.area && p.area !== 'all' ? place(p, q) : q;
}
function motion(p, tMs, loopMs) {
  const k = p.kind, cyc = k === 'rain' ? 3 * p.cycles : k === 'shooting' ? 2 * p.cycles : (k === 'firework' || k === 'cloud' || k === 'feather') ? 1 : p.cycles; // 모두 정수
  const ph = tMs / loopMs * cyc + (k === 'firework' ? (p.ci % 3) / 3 : k === 'shooting' ? p.tw / (2 * Math.PI) : p.phase);
  const u = ph - Math.floor(ph), w = 2 * Math.PI * u, s = Math.sin(w);
  const edge = Math.min(1, u / 0.12, (1 - u) / 0.12); // 위아래 끝에서 서서히 나타남/사라짐
  let x = p.x, y = p.y, scale = p.size, alpha = 1, rot = p.rot, sx = 1;
  if (FALL.includes(k)) {
    const big = k === 'maple' || k === 'rose' || k === 'confetti' || k === 'ribbon';
    y = -0.08 + 1.16 * u; x = p.x + p.sway * (big ? 2.4 : 1.2) * Math.sin(w + p.tw); alpha = edge;
    rot = p.rot + (big ? 1.4 : 0.5) * Math.sin(w + p.tw + 1);
    if (k === 'confetti') sx = Math.cos(3 * w + p.tw);
    return { x, y, scale, alpha, rot, sx };
  }
  if (RISE.includes(k)) {
    return { x: p.x + p.sway * 1.5 * Math.sin(w + p.tw), y: 1.08 - 1.16 * u, scale: p.size * (0.85 + 0.15 * s), alpha: 0.95 * edge, rot: p.rot * 0.5 + 0.2 * s, sx };
  }
  if (TWINKLE2.includes(k)) {
    const g = Math.pow(0.5 + 0.5 * Math.sin(2 * w + p.tw), 2);
    return { x, y, scale: p.size * (0.4 + 0.6 * g) * (k === 'glitter' ? 1.25 : 1), alpha: 0.15 + 0.85 * g, rot: p.rot + 0.5 * s, sx };
  }
  switch (k) {
    case 'snow': case 'petal':
      y = -0.08 + 1.16 * u; x = p.x + p.sway * 1.5 * Math.sin(w + p.tw); alpha = edge;
      rot = p.rot + (k === 'petal' ? 1.1 : 0.4) * s; break;
    case 'bubble': case 'heart': case 'note':
      y = 1.08 - 1.16 * u; x = p.x + p.sway * 1.5 * Math.sin(w + p.tw); alpha = 0.95 * edge;
      rot = p.rot * 0.5 + 0.2 * s; scale = p.size * (0.85 + 0.15 * s); break;
    case 'firefly': {
      const r = p.sway * 2;
      x = p.x + r * Math.cos(w + p.tw); y = p.y + r * Math.sin(2 * w + p.tw);
      const g = 0.5 + 0.5 * Math.sin(3 * w + p.tw); alpha = 0.3 + 0.7 * g; scale = p.size * (0.8 + 0.3 * g); break;
    }
    case 'rain': y = -0.1 + 1.2 * u; x = p.x + 0.3 * (u - 0.5); alpha = 0.9 * edge; scale = p.size * 0.8; rot = 0; break; // 기울기는 스프라이트와 맞춤
    // 대각선(오른쪽 아래)으로 0.6 길이만큼 긋고, 시작점은 캔버스 안 0~0.4 칸에서 골고루 -> 전체 경로가 0~1 안
    case 'shooting': x = 0.4 * (p.x - 0.05) / 0.9 + 0.6 * u; y = 0.4 * (p.y - 0.05) / 0.9 + 0.6 * u; alpha = Math.min(1, u / 0.08, (1 - u) / 0.2); scale = p.size * 1.5; rot = 0; break;
    case 'butterfly': // 날갯짓: 가로 크기가 진동
      x = p.x + p.sway * 2.5 * Math.sin(w + p.tw); y = p.y + p.sway * 2 * Math.sin(2 * w + p.tw);
      sx = 0.3 + 0.7 * Math.abs(Math.cos(4 * w + p.tw)); rot = p.rot * 0.3 + 0.25 * Math.cos(w + p.tw); break;
    case 'firework': { // 한 점(터지는 자리 3곳 중 하나)에서 퍼졌다 사라짐
      const cx = [0.28, 0.7, 0.5][p.ci % 3], cy = [0.32, 0.4, 0.68][p.ci % 3], r = 0.26 * (1 - Math.pow(1 - u, 2.2));
      x = cx + r * Math.cos(p.tw); y = cy + r * Math.sin(p.tw) + 0.09 * u * u;
      alpha = Math.min(1, u / 0.05) * Math.pow(1 - u, 0.7); scale = p.size * 1.3 * (1 - 0.6 * u); rot = 0; break;
    }
    case 'cloud': x = -0.2 + 1.4 * u; y = 0.1 + p.y * 0.8; alpha = Math.min(1, u / 0.12, (1 - u) / 0.12); scale = p.size * 1.3; rot = 0; break;
    case 'bolt': { // 제자리에서 번쩍: 옅게 보이다가 짧게 환해짐
      const g = Math.pow(Math.max(0, Math.sin(2 * w + p.tw)), 2); alpha = 0.3 + 0.7 * g; scale = p.size * (0.7 + 0.4 * g); rot = p.rot * 0.3; break;
    }
    case 'acorn': y = -0.08 + 1.16 * u; x = p.x + p.sway * Math.sin(w + p.tw); alpha = edge; rot = p.rot + w; break; // 한 주기에 한 바퀴
    case 'feather': y = -0.08 + 1.16 * u; x = p.x + p.sway * 2.6 * Math.sin(w + p.tw); alpha = edge; rot = p.rot * 0.5 + 0.7 * Math.cos(w + p.tw); break;
    case 'paw': y = p.y - 0.06 * u; alpha = Math.pow(Math.sin(Math.PI * u), 0.8); scale = p.size * (0.8 + 0.2 * Math.sin(Math.PI * u)); break;
    case 'moon': case 'sun':
      x = p.x + p.sway * Math.sin(w + p.tw); y = p.y + p.sway * Math.sin(2 * w + p.tw); alpha = 0.8 + 0.2 * s;
      rot = k === 'sun' ? w : p.rot * 0.5 + 0.15 * s; break;
    default: { // sparkle, star: 제자리 깜빡임
      const g = Math.pow(0.5 + 0.5 * Math.sin(w + p.tw), 2);
      alpha = 0.15 + 0.85 * g; scale = p.size * (0.4 + 0.6 * g); rot = p.rot + 0.5 * s;
    }
  }
  return { x, y, scale, alpha, rot, sx };
}
if (typeof module !== 'undefined') module.exports = { PARTICLE_KINDS, PARTICLE_AREAS, CONFETTI_COLORS, makeParticles, particleAt };
