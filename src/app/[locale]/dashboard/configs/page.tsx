'use client';

import {useState, useEffect, useCallback} from 'react';
import {useTranslations} from 'next-intl';

interface AgentConfig {
  id: string;
  name: string;
  system_prompt: string | null;
  allowed_services: string[];
  is_default: boolean;
  created_at: string;
}

const AVAILABLE_SERVICES = ['github', 'jira', 'figma', 'googlecalendar'];

export default function ConfigsPage() {
  const t = useTranslations('Agent');
  const tCommon = useTranslations('Common');
  const tConn = useTranslations('Connections');
  const [configs, setConfigs] = useState<AgentConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [systemPrompt, setSystemPrompt] = useState('');
  const [allowedServices, setAllowedServices] = useState<string[]>([]);
  const [isDefault, setIsDefault] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchConfigs = useCallback(async () => {
    try {
      const response = await fetch('/api/agent/configs');
      if (response.ok) {
        const data = await response.json();
        setConfigs(data.configs ?? []);
      }
    } catch {
      // Configs endpoint may not exist yet
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConfigs();
  }, [fetchConfigs]);

  function resetForm() {
    setName('');
    setSystemPrompt('');
    setAllowedServices([]);
    setIsDefault(false);
    setError(null);
  }

  function startEdit(config: AgentConfig) {
    setEditingId(config.id);
    setName(config.name);
    setSystemPrompt(config.system_prompt ?? '');
    setAllowedServices(config.allowed_services);
    setIsDefault(config.is_default);
    setShowCreate(false);
    setError(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setShowCreate(false);
    resetForm();
  }

  function toggleService(service: string) {
    setAllowedServices((prev) =>
      prev.includes(service)
        ? prev.filter((s) => s !== service)
        : [...prev, service],
    );
  }

  async function handleSave() {
    if (!name.trim()) {
      setError('Name is required');
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const payload = {
        name: name.trim(),
        system_prompt: systemPrompt.trim() || null,
        allowed_services: allowedServices,
        is_default: isDefault,
      };

      const url = editingId
        ? `/api/agent/configs/${editingId}`
        : '/api/agent/configs';
      const method = editingId ? 'PATCH' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const data = await response.json();
        setError(data.error ?? 'Failed to save configuration');
        return;
      }

      await fetchConfigs();
      cancelEdit();
    } catch {
      setError('Failed to save configuration');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(configId: string) {
    try {
      await fetch(`/api/agent/configs/${configId}`, {method: 'DELETE'});
      await fetchConfigs();
    } catch {
      // Ignore delete errors
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-zinc-500">{tCommon('loading')}</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          Agent Configurations
        </h1>
        {!showCreate && !editingId && (
          <button
            onClick={() => {
              resetForm();
              setShowCreate(true);
            }}
            className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-300"
          >
            + New Config
          </button>
        )}
      </div>

      {/* Create/Edit form */}
      {(showCreate || editingId) && (
        <div className="mb-6 rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
          <h2 className="mb-4 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            {editingId ? tCommon('edit') : 'Create'} Configuration
          </h2>

          {error && (
            <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="My Agent Config"
                className="w-full rounded-md border border-zinc-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                System Prompt
              </label>
              <textarea
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                placeholder="Optional system prompt for the agent..."
                rows={3}
                className="w-full rounded-md border border-zinc-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Allowed Services
              </label>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_SERVICES.map((service) => (
                  <button
                    key={service}
                    type="button"
                    onClick={() => toggleService(service)}
                    className={`rounded-full px-3 py-1 text-sm transition-colors ${
                      allowedServices.includes(service)
                        ? 'bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-900'
                        : 'border border-zinc-300 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-900'
                    }`}
                  >
                    {tConn(`services.${service}`)}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isDefault"
                checked={isDefault}
                onChange={(e) => setIsDefault(e.target.checked)}
                className="rounded border-zinc-300"
              />
              <label
                htmlFor="isDefault"
                className="text-sm text-zinc-700 dark:text-zinc-300"
              >
                Set as default configuration
              </label>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleSave}
                disabled={saving}
                className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-300"
              >
                {saving ? tCommon('loading') : tCommon('save')}
              </button>
              <button
                onClick={cancelEdit}
                className="rounded-md border border-zinc-300 px-4 py-2 text-sm transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
              >
                {tCommon('cancel')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Config list */}
      {configs.length === 0 && !showCreate ? (
        <div className="rounded-lg border border-dashed border-zinc-300 py-12 text-center dark:border-zinc-700">
          <p className="text-sm text-zinc-500">
            No agent configurations yet. Create one to customize your agent.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {configs.map((config) => (
            <div
              key={config.id}
              className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium text-zinc-900 dark:text-zinc-50">
                      {config.name}
                    </h3>
                    {config.is_default && (
                      <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                        Default
                      </span>
                    )}
                  </div>
                  {config.system_prompt && (
                    <p className="mt-1 text-sm text-zinc-500 line-clamp-2">
                      {config.system_prompt}
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap gap-1">
                    {config.allowed_services.map((service) => (
                      <span
                        key={service}
                        className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                      >
                        {service}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => startEdit(config)}
                    className="rounded px-2 py-1 text-sm text-zinc-600 transition-colors hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-900"
                  >
                    {tCommon('edit')}
                  </button>
                  <button
                    onClick={() => handleDelete(config.id)}
                    className="rounded px-2 py-1 text-sm text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                  >
                    {tCommon('delete')}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
