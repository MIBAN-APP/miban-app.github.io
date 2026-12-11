// SOOP 제한값 (조사일 2026-12-08)
// 시그니처 풍선: 모바일 293x248 / PC 195x145, 투명 PNG, 50KB 이하 (영역 좌표는 SOOP 템플릿 PSD 에서 읽은 값)
//   출처(공식): https://afevent2.sooplive.com/app/signature_balloon/index.php  (움짤 GIF 허용 여부는 안내에 없음)
// 프로필 이미지: 420x420px, GIF 2MB 미만 (SOOP 프로필 이미지 설정 화면 안내, 2026-12-11 확인)
const LIMITS = {
  profile: { size: 420, maxBytes: 2 * 1024 * 1024 },
  // 방송국 배너 (SOOP 설정 화면 안내, 2026-12-11): JPG/PNG/GIF, 200KB 이하
  banner: { maxBytes: 200 * 1024, bottom: { w: 720, h: 150, capK: 150 * 2 / 720 }, float: { w: 80, h: 209, capK: 1.4 } }, // capK: 자막 기본 크기 보정
  balloon: {
    maxBytes: 51200,
    mobile: { w: 293, h: 248, area: { x: 0, y: 84, w: 293, h: 164 }, fontPx: 55 }, // 위 84px 는 비워 둔다
    pc: { w: 195, h: 145, area: { x: 0, y: 0, w: 195, h: 109 }, bar: { x: 5, y: 109, w: 185, h: 35 }, fontPx: 38 },
  },
};
if (typeof module !== 'undefined') module.exports = LIMITS;
