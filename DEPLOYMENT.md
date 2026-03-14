# 배포 가이드 / Deployment Guide

이 가이드는 Vercel에 MCP Agent Platform을 배포하는 방법을 안내합니다.

---

## 🚀 Vercel 배포 (무료 호스팅)

### 사전 준비

- ✅ Supabase 프로젝트 생성 및 마이그레이션 완료
- ✅ 로컬에서 `npm run build` 성공
- ✅ GitHub 계정 (Vercel 연동용)
- ✅ 프로젝트가 Git 저장소에 푸시됨

---

## 방법 1: Vercel CLI로 배포 (빠른 방법)

### Step 1: 프로젝트 빌드 확인

```bash
npm run build
```

✅ 빌드가 성공하는지 확인

### Step 2: Vercel 로그인

```bash
vercel login
```

이메일 또는 GitHub 계정으로 로그인

### Step 3: 배포 실행

```bash
# 개발 환경으로 먼저 배포 (테스트용)
vercel

# 프로덕션 배포
vercel --prod
```

대화형 프롬프트:
1. **Set up and deploy?** → Yes
2. **Which scope?** → 본인 계정 선택
3. **Link to existing project?** → No (첫 배포 시)
4. **Project name?** → `mcp-agent-platform` (또는 원하는 이름)
5. **Directory?** → `.` (현재 디렉토리)
6. **Override settings?** → No

### Step 4: 환경 변수 설정

배포 후 Vercel Dashboard에서 환경 변수 추가:

```bash
# Vercel Dashboard로 이동
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add SUPABASE_SERVICE_ROLE_KEY
vercel env add MASTER_KEK
```

또는 Vercel Dashboard 웹 UI에서:
1. https://vercel.com/dashboard
2. 프로젝트 선택 → **Settings** → **Environment Variables**
3. 다음 변수들 추가:
   - `NEXT_PUBLIC_SUPABASE_URL`: `https://zdpehfjfqrvfmkpnyzbz.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: (Supabase anon key)
   - `SUPABASE_SERVICE_ROLE_KEY`: (Supabase service role key)
   - `MASTER_KEK`: (암호화 마스터 키)

⚠️ **중요**: 환경 변수 추가 후 **재배포** 필요:
```bash
vercel --prod
```

---

## 방법 2: GitHub + Vercel 자동 배포 (권장)

### Step 1: GitHub 저장소에 푸시

```bash
git init
git add .
git commit -m "Initial commit: MCP Agent Platform"
git remote add origin https://github.com/YOUR_USERNAME/mcp-agent-platform.git
git push -u origin main
```

### Step 2: Vercel에서 프로젝트 Import

1. **Vercel Dashboard**: https://vercel.com/new
2. **Import Git Repository** 클릭
3. GitHub 저장소 선택: `YOUR_USERNAME/mcp-agent-platform`
4. **Import** 클릭

### Step 3: 프로젝트 설정

**Framework Preset**: Next.js (자동 감지됨)

**Root Directory**: `./` (기본값)

**Build Command**: `npm run build` (자동 설정)

**Output Directory**: `.next` (자동 설정)

### Step 4: 환경 변수 추가

**Environment Variables** 섹션에서 추가:

```
NEXT_PUBLIC_SUPABASE_URL=https://zdpehfjfqrvfmkpnyzbz.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
MASTER_KEK=ea9ddae8872dabf79c21b1a7ea7c14ab35e66849749f8a095dcfaa39c90c6010
```

⚠️ **보안 주의**:
- `MASTER_KEK`는 절대 GitHub에 푸시하지 마세요
- `.env.local`은 `.gitignore`에 포함되어 있습니다

### Step 5: 배포 시작

**Deploy** 버튼 클릭

빌드 진행 상황 실시간 확인:
- ✅ Building
- ✅ Deploying
- ✅ Ready

### Step 6: 배포 URL 확인

배포 완료 후 Vercel이 제공하는 URL:
```
https://mcp-agent-platform.vercel.app
```

또는 커스텀 도메인 설정 가능

---

## 📋 배포 후 체크리스트

### 1. 앱 접속 확인
```
https://your-app.vercel.app/ko
https://your-app.vercel.app/en
```

### 2. Supabase Redirect URLs 업데이트

**Supabase Dashboard** → **Authentication** → **URL Configuration**:

**Site URL** 추가:
```
https://your-app.vercel.app
```

**Redirect URLs** 추가:
```
https://your-app.vercel.app/auth/callback
https://your-app.vercel.app/*
```

### 3. OAuth Providers Redirect URIs 업데이트

**Google OAuth** (Google Cloud Console):
- Authorized redirect URIs에 추가:
  ```
  https://your-app.vercel.app/auth/callback
  ```

**GitHub OAuth** (GitHub Settings):
- 프로덕션용 별도 OAuth App 생성 권장
- Homepage URL: `https://your-app.vercel.app`
- Callback URL: Supabase callback URL (동일)

### 4. 기능 테스트

- [ ] 회원가입 / 로그인
- [ ] Google OAuth 로그인
- [ ] GitHub OAuth 로그인
- [ ] MCP 연결 추가
- [ ] 에이전트 쿼리 실행
- [ ] 다국어 전환 (한국어/English)

### 5. 성능 최적화 확인

Vercel Dashboard에서 확인:
- **Analytics**: 페이지 로드 시간
- **Speed Insights**: Core Web Vitals
- **Function Logs**: API 응답 시간

---

## 🌐 커스텀 도메인 설정 (선택)

### Step 1: 도메인 추가

Vercel Dashboard → 프로젝트 → **Settings** → **Domains**:
1. **Add Domain** 클릭
2. 도메인 입력 (예: `mcp-agent.com`)
3. DNS 설정 안내 확인

### Step 2: DNS 설정

도메인 등록업체(예: Namecheap, GoDaddy)에서:

**A Record** 또는 **CNAME** 추가:
```
Type: A
Name: @
Value: 76.76.21.21 (Vercel IP)

Type: CNAME
Name: www
Value: cname.vercel-dns.com
```

### Step 3: SSL 인증서 자동 발급

Vercel이 자동으로 Let's Encrypt SSL 인증서 발급 (무료)

### Step 4: Redirect 설정 업데이트

Supabase 및 OAuth Providers에서:
- `https://your-app.vercel.app` → `https://mcp-agent.com` 으로 변경

---

## 🔄 지속적 배포 (CI/CD)

GitHub 연동 시 **자동 배포**:

### 브랜치별 배포 전략

```
main 브랜치 → 프로덕션 배포 (https://mcp-agent.vercel.app)
dev 브랜치 → 개발 환경 배포 (https://mcp-agent-dev.vercel.app)
feature/* → Preview 배포 (https://mcp-agent-git-feature-xyz.vercel.app)
```

### PR Preview 배포

Pull Request 생성 시:
- 자동으로 Preview URL 생성
- PR 코멘트에 링크 표시
- 병합 전 테스트 가능

---

## 📊 Vercel 무료 티어 한도

| 항목 | 무료 한도 | 예상 사용량 |
|------|-----------|-------------|
| **대역폭** | 100GB/월 | ~10GB |
| **빌드 시간** | 6,000분/월 | ~30분 |
| **함수 실행 시간** | 100GB-Hrs | ~10GB-Hrs |
| **도메인** | 무제한 | 1개 |

⚠️ **한도 초과 시**: Vercel에서 알림 이메일 발송, 자동으로 서비스 일시 중지

---

## 🔍 트러블슈팅

### 빌드 실패: "Module not found"

**원인**: 패키지 설치 누락

**해결**:
```bash
npm install
npm run build  # 로컬에서 빌드 테스트
```

### 런타임 에러: "Cannot read properties of undefined"

**원인**: 환경 변수 누락

**해결**:
1. Vercel Dashboard → Settings → Environment Variables 확인
2. 모든 필수 환경 변수 추가
3. 재배포: `vercel --prod`

### Supabase 연결 실패: "Invalid API key"

**원인**: 환경 변수 값 오타 또는 잘못된 키

**해결**:
1. Supabase Dashboard → Settings → API에서 키 재확인
2. Vercel 환경 변수 업데이트
3. 재배포

### OAuth 로그인 실패: "Redirect URI mismatch"

**원인**: Vercel URL이 OAuth Provider에 등록되지 않음

**해결**:
1. 실제 Vercel URL 확인 (예: `https://mcp-agent-platform-abc123.vercel.app`)
2. Google Cloud Console / GitHub OAuth App에서 해당 URL 추가
3. Supabase Redirect URLs 업데이트

### 404 Error on Page Refresh

**원인**: Next.js App Router 설정 문제 (매우 드물음)

**해결**:
- Vercel은 자동으로 Next.js 라우팅 처리
- `next.config.ts`에서 `output: 'standalone'` 확인 (불필요)

---

## 📚 참고 문서

- **Vercel 배포**: https://vercel.com/docs
- **Next.js 배포**: https://nextjs.org/docs/app/building-your-application/deploying
- **Supabase + Vercel**: https://supabase.com/docs/guides/getting-started/quickstarts/nextjs

---

## ✅ 최종 체크리스트

- [ ] 로컬에서 `npm run build` 성공
- [ ] GitHub 저장소에 푸시 (또는 Vercel CLI 준비)
- [ ] Vercel에 프로젝트 Import 또는 CLI로 배포
- [ ] 환경 변수 4개 모두 추가
- [ ] 배포 성공 확인
- [ ] 앱 URL 접속 테스트
- [ ] Supabase Redirect URLs 업데이트
- [ ] OAuth Providers Redirect URIs 업데이트
- [ ] 회원가입/로그인 테스트
- [ ] OAuth 로그인 테스트
- [ ] 모든 기능 동작 확인

---

## 🎉 배포 완료!

이제 전 세계 어디서나 MCP Agent Platform을 사용할 수 있습니다!

**다음 단계**:
- 사용자 피드백 수집
- 기능 개선
- 새로운 MCP 서비스 추가
- 성능 모니터링
