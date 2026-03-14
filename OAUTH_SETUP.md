# OAuth 설정 가이드 / OAuth Setup Guide

이 가이드는 Google 및 GitHub OAuth 로그인을 설정하는 방법을 안내합니다.

---

## 🔐 Supabase OAuth 설정

### 1. Supabase Dashboard 접속
https://supabase.com/dashboard/project/zdpehfjfqrvfmkpnyzbz

### 2. Authentication → Providers 메뉴 선택
좌측 메뉴에서 **Authentication** → **Providers** 클릭

---

## 🌐 Google OAuth 설정

### Step 1: Google Cloud Console에서 OAuth 클라이언트 생성

1. **Google Cloud Console 접속**: https://console.cloud.google.com/
2. **프로젝트 생성** (또는 기존 프로젝트 선택)
3. **APIs & Services → Credentials** 이동
4. **+ CREATE CREDENTIALS** → **OAuth client ID** 선택
5. **Application type**: Web application
6. **Name**: `MCP Agent Platform`

### Step 2: Redirect URIs 추가

**Authorized redirect URIs**에 다음 URL들을 추가:

```
# Development
http://localhost:3000/auth/callback

# Production (Vercel 배포 후)
https://your-app.vercel.app/auth/callback
```

### Step 3: Client ID와 Secret 복사

- **Client ID**: `123456789-abcdefg.apps.googleusercontent.com` 형식
- **Client secret**: `GOCSPX-xxxxx` 형식

### Step 4: Supabase에 Google OAuth 설정

1. Supabase Dashboard → **Authentication** → **Providers**
2. **Google** 클릭하여 활성화
3. 복사한 정보 입력:
   - **Enabled**: ON
   - **Client ID**: Google Client ID 붙여넣기
   - **Client Secret**: Google Client Secret 붙여넣기
4. **Save** 클릭

---

## 🐙 GitHub OAuth 설정

### Step 1: GitHub OAuth App 생성

1. **GitHub Settings 접속**: https://github.com/settings/developers
2. **OAuth Apps** 탭 클릭
3. **New OAuth App** 버튼 클릭
4. 다음 정보 입력:
   - **Application name**: `MCP Agent Platform`
   - **Homepage URL**: `http://localhost:3000` (개발) 또는 `https://your-app.vercel.app` (프로덕션)
   - **Authorization callback URL**: 아래 참조

### Step 2: Authorization callback URL 설정

**중요**: Supabase의 GitHub callback URL을 사용해야 합니다:

```
# Supabase Dashboard → Authentication → Providers → GitHub에서 확인
https://zdpehfjfqrvfmkpnyzbz.supabase.co/auth/v1/callback
```

⚠️ **주의**: 이 URL은 Supabase가 제공하는 URL입니다. `localhost` 또는 Vercel URL이 아닙니다!

### Step 3: Client ID와 Secret 생성

1. **Register application** 클릭
2. **Client ID** 자동 생성됨 - 복사
3. **Generate a new client secret** 클릭
4. **Client Secret** 생성됨 - 즉시 복사 (한 번만 표시됨!)

### Step 4: Supabase에 GitHub OAuth 설정

1. Supabase Dashboard → **Authentication** → **Providers**
2. **GitHub** 클릭하여 활성화
3. 복사한 정보 입력:
   - **Enabled**: ON
   - **Client ID**: GitHub Client ID 붙여넣기
   - **Client Secret**: GitHub Client Secret 붙여넣기
4. **Save** 클릭

---

## 🧪 OAuth 테스트

### 1. 로컬 개발 환경

```bash
# 개발 서버 실행
npm run dev
```

접속: http://localhost:3000/ko/auth/login

### 2. Google 로그인 테스트

1. "Google로 로그인" 버튼 클릭
2. Google 계정 선택
3. 권한 승인
4. ✅ 성공: 대시보드로 리다이렉트
5. ❌ 실패:
   - Redirect URI mismatch → Google Cloud Console에서 URI 확인
   - Invalid client → Client ID/Secret 재확인

### 3. GitHub 로그인 테스트

1. "GitHub으로 로그인" 버튼 클릭
2. GitHub 계정 로그인 (필요시)
3. 권한 승인
4. ✅ 성공: 대시보드로 리다이렉트
5. ❌ 실패:
   - Callback URL mismatch → GitHub OAuth App 설정에서 URL 확인
   - Invalid credentials → Client ID/Secret 재확인

---

## 🚀 프로덕션 배포 시 추가 설정

### Vercel 배포 후

1. **Vercel 도메인 확인** (예: `https://mcp-agent-platform.vercel.app`)

2. **Google OAuth - Redirect URI 추가**:
   - Google Cloud Console → Credentials → OAuth Client ID 편집
   - Authorized redirect URIs에 추가:
     ```
     https://mcp-agent-platform.vercel.app/auth/callback
     ```

3. **GitHub OAuth - 별도 Production App 생성** (권장):
   - 개발용과 프로덕션용 OAuth App 분리
   - Homepage URL: `https://mcp-agent-platform.vercel.app`
   - Callback URL: Supabase callback URL (동일)

4. **Vercel 환경 변수 확인**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `MASTER_KEK`

---

## 🔍 트러블슈팅

### "Redirect URI mismatch" 에러

**원인**: OAuth Provider에 등록된 Redirect URI와 실제 호출 URI가 다름

**해결**:
1. 에러 메시지에서 실제 호출된 URI 확인
2. Google Cloud Console 또는 GitHub OAuth App에서 해당 URI 추가
3. 프로토콜(`http` vs `https`), 포트, 경로 정확히 일치 확인

### "Invalid client" 에러

**원인**: Client ID 또는 Client Secret이 잘못됨

**해결**:
1. Supabase Dashboard에서 입력한 값 재확인
2. Google/GitHub에서 값 다시 복사하여 붙여넣기
3. 공백이나 특수문자 누락 확인

### OAuth 로그인 후 "auth_callback_error"

**원인**: Code exchange 실패

**해결**:
1. Supabase 로그 확인: Dashboard → Logs
2. Client Secret 만료 여부 확인
3. Supabase Auth 서비스 상태 확인

### 로그인 성공했지만 user_profiles에 데이터 없음

**원인**: Trigger 함수 미실행

**해결**:
1. Supabase SQL Editor에서 trigger 확인:
   ```sql
   SELECT * FROM pg_trigger WHERE tgname = 'on_auth_user_created';
   ```
2. Trigger 재생성:
   ```sql
   -- supabase/migrations/001_create_tables.sql의 trigger 부분 다시 실행
   ```

---

## 📚 참고 문서

- **Supabase Auth**: https://supabase.com/docs/guides/auth
- **Google OAuth**: https://developers.google.com/identity/protocols/oauth2
- **GitHub OAuth**: https://docs.github.com/en/apps/oauth-apps/building-oauth-apps

---

## ✅ 체크리스트

- [ ] Google Cloud Console에서 OAuth Client ID 생성
- [ ] Google Redirect URIs 추가 (localhost + production)
- [ ] Supabase에 Google OAuth 설정
- [ ] GitHub OAuth App 생성
- [ ] GitHub Callback URL에 Supabase URL 사용
- [ ] Supabase에 GitHub OAuth 설정
- [ ] 로컬 환경에서 Google 로그인 테스트
- [ ] 로컬 환경에서 GitHub 로그인 테스트
- [ ] 프로덕션 배포 후 Redirect URIs 업데이트
- [ ] 프로덕션 환경에서 OAuth 로그인 재테스트
