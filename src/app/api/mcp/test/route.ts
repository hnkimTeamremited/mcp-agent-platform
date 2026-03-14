import {NextResponse} from 'next/server';
import {z} from 'zod';
import {getAuthenticatedUser} from '@/lib/api-auth';
import {getMCPConnectionRepository} from '@/lib/db/repositories';
import {decryptMCPCredentials} from '@/lib/mcp-credentials';

const testSchema = z.object({
  connection_id: z.string().uuid(),
});

// Service-specific health check endpoints
const SERVICE_TEST_CONFIG: Record<string, {
  url: string;
  authHeader: (token: string) => Record<string, string>;
}> = {
  github: {
    url: 'https://api.github.com/user',
    authHeader: (token) => ({Authorization: `Bearer ${token}`}),
  },
  jira: {
    url: '/rest/api/3/myself',
    authHeader: (token) => ({
      Authorization: `Basic ${Buffer.from(`email:${token}`).toString('base64')}`,
    }),
  },
  figma: {
    url: 'https://api.figma.com/v1/me',
    authHeader: (token) => ({'X-FIGMA-TOKEN': token}),
  },
  googlecalendar: {
    url: 'https://www.googleapis.com/calendar/v3/users/me/calendarList?maxResults=1',
    authHeader: (token) => ({Authorization: `Bearer ${token}`}),
  },
};

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser();

    const body = await request.json();
    const parsed = testSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {error: 'Invalid request', details: parsed.error.flatten()},
        {status: 400}
      );
    }

    const {connection_id} = parsed.data;
    const connRepo = getMCPConnectionRepository();

    const connection = await connRepo.getConnectionById(connection_id, user.id);

    if (!connection) {
      return NextResponse.json(
        {error: 'Connection not found'},
        {status: 404}
      );
    }

    // Decrypt credentials
    const credentials = await decryptMCPCredentials(
      user.dbUser,
      connection.encrypted_credentials,
      connection.encryption_iv,
    );

    const testConfig = SERVICE_TEST_CONFIG[connection.service_name];

    if (!testConfig) {
      return NextResponse.json(
        {error: `Unsupported service: ${connection.service_name}`},
        {status: 400}
      );
    }

    const token = (credentials.token ?? credentials.api_key ?? credentials.access_token) as string;

    if (!token) {
      return NextResponse.json(
        {error: 'No token found in credentials'},
        {status: 400}
      );
    }

    // Build the URL (Jira needs domain prefix)
    let testUrl = testConfig.url;
    if (connection.service_name === 'jira') {
      const domain = credentials.domain as string;
      if (!domain) {
        return NextResponse.json(
          {error: 'Jira domain not found in credentials'},
          {status: 400}
        );
      }
      testUrl = `https://${domain}${testConfig.url}`;
    }

    // Perform health check with 5s timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    try {
      const response = await fetch(testUrl, {
        method: 'GET',
        headers: {
          ...testConfig.authHeader(token),
          'Accept': 'application/json',
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        return NextResponse.json({
          success: true,
          service: connection.service_name,
          message: 'Connection successful',
        });
      } else {
        const errorText = await response.text().catch(() => 'Unknown error');
        return NextResponse.json({
          success: false,
          service: connection.service_name,
          message: `Connection failed: ${response.status}`,
          details: errorText.slice(0, 200),
        });
      }
    } catch (fetchError) {
      clearTimeout(timeoutId);
      const message = fetchError instanceof Error
        ? fetchError.name === 'AbortError'
          ? 'Connection timed out (5s)'
          : fetchError.message
        : 'Unknown error';

      return NextResponse.json({
        success: false,
        service: connection.service_name,
        message: `Connection test failed: ${message}`,
      });
    }
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({error: 'Unauthorized'}, {status: 401});
    }
    console.error('MCP test error:', error);
    return NextResponse.json(
      {error: 'Failed to test connection'},
      {status: 500}
    );
  }
}
