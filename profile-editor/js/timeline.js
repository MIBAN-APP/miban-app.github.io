// 원본 프레임 지연(ms) 목록 -> 재생 타임라인. 정지 이미지는 파티클용으로 2초짜리(60장, 30·30·40ms 반복)로 늘린다.
function buildTimeline(srcDelays, opts) {
  const { maxFrames = 150, maxMs = 10000 } = opts || {};
  if (srcDelays.length === 1) {
    return { frames: Array.from({ length: 60 }, (_, i) => ({ src: 0, delay: [30, 30, 40][i % 3] })), truncated: false };
  }
  const frames = [];
  let total = 0, truncated = false;
  for (let i = 0; i < srcDelays.length; i++) {
    const delay = srcDelays[i] < 20 ? 100 : srcDelays[i];
    if (frames.length >= maxFrames || total + delay > maxMs) { truncated = true; break; }
    frames.push({ src: i, delay });
    total += delay;
  }
  return { frames, truncated };
}
if (typeof module !== 'undefined') module.exports = { buildTimeline };
