'use client';

import {useState} from 'react';
import {useTranslations, useLocale} from 'next-intl';
import {SERVICES, type ServiceConfig} from '@/lib/services-config';

interface AddConnectionModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (serviceName: string, credentials: Record<string, string>) => Promise<void>;
  existingServices: string[];
}

export default function AddConnectionModal({
  open,
  onClose,
  onSubmit,
  existingServices,
}: AddConnectionModalProps) {
  const t = useTranslations('Connections');
  const tCommon = useTranslations('Common');
  const locale = useLocale();
  const [selectedService, setSelectedService] = useState<ServiceConfig | null>(null);
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const availableServices = SERVICES.filter(
    (s) => !existingServices.includes(s.id)
  );

  function handleFieldChange(fieldName: string, value: string) {
    setFormData((prev) => ({...prev, [fieldName]: value}));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedService) return;

    setSubmitting(true);
    setError(null);

    try {
      await onSubmit(selectedService.id, formData);
      // Reset and close on success
      setSelectedService(null);
      setFormData({});
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add connection');
    } finally {
      setSubmitting(false);
    }
  }

  function handleClose() {
    setSelectedService(null);
    setFormData({});
    setError(null);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="mx-4 w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-zinc-900">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            {t('addNew')}
          </h2>
          <button
            onClick={handleClose}
            className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
          >
            {tCommon('close')}
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-900/20 dark:text-red-400">
            {error}
          </div>
        )}

        {!selectedService ? (
          <div className="space-y-2">
            <p className="mb-3 text-sm text-zinc-600 dark:text-zinc-400">
              {t('selectService')}
            </p>
            {availableServices.length === 0 ? (
              <p className="py-4 text-center text-sm text-zinc-500">
                All services are already connected.
              </p>
            ) : (
              availableServices.map((service) => (
                <button
                  key={service.id}
                  onClick={() => setSelectedService(service)}
                  className="flex w-full items-center gap-3 rounded-lg border border-zinc-200 p-3 text-left transition-colors hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-100 text-sm font-bold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                    {service.icon}
                  </div>
                  <div>
                    <p className="font-medium text-zinc-900 dark:text-zinc-100">
                      {locale === 'ko' ? service.nameKo : service.name}
                    </p>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                      {locale === 'ko' ? service.descriptionKo : service.description}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-2 rounded-md bg-zinc-50 px-3 py-2 dark:bg-zinc-800">
              <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                {locale === 'ko' ? selectedService.nameKo : selectedService.name}
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelectedService(null);
                  setFormData({});
                }}
                className="ml-auto text-xs text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
              >
                {tCommon('back')}
              </button>
            </div>

            {selectedService.fields.map((field) => (
              <div key={field.name}>
                <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  {locale === 'ko' ? field.labelKo : field.label}
                  {field.required && <span className="text-red-500"> *</span>}
                </label>
                <input
                  type={field.type}
                  name={field.name}
                  placeholder={field.placeholder}
                  required={field.required}
                  value={formData[field.name] ?? ''}
                  onChange={(e) => handleFieldChange(field.name, e.target.value)}
                  className="w-full rounded-md border border-zinc-300 bg-transparent px-3 py-2 text-sm placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 dark:border-zinc-700 dark:placeholder:text-zinc-600"
                />
              </div>
            ))}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={handleClose}
                className="rounded-md border border-zinc-300 px-4 py-2 text-sm transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
              >
                {tCommon('cancel')}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-md bg-zinc-900 px-4 py-2 text-sm text-white transition-colors hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                {submitting ? tCommon('loading') : tCommon('save')}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
