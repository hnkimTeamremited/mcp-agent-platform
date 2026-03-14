import {NextResponse} from 'next/server';
import {z} from 'zod';
import {getAuthenticatedUser} from '@/lib/api-auth';
import {getMCPConnectionRepository} from '@/lib/db/repositories';

const disconnectSchema = z.object({
  connection_id: z.string().uuid(),
});

export async function DELETE(request: Request) {
  try {
    const user = await getAuthenticatedUser();

    const body = await request.json();
    const parsed = disconnectSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {error: 'Invalid request', details: parsed.error.flatten()},
        {status: 400}
      );
    }

    const {connection_id} = parsed.data;
    const connRepo = getMCPConnectionRepository();

    // Verify connection belongs to user before deleting
    const connection = await connRepo.getConnectionById(connection_id, user.id);

    if (!connection) {
      return NextResponse.json(
        {error: 'Connection not found'},
        {status: 404}
      );
    }

    await connRepo.deleteConnection(connection_id, user.id);

    return NextResponse.json({success: true});
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({error: 'Unauthorized'}, {status: 401});
    }
    console.error('MCP disconnect error:', error);
    return NextResponse.json(
      {error: 'Failed to disconnect'},
      {status: 500}
    );
  }
}
