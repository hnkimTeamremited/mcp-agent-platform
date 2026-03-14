'use client';

import {useTranslations} from 'next-intl';
import {useEffect, useState} from 'react';

interface UsageData {
  users: {total: number};
  connections: {active: number; total: number};
  actions: {total: number; success: number; partial: number; failed: number};
  requests: {last24h: number};
  database: {historyRows: number; connectionRows: number; estimatedSizeMB: number};
  limits: {
    supabase: {maxMAU: number; maxDBSizeMB: number};
    vercel: {maxBandwidthGB: number};
  };
  timestamp: string;
}

function ProgressBar({
  current,
  max,
  unit,
  warning = false,
}: {
  current: number;
  max: number;
  unit: string;
  warning?: boolean;
}) {
  const pct = Math.min((current / max) * 100, 100);
  const barColor = warning
    ? 'bg-red-500'
    : pct > 80
      ? 'bg-yellow-500'
      : 'bg-green-500';

  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span>
          {current.toLocaleString()} / {max.toLocaleString()} {unit}
        </span>
        <span>{pct.toFixed(1)}%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-3">
        <div
          className={`h-3 rounded-full transition-all ${barColor}`}
          style={{width: `${pct}%`}}
        />
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  subtitle,
}: {
  title: string;
  value: string | number;
  subtitle?: string;
}) {
  return (
    <div className="bg-white border rounded-lg p-4 shadow-sm">
      <p className="text-sm text-gray-500">{title}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
      {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
    </div>
  );
}

export function UsageDashboardClient() {
  const t = useTranslations('Admin');
  const [data, setData] = useState<UsageData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUsage() {
      try {
        const res = await fetch('/api/admin/usage');
        if (!res.ok) throw new Error('Failed to fetch');
        const json = await res.json();
        setData(json);
      } catch {
        setError(t('fetchError'));
      } finally {
        setLoading(false);
      }
    }
    fetchUsage();
  }, [t]);

  if (loading) {
    return <div className="text-center py-12 text-gray-500">{t('loading')}</div>;
  }

  if (error || !data) {
    return (
      <div className="text-center py-12 text-red-500">
        {error ?? t('fetchError')}
      </div>
    );
  }

  const successRate =
    data.actions.total > 0
      ? ((data.actions.success / data.actions.total) * 100).toFixed(1)
      : '0';

  return (
    <div className="space-y-8">
      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title={t('totalUsers')} value={data.users.total} />
        <StatCard
          title={t('activeConnections')}
          value={data.connections.active}
        />
        <StatCard
          title={t('actionsLast30d')}
          value={data.actions.total}
          subtitle={`${successRate}% ${t('successRate')}`}
        />
        <StatCard
          title={t('requestsLast24h')}
          value={data.requests.last24h}
        />
      </div>

      {/* Free Tier Usage */}
      <div className="bg-white border rounded-lg p-6 shadow-sm">
        <h2 className="text-lg font-semibold mb-4">{t('freeTierUsage')}</h2>
        <div className="space-y-6">
          <div>
            <h3 className="text-sm font-medium mb-2">
              {t('supabaseMAU')}
            </h3>
            <ProgressBar
              current={data.users.total}
              max={data.limits.supabase.maxMAU}
              unit={t('users')}
              warning={data.users.total > 40000}
            />
          </div>

          <div>
            <h3 className="text-sm font-medium mb-2">
              {t('databaseSize')}
            </h3>
            <ProgressBar
              current={data.database.estimatedSizeMB}
              max={data.limits.supabase.maxDBSizeMB}
              unit="MB"
              warning={data.database.estimatedSizeMB > 400}
            />
          </div>
        </div>
      </div>

      {/* Action Status Breakdown */}
      <div className="bg-white border rounded-lg p-6 shadow-sm">
        <h2 className="text-lg font-semibold mb-4">
          {t('actionBreakdown')}
        </h2>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <p className="text-3xl font-bold text-green-600">
              {data.actions.success}
            </p>
            <p className="text-sm text-gray-500">{t('success')}</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-yellow-600">
              {data.actions.partial}
            </p>
            <p className="text-sm text-gray-500">{t('partial')}</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-red-600">
              {data.actions.failed}
            </p>
            <p className="text-sm text-gray-500">{t('failed')}</p>
          </div>
        </div>
      </div>

      {/* Last Updated */}
      <p className="text-xs text-gray-400 text-right">
        {t('lastUpdated')}: {new Date(data.timestamp).toLocaleString()}
      </p>
    </div>
  );
}
