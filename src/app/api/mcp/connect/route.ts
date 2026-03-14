import {NextResponse} from 'next/server';
import {z} from 'zod';
import {getAuthenticatedUser} from '@/lib/api-auth';
import {getMCPConnectionRepository} from '@/lib/db/repositories';
import {encryptMCPCredentials} from '@/lib/mcp-credentials';

const SUPPORTED_SERVICES = ['github', 'jira', 'figma', 'googlecalendar'] as const;

const connectSchema = z.object({
  service_name: z.enum(SUPPORTED_SERVICES),
  credentials: z.record(z.string(), z.unknown()),
});

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser();

    const body = await request.json();
    const parsed = connectSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {error: 'Invalid request', details: parsed.error.flatten()},
        {status: 400}
      );
    }

    const {service_name, credentials} = parsed.data;
    const connRepo = getMCPConnectionRepository();

    // Check for duplicate connection
    const existing = await connRepo.getConnectionsByUserId(user.id);
    const duplicate = existing.find(
      (c) => c.service_name === service_name && c.is_active
    );

    if (duplicate) {
      return NextResponse.json(
        {error: 'Connection already exists for this service'},
        {status: 409}
      );
    }

    // Encrypt credentials with user's DEK
    const {encrypted, iv} = await encryptMCPCredentials(
      user.dbUser,
      credentials,
    );

    // Store encrypted connection
    const connection = await connRepo.createConnection({
      user_id: user.id,
      service_name,
      encrypted_credentials: encrypted,
      encryption_iv: iv,
    });

    return NextResponse.json({
      id: connection.id,
      service_name: connection.service_name,
      is_active: connection.is_active,
      created_at: connection.created_at,
    });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({error: 'Unauthorized'}, {status: 401});
    }
    console.error('MCP connect error:', error);
    return NextResponse.json(
      {error: 'Failed to create connection'},
      {status: 500}
    );
  }
}
