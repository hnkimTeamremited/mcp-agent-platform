// MCP service configuration - defines available services and their credential fields

export interface ServiceFieldConfig {
  name: string;
  label: string;
  labelKo: string;
  type: 'text' | 'password' | 'url';
  placeholder: string;
  required: boolean;
}

export interface ServiceConfig {
  id: string;
  name: string;
  nameKo: string;
  description: string;
  descriptionKo: string;
  icon: string;
  fields: ServiceFieldConfig[];
}

export const SERVICES: ServiceConfig[] = [
  {
    id: 'github',
    name: 'GitHub',
    nameKo: 'GitHub',
    description: 'Create issues, manage repos, pull requests',
    descriptionKo: '이슈 생성, 레포지토리 관리, 풀 리퀘스트',
    icon: 'GH',
    fields: [
      {
        name: 'token',
        label: 'Personal Access Token',
        labelKo: '개인 액세스 토큰',
        type: 'password',
        placeholder: 'ghp_xxxxxxxxxxxxxxxxxxxx',
        required: true,
      },
    ],
  },
  {
    id: 'jira',
    name: 'Jira',
    nameKo: 'Jira',
    description: 'Create and update tickets, manage projects',
    descriptionKo: '티켓 생성 및 수정, 프로젝트 관리',
    icon: 'JR',
    fields: [
      {
        name: 'domain',
        label: 'Jira Domain',
        labelKo: 'Jira 도메인',
        type: 'url',
        placeholder: 'your-org.atlassian.net',
        required: true,
      },
      {
        name: 'email',
        label: 'Email',
        labelKo: '이메일',
        type: 'text',
        placeholder: 'user@example.com',
        required: true,
      },
      {
        name: 'token',
        label: 'API Token',
        labelKo: 'API 토큰',
        type: 'password',
        placeholder: 'Your Jira API token',
        required: true,
      },
    ],
  },
  {
    id: 'figma',
    name: 'Figma',
    nameKo: 'Figma',
    description: 'Access design files, components, and styles',
    descriptionKo: '디자인 파일, 컴포넌트, 스타일 접근',
    icon: 'FG',
    fields: [
      {
        name: 'token',
        label: 'Personal Access Token',
        labelKo: '개인 액세스 토큰',
        type: 'password',
        placeholder: 'figd_xxxxxxxxxxxxxxxxxxxx',
        required: true,
      },
    ],
  },
  {
    id: 'googlecalendar',
    name: 'Google Calendar',
    nameKo: 'Google 캘린더',
    description: 'Create events, manage calendar, schedule meetings',
    descriptionKo: '이벤트 생성, 캘린더 관리, 회의 예약',
    icon: 'GC',
    fields: [
      {
        name: 'access_token',
        label: 'OAuth Access Token',
        labelKo: 'OAuth 액세스 토큰',
        type: 'password',
        placeholder: 'ya29.xxxxxxxxxxxxxxxxxxxx',
        required: true,
      },
    ],
  },
];

export function getServiceConfig(serviceId: string): ServiceConfig | undefined {
  return SERVICES.find((s) => s.id === serviceId);
}
