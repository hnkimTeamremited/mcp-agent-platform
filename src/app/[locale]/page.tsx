import {useTranslations} from 'next-intl';
import {setRequestLocale} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import LocaleSwitcher from '@/components/LocaleSwitcher';

export default async function HomePage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);

  return <HomeContent />;
}

function HomeContent() {
  const t = useTranslations();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 dark:bg-black">
      <main className="flex w-full max-w-2xl flex-col items-center gap-8 px-6 py-16">
        <div className="flex w-full justify-end">
          <LocaleSwitcher />
        </div>

        <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          {t('Common.appName')}
        </h1>

        <p className="text-center text-lg text-zinc-600 dark:text-zinc-400">
          {t('Dashboard.welcome')}
        </p>

        <div className="flex flex-col gap-4 sm:flex-row">
          <Link
            href="/auth/login"
            className="flex h-12 items-center justify-center rounded-full bg-foreground px-8 text-background transition-colors hover:bg-zinc-700 dark:hover:bg-zinc-300"
          >
            {t('Auth.login')}
          </Link>
          <Link
            href="/auth/signup"
            className="flex h-12 items-center justify-center rounded-full border border-zinc-300 px-8 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
          >
            {t('Auth.signup')}
          </Link>
        </div>
      </main>
    </div>
  );
}
