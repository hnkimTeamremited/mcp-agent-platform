import {useTranslations} from 'next-intl';
import {getTranslations} from 'next-intl/server';
import {UsageDashboardClient} from '@/components/UsageDashboardClient';

export async function generateMetadata({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'Admin'});
  return {title: t('usageTitle')};
}

export default function UsageDashboardPage() {
  const t = useTranslations('Admin');

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">{t('usageTitle')}</h1>
      <p className="text-gray-600 mb-8">{t('usageDescription')}</p>
      <UsageDashboardClient />
    </div>
  );
}
