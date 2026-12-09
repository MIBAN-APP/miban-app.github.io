// SOOP 제한값 (조사일 2026-12-08)
// 시그니처 풍선: 모바일 293x248 / PC 195x145, 투명 PNG, 50KB 이하 (영역 좌표는 SOOP 템플릿 PSD 에서 읽은 값)
//   출처(공식): https://afevent2.sooplive.com/app/signature_balloon/index.php  (움짤 GIF 허용 여부는 안내에 없음)
// 프로필 이미지: GIF 용량 2MB로 상향 (SOOP 업데이트 목록 항목, 적용일 불명) — 픽셀 크기는 못 찾음
// shortcut: 프로필 size 300 은 미확인 값, SOOP 안내 확인 후 교체
const LIMITS = {
  profile: { size: 300, maxBytes: 2 * 1024 * 1024 },
  balloon: {
    maxBytes: 51200,
    mobile: { w: 293, h: 248, area: { x: 0, y: 84, w: 293, h: 164 }, fontPx: 55 }, // 위 84px 는 비워 둔다
    pc: { w: 195, h: 145, area: { x: 0, y: 0, w: 195, h: 109 }, bar: { x: 5, y: 109, w: 185, h: 35 }, fontPx: 38 },
  },
};
if (typeof module !== 'undefined') module.exports = LIMITS;
