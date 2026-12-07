# 유형공방 (type-lab)

가볍게 해 보는 심리테스트 사이트. 프레임워크 없이 정적 HTML만 만든다.

## 들어 있는 테스트
| 주소 | 테스트 | 시기 |
|---|---|---|
| /t/2026-recap/ | 2026년, 나를 한 단어로 | 12월 |
| /t/2027-keyword/ | 2027년 나의 키워드 | 1~2월 |
| /t/joseon-job/ | 조선시대 나의 직업 | 상시 |
| /t/reply-type/ | 나의 답장 유형 | 상시 |

## 명령
```bash
npm install
npm run check    # 결과 id 오타, 결과 분포 검사 (무작위 응답 10만 번)
npm run images   # 공유 이미지 다시 만들기 → static/og, static/story (Playwright 필요)
npm run build    # dist/ 생성
npm run dev      # 빌드 후 http://localhost:8765
```

## 새 테스트 추가
1. `data/새-테스트.mjs` 작성 (기존 파일 형식 그대로: 질문, 선택지별 점수, 결과 8개)
2. `data/index.mjs`에 추가
3. `npm run check` 통과할 때까지 점수 조정 (결과 하나가 8% 미만이거나 18% 넘으면 실패)
4. `npm run images && npm run build`, `static/` 이미지도 같이 커밋

## 설정 (`site.config.mjs` 또는 Vercel 환경 변수)
| 변수 | 용도 |
|---|---|
| BASE_URL | 실제 도메인 (링크 미리보기 이미지 주소). 바꾸면 `npm run images` 다시 |
| ADSENSE_CLIENT | 애드센스 승인 후 `ca-pub-...` → 자동 광고와 ads.txt가 켜짐 |
| KAKAO_KEY | 카카오 개발자 JavaScript 키 → 카카오톡 공유 버튼이 생김 |
| CONTACT_EMAIL | 소개·개인정보처리방침 페이지의 문의 메일 |

## 원칙
- 재미용임을 모든 페이지에 표시. 건강 자가진단, 외모 점수, 투자 조언 테스트는 만들지 않는다.
- 답변은 브라우저에서만 계산하고 서버로 보내지 않는다.
- 글꼴: Pretendard (SIL Open Font License), `dist/fonts/LICENSE.txt` 동봉.
