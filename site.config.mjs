// 사이트 설정. 사용자가 계정을 만들면 여기 값만 채우면 된다.
export default {
  name: '유형공방',
  tagline: '가볍게 해 보는 유형 테스트',
  // 실제 도메인을 사면 바꾼다 (공유 미리보기 이미지 주소에 쓰임). 빌드 때 BASE_URL 환경 변수가 있으면 그걸 쓴다.
  baseUrl: process.env.BASE_URL || 'https://type-lab-theta.vercel.app',
  // 구글 애드센스 승인 후: 'ca-pub-0000000000000000'
  adsenseClient: process.env.ADSENSE_CLIENT || '',
  // 카카오 개발자 사이트의 JavaScript 키 (카카오톡 공유 버튼). 비어 있으면 버튼을 숨긴다.
  kakaoKey: process.env.KAKAO_KEY || '',
  // 문의 메일 (애드센스 심사 때 있으면 좋음). 비어 있으면 표시 안 함.
  contactEmail: process.env.CONTACT_EMAIL || '',
};
