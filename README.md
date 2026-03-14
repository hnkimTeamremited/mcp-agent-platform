# MCP Agent Platform

유저 커스텀 AI 에이전트 플랫폼 - MCP (Model Context Protocol) 통합

A user-customizable AI agent platform with MCP (Model Context Protocol) integration

---

## 🌟 주요 기능 / Features

### 한국어
- ✅ **MCP 서비스 연결**: GitHub, Jira, Figma, Google Calendar
- ✅ **보안 암호화**: Argon2id + AES-256-GCM (KEK/DEK 패턴)
- ✅ **다국어 지원**: 한국어/English
- ✅ **인증 시스템**: Email/Password + Google/GitHub OAuth
- ✅ **AI 에이전트**: 자연어 쿼리, 크로스 서비스 액션
- ✅ **Rate Limiting**: 시간당 10 요청
- ✅ **무료 호스팅**: Vercel + Supabase (무료 티어)

### English
- ✅ **MCP Service Integration**: GitHub, Jira, Figma, Google Calendar
- ✅ **Secure Encryption**: Argon2id + AES-256-GCM (KEK/DEK pattern)
- ✅ **Multilingual**: Korean/English
- ✅ **Authentication**: Email/Password + Google/GitHub OAuth
- ✅ **AI Agent**: Natural language queries, cross-service actions
- ✅ **Rate Limiting**: 10 requests per hour
- ✅ **Free Hosting**: Vercel + Supabase (free tier)

---

## 🚀 빠른 시작 / Quick Start

### 1. 의존성 설치 / Install Dependencies

```bash
npm install
```

### 2. Supabase 프로젝트 생성 / Create Supabase Project

1. https://supabase.com 접속 / Visit https://supabase.com
2. "New Project" 클릭 / Click "New Project"
3. 프로젝트 생성 후 **Settings → API**에서 자격증명 복사 / Copy credentials from **Settings → API**

### 3. 환경 변수 설정 / Configure Environment Variables

`.env.local` 파일에 Supabase 자격증명 입력 / Add Supabase credentials to `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
MASTER_KEK=<already-generated>
```

### 4. 데이터베이스 마이그레이션 / Run Database Migration

Supabase 대시보드 → **SQL Editor**에서 실행 / Run in Supabase Dashboard → **SQL Editor**:

```sql
-- Copy and paste contents from:
-- supabase/migrations/001_create_tables.sql
```

### 5. 개발 서버 실행 / Start Development Server

```bash
npm run dev
```

**접속 / Access:**
- 한국어: http://localhost:3000/ko
- English: http://localhost:3000/en

---

## 📁 프로젝트 구조 / Project Structure

```
src/
├── app/                      # Next.js App Router
│   ├── [locale]/            # 다국어 라우팅 / i18n routing
│   │   ├── auth/            # 인증 페이지 / Auth pages
│   │   ├── dashboard/       # 대시보드 / Dashboard
│   │   └── admin/           # 관리자 / Admin
│   └── api/                 # API 라우트 / API routes
├── lib/                     # 핵심 라이브러리 / Core libraries
│   ├── db/                  # DB 추상화 / DB abstraction
│   ├── encryption.ts        # 암호화 / Encryption
│   ├── mcp-client.ts        # MCP SDK 클라이언트
│   ├── query-parser.ts      # 쿼리 파서 / Query parser
│   └── rate-limit.ts        # Rate limiting
├── components/              # React 컴포넌트
└── i18n/                    # 다국어 설정 / i18n config
messages/                    # 번역 파일 / Translation files
├── ko.json                  # 한국어
└── en.json                  # English
supabase/migrations/         # SQL 마이그레이션
```

---

## 🔐 보안 / Security

### 암호화 아키텍처 / Encryption Architecture

**KEK/DEK 패턴 (Key Encryption Key / Data Encryption Key):**

1. **Master KEK**: 환경 변수에 저장 / Stored in environment variable
2. **User DEK**: 사용자 비밀번호로 파생 (Argon2id) / Derived from user password (Argon2id)
3. **Credentials**: User DEK로 암호화 (AES-256-GCM) / Encrypted with User DEK (AES-256-GCM)

**장점 / Benefits:**
- Master KEK 유출만으로는 자격증명 복호화 불가능 / Cannot decrypt credentials with only Master KEK
- 사용자 비밀번호 필요 / User password required
- Zero-knowledge 아키텍처 / Zero-knowledge architecture

---

## 💰 비용 / Cost

### 무료 티어 운영 / Free Tier Operation: **$0/월 $0/month**

| 서비스 / Service | 무료 한도 / Free Limit | 예상 사용량 / Expected Usage |
|------------------|----------------------|----------------------------|
| Vercel 호스팅 / Vercel Hosting | 100GB 대역폭/월 / 100GB bandwidth/month | ~10GB |
| Supabase DB | 500MB 저장소 / 500MB storage | ~50MB |
| Supabase Auth | 50K MAU | ~50 users |

---

## 🛠️ 개발 / Development

### 빌드 / Build

```bash
npm run build
```

### 타입 체크 / Type Check

```bash
npm run type-check
# or
tsc --noEmit
```

### Lint

```bash
npm run lint
```

---

## 📚 사용 방법 / Usage

### 1. MCP 서비스 연결 / Connect MCP Service

1. 대시보드 → **Connections** / Dashboard → **Connections**
2. **Add Connection** 클릭 / Click **Add Connection**
3. 서비스 선택 (GitHub, Jira, Figma, Google Calendar) / Select service
4. 자격증명 입력 (API 키, OAuth 토큰 등) / Enter credentials (API key, OAuth token, etc.)
5. **Test Connection** / **Test Connection**

### 2. AI 에이전트 사용 / Use AI Agent

대시보드 → **Agent** / Dashboard → **Agent**

**예시 쿼리 / Example Queries:**

```
# GitHub
"Create issue for bug in login page"
"새로운 이슈 만들어줘"

# Jira
"Update ticket PROJ-123 status to in progress"
"티켓 상태 업데이트해줘"

# 크로스 서비스 / Cross-service
"Create GitHub issue and add Jira ticket"
"GitHub 이슈 만들고 Jira 티켓도 추가해줘"
```

---

## 🚢 배포 / Deployment

### Vercel 배포 / Deploy to Vercel

1. GitHub에 푸시 / Push to GitHub
2. Vercel에서 프로젝트 import / Import project in Vercel
3. 환경 변수 설정 / Configure environment variables
4. 배포 / Deploy

**환경 변수 / Environment Variables:**
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `MASTER_KEK`

---

## 📝 라이선스 / License

MIT

---

## 🤝 기여 / Contributing

이슈 및 PR 환영합니다! / Issues and PRs are welcome!

---

## 📧 문의 / Contact

프로젝트 관련 문의사항이 있으시면 이슈를 생성해주세요. / For inquiries, please create an issue.
