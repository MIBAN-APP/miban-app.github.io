// 자막 글꼴 목록 (file 이 있는 글꼴은 고를 때만 FontFace 로 불러온다)
const FONTS = [
  { id: 'default', name: '기본', family: '"Malgun Gothic", sans-serif' },
  { id: 'jua', name: '배민 주아 (SOOP 공식 · 둥근)', file: 'fonts/BM-JUA.woff2', official: true },
  { id: 'blackhansans', name: '검은고딕 (굵은 제목)', file: 'fonts/BlackHanSans-Regular.woff2' },
  { id: 'nanumpen', name: '나눔손글씨 펜 (손글씨)', file: 'fonts/NanumPenScript-Regular.woff2' },
  { id: 'gaegu', name: '개구 (귀여운 손글씨)', file: 'fonts/Gaegu-Bold.woff2' },
  { id: 'galmuri', name: '갈무리 (레트로 도트)', file: 'fonts/Galmuri11-Bold.woff2' },
  { id: 'dohyeon', name: '도현 (굵은 고딕)', file: 'fonts/DoHyeon-Regular.woff2' },
  { id: 'singleday', name: '싱글데이 (손글씨)', file: 'fonts/SingleDay-Regular.woff2' },
  { id: 'cutefont', name: '귀여운 글꼴 (둥근 손글씨)', file: 'fonts/CuteFont-Regular.woff2' },
  { id: 'gugi', name: '구기 (굵은 장식체)', file: 'fonts/Gugi-Regular.woff2' },
];
if (typeof module !== 'undefined') module.exports = { FONTS };
