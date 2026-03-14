import {getTranslations} from 'next-intl/server';
import {createClient} from '@/lib/supabase/server';
import {Link} from '@/i18n/navigation';

export default async function DashboardPage() {
  const t = await getTranslations('Dashboard');
  const tNav = await getTranslations('Nav');
  const supabase = await createClient();

  const {data: {user}} = await supabase.auth.getUser();

  return (
    <div>
      <h1 className="mb-8 text-3xl font-bold text-zinc-900 dark:text-zinc-50">
        {t('title')}
      </h1>

      <p className="mb-8 text-lg text-zinc-600 dark:text-zinc-400">
        {t('welcome')}, {user?.email}
      </p>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/dashboard/connections"
          className="rounded-lg border border-zinc-200 bg-white p-6 transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950"
        >
          <h2 className="mb-2 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            {tNav('connections')}
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {t('noConnections')}
          </p>
        </Link>

        <Link
          href="/dashboard/agent"
          className="rounded-lg border border-zinc-200 bg-white p-6 transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950"
        >
          <h2 className="mb-2 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            {tNav('agent')}
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {t('recentActions')}
          </p>
        </Link>

        <Link
          href="/dashboard/history"
          className="rounded-lg border border-zinc-200 bg-white p-6 transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950"
        >
          <h2 className="mb-2 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            {tNav('history')}
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {t('connectedServices')}
          </p>
        </Link>
      </div>
    </div>
  );
}
