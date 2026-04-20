import { useFeatureSettings, useDebouncedFeatureUpdate } from '@/hooks/useFeatureSettings';
import { DEFAULT_FEATURE_SETTINGS } from '@veritas-kanban/shared';
import { ToggleRow, SectionHeader, SaveIndicator, SettingRow } from '../shared';
import { Checkbox } from '@/components/ui/checkbox';
import { useI18n } from '@/contexts/I18nContext';

const TYPE_OPTIONS: Array<{
  key: 'prompt' | 'guideline' | 'skill' | 'config' | 'template';
  label: string;
}> = [
  { key: 'prompt', label: 'Prompt' },
  { key: 'guideline', label: 'Guideline' },
  { key: 'skill', label: 'Skill' },
  { key: 'config', label: 'Config' },
  { key: 'template', label: 'Template' },
];

export function SharedResourcesTab() {
  const { settings } = useFeatureSettings();
  const { debouncedUpdate, isPending } = useDebouncedFeatureUpdate();
  const { t } = useI18n();

  const sharedResources = settings?.sharedResources ?? DEFAULT_FEATURE_SETTINGS.sharedResources;

  const updateSharedResources = (patch: Record<string, any>) => {
    debouncedUpdate({ sharedResources: { ...sharedResources, ...patch } });
  };

  const resetSharedResources = () => {
    debouncedUpdate({ sharedResources: DEFAULT_FEATURE_SETTINGS.sharedResources });
  };

  const allowedTypes = sharedResources.allowedTypes ?? [];

  const toggleAllowedType = (type: (typeof TYPE_OPTIONS)[number]['key']) => {
    const next = new Set(allowedTypes);
    if (next.has(type)) {
      next.delete(type);
    } else {
      next.add(type);
    }
    updateSharedResources({ allowedTypes: Array.from(next) });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <SectionHeader title={t('settings.sharedResources.title')} onReset={resetSharedResources} />
        <SaveIndicator isPending={isPending} />
      </div>
      <p className="text-sm text-muted-foreground -mt-2">
        {t('settings.sharedResources.description')}
      </p>

      <div className="divide-y">
        <ToggleRow
          label={t('settings.sharedResources.enable')}
          description={t('settings.sharedResources.enableDescription')}
          checked={sharedResources.enabled}
          onCheckedChange={(v) => updateSharedResources({ enabled: v })}
        />
        {sharedResources.enabled && (
          <SettingRow
            label={t('settings.sharedResources.maxResources')}
            description={t('settings.sharedResources.maxResourcesDescription')}
          >
            <div className="flex items-center gap-3 min-w-[200px]">
              <input
                type="range"
                min={1}
                max={1000}
                value={sharedResources.maxResources}
                onChange={(e) => updateSharedResources({ maxResources: Number(e.target.value) })}
                className="w-40"
              />
              <span className="text-xs text-muted-foreground w-10 text-right">
                {sharedResources.maxResources}
              </span>
            </div>
          </SettingRow>
        )}
      </div>

      {sharedResources.enabled && (
        <div className="space-y-3">
          <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            {t('settings.sharedResources.allowedTypes')}
          </h4>
          <div className="space-y-2">
            {TYPE_OPTIONS.map((option) => (
              <label key={option.key} className="flex items-center gap-3 text-sm">
                <Checkbox
                  checked={allowedTypes.includes(option.key)}
                  onCheckedChange={() => toggleAllowedType(option.key)}
                />
                <span>{t(`settings.sharedResources.types.${option.key}`)}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
