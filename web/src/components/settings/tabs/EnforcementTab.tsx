import { useFeatureSettings, useDebouncedFeatureUpdate } from '@/hooks/useFeatureSettings';
import { useConfig } from '@/hooks/useConfig';
import { DEFAULT_FEATURE_SETTINGS } from '@veritas-kanban/shared';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ToggleRow, SettingRow, SectionHeader, SaveIndicator } from '../shared';
import { Shield, ShieldCheck, Bot } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useI18n } from '@/contexts/I18nContext';

export function EnforcementTab() {
  const { settings } = useFeatureSettings();
  const { debouncedUpdate, isPending } = useDebouncedFeatureUpdate();
  const { data: config } = useConfig();
  const { t } = useI18n();

  const updateEnforcement = (key: string, value: boolean | string) => {
    debouncedUpdate({ enforcement: { [key]: value } });
  };

  const resetEnforcement = () => {
    debouncedUpdate({
      enforcement: DEFAULT_FEATURE_SETTINGS.enforcement,
    });
  };

  const enforcement = settings.enforcement ?? DEFAULT_FEATURE_SETTINGS.enforcement;
  const agents = config?.agents ?? [];
  const enabledAgents = agents.filter((a) => a.enabled);
  const orchestratorAgent = enforcement.orchestratorAgent || '';
  const delegationActive = enforcement.orchestratorDelegation && !!orchestratorAgent;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <SectionHeader title={t('settings.enforcement.title')} onReset={resetEnforcement} />
        <SaveIndicator isPending={isPending} />
      </div>
      <p className="text-sm text-muted-foreground -mt-2">{t('settings.enforcement.description')}</p>

      <div className="space-y-4 mt-6">
        <div className="space-y-3">
          <div>
            <ToggleRow
              label={t('settings.enforcement.reviewGate')}
              description={t('settings.enforcement.reviewGateDescription')}
              checked={enforcement.reviewGate ?? false}
              onCheckedChange={(v) => updateEnforcement('reviewGate', v)}
            />
            {enforcement.reviewGate && (
              <div className="text-xs text-muted-foreground bg-muted/50 rounded-md px-3 py-2 mt-2 ml-1">
                ℹ️ {t('settings.enforcement.reviewGateNote')}
              </div>
            )}
          </div>
          <div className="border-t pt-3">
            <ToggleRow
              label={t('settings.enforcement.closingComments')}
              description={t('settings.enforcement.closingCommentsDescription')}
              checked={enforcement.closingComments ?? false}
              onCheckedChange={(v) => updateEnforcement('closingComments', v)}
            />
          </div>
        </div>
      </div>

      <div className="border-t my-6" />

      {/* Automation Gates */}
      <div className="space-y-4">
        <h3 className="text-sm font-medium text-foreground">
          {t('settings.enforcement.automation')}
        </h3>
        <div className="divide-y">
          <ToggleRow
            label={t('settings.enforcement.squadChat')}
            description={t('settings.enforcement.squadChatDescription')}
            checked={enforcement.squadChat ?? false}
            onCheckedChange={(v) => updateEnforcement('squadChat', v)}
          />
          <ToggleRow
            label={t('settings.enforcement.autoTelemetry')}
            description={t('settings.enforcement.autoTelemetryDescription')}
            checked={enforcement.autoTelemetry ?? false}
            onCheckedChange={(v) => updateEnforcement('autoTelemetry', v)}
          />
          <ToggleRow
            label={t('settings.enforcement.autoTimeTracking')}
            description={t('settings.enforcement.autoTimeTrackingDescription')}
            checked={enforcement.autoTimeTracking ?? false}
            onCheckedChange={(v) => updateEnforcement('autoTimeTracking', v)}
          />
        </div>
      </div>

      <div className="border-t my-6" />

      {/* Orchestrator Delegation Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-medium text-foreground">
            {t('settings.enforcement.orchestratorDelegation')}
          </h3>
          {delegationActive ? (
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-500/10 text-green-600 dark:text-green-400">
              <ShieldCheck className="h-3 w-3" />
              <span className="text-xs font-medium">{t('settings.enforcement.active')}</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
              <Shield className="h-3 w-3" />
              <span className="text-xs font-medium">{t('settings.enforcement.inactive')}</span>
            </div>
          )}
        </div>

        <div className="text-xs text-muted-foreground bg-muted/50 rounded-md px-3 py-2">
          <p>{t('settings.enforcement.orchestratorWhatIs')}</p>
        </div>

        <div className="divide-y">
          <ToggleRow
            label={t('settings.enforcement.enableDelegationEnforcement')}
            description={t('settings.enforcement.enableDelegationEnforcementDescription')}
            checked={enforcement.orchestratorDelegation ?? false}
            onCheckedChange={(v) => updateEnforcement('orchestratorDelegation', v)}
          />

          <div
            className={cn(!enforcement.orchestratorDelegation && 'opacity-50 pointer-events-none')}
          >
            <SettingRow
              label={t('settings.enforcement.orchestratorAgent')}
              description={t('settings.enforcement.orchestratorAgentDescription')}
            >
              <div className="flex items-center gap-2">
                {orchestratorAgent && <Bot className="h-4 w-4 text-primary" />}
                <Select
                  value={orchestratorAgent || '__none__'}
                  onValueChange={(v) =>
                    updateEnforcement('orchestratorAgent', v === '__none__' ? '' : v)
                  }
                >
                  <SelectTrigger className="w-[180px] h-8">
                    <SelectValue placeholder={t('settings.enforcement.selectAgent')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">
                      <span className="text-muted-foreground">
                        {t('settings.enforcement.noneSelected')}
                      </span>
                    </SelectItem>
                    {enabledAgents.map((a) => (
                      <SelectItem key={a.type} value={a.type}>
                        {a.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </SettingRow>
          </div>
        </div>

        {enforcement.orchestratorDelegation && !orchestratorAgent && (
          <div className="text-xs text-amber-600 dark:text-amber-400 bg-amber-500/10 rounded-md px-3 py-2">
            ⚠️ {t('settings.enforcement.missingOrchestrator')}
          </div>
        )}
      </div>
    </div>
  );
}
