import {setRequestLocale} from 'next-intl/server';
import {createClient} from '@/lib/supabase/server';
import {getMCPConnectionRepository} from '@/lib/db/repositories';
import ConnectionsClient from '@/components/ConnectionsClient';

export default async function ConnectionsPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);

  // Fetch user's connections server-side
  let connections: {id: string; service_name: string; is_active: boolean; created_at: string}[] = [];

  try {
    const supabase = await createClient();
    const {data: {user}} = await supabase.auth.getUser();

    if (user) {
      const connRepo = getMCPConnectionRepository();
      const userConnections = await connRepo.getConnectionsByUserId(user.id);
      connections = userConnections.map((c) => ({
        id: c.id,
        service_name: c.service_name,
        is_active: c.is_active,
        created_at: c.created_at,
      }));
    }
  } catch {
    // If not authenticated, show empty state
  }

  return <ConnectionsClient initialConnections={connections} />;
}
