import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useFeatureSettings, useDebouncedFeatureUpdate } from '@/hooks/useFeatureSettings';
import { DEFAULT_FEATURE_SETTINGS } from '@veritas-kanban/shared';
import { SettingRow, ToggleRow, SectionHeader, SaveIndicator } from '../shared';
import { useI18n } from '@/contexts/I18nContext';

export function NotificationsTab() {
  const { settings } = useFeatureSettings();
  const { debouncedUpdate, isPending } = useDebouncedFeatureUpdate();
  const { t } = useI18n();

  const updateNotifications = (key: string, value: any) => {
    debouncedUpdate({ notifications: { [key]: value } });
  };

  const updateSquadWebhook = (key: string, value: any) => {
    debouncedUpdate({ squadWebhook: { [key]: value } });
  };

  const resetNotifications = () => {
    debouncedUpdate({
      notifications: DEFAULT_FEATURE_SETTINGS.notifications,
      squadWebhook: DEFAULT_FEATURE_SETTINGS.squadWebhook,
    });
  };

  const webhookMode = settings.squadWebhook?.mode ?? DEFAULT_FEATURE_SETTINGS.squadWebhook.mode;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <SectionHeader title={t('settings.notifications.title')} onReset={resetNotifications} />
        <SaveIndicator isPending={isPending} />
      </div>
      <div className="divide-y">
        <ToggleRow
          label={t('settings.notifications.enableNotifications')}
          description={t('settings.notifications.enableNotificationsDescription')}
          checked={
            settings.notifications?.enabled ?? DEFAULT_FEATURE_SETTINGS.notifications.enabled
          }
          onCheckedChange={(v) => updateNotifications('enabled', v)}
        />
        {(settings.notifications?.enabled ?? DEFAULT_FEATURE_SETTINGS.notifications.enabled) && (
          <>
            <ToggleRow
              label={t('settings.notifications.taskComplete')}
              description={t('settings.notifications.taskCompleteDescription')}
              checked={
                settings.notifications?.onTaskComplete ??
                DEFAULT_FEATURE_SETTINGS.notifications.onTaskComplete
              }
              onCheckedChange={(v) => updateNotifications('onTaskComplete', v)}
            />
            <ToggleRow
              label={t('settings.notifications.agentFailure')}
              description={t('settings.notifications.agentFailureDescription')}
              checked={
                settings.notifications?.onAgentFailure ??
                DEFAULT_FEATURE_SETTINGS.notifications.onAgentFailure
              }
              onCheckedChange={(v) => updateNotifications('onAgentFailure', v)}
            />
            <ToggleRow
              label={t('settings.notifications.blocked')}
              description={t('settings.notifications.blockedDescription')}
              checked={
                settings.notifications?.onReviewNeeded ??
                DEFAULT_FEATURE_SETTINGS.notifications.onReviewNeeded
              }
              onCheckedChange={(v) => updateNotifications('onReviewNeeded', v)}
            />
            <SettingRow
              label={t('settings.notifications.channel')}
              description={t('settings.notifications.channelDescription')}
            >
              <Input
                value={
                  settings.notifications?.channel ?? DEFAULT_FEATURE_SETTINGS.notifications.channel
                }
                onChange={(e) => updateNotifications('channel', e.target.value)}
                placeholder={t('settings.notifications.channelPlaceholder')}
                className="w-48 h-8 text-xs"
              />
            </SettingRow>
          </>
        )}
      </div>

      <div className="border-t my-6" />

      <div className="space-y-4">
        <SectionHeader title={t('settings.notifications.squadWebhookTitle')} />
        <p className="text-sm text-muted-foreground -mt-2">
          {t('settings.notifications.squadWebhookDescription')}
        </p>
        <div className="divide-y">
          <ToggleRow
            label={t('settings.notifications.enableWebhook')}
            description={t('settings.notifications.enableWebhookDescription')}
            checked={
              settings.squadWebhook?.enabled ?? DEFAULT_FEATURE_SETTINGS.squadWebhook.enabled
            }
            onCheckedChange={(v) => updateSquadWebhook('enabled', v)}
          />
          {(settings.squadWebhook?.enabled ?? DEFAULT_FEATURE_SETTINGS.squadWebhook.enabled) && (
            <>
              <SettingRow
                label={t('settings.notifications.mode')}
                description={t('settings.notifications.modeDescription')}
              >
                <Select value={webhookMode} onValueChange={(v) => updateSquadWebhook('mode', v)}>
                  <SelectTrigger className="w-48 h-8 text-xs">
                    <SelectValue placeholder={t('settings.notifications.selectMode')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="webhook">
                      {t('settings.notifications.genericWebhook')}
                    </SelectItem>
                    <SelectItem value="openclaw">
                      {t('settings.notifications.openclawDirect')}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </SettingRow>

              {webhookMode === 'webhook' && (
                <>
                  <SettingRow
                    label={t('settings.notifications.webhookUrl')}
                    description={t('settings.notifications.webhookUrlDescription')}
                  >
                    <Input
                      value={settings.squadWebhook?.url ?? ''}
                      onChange={(e) => updateSquadWebhook('url', e.target.value)}
                      placeholder={t('settings.notifications.webhookUrlPlaceholder')}
                      className="w-96 h-8 text-xs"
                      type="url"
                    />
                  </SettingRow>
                  <SettingRow
                    label={t('settings.notifications.secretOptional')}
                    description={t('settings.notifications.secretOptionalDescription')}
                  >
                    <Input
                      value={settings.squadWebhook?.secret ?? ''}
                      onChange={(e) => updateSquadWebhook('secret', e.target.value || undefined)}
                      placeholder={t('settings.notifications.secretPlaceholder')}
                      className="w-64 h-8 text-xs"
                      type="password"
                    />
                  </SettingRow>
                </>
              )}

              {webhookMode === 'openclaw' && (
                <>
                  <SettingRow
                    label={t('settings.notifications.gatewayUrl')}
                    description={t('settings.notifications.gatewayUrlDescription')}
                  >
                    <Input
                      value={settings.squadWebhook?.openclawGatewayUrl ?? ''}
                      onChange={(e) => updateSquadWebhook('openclawGatewayUrl', e.target.value)}
                      placeholder={t('settings.notifications.gatewayUrlPlaceholder')}
                      className="w-96 h-8 text-xs"
                      type="url"
                    />
                  </SettingRow>
                  <SettingRow
                    label={t('settings.notifications.gatewayToken')}
                    description={t('settings.notifications.gatewayTokenDescription')}
                  >
                    <Input
                      value={settings.squadWebhook?.openclawGatewayToken ?? ''}
                      onChange={(e) => updateSquadWebhook('openclawGatewayToken', e.target.value)}
                      placeholder={t('settings.notifications.gatewayTokenPlaceholder')}
                      className="w-96 h-8 text-xs"
                      type="password"
                    />
                  </SettingRow>
                </>
              )}

              <ToggleRow
                label={t('settings.notifications.notifyOnHuman')}
                description={t('settings.notifications.notifyOnHumanDescription')}
                checked={
                  settings.squadWebhook?.notifyOnHuman ??
                  DEFAULT_FEATURE_SETTINGS.squadWebhook.notifyOnHuman
                }
                onCheckedChange={(v) => updateSquadWebhook('notifyOnHuman', v)}
              />
              <ToggleRow
                label={t('settings.notifications.notifyOnAgent')}
                description={t('settings.notifications.notifyOnAgentDescription')}
                checked={
                  settings.squadWebhook?.notifyOnAgent ??
                  DEFAULT_FEATURE_SETTINGS.squadWebhook.notifyOnAgent
                }
                onCheckedChange={(v) => updateSquadWebhook('notifyOnAgent', v)}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
