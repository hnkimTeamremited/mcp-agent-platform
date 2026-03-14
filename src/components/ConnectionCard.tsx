'use client';

import {useTranslations} from 'next-intl';
import {SERVICES} from '@/lib/services-config';

interface ConnectionCardProps {
  id: string;
  serviceName: string;
  isActive: boolean;
  createdAt: string;
  onTest: (connectionId: string) => void;
  onDisconnect: (connectionId: string) => void;
  testing: boolean;
  testResult: {success: boolean; message: string} | null;
}

export default function ConnectionCard({
  id,
  serviceName,
  isActive,
  createdAt,
  onTest,
  onDisconnect,
  testing,
  testResult,
}: ConnectionCardProps) {
  const t = useTranslations('Connections');
  const service = SERVICES.find((s) => s.id === serviceName);
  const displayName = service?.name ?? serviceName;

  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-100 text-sm font-bold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
            {service?.icon ?? serviceName.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h3 className="font-medium text-zinc-900 dark:text-zinc-100">
              {displayName}
            </h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {new Date(createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
            isActive
              ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
              : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
          }`}
        >
          {isActive ? t('active') : t('inactive')}
        </span>
      </div>

      {testResult && (
        <div
          className={`mt-3 rounded-md px-3 py-2 text-sm ${
            testResult.success
              ? 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400'
              : 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400'
          }`}
        >
          {testResult.message}
        </div>
      )}

      <div className="mt-4 flex gap-2">
        <button
          onClick={() => onTest(id)}
          disabled={testing}
          className="rounded-md border border-zinc-300 px-3 py-1.5 text-sm transition-colors hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
        >
          {testing ? '...' : t('testConnection')}
        </button>
        <button
          onClick={() => onDisconnect(id)}
          className="rounded-md border border-red-200 px-3 py-1.5 text-sm text-red-600 transition-colors hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-900/20"
        >
          {t('disconnect')}
        </button>
      </div>
    </div>
  );
}
