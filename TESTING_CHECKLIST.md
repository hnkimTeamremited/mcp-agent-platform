# 테스트 체크리스트 / Testing Checklist

## 🧪 기능 테스트 (Manual Testing)

### 1. 회원가입 / Sign Up
- [ ] http://localhost:3000/ko/auth/signup 접속
- [ ] 이메일과 비밀번호 입력 (예: test@example.com / Test123!)
- [ ] "회원가입" 버튼 클릭
- [ ] ✅ 성공: 대시보드로 리다이렉트
- [ ] ❌ 실패: 에러 메시지 확인

### 2. 로그인 / Login
- [ ] http://localhost:3000/ko/auth/login 접속
- [ ] 이메일과 비밀번호 입력
- [ ] "로그인" 버튼 클릭
- [ ] ✅ 성공: 대시보드로 리다이렉트
- [ ] ❌ 실패: 에러 메시지 확인

### 3. 대시보드 / Dashboard
- [ ] http://localhost:3000/ko/dashboard 접속
- [ ] 사용자 정보 확인 (이메일 표시)
- [ ] 네비게이션 메뉴 확인:
  - [ ] Dashboard
  - [ ] Connections
  - [ ] Agent
  - [ ] Configs

### 4. MCP 연결 / MCP Connections
- [ ] http://localhost:3000/ko/dashboard/connections 접속
- [ ] "Add Connection" 버튼 클릭
- [ ] 서비스 선택 (GitHub, Jira, Figma, Google Calendar)
- [ ] 자격증명 입력 (테스트용 더미 데이터 가능)
  - GitHub: `{"token": "ghp_test123"}`
  - Jira: `{"email": "test@example.com", "apiToken": "test123", "domain": "test.atlassian.net"}`
- [ ] "Save" 클릭
- [ ] ✅ 성공: 연결 목록에 표시
- [ ] "Test Connection" 버튼 클릭
- [ ] 연결 상태 확인

### 5. AI 에이전트 / AI Agent
- [ ] http://localhost:3000/ko/dashboard/agent 접속
- [ ] 자연어 쿼리 입력:
  - "Create GitHub issue for bug fix"
  - "Update Jira ticket status"
  - "새로운 이슈 만들어줘"
- [ ] "Execute" 버튼 클릭
- [ ] Rate Limit 테스트 (10회 이상 요청)
- [ ] 에러 메시지 확인

### 6. 에이전트 설정 / Agent Configs
- [ ] http://localhost:3000/ko/dashboard/configs 접속
- [ ] "Create Config" 버튼 클릭
- [ ] 설정 정보 입력:
  - Name: "My Custom Agent"
  - System Prompt: "You are a helpful assistant"
  - Allowed Services: GitHub, Jira 선택
- [ ] "Save" 클릭
- [ ] ✅ 성공: 설정 목록에 표시

### 7. 다국어 전환 / Language Toggle
- [ ] 상단 언어 전환 버튼 클릭
- [ ] 한국어 ↔ English 전환 확인
- [ ] URL 변경 확인: `/ko` ↔ `/en`
- [ ] 모든 텍스트가 번역되는지 확인

### 8. 로그아웃 / Logout
- [ ] "로그아웃" 버튼 클릭
- [ ] 로그인 페이지로 리다이렉트 확인
- [ ] 대시보드 접근 차단 확인 (인증 필요)

### 9. 관리자 페이지 / Admin Page
- [ ] http://localhost:3000/ko/admin/usage 접속
- [ ] 사용량 통계 확인
- [ ] Rate Limit 정보 확인

### 10. 보안 테스트 / Security Testing
- [ ] 다른 사용자의 데이터 접근 시도 (RLS 테스트)
- [ ] 비인증 상태에서 API 호출 (401 확인)
- [ ] XSS 방지: `<script>alert('xss')</script>` 입력 테스트
- [ ] SQL Injection 방지: `' OR '1'='1` 입력 테스트

---

## 🔍 발견된 이슈 / Issues Found

### High Priority
- [ ] 이슈 없음

### Medium Priority
- [ ] 이슈 없음

### Low Priority
- [ ] 이슈 없음

---

## 📊 테스트 결과 / Test Results

**테스트 일시**: _______________

**테스터**: _______________

**전체 결과**: ⬜ PASS | ⬜ FAIL

**비고**:
