'use client';

import {useTranslations} from 'next-intl';
import {createClient} from '@/lib/supabase/client';
import {useRouter} from '@/i18n/navigation';

export default function SignOutButton() {
  const t = useTranslations('Nav');
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace('/auth/login');
  }

  return (
    <button
      onClick={handleSignOut}
      className="rounded-md px-3 py-1 text-sm text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-50"
    >
      {t('signOut')}
    </button>
  );
}
