// 드림캐처 뒤에서 도는 3D 별 지구본. 별은 실제 좌표(적경 시, 적위 도: J2000 근삿값).
const SKY = [
  // [별 목록, 이을 순서]
  [[[2.53,89.26],[17.54,86.59],[16.77,82.04],[15.73,77.79],[14.85,74.16],[15.35,71.83],[16.29,75.76]], [[0,1,2,3,4,5,6,3]]], // 작은곰(북극성)
  [[[11.06,61.75],[11.03,56.38],[11.90,53.69],[12.26,57.03],[12.90,55.96],[13.40,54.93],[13.79,49.31]], [[0,1,2,3,0],[3,4,5,6]]], // 북두칠성
  [[[0.15,59.15],[0.68,56.54],[0.95,60.72],[1.43,60.24],[1.91,63.67]], [[0,1,2,3,4]]], // 카시오페이아
  [[[21.31,62.59],[21.48,70.56],[23.66,77.63],[22.83,66.20],[22.18,58.20]], [[0,1,2,3,4,0],[1,3]]], // 케페우스
  [[[20.69,45.28],[20.37,40.26],[19.51,27.96],[19.75,45.13],[20.77,33.97]], [[0,1,2],[3,1,4]]], // 백조
  [[[18.62,38.78],[18.75,37.61],[18.83,33.36],[18.98,32.69],[18.91,36.90]], [[0,1,2,3,4,1]]], // 거문고
  [[[5.28,46.00],[5.99,44.95],[5.99,37.21],[5.44,28.61],[4.95,33.17]], [[0,1,2,3,4,0]]], // 마차부
  [[[10.14,11.97],[10.12,16.76],[10.33,19.84],[10.28,23.42],[9.88,26.01],[9.76,23.77],[11.24,20.52],[11.82,14.57],[11.24,15.43]], [[0,1,2,3,4,5],[2,6,7,8,0]]], // 사자
  [[[5.92,7.41],[5.42,6.35],[5.53,-0.30],[5.60,-1.20],[5.68,-1.94],[5.80,-9.67],[5.24,-8.20]], [[0,1,2,3,4,0],[4,5],[2,6]]], // 오리온
  [[[16.09,-19.81],[16.01,-22.62],[16.49,-26.43],[16.84,-34.29],[16.91,-42.36],[17.62,-43.00],[17.56,-37.10]], [[0,1,2,3,4,5,6]]], // 전갈
  [[[12.44,-63.10],[12.52,-57.11],[12.80,-59.69],[12.25,-58.75]], [[0,1],[2,3]]], // 남십자
  [[[6.75,-16.72],[6.38,-17.96],[7.14,-26.39],[6.98,-28.97],[7.40,-29.30]], [[1,0,2,3],[2,4]]], // 큰개
  [[[2.12,23.46],[1.91,20.81],[1.89,19.29],[2.83,27.26]], [[3,0,1,2]]], // 양
  [[[4.60,16.51],[4.48,19.18],[4.38,17.54],[4.33,15.63],[4.48,15.87],[5.44,28.61],[5.63,21.14],[4.01,12.49]], [[5,1,2,3,4,0,6],[3,7]]], // 황소
  [[[7.58,31.89],[7.76,28.03],[6.73,25.13],[6.38,22.51],[7.34,21.98],[7.07,20.57],[6.63,16.40],[6.25,22.51]], [[0,2,3,7],[1,4,5,6],[0,1]]], // 쌍둥이
  [[[8.97,11.86],[8.74,18.15],[8.72,21.47],[8.28,9.19],[8.78,28.76]], [[0,1,2,4],[1,3]]], // 게
  [[[13.42,-11.16],[12.69,-1.45],[13.04,10.96],[12.93,3.40],[11.84,1.76],[12.33,-0.67],[13.58,-0.60]], [[4,5,1,3,2],[1,0,6,3]]], // 처녀
  [[[14.85,-16.04],[15.28,-9.38],[15.59,-14.79],[15.07,-25.28]], [[3,0,1,2,0]]], // 천칭
  [[[18.10,-30.42],[18.35,-29.83],[18.40,-34.38],[18.47,-25.42],[18.76,-26.99],[18.92,-26.30],[19.12,-27.67],[19.04,-29.88]], [[0,1,2,0],[1,3,4,5,6,7,4,1],[7,2]]], // 궁수
  [[[20.30,-12.54],[20.35,-14.78],[20.77,-25.27],[20.86,-26.92],[21.44,-22.41],[21.78,-16.13],[21.10,-17.23]], [[0,1,2,3,4,5,6,0]]], // 염소
  [[[20.79,-9.50],[21.53,-5.57],[22.10,-0.32],[22.36,-1.39],[22.48,-0.02],[22.59,-0.12],[22.88,-7.58],[22.91,-15.82]], [[0,1,2,3,4,5],[2,6,7]]], // 물병
  [[[1.52,15.35],[2.03,2.76],[1.69,5.49],[1.05,7.89],[0.81,7.59],[23.99,6.86],[23.67,5.63],[23.29,3.28]], [[0,1,2,3,4,5,6,7]]], // 물고기
  [[[19.85,8.87],[19.77,10.61],[19.92,6.41],[19.42,3.11],[19.09,13.86],[20.19,-0.82],[19.10,-4.88]], [[1,0,2,5],[4,3,6],[0,3]]], // 독수리
  [[[23.08,15.21],[23.06,28.08],[0.14,29.09],[0.22,15.18],[22.69,10.83],[22.17,6.20],[21.74,9.88]], [[0,1,2,3,0],[0,4,5,6]]], // 페가수스
];

// 1등성: [적경, 적위, 겉보기 등급(작을수록 밝음), 실제 별빛 색]
const BLUE = "170,205,255", WHITE = "235,242,255", YELLOW = "255,236,170", ORANGE = "255,190,120", RED = "255,140,110";
const BRIGHT = [
  [6.75, -16.72, -1.46, WHITE],  // 시리우스
  [18.62, 38.78, 0.03, WHITE],   // 베가(직녀)
  [5.28, 46.00, 0.08, YELLOW],   // 카펠라
  [5.24, -8.20, 0.13, BLUE],     // 리겔
  [5.92, 7.41, 0.5, RED],        // 베텔게우스
  [19.85, 8.87, 0.77, WHITE],    // 알타이르(견우)
  [12.44, -63.10, 0.8, BLUE],    // 아크룩스
  [4.60, 16.51, 0.85, ORANGE],   // 알데바란
  [16.49, -26.43, 0.96, RED],    // 안타레스
  [13.42, -11.16, 0.97, BLUE],   // 스피카
  [7.76, 28.03, 1.14, ORANGE],   // 폴룩스
  [20.69, 45.28, 1.25, WHITE],   // 데네브
  [12.80, -59.69, 1.25, BLUE],   // 미모사
  [10.14, 11.97, 1.4, BLUE],     // 레굴루스
];
console.assert(BRIGHT.every(([ra, dec]) => SKY.some(([s]) => s.some(([a, d]) => a === ra && d === dec))), "밝은 별 좌표가 별자리에 없음");

// 구면 위의 점(경도, 위도 라디안)을 spin만큼 돌리고 tilt만큼 기울여 [x, y, 깊이]로. x의 -는 땅에서 올려다본 방향(적경이 커지면 왼쪽).
function place(lon, lat, spin, tilt) {
  const x = -Math.cos(lat) * Math.sin(lon + spin), y = Math.sin(lat), z = Math.cos(lat) * Math.cos(lon + spin);
  return [x, y * Math.cos(tilt) - z * Math.sin(tilt), y * Math.sin(tilt) + z * Math.cos(tilt)];
}
console.assert(Math.abs(Math.hypot(...place(1, 0.5, 2, 0.4)) - 1) < 1e-9, "지구본 계산 오류");

console.assert(SKY.length === 24 && SKY.every(([s, l]) => s.every(([ra, dec]) => ra >= 0 && ra < 24 && Math.abs(dec) <= 90) && l.flat().every((i) => s[i])), "별자리 자료 오류");

(() => {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:-2;pointer-events:none";
  document.body.prepend(canvas);
  const g = canvas.getContext("2d");
  const rad = Math.PI / 180, TILT = 23.4 * rad;
  const stars = SKY.map(([s, lines]) => [s.map(([ra, dec]) => [ra * 15 * rad, dec * rad]), lines]);
  let w, h, r, cy, bar = 0, dot = 1; // dot: 좁은 화면에서는 별을 작게 해 드림캐처가 묻히지 않게

  // 흩날리는 벚꽃잎: 자리·속도는 번호로 정해 매번 같은 흐름
  const frac = (v) => v - Math.floor(v);
  function petals(ms) {
    const bloom = Math.min(1, (performance.now() - gathered) / 4000); // 홈 등장 직후에는 4초에 걸쳐 스며든다
    const s = ms / 1000, count = w < 720 ? 9 : 18;
    g.fillStyle = "#f3c1d3";
    for (let i = 0; i < count; i++) {
      const a = frac(i * 0.618), b = frac(i * 0.381 + 0.17), size = 5 + 5 * b;
      const p = frac(a + s / (14 + 10 * b)); // 14~24초에 화면을 한 번 지남
      const x = frac(b * 7.3 + i / count) * (w + 200) - 60 - p * 140 + Math.sin(s * (0.6 + a) + i) * 28;
      const y = p * (h + 40) - 20;
      g.save();
      g.globalAlpha = (0.3 + 0.3 * a) * bloom;
      g.translate(x, y);
      g.rotate(s * (0.3 + b) + i);
      g.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(s * (0.8 + a) + i))); // 뒤집히며 떨어지는 느낌
      g.beginPath(); // 끝이 갈라진 벚꽃잎
      g.moveTo(0, size);
      g.bezierCurveTo(-size, size * 0.2, -size * 0.8, -size, -size * 0.2, -size * 0.8);
      g.lineTo(0, -size * 0.5);
      g.lineTo(size * 0.2, -size * 0.8);
      g.bezierCurveTo(size * 0.8, -size, size, size * 0.2, 0, size);
      g.fill();
      g.restore();
    }
  }

  // 홈 화면: 지구본 속 꽃잎: 지구본 원 안에서만 떨어지고 가장자리에서 옅어진다. 절반은 드림캐처 뒤, 절반은 앞
  function innerPetals(ms, c = g, part = 0) {
    const bloom = Math.min(1, (performance.now() - gathered) / 4000);
    const s = ms / 1000, count = w < 720 ? 14 : 26, R = r * 0.98;
    c.fillStyle = "#f3c1d3";
    for (let i = part; i < count; i += 2) {
      const a = frac(i * 0.618), b = frac(i * 0.381 + 0.17), size = (4 + 4 * b) * (part ? 1.15 : 0.8);
      const p = frac(a + s / (14 + 10 * b));
      const y = cy - R + p * 2 * R;
      const half = Math.sqrt(Math.max(0, R * R - (y - cy) ** 2)); // 그 높이에서 구슬의 반폭
      const x = w / 2 + (frac(b * 7.3 + i / count) * 2 - 1) * half * 0.9 + Math.sin(s * (0.6 + a) + i) * 18;
      const edge = 1 - Math.hypot(x - w / 2, y - cy) / R;
      if (edge <= 0) continue;
      c.save();
      c.globalAlpha = (part ? 0.45 + 0.3 * a : 0.2 + 0.2 * a) * bloom * Math.min(1, edge * 6);
      c.translate(x, y);
      c.rotate(s * (0.3 + b) + i);
      c.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(s * (0.8 + a) + i)));
      c.beginPath();
      c.moveTo(0, size);
      c.bezierCurveTo(-size, size * 0.2, -size * 0.8, -size, -size * 0.2, -size * 0.8);
      c.lineTo(0, -size * 0.5);
      c.lineTo(size * 0.2, -size * 0.8);
      c.bezierCurveTo(size * 0.8, -size, size, size * 0.2, 0, size);
      c.fill();
      c.restore();
    }
  }

  // 지구본 표면을 따라 흐르는 별똥별: 2줄기가 서로 다른 박자로, 자리와 방향은 매번 무작위
  const random = (v) => frac(Math.sin(v * 12.9898) * 43758.5453);
  const STREAMS = [[3.7, 0], [5.9, 2.4]]; // [주기(초), 시차(초)]
  function meteor(ms, spin, at, [period, delay], k) {
    const s = ms / 1000 + delay, n = Math.floor(s / period), head = (s - n * period) / 1.4;
    if (head > 1.35) return;
    const seed = n * 7 + k * 101;
    const lon = -1.1 + 2.2 * random(seed), lat = -0.8 + 1.6 * random(seed + 1), way = 2 * Math.PI * random(seed + 2);
    // 회전과 상관없이 앞쪽에 보이게
    const point = (p) => at([lon + p * 1.4 * Math.cos(way) - spin, Math.max(-1.45, Math.min(1.45, lat + p * 1.1 * Math.sin(way)))]);
    // 토막 선을 이어 그리면 겹친 자리가 점처럼 남으므로, 끝이 뾰족한 모양 하나를 번지는 색으로 칠한다
    const pts = [];
    for (let i = 0; i <= 18; i++) { // i가 클수록 머리 쪽
      const p = head - (18 - i) * 0.02;
      if (p >= 0 && p <= 1) pts.push([...point(p), p]);
    }
    if (pts.length < 2) return;
    const tail = pts[0], front = pts[pts.length - 1];
    const fade = Math.sin(Math.PI * pts[pts.length >> 1][4]) * (front[2] > 0 ? 1 : 0.25);
    const left = [], right = [];
    pts.forEach((q, i) => {
      const from = pts[Math.max(0, i - 1)], to = pts[Math.min(pts.length - 1, i + 1)];
      const len = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1, half = 1.2 * (i / (pts.length - 1));
      const nx = -(to[1] - from[1]) / len * half, ny = (to[0] - from[0]) / len * half;
      left.push([q[0] + nx, q[1] + ny]);
      right.unshift([q[0] - nx, q[1] - ny]);
    });
    const shade = g.createLinearGradient(tail[0], tail[1], front[0], front[1]);
    shade.addColorStop(0, "rgba(234,246,255,0)");
    shade.addColorStop(1, "rgba(234,246,255,.9)");
    g.globalAlpha = fade;
    g.fillStyle = shade;
    g.beginPath();
    for (const [x, y] of left.concat(right)) g.lineTo(x, y);
    g.fill();
    g.fillStyle = "#eaf6ff";
    g.beginPath(); g.arc(front[0], front[1], 1.4, 0, 2 * Math.PI); g.fill();
  }

  // 다 모였을 때의 지구본 위 화면 자리. at() 은 모이는 동안 번호가 바뀌는 점을 매번 다른 곳에 두어 별똥별이 순간이동한다
  function ball(lon, lat) {
    const [x, y, z] = place(lon, lat, 0, TILT), s = 3.2 / (3.2 - z);
    return [w / 2 + x * r * s, cy - y * r * s];
  }

  // 문구가 받는 별똥별: 지구본 위 아무 곳에서 흘러와 문구로 내려앉아 도화선이 되고, 글자가 다 사라지는 끝에서 다시 피어올라 지구본으로 돌아간다. 시간은 글자 애니메이션(14.2초)에 맞춘다
  const luck = Math.random() * 1000; // 접속할 때마다 다른 순서
  function caught() {
    const el = document.querySelector(".slogan"), burn = el?.getAnimations().find((a) => a.animationName === "burn");
    if (!burn) return;
    const run = burn.currentTime - burn.effect.getTiming().delay; // 시작 전 대기 시간은 뺀다
    if (run < 0) return;
    const now = (run % 14200) / 1000, n = Math.floor(run / 14200);
    const b = el.getBoundingClientRect(), x = b.left + b.width / 2 + 1, top = b.top + 0.5, bottom = b.bottom + 0.5, v = b.height / 3;
    const sp = (lon, lat) => ball(lon, lat);
    const r = (k) => random(luck + n * 11 + k);
    const bez = (P, u) => [0, 1].map((i) => (1 - u) ** 3 * P[0][i] + 3 * (1 - u) ** 2 * u * P[1][i] + 3 * (1 - u) * u * u * P[2][i] + u ** 3 * P[3][i]);
    let pos, alpha, head;
    if (now < 2.5) { // 날아와 앉기: 어디서 오든 마지막은 위에서 아래로, 끝 속도는 도화선 속도
      const P = [sp(-1.2 + 2.4 * r(1), -0.7 + 1.6 * r(2)), sp(-1.2 + 2.4 * r(3), -0.6 + 1.4 * r(4)), [x, Math.min(top - 20, Math.max(bar + 10, top - 70 - 80 * r(5)))], [x, top]] /* 위쪽 메뉴에 가리지 않게 */;
      const end = (v * 2) / (3 * (top - P[2][1]));
      pos = (s) => {
        if (s < 0) return null;
        if (s > 2) return [x, top + v * (s - 2)];
        const k = s / 2;
        return bez(P, k + k * (1 - k) ** 2 + (end - 1) * k * k * (k - 1));
      };
      alpha = now < 0.3 ? now / 0.3 : now > 2 ? 1 - (now - 2) / 0.5 : 1;
      head = 1.4 + 1.6 * Math.min(1, now / 2);
    } else if (now >= 12.15 && now < 14.15) { // 마지막 글자가 사라지며 지구본으로
      // 처음 튀어 나가는 방향·거리, 지나는 곳, 도착하는 곳 모두 무작위
      const way = 2 * Math.PI * r(5.5), far = 50 + 110 * r(10);
      const P = [[x, bottom], [Math.min(innerWidth - 12, x + Math.cos(way) * far), Math.min(innerHeight - 12, bottom + Math.sin(way) * far)], sp(-1.3 + 2.6 * r(6), -1 + 2 * r(7)), sp(-1.3 + 2.6 * r(8), -0.9 + 1.9 * r(9))];
      const start = (v * 2) / (3 * far);
      pos = (s) => { const k = Math.max(0, s - 12.15) / 2; return bez(P, start * k + (1 - start) * k * k); };
      alpha = now < 12.45 ? (now - 12.15) / 0.3 : now > 13.45 ? (14.15 - now) / 0.7 : 1;
      head = 3 - 0.8 * (now - 12.15);
    } else return;
    const pts = [];
    for (let i = 0; i <= 18; i++) { const q = pos(now - (18 - i) * 0.028); if (q) pts.push(q); }
    if (pts.length < 2) return;
    const tail = pts[0], front = pts[pts.length - 1];
    const left = [], right = [];
    pts.forEach((q, i) => {
      const from = pts[Math.max(0, i - 1)], to = pts[Math.min(pts.length - 1, i + 1)];
      const len = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1, half = 1.2 * (i / (pts.length - 1));
      const nx = (-(to[1] - from[1]) / len) * half, ny = ((to[0] - from[0]) / len) * half;
      left.push([q[0] + nx, q[1] + ny]);
      right.unshift([q[0] - nx, q[1] - ny]);
    });
    // 도화선 불꽃과 같은 색: 금색 꼬리, 크림색 머리, 따뜻한 빛무리
    const shade = g.createLinearGradient(tail[0], tail[1], front[0], front[1]);
    shade.addColorStop(0, "rgba(217,189,122,0)");
    shade.addColorStop(1, "rgba(255,246,216,.9)");
    g.globalAlpha = alpha;
    g.fillStyle = shade;
    g.beginPath();
    for (const [px, py] of left.concat(right)) g.lineTo(px, py);
    g.fill();
    g.drawImage(halo, front[0] - 9, front[1] - 9, 18, 18);
    g.fillStyle = "#fff6d8";
    g.beginPath(); g.arc(front[0], front[1], head, 0, 2 * Math.PI); g.fill();
  }

  // 별 주위의 은은한 빛(한 번 그려 두고 재사용)
  const halo = document.createElement("canvas");
  halo.width = halo.height = 64;
  const hg = halo.getContext("2d"), light = hg.createRadialGradient(32, 32, 0, 32, 32, 32);
  light.addColorStop(0, "rgba(255,244,207,.9)");
  light.addColorStop(0.25, "rgba(240,220,166,.35)");
  light.addColorStop(1, "rgba(240,220,166,0)");
  hg.fillStyle = light;
  hg.fillRect(0, 0, 64, 64);

  // 색깔별 빛무리
  const glowOf = (rgb) => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const x = c.getContext("2d"), fill = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    fill.addColorStop(0, `rgba(${rgb},1)`);
    fill.addColorStop(0.18, `rgba(${rgb},.55)`);
    fill.addColorStop(1, `rgba(${rgb},0)`);
    x.fillStyle = fill;
    x.fillRect(0, 0, 64, 64);
    return c;
  };
  const bright = BRIGHT.map(([ra, dec, mag, rgb]) => ({ at: [ra * 15 * rad, dec * rad], mag, rgb, glow: glowOf(rgb) }));

  // 밝은 별: 색 빛무리. 밝을수록 크다.
  function shine(ms, at) {
    bright.forEach((star, i) => {
      const [x, y, z, k] = at(star.at);
      const front = 0.25 + 0.75 * Math.max(0, z), twinkle = 0.8 + 0.2 * Math.sin(ms / 600 + i * 1.7);
      const size = (34 - 7 * star.mag) * k * twinkle * dot;
      g.globalAlpha = front * 0.9;
      g.drawImage(star.glow, x - size / 2, y - size / 2, size, size);
      g.globalAlpha = front;
      g.fillStyle = "#fff";
      g.beginPath(); g.arc(x, y, (2.8 - 0.5 * star.mag) * k * 0.9 * dot, 0, 2 * Math.PI); g.fill();
    });
  }

  // 등장 장면: 펼쳐진 나선 은하가 돌면서 지구본 자리로 모인다. window.gatherStars를 부를 때만 쓴다.
  let gather = null, gathered = -Infinity; // { start, duration }, 다 모인 시각
  let boost = null; // 모인 뒤에도 빠른 회전이 서서히 풀리게: 은하 소용돌이에서 평소 자전으로 끊김 없이 넘어간다
  window.gatherStars = (delay, duration) => { const start = performance.now() + delay; gather = { start, duration }; boost = { start, duration: duration + 3600 }; };
  // 덧도는 각도(라디안): 2.6에서 0으로. 끝에서 속도 차이가 0이라 평소 자전과 매끄럽게 이어진다
  const extraSpin = () => boost ? 2.6 * (1 - Math.min(1, Math.max(0, (performance.now() - boost.start) / boost.duration))) ** 3 : 0;
  const progress = () => {
    if (!gather) return 1;
    const t = Math.min(1, Math.max(0, (performance.now() - gather.start) / gather.duration));
    if (t === 1) { gather = null; gathered = performance.now(); }
    return 1 - (1 - t) ** 3; // 빨리 모여들고 끝은 부드럽게
  };
  // 번호(seed)마다 정해지는 은하 속 자리: 나선팔 3개를 비스듬히 눕힌 모양
  let swirl = 0; // 지금 지구본 자전 각도. 은하도 같은 각도로 돌아 속도가 늘 똑같다
  function galaxy(seed) {
    const a = random(seed), b = random(seed + 0.37), far = 0.08 + 0.92 * Math.pow(a, 0.7);
    const turn = Math.floor(b * 3) * (2 * Math.PI / 3) + far * 4.2 + (random(seed + 0.71) - 0.5) * 0.7 + swirl;
    const x = Math.cos(turn) * far * Math.max(w, h) * 0.58, y = Math.sin(turn) * far * Math.max(w, h) * 0.2;
    return [w / 2 + x * 0.94 + y * 0.34, cy - x * 0.34 + y * 0.94];
  }
  function dust(p) {
    g.fillStyle = "#f0dca6";
    const count = w < 720 ? 220 : 500;
    for (let i = 0; i < count; i++) {
      const [x, y] = galaxy(i + 1000);
      g.globalAlpha = (1 - p) * (0.25 + 0.6 * random(i));
      g.fillRect(x, y, 1.6, 1.6);
    }
  }

  // 올해 별자리: 2026 말띠 → 페가수스(23), 2027 양띠 → 양자리(12). 다른 해는 강조 없음
  const yearSign = stars[{ 2026: 23, 2027: 12 }[new Date().getFullYear()]];

  // 선만 초록으로, 밝은 별빛보다 약하게. 넓고 옅은 선을 겹쳐 빛을 낸다(shadowBlur는 저사양에서 느리다)
  function yearLines(ms, at, q) {
    if (!yearSign) return;
    const [s, lines] = yearSign, p = s.map(at), pulse = 0.75 + 0.25 * Math.sin(ms / 1400);
    g.lineCap = "round";
    g.strokeStyle = "#6fe39a";
    for (const [width, alpha] of [[7, 0.022], [3.5, 0.045]]) {
      g.lineWidth = width;
      for (const l of lines) for (let i = 1; i < l.length; i++) {
        const a = p[l[i - 1]], b = p[l[i]];
        const front = Math.min(1, Math.max(0, (a[2] + b[2]) / 2 + 0.5)); // 앞뒤 경계에서 켜지고 꺼지지 않게 서서히
        g.globalAlpha = alpha * (0.3 + 0.7 * front) * pulse * q;
        g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
      }
    }
    g.lineCap = "butt";
  }
  // 홈 화면 지구본 앞면: 드림캐처 위를 지나가는 그림판. 뒤쪽 별 < 드림캐처 < 앞쪽 별 순서로 겹쳐 "속에 있는" 느낌을 낸다
  const home = !!document.querySelector(".hero"); // 지구본 속 느낌은 홈에서만. 다른 화면은 글을 읽는 곳이라 그대로
  const over = document.createElement("canvas");
  over.setAttribute("aria-hidden", "true");
  over.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none";
  window.frontCanvas = over;
  const og = over.getContext("2d");
  function sphere(at, ms) {
    const d = Math.min(window.devicePixelRatio || 1, 2);
    if (over.width !== canvas.width || over.height !== canvas.height) { over.width = canvas.width; over.height = canvas.height; }
    og.setTransform(d, 0, 0, d, 0, 0);
    og.clearRect(0, 0, w, h);
    over.style.opacity = Math.min(1, (performance.now() - gathered) / 2500); // 별이 모인 뒤 서서히 나타난다
        // 앞쪽 절반의 별자리: 앞으로 올수록 진하게
    for (const [s, lines] of stars) {
      const p = s.map(at), near = (z) => Math.min(1, Math.max(0, z * 2));
      og.lineWidth = 1; og.strokeStyle = yearSign && s === yearSign[0] ? "#6fe39a" : "#d9bd7a"; // 올해 별자리는 앞에서도 초록
      for (const l of lines) for (let i = 1; i < l.length; i++) {
        const a = p[l[i - 1]], b = p[l[i]];
        og.globalAlpha = 0.07 * near((a[2] + b[2]) / 2);
        og.beginPath(); og.moveTo(a[0], a[1]); og.lineTo(b[0], b[1]); og.stroke();
      }
      for (const [x, y, z, k] of p) {
        if (z <= 0) continue;
        const size = 10 * k * dot;
        og.globalAlpha = near(z) * 0.12; og.drawImage(halo, x - size / 2, y - size / 2, size, size);
        og.globalAlpha = near(z) * 0.3; og.fillStyle = "#f0dca6"; og.beginPath(); og.arc(x, y, 1.3 * k * dot, 0, 2 * Math.PI); og.fill();
      }
    }
    if (!still.matches) innerPetals(ms, og, 1);
    og.globalAlpha = 1;
  }

  function draw(ms) {
    ms += performance.timeOrigin; // 페이지를 옮겨도 별·벚꽃잎이 이어지도록 실제 시각을 기준으로 그린다
    const spin = extraSpin() - (ms / 90000) * 2 * Math.PI; // 90초에 한 바퀴. 실제 남쪽 하늘처럼 앞쪽 별이 왼쪽에서 오른쪽으로
    swirl = spin;
    const p0 = progress();
    const at = ([lon, lat]) => {
      const [x, y, z] = place(lon, lat, spin, TILT);
      const s = 3.2 / (3.2 - z); // 원근: 앞쪽은 크게
      const px = w / 2 + x * r * s, py = cy - y * r * s;
      if (p0 === 1) return [px, py, z, s];
      const [gx, gy] = galaxy(lon * 57.3 + lat * 113.1);
      return [gx + (px - gx) * p0, gy + (py - gy) * p0, z, s];
    };
    // 뒤쪽 면은 흐리게, 앞쪽 면은 진하게
    const segment = (a, b, color, back, front) => {
      g.strokeStyle = color;
      g.globalAlpha = back + (front - back) * Math.min(1, Math.max(0, (a[2] + b[2]) / 2 + 0.5)); // 앞뒤 경계에서 서서히
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
    };
    g.clearRect(0, 0, w, h);
    g.lineWidth = 1;
    for (const [s, lines] of stars) {
      const p = s.map(at);
      for (const l of lines) for (let i = 1; i < l.length; i++) segment(p[l[i - 1]], p[l[i]], yearSign && s === yearSign[0] ? "#6fe39a" : "#d9bd7a", 0.03 * p0 ** 4, 0.12 * p0 ** 4);
      g.fillStyle = "#f0dca6";
      for (const [x, y, z, k] of p) {
        // 별마다 다른 박자로 천천히 밝아졌다 어두워진다
        const glow = 0.5 + 0.5 * Math.sin(ms / 900 + x * 0.05 + y * 0.03), size = 18 * k * dot;
        g.globalAlpha = (0.2 + 0.8 * Math.max(0, z)) * (0.25 + 0.55 * glow);
        g.drawImage(halo, x - size / 2, y - size / 2, size, size);
        g.globalAlpha = 0.35 + 0.65 * Math.max(0, z);
        g.beginPath(); g.arc(x, y, 1.9 * k * dot, 0, 2 * Math.PI); g.fill();
      }
    }
    yearLines(ms, at, p0 ** 4);
    if (home && p0 === 1) sphere(at, ms);
    if (p0 < 1) dust(p0);
    shine(ms, at);
    g.lineWidth = 1;
    if (!still.matches && p0 === 1) { STREAMS.forEach((stream, k) => meteor(ms, spin, at, stream, k)); (home ? innerPetals : petals)(ms); }
    if (!still.matches) caught(); // 별들이 모이는 중에도 문구의 별똥별은 그린다
  }

  const still = matchMedia("(prefers-reduced-motion: reduce)");
  function resize() {
    const d = Math.min(window.devicePixelRatio || 1, 2); // 3배 화면은 2배로만 그려 배터리를 아낀다
    w = innerWidth; h = innerHeight; dot = w < 720 ? 0.65 : 1; const top = bar = document.querySelector(".top")?.offsetHeight || 0; // 위쪽 메뉴에 가리지 않게
    cy = (h + top) / 2 + (w < 720 && h > w ? (h - top) * 0.05 : 0); r = Math.min(w, h - top) * 0.45; // 원근까지 지름이 공간의 95%
    // 드림캐처(style.css .dream)가 지구본 안에 들어가도록 지구본의 가운데와 반지름을 알려 준다
    const root = document.documentElement.style;
    root.setProperty("--gx", w / 2 + "px"); root.setProperty("--gy", cy + "px"); root.setProperty("--gr", r + "px");
    canvas.width = w * d; canvas.height = h * d;
    g.setTransform(d, 0, 0, d, 0, 0);
    draw(performance.now());
  }
  let last = 0;
  const gap = 32; // 초당 30번. 15번이면 지구본과 벚꽃이 끊겨 보인다
  function loop(ms) {
    // 평소에는 초당 30번만 그린다. 홈의 별 모으기와 그 뒤 빠른 회전이 잦아들 때까지는 매 순간 (도중에 30번으로 줄면 끊겨 보인다)
    if (!still.matches && (gather || extraSpin() > 0.02 || ms - last >= gap)) { last = ms; draw(ms); }
    requestAnimationFrame(loop);
  }
  addEventListener("resize", resize);
  resize();
  requestAnimationFrame(loop);
})();

// 3D 드림캐처: 층(고리·깃털·장식·구름·빛)을 앞뒤로 띄워 천천히 돌린다. 움직임은 style.css.
(() => {
  const scene = document.createElement("div");
  scene.className = "dream";
  scene.setAttribute("aria-hidden", "true");
  const turn = document.createElement("div");
  for (const name of ["ring", "light", "feather1", "feather2", "feather3", "tail", "deco", "flower1", "flower2", "flower3", "cloud", "cloud2"]) {
    const img = document.createElement("img");
    img.src = "/assets/moon-" + name + ".svg";
    img.alt = "";
    img.className = name;
    turn.append(img);
  }
  scene.append(turn);
  document.body.prepend(scene);
  if (document.querySelector(".hero")) scene.after(window.frontCanvas);
})();
