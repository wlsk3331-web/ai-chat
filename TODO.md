# AI Chat — 실행 계획

## 1단계: 프로젝트 초기화

- [x] Next.js 프로젝트 생성 (`npx create-next-app@latest ai-chat --typescript --tailwind --app`)
- [x] 의존성 설치
  - [x] `@anthropic-ai/sdk` — Claude API 클라이언트
  - [x] `prisma`, `@prisma/client` — ORM
  - [x] `cuid2` — 클라이언트 측 대화 ID 생성 (`@paralleldrive/cuid2`)
- [x] `.env.local` 파일 생성 및 환경 변수 설정
  - [x] `ANTHROPIC_API_KEY`
  - [x] `DATABASE_URL`

---

## 2단계: 데이터베이스 설정

- [x] `npx prisma init` 으로 Prisma 초기화
- [x] `prisma/schema.prisma`에 스키마 작성
  - [x] `Conversation` 모델 정의
  - [x] `Message` 모델 정의 (role, content, conversationId)
- [x] `npx prisma db push` 으로 MySQL에 스키마 적용
- [x] `npx prisma generate` 으로 클라이언트 코드 생성
- [x] `lib/db.ts` — Prisma 클라이언트 싱글톤 작성

---

## 3단계: Anthropic 클라이언트 설정

- [x] `lib/anthropic.ts` — Anthropic SDK 클라이언트 초기화 코드 작성

---

## 4단계: API 라우트 구현

- [x] `app/api/chat/route.ts` 작성
  - [x] `POST` 핸들러 구현
  - [x] 요청에서 `conversationId`, `message` 파싱
  - [x] DB에 Conversation 없으면 생성, 있으면 조회
  - [x] 기존 대화 기록을 DB에서 불러와 Claude에 전달
  - [x] 사용자 메시지를 DB에 저장
  - [x] Claude API 스트리밍 호출 (`stream: true`)
  - [x] SSE 스트림으로 응답 반환
  - [x] 스트림 완료 후 어시스턴트 응답 전체를 DB에 저장
  - [x] `maxDuration = 60` 설정 (Vercel 타임아웃 대응)

---

## 5단계: UI 컴포넌트 구현

- [x] `app/layout.tsx` — 루트 레이아웃 (다크 모드 기본값, `bg-gray-950`)
- [x] `components/MessageBubble.tsx` — 개별 메시지 말풍선
  - [x] 사용자 메시지: 오른쪽 정렬
  - [x] 어시스턴트 메시지: 왼쪽 정렬
- [x] `components/ChatWindow.tsx` — 메시지 목록 표시
  - [x] 메시지 배열을 받아 `MessageBubble` 렌더링
  - [x] 새 메시지 도착 시 자동 스크롤
- [x] `components/ChatInput.tsx` — 텍스트 입력창 + 전송 버튼
  - [x] Enter 키 전송 지원
  - [x] 전송 중 입력 비활성화

---

## 6단계: 메인 페이지 구현

- [x] `app/page.tsx` 작성
  - [x] 페이지 로드 시 `sessionStorage`에서 `conversationId` 조회, 없으면 `cuid()` 생성 후 저장
  - [x] DB에서 기존 대화 기록 불러오기 (초기 로딩)
  - [x] `/api/chat`으로 메시지 전송 및 SSE 스트림 수신
  - [x] 스트리밍 응답을 토큰 단위로 UI에 반영
  - [x] `ChatWindow`, `ChatInput` 조합하여 전체 레이아웃 완성

---

## 7단계: 스타일링 및 UI 마무리

- [x] Tailwind CSS 다크 모드 전체 적용 확인
- [x] 전체 높이 채팅 창 (`h-screen`) 레이아웃 조정
- [x] 하단 고정 입력바 구현
- [x] 로딩 인디케이터 (스트리밍 중 표시)

---

## 8단계: 로컬 테스트

- [ ] `npm run dev` 로 개발 서버 실행
- [ ] 메시지 전송 및 스트리밍 응답 동작 확인
- [ ] 페이지 새로고침 후 대화 기록 유지 확인
- [ ] 새 탭 열면 새 대화 시작 확인

---

## 9단계: Vercel 배포

- [ ] GitHub 저장소 생성 및 코드 푸시
- [ ] Vercel 대시보드에서 프로젝트 임포트
- [ ] Vercel 환경 변수 설정
  - [ ] `ANTHROPIC_API_KEY`
  - [ ] `DATABASE_URL`
- [ ] 프로덕션 배포 실행 및 동작 확인
