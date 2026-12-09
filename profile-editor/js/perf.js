// 그리기 속도 제한: 앞에 그린 시각(last)과 지금(now)의 차이가 약 28ms 이상일 때만 새로 그린다 (초당 약 30장).
// 28ms 는 화면 갱신 간격이 흔들려도 30장이 유지되도록 둔 여유값이다.
const FRAME_MS = 28, STEP_MS = 33.34, PAUSE_MS = 100;
function frameDue(now, last) { return now - last >= FRAME_MS; }
// 그린 뒤의 다음 기준 시각: 자투리를 이월해(33.34ms 걸음으로 기준을 옮김) 75·144Hz 등에서도 30장에 가깝게 맞춘다. 오래 멈췄다 돌아오면(100ms 초과) 지금으로 다시 시작
function nextDraw(now, last) { const d = now - last; return d > PAUSE_MS || !isFinite(d) ? now : last + Math.max(1, Math.round(d / STEP_MS)) * STEP_MS; }
if (typeof module !== 'undefined') module.exports = { frameDue, nextDraw, FRAME_MS };
