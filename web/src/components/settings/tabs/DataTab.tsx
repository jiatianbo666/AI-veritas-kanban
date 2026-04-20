import { useFeatureSettings, useDebouncedFeatureUpdate } from '@/hooks/useFeatureSettings';
import { DEFAULT_FEATURE_SETTINGS } from '@veritas-kanban/shared';
import { ToggleRow, NumberRow, SectionHeader, SaveIndicator } from '../shared';
import { useI18n } from '@/contexts/I18nContext';

export function DataTab() {
  const { settings } = useFeatureSettings();
  const { debouncedUpdate, isPending } = useDebouncedFeatureUpdate();
  const { t } = useI18n();

  const updateTelemetry = (key: string, value: any) => {
    debouncedUpdate({ telemetry: { [key]: value } });
  };

  const updateArchive = (key: string, value: any) => {
    debouncedUpdate({ archive: { [key]: value } });
  };

  const updateBudget = (key: string, value: any) => {
    debouncedUpdate({ budget: { [key]: value } });
  };

  const resetData = () => {
    debouncedUpdate({
      telemetry: DEFAULT_FEATURE_SETTINGS.telemetry,
      archive: DEFAULT_FEATURE_SETTINGS.archive,
      budget: DEFAULT_FEATURE_SETTINGS.budget,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <SectionHeader title={t('settings.data.title')} onReset={resetData} />
        <SaveIndicator isPending={isPending} />
      </div>

      {/* Telemetry */}
      <div className="divide-y">
        <ToggleRow
          label={t('settings.data.telemetryCollection')}
          description={t('settings.data.telemetryCollectionDescription')}
          checked={settings.telemetry?.enabled ?? DEFAULT_FEATURE_SETTINGS.telemetry.enabled}
          onCheckedChange={(v) => updateTelemetry('enabled', v)}
        />
        {(settings.telemetry?.enabled ?? DEFAULT_FEATURE_SETTINGS.telemetry.enabled) && (
          <>
            <NumberRow
              label={t('settings.data.retentionPeriod')}
              description={t('settings.data.retentionPeriodDescription')}
              value={
                settings.telemetry?.retentionDays ??
                DEFAULT_FEATURE_SETTINGS.telemetry.retentionDays
              }
              onChange={(v) => updateTelemetry('retentionDays', v)}
              min={7}
              max={365}
              unit="days"
              hideSpinners
              maxLength={3}
            />
            <ToggleRow
              label={t('settings.data.traceCollection')}
              description={t('settings.data.traceCollectionDescription')}
              checked={
                settings.telemetry?.enableTraces ?? DEFAULT_FEATURE_SETTINGS.telemetry.enableTraces
              }
              onCheckedChange={(v) => updateTelemetry('enableTraces', v)}
            />
            <ToggleRow
              label={t('settings.data.activityTracking')}
              description={t('settings.data.activityTrackingDescription')}
              checked={
                settings.telemetry?.enableActivityTracking ??
                DEFAULT_FEATURE_SETTINGS.telemetry.enableActivityTracking
              }
              onCheckedChange={(v) => updateTelemetry('enableActivityTracking', v)}
            />
          </>
        )}
      </div>

      {/* Budget Tracking */}
      <div className="space-y-3">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          {t('settings.data.budgetTrackingHeading')}
        </h4>
        <div className="divide-y">
          <ToggleRow
            label={t('settings.data.budgetTracking')}
            description={t('settings.data.budgetTrackingDescription')}
            checked={settings.budget?.enabled ?? DEFAULT_FEATURE_SETTINGS.budget.enabled}
            onCheckedChange={(v) => updateBudget('enabled', v)}
          />
          {(settings.budget?.enabled ?? DEFAULT_FEATURE_SETTINGS.budget.enabled) && (
            <>
              <NumberRow
                label={t('settings.data.monthlyTokenLimit')}
                description={t('settings.data.monthlyTokenLimitDescription')}
                value={
                  settings.budget?.monthlyTokenLimit ??
                  DEFAULT_FEATURE_SETTINGS.budget.monthlyTokenLimit
                }
                onChange={(v) => updateBudget('monthlyTokenLimit', v)}
                min={0}
                max={9_999_999_999}
                unit="tokens"
                hideSpinners
                maxLength={10}
              />
              <NumberRow
                label={t('settings.data.monthlyCostLimit')}
                description={t('settings.data.monthlyCostLimitDescription')}
                value={
                  settings.budget?.monthlyCostLimit ??
                  DEFAULT_FEATURE_SETTINGS.budget.monthlyCostLimit
                }
                onChange={(v) => updateBudget('monthlyCostLimit', v)}
                min={0}
                max={9_999_999_999}
                unit="USD"
                hideSpinners
                maxLength={10}
              />
              <NumberRow
                label={t('settings.data.warningThreshold')}
                description={t('settings.data.warningThresholdDescription')}
                value={
                  settings.budget?.warningThreshold ??
                  DEFAULT_FEATURE_SETTINGS.budget.warningThreshold
                }
                onChange={(v) => updateBudget('warningThreshold', v)}
                min={50}
                max={99}
                step={5}
                unit="%"
                hideSpinners
                maxLength={2}
              />
            </>
          )}
        </div>
      </div>

      {/* Archive */}
      <div className="space-y-3">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          {t('settings.data.archiveHeading')}
        </h4>
        <div className="divide-y">
          <ToggleRow
            label={t('settings.data.autoArchive')}
            description={t('settings.data.autoArchiveDescription')}
            checked={
              settings.archive?.autoArchiveEnabled ??
              DEFAULT_FEATURE_SETTINGS.archive.autoArchiveEnabled
            }
            onCheckedChange={(v) => updateArchive('autoArchiveEnabled', v)}
          />
          {(settings.archive?.autoArchiveEnabled ??
            DEFAULT_FEATURE_SETTINGS.archive.autoArchiveEnabled) && (
            <NumberRow
              label={t('settings.data.archiveAfter')}
              description={t('settings.data.archiveAfterDescription')}
              value={
                settings.archive?.autoArchiveAfterDays ??
                DEFAULT_FEATURE_SETTINGS.archive.autoArchiveAfterDays
              }
              onChange={(v) => updateArchive('autoArchiveAfterDays', v)}
              min={1}
              max={365}
              unit="days"
              hideSpinners
              maxLength={3}
            />
          )}
        </div>
      </div>
    </div>
  );
}
