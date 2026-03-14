'use client';

import {useState, useRef, useEffect} from 'react';
import {useTranslations} from 'next-intl';

interface QueryResult {
  id: string;
  query: string;
  status: 'success' | 'partial' | 'failed' | 'loading';
  results?: Array<{
    service: string;
    action: string;
    result: unknown;
    duration_ms: number;
  }>;
  errors?: Array<{service: string; error: string}>;
  confidence?: number;
  errorMessage?: string;
  timestamp: Date;
}

export default function AgentPage() {
  const t = useTranslations('Agent');
  const tCommon = useTranslations('Common');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<QueryResult[]>([]);
  const historyEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    historyEndRef.current?.scrollIntoView({behavior: 'smooth'});
  }, [history]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim() || loading) return;

    const queryId = crypto.randomUUID();
    const newEntry: QueryResult = {
      id: queryId,
      query: query.trim(),
      status: 'loading',
      timestamp: new Date(),
    };

    setHistory((prev) => [...prev, newEntry]);
    setLoading(true);

    const currentQuery = query.trim();
    setQuery('');

    try {
      const response = await fetch('/api/agent/query', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({query: currentQuery}),
      });

      const data = await response.json();

      if (response.status === 429) {
        setHistory((prev) =>
          prev.map((h) =>
            h.id === queryId
              ? {...h, status: 'failed' as const, errorMessage: t('rateLimited')}
              : h,
          ),
        );
      } else if (response.status === 504) {
        setHistory((prev) =>
          prev.map((h) =>
            h.id === queryId
              ? {...h, status: 'failed' as const, errorMessage: t('timeout')}
              : h,
          ),
        );
      } else if (!response.ok) {
        setHistory((prev) =>
          prev.map((h) =>
            h.id === queryId
              ? {
                  ...h,
                  status: 'failed' as const,
                  errorMessage: data.message ?? data.error ?? tCommon('error'),
                }
              : h,
          ),
        );
      } else {
        setHistory((prev) =>
          prev.map((h) =>
            h.id === queryId
              ? {
                  ...h,
                  status: data.status,
                  results: data.results,
                  errors: data.errors,
                  confidence: data.confidence,
                }
              : h,
          ),
        );
      }
    } catch {
      setHistory((prev) =>
        prev.map((h) =>
          h.id === queryId
            ? {...h, status: 'failed' as const, errorMessage: tCommon('error')}
            : h,
        ),
      );
    } finally {
      setLoading(false);
    }
  }

  function getStatusBadge(status: QueryResult['status']) {
    switch (status) {
      case 'success':
        return (
          <span className="inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
            {t('resultSuccess')}
          </span>
        );
      case 'partial':
        return (
          <span className="inline-flex items-center rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">
            {t('resultPartial')}
          </span>
        );
      case 'failed':
        return (
          <span className="inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700 dark:bg-red-900/30 dark:text-red-400">
            {t('resultFailed')}
          </span>
        );
      case 'loading':
        return (
          <span className="inline-flex items-center rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
            {t('processing')}
          </span>
        );
    }
  }

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col">
      <h1 className="mb-4 text-2xl font-bold text-zinc-900 dark:text-zinc-50">
        {t('title')}
      </h1>

      {/* Chat history */}
      <div className="flex-1 space-y-4 overflow-y-auto rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
        {history.length === 0 && (
          <p className="py-12 text-center text-sm text-zinc-400">
            {t('queryPlaceholder')}
          </p>
        )}

        {history.map((entry) => (
          <div key={entry.id} className="space-y-2">
            {/* User query */}
            <div className="flex justify-end">
              <div className="max-w-[80%] rounded-lg bg-zinc-900 px-4 py-2 text-sm text-white dark:bg-zinc-100 dark:text-zinc-900">
                {entry.query}
              </div>
            </div>

            {/* Response */}
            <div className="flex justify-start">
              <div className="max-w-[80%] rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900">
                <div className="mb-2">{getStatusBadge(entry.status)}</div>

                {entry.status === 'loading' && (
                  <div className="flex items-center gap-2 text-sm text-zinc-500">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-600" />
                    {t('processing')}
                  </div>
                )}

                {entry.results && entry.results.length > 0 && (
                  <div className="space-y-1">
                    {entry.results.map((result, idx) => (
                      <div
                        key={idx}
                        className="text-sm text-zinc-700 dark:text-zinc-300"
                      >
                        <span className="font-medium">{result.service}</span>
                        {': '}
                        {result.action}
                        <span className="ml-2 text-xs text-zinc-400">
                          ({result.duration_ms}ms)
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {entry.errors && entry.errors.length > 0 && (
                  <div className="mt-1 space-y-1">
                    {entry.errors.map((err, idx) => (
                      <div
                        key={idx}
                        className="text-sm text-red-600 dark:text-red-400"
                      >
                        {err.service}: {err.error}
                      </div>
                    ))}
                  </div>
                )}

                {entry.errorMessage && (
                  <p className="text-sm text-red-600 dark:text-red-400">
                    {entry.errorMessage}
                  </p>
                )}

                <p className="mt-1 text-xs text-zinc-400">
                  {entry.timestamp.toLocaleTimeString()}
                </p>
              </div>
            </div>
          </div>
        ))}
        <div ref={historyEndRef} />
      </div>

      {/* Query input */}
      <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('queryPlaceholder')}
          disabled={loading}
          className="flex-1 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950"
        />
        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="rounded-lg bg-zinc-900 px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {loading ? t('processing') : t('submit')}
        </button>
      </form>
    </div>
  );
}
