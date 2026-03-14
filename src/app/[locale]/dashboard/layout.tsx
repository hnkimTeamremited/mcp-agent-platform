import {redirect} from '@/i18n/navigation';
import {createClient} from '@/lib/supabase/server';
import {getLocale, getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import LocaleSwitcher from '@/components/LocaleSwitcher';
import SignOutButton from '@/components/SignOutButton';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {data: {user}} = await supabase.auth.getUser();
  const locale = await getLocale();

  if (!user) {
    redirect({href: '/auth/login', locale});
  }

  const t = await getTranslations('Nav');

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-black">
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
          <nav className="flex items-center gap-6">
            <Link
              href="/dashboard"
              className="text-sm font-medium text-zinc-900 dark:text-zinc-50"
            >
              {t('dashboard')}
            </Link>
            <Link
              href="/dashboard/connections"
              className="text-sm text-zinc-600 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              {t('connections')}
            </Link>
            <Link
              href="/dashboard/agent"
              className="text-sm text-zinc-600 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              {t('agent')}
            </Link>
            <Link
              href="/dashboard/history"
              className="text-sm text-zinc-600 transition-colors hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-50"
            >
              {t('history')}
            </Link>
          </nav>

          <div className="flex items-center gap-4">
            <LocaleSwitcher />
            <span className="text-sm text-zinc-500">{user?.email}</span>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8">
        {children}
      </main>
    </div>
  );
}
