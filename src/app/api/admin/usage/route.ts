import {NextResponse} from 'next/server';
import {getServiceClient} from '@/lib/db/supabase/client';

export async function GET() {
  try {
    const client = getServiceClient();

    // Get total users count
    const {count: totalUsers} = await client
      .from('user_profiles')
      .select('*', {count: 'exact', head: true});

    // Get active connections count
    const {count: activeConnections} = await client
      .from('mcp_connections')
      .select('*', {count: 'exact', head: true})
      .eq('is_active', true);

    // Get action history stats (last 30 days)
    const thirtyDaysAgo = new Date(
      Date.now() - 30 * 24 * 60 * 60 * 1000,
    ).toISOString();

    const {data: recentActions} = await client
      .from('action_history')
      .select('status, created_at')
      .gte('created_at', thirtyDaysAgo);

    const actionStats = {
      total: recentActions?.length ?? 0,
      success: recentActions?.filter((a) => a.status === 'success').length ?? 0,
      partial: recentActions?.filter((a) => a.status === 'partial').length ?? 0,
      failed: recentActions?.filter((a) => a.status === 'failed').length ?? 0,
    };

    // Get rate limit hits (last 24 hours)
    const oneDayAgo = new Date(
      Date.now() - 24 * 60 * 60 * 1000,
    ).toISOString();

    const {data: rateLimits} = await client
      .from('rate_limits')
      .select('count, endpoint')
      .gte('window_start', oneDayAgo);

    const totalRequests24h =
      rateLimits?.reduce((sum, r) => sum + r.count, 0) ?? 0;

    // Get database size estimate (count rows in major tables)
    const {count: historyRows} = await client
      .from('action_history')
      .select('*', {count: 'exact', head: true});

    const {count: connectionRows} = await client
      .from('mcp_connections')
      .select('*', {count: 'exact', head: true});

    return NextResponse.json({
      users: {
        total: totalUsers ?? 0,
      },
      connections: {
        active: activeConnections ?? 0,
        total: connectionRows ?? 0,
      },
      actions: actionStats,
      requests: {
        last24h: totalRequests24h,
      },
      database: {
        historyRows: historyRows ?? 0,
        connectionRows: connectionRows ?? 0,
        estimatedSizeMB: Math.round(
          ((historyRows ?? 0) * 2 + (connectionRows ?? 0) * 0.5) / 1000,
        ),
      },
      limits: {
        supabase: {
          maxMAU: 50000,
          maxDBSizeMB: 500,
        },
        vercel: {
          maxBandwidthGB: 100,
        },
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Usage API error:', error);
    return NextResponse.json(
      {error: 'Failed to fetch usage data'},
      {status: 500},
    );
  }
}
