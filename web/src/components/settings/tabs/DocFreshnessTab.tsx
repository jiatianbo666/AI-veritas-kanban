import { useFeatureSettings, useDebouncedFeatureUpdate } from '@/hooks/useFeatureSettings';
import { DEFAULT_FEATURE_SETTINGS } from '@veritas-kanban/shared';
import { ToggleRow, NumberRow, SectionHeader, SaveIndicator, SettingRow } from '../shared';
import { useI18n } from '@/contexts/I18nContext';

export function DocFreshnessTab() {
  const { settings } = useFeatureSettings();
  const { debouncedUpdate, isPending } = useDebouncedFeatureUpdate();
  const { t } = useI18n();

  const docFreshness = settings.docFreshness || DEFAULT_FEATURE_SETTINGS.docFreshness;

  const update = (key: string, value: boolean | number) => {
    debouncedUpdate({ docFreshness: { ...docFreshness, [key]: value } });
  };

  const resetDocFreshness = () => {
    debouncedUpdate({ docFreshness: DEFAULT_FEATURE_SETTINGS.docFreshness });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <SectionHeader title={t('settings.docFreshness.title')} onReset={resetDocFreshness} />
        <SaveIndicator isPending={isPending} />
      </div>
      <p className="text-sm text-muted-foreground -mt-2">
        {t('settings.docFreshness.description')}
      </p>

      <div className="divide-y">
        <ToggleRow
          label={t('settings.docFreshness.enable')}
          description={t('settings.docFreshness.enableDescription')}
          checked={docFreshness.enabled}
          onCheckedChange={(v) => update('enabled', v)}
        />
        <NumberRow
          label={t('settings.docFreshness.defaultMaxAge')}
          description={t('settings.docFreshness.defaultMaxAgeDescription')}
          value={docFreshness.defaultMaxAgeDays}
          onChange={(v) => update('defaultMaxAgeDays', v)}
          min={1}
          max={365}
          unit="days"
          hideSpinners
          maxLength={3}
        />
        <ToggleRow
          label={t('settings.docFreshness.alertOnStale')}
          description={t('settings.docFreshness.alertOnStaleDescription')}
          checked={docFreshness.alertOnStale}
          onCheckedChange={(v) => update('alertOnStale', v)}
        />
        <ToggleRow
          label={t('settings.docFreshness.autoCreateReviewTasks')}
          description={t('settings.docFreshness.autoCreateReviewTasksDescription')}
          checked={docFreshness.autoCreateReviewTasks}
          onCheckedChange={(v) => update('autoCreateReviewTasks', v)}
        />
        <SettingRow
          label={t('settings.docFreshness.scanInterval')}
          description={t('settings.docFreshness.scanIntervalDescription')}
        >
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={1}
              max={168}
              step={1}
              value={docFreshness.staleScanIntervalHours}
              onChange={(e) => update('staleScanIntervalHours', Number(e.target.value))}
              className="w-36 accent-primary"
            />
            <span className="text-xs text-muted-foreground w-12 text-right">
              {docFreshness.staleScanIntervalHours}h
            </span>
          </div>
        </SettingRow>
      </div>
    </div>
  );
}
