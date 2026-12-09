// 조절 막대 옆에 보여 줄 숫자. kind: zoom(%), offset(+/-), count(개), pct(0~100), int(정수)
function fmtRange(kind, v) {
  const p = Math.round(v * 100) || 0; // || 0: -0 을 0 으로
  if (kind === 'zoom') return p + '%';
  if (kind === 'offset') return (p > 0 ? '+' : '') + p;
  if (kind === 'pct') return String(p);
  return Math.round(v) + (kind === 'count' ? '개' : '');
}
// 자막 위치 3x3 칸: 열 = x, 줄 = y
const CAP_X = [0.2, 0.5, 0.8], CAP_Y = [0.18, 0.5, 0.82];
const capCell = (row, col) => ({ x: CAP_X[col], y: CAP_Y[row] });
// rowOnly: 흐르는 자막은 x 를 무시하므로 줄만 맞으면 켠다
// half: 자막 가로 절반. 칸을 눌러도 화면 안으로 맞춰지므로 맞춘 자리와 비교한다
const capCellOn = (row, col, x, y, rowOnly, half = 0) => Math.abs(y - CAP_Y[row]) <= 0.03 && (rowOnly || Math.abs(x - Math.max(half, Math.min(1 - half, CAP_X[col]))) <= 0.03);
if (typeof module !== 'undefined') module.exports = { fmtRange, capCell, capCellOn };
