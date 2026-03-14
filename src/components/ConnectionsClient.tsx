'use client';

import {useState, useCallback} from 'react';
import {useTranslations} from 'next-intl';
import ConnectionCard from './ConnectionCard';
import AddConnectionModal from './AddConnectionModal';

interface ConnectionData {
  id: string;
  service_name: string;
  is_active: boolean;
  created_at: string;
}

interface ConnectionsClientProps {
  initialConnections: ConnectionData[];
}

export default function ConnectionsClient({initialConnections}: ConnectionsClientProps) {
  const t = useTranslations('Connections');
  const tDashboard = useTranslations('Dashboard');
  const [connections, setConnections] = useState<ConnectionData[]>(initialConnections);
  const [modalOpen, setModalOpen] = useState(false);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, {success: boolean; message: string}>>({});

  const handleAddConnection = useCallback(async (serviceName: string, credentials: Record<string, string>) => {
    const response = await fetch('/api/mcp/connect', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({service_name: serviceName, credentials}),
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.error ?? 'Failed to add connection');
    }

    const newConnection = await response.json();
    setConnections((prev) => [newConnection, ...prev]);
  }, []);

  const handleTest = useCallback(async (connectionId: string) => {
    setTestingId(connectionId);
    setTestResults((prev) => {
      const next = {...prev};
      delete next[connectionId];
      return next;
    });

    try {
      const response = await fetch('/api/mcp/test', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({connection_id: connectionId}),
      });

      const data = await response.json();
      setTestResults((prev) => ({
        ...prev,
        [connectionId]: {
          success: data.success,
          message: data.success ? t('testSuccess') : (data.message ?? t('testFailed')),
        },
      }));
    } catch {
      setTestResults((prev) => ({
        ...prev,
        [connectionId]: {success: false, message: t('testFailed')},
      }));
    } finally {
      setTestingId(null);
    }
  }, [t]);

  const handleDisconnect = useCallback(async (connectionId: string) => {
    try {
      const response = await fetch('/api/mcp/disconnect', {
        method: 'DELETE',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({connection_id: connectionId}),
      });

      if (response.ok) {
        setConnections((prev) => prev.filter((c) => c.id !== connectionId));
        setTestResults((prev) => {
          const next = {...prev};
          delete next[connectionId];
          return next;
        });
      }
    } catch {
      // Silently fail - user can retry
    }
  }, []);

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
          {t('title')}
        </h1>
        <button
          onClick={() => setModalOpen(true)}
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {t('addNew')}
        </button>
      </div>

      {connections.length === 0 ? (
        <div className="rounded-lg border border-dashed border-zinc-300 py-12 text-center dark:border-zinc-700">
          <p className="text-zinc-500 dark:text-zinc-400">
            {tDashboard('noConnections')}
          </p>
          <button
            onClick={() => setModalOpen(true)}
            className="mt-3 text-sm font-medium text-zinc-700 underline hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-100"
          >
            {tDashboard('addConnection')}
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {connections.map((conn) => (
            <ConnectionCard
              key={conn.id}
              id={conn.id}
              serviceName={conn.service_name}
              isActive={conn.is_active}
              createdAt={conn.created_at}
              onTest={handleTest}
              onDisconnect={handleDisconnect}
              testing={testingId === conn.id}
              testResult={testResults[conn.id] ?? null}
            />
          ))}
        </div>
      )}

      <AddConnectionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleAddConnection}
        existingServices={connections.map((c) => c.service_name)}
      />
    </div>
  );
}
