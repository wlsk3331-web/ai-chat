# AI Chat — 프로젝트 명세서

## 개요

일반 사용자를 위한 범용 AI 챗봇 웹 애플리케이션입니다. 사용자는 Claude 기반 어시스턴트와 자연스러운 대화를 나눌 수 있으며, 모든 채팅 기록은 MySQL 데이터베이스에 저장됩니다.

## 기술 스택

| 계층 | 기술 |
|---|---|
| 프레임워크 | Next.js (App Router) |
| 언어 | TypeScript |
| AI | Anthropic Claude API (`claude-sonnet-4-6`) |
| 데이터베이스 | MySQL |
| ORM | Prisma |
| 배포 | Vercel |
| 스타일링 | Tailwind CSS (다크 모드) |

## 프로젝트 구조

```
ai-chat/
├── app/
│   ├── layout.tsx          # 루트 레이아웃 (기본 다크 모드)
│   ├── page.tsx            # 채팅 UI 페이지
│   └── api/
│       └── chat/
│           └── route.ts    # Claude API 스트리밍 엔드포인트
├── components/
│   ├── ChatWindow.tsx      # 메시지 목록 표시
│   ├── MessageBubble.tsx   # 개별 메시지 (사용자/어시스턴트)
│   └── ChatInput.tsx       # 텍스트 입력창 + 전송 버튼
├── lib/
│   ├── anthropic.ts        # Anthropic 클라이언트 설정
│   └── db.ts               # Prisma 클라이언트 싱글톤
├── prisma/
│   └── schema.prisma       # MySQL 스키마
├── .env.local              # 로컬 환경 변수
└── CLAUDE.md
```

## 핵심 기능

1. **일반 대화** — 사용자가 메시지를 보내면 Claude의 스트리밍 응답을 받습니다.
2. **대화 기록** — 각 세션의 메시지가 MySQL에 저장되고 페이지 방문 시 불러옵니다.
3. **다크 모드 UI** — 기본 다크 테마, 깔끔하고 미니멀한 디자인.

## 데이터베이스 스키마

```prisma
model Conversation {
  id        String    @id @default(cuid())
  createdAt DateTime  @default(now())
  messages  Message[]
}

model Message {
  id             String       @id @default(cuid())
  conversationId String
  role           String       // "user" | "assistant"
  content        String       @db.Text
  createdAt      DateTime     @default(now())
  conversation   Conversation @relation(fields: [conversationId], references: [id])
}
```

## API 라우트

### `POST /api/chat`

메시지와 대화 ID를 받아 전체 대화 기록을 Claude에 전달하고, 응답을 스트리밍으로 반환하며, 사용자 메시지와 어시스턴트 응답 모두를 MySQL에 저장합니다.

**요청 본문:**
```json
{
  "conversationId": "string",
  "message": "string"
}
```

**응답:** Claude 답변의 Server-Sent Events (SSE) 스트림.

## 환경 변수

```
ANTHROPIC_API_KEY=        # Anthropic API 키
DATABASE_URL=             # MySQL 연결 문자열 (예: mysql://user:pass@host:3306/dbname)
```

로컬 개발 시 `.env.local`에, 프로덕션 환경에서는 Vercel 프로젝트 설정에 추가하세요.

## UI / 디자인

- **테마**: 기본 다크 모드 (`bg-gray-950` 기본 배경, `gray-800` 표면)
- **레이아웃**: 전체 높이 채팅 창, 하단 고정 입력바
- **메시지**: 사용자 말풍선은 오른쪽 정렬, 어시스턴트 말풍선은 왼쪽 정렬
- **스트리밍**: 어시스턴트 응답이 도착하는 대로 토큰 단위로 렌더링

## 개발 명령어

```bash
npm install
npx prisma generate
npx prisma db push       # MySQL에 스키마 적용
npm run dev              # 로컬 개발 서버 시작 (localhost:3000)
```

## 배포 (Vercel)

1. GitHub에 저장소를 푸시합니다.
2. Vercel 대시보드에서 프로젝트를 임포트합니다.
3. Vercel 환경 변수에 `ANTHROPIC_API_KEY`와 `DATABASE_URL`을 추가합니다.
4. 배포 — Vercel이 Next.js를 자동으로 감지합니다.

## 제약 사항 및 참고 사항

- 인증 없음 — 모든 사용자가 단일 전역 세션 모델을 공유합니다. 각 브라우저 탭에서 새로운 대화가 시작됩니다.
- 대화 ID는 첫 페이지 로드 시 클라이언트 측에서 생성(예: `cuid()`)되어 `sessionStorage`에 저장됩니다.
- Vercel의 10초 서버리스 타임아웃을 피하기 위해 Anthropic 스트리밍(`stream: true`)을 사용하며, API 라우트에서 `maxDuration = 60`으로 설정합니다.
- 모델: `claude-sonnet-4-6` (기본값; 환경 변수 `CLAUDE_MODEL`로 재정의 가능).

## 향후 확장 가능성
- 사용자 인증 기능
- 대화 이력 영속화
- 여러 AI 모델 지원
- 커스텀 프롬프트 템플릿
- 관리 화면 구현

