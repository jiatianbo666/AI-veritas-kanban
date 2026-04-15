import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useFeatureSettings, useDebouncedFeatureUpdate } from '@/hooks/useFeatureSettings';
import { DEFAULT_FEATURE_SETTINGS, type DashboardWidgetSettings } from '@veritas-kanban/shared';
import { SettingRow, ToggleRow, SectionHeader, SaveIndicator } from '../shared';
import { useI18n } from '@/contexts/I18nContext';

export function BoardTab() {
  const { settings } = useFeatureSettings();
  const { debouncedUpdate, isPending } = useDebouncedFeatureUpdate();
  const { t } = useI18n();

  const update = (key: string, value: any) => {
    debouncedUpdate({ board: { [key]: value } });
  };

  const resetBoard = () => {
    debouncedUpdate({ board: DEFAULT_FEATURE_SETTINGS.board });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <SectionHeader title={t('settings.board.title')} onReset={resetBoard} />
        <SaveIndicator isPending={isPending} />
      </div>
      <div className="divide-y">
        <ToggleRow
          label={t('settings.board.showDashboard')}
          description={t('settings.board.showDashboardDescription')}
          checked={settings.board?.showDashboard ?? DEFAULT_FEATURE_SETTINGS.board.showDashboard}
          onCheckedChange={(v) => update('showDashboard', v)}
        />
        {(settings.board?.showDashboard ?? DEFAULT_FEATURE_SETTINGS.board.showDashboard) && (
          <>
            <div className="pl-6 border-l-2 border-muted ml-2 space-y-0 divide-y">
              {(
                [
                  [
                    'showTokenUsage',
                    ...t('settings.board.dashboardWidgets.showTokenUsage').split('|'),
                  ],
                  [
                    'showRunDuration',
                    ...t('settings.board.dashboardWidgets.showRunDuration').split('|'),
                  ],
                  [
                    'showAgentComparison',
                    ...t('settings.board.dashboardWidgets.showAgentComparison').split('|'),
                  ],
                  [
                    'showStatusTimeline',
                    ...t('settings.board.dashboardWidgets.showStatusTimeline').split('|'),
                  ],
                  [
                    'showCostPerTask',
                    ...t('settings.board.dashboardWidgets.showCostPerTask').split('|'),
                  ],
                  [
                    'showAgentUtilization',
                    ...t('settings.board.dashboardWidgets.showAgentUtilization').split('|'),
                  ],
                  ['showWallTime', ...t('settings.board.dashboardWidgets.showWallTime').split('|')],
                  [
                    'showSessionMetrics',
                    ...t('settings.board.dashboardWidgets.showSessionMetrics').split('|'),
                  ],
                  [
                    'showActivityClock',
                    ...t('settings.board.dashboardWidgets.showActivityClock').split('|'),
                  ],
                  [
                    'showWhereTimeWent',
                    ...t('settings.board.dashboardWidgets.showWhereTimeWent').split('|'),
                  ],
                  [
                    'showHourlyActivity',
                    ...t('settings.board.dashboardWidgets.showHourlyActivity').split('|'),
                  ],
                  [
                    'showTrendsCharts',
                    ...t('settings.board.dashboardWidgets.showTrendsCharts').split('|'),
                  ],
                ] as const
              ).map(([key, label, desc]) => (
                <ToggleRow
                  key={key}
                  label={label}
                  description={desc}
                  checked={
                    (settings.board.dashboardWidgets ??
                      DEFAULT_FEATURE_SETTINGS.board.dashboardWidgets)?.[
                      key as keyof DashboardWidgetSettings
                    ] ?? true
                  }
                  onCheckedChange={(v) =>
                    debouncedUpdate({
                      board: {
                        dashboardWidgets: {
                          ...(settings.board?.dashboardWidgets ??
                            DEFAULT_FEATURE_SETTINGS.board.dashboardWidgets),
                          [key]: v,
                        },
                      },
                    })
                  }
                />
              ))}
            </div>
          </>
        )}
        <ToggleRow
          label={t('settings.board.archiveSuggestions')}
          description={t('settings.board.archiveSuggestionsDescription')}
          checked={
            settings.board?.showArchiveSuggestions ??
            DEFAULT_FEATURE_SETTINGS.board.showArchiveSuggestions
          }
          onCheckedChange={(v) => update('showArchiveSuggestions', v)}
        />
        <SettingRow
          label={t('settings.board.cardDensity')}
          description={t('settings.board.cardDensityDescription')}
        >
          <Select
            value={settings.board?.cardDensity ?? DEFAULT_FEATURE_SETTINGS.board.cardDensity}
            onValueChange={(v) => update('cardDensity', v)}
          >
            <SelectTrigger className="w-28 h-8">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="normal">{t('settings.board.normal')}</SelectItem>
              <SelectItem value="compact">{t('settings.board.compact')}</SelectItem>
            </SelectContent>
          </Select>
        </SettingRow>
        <ToggleRow
          label={t('settings.board.priorityIndicators')}
          description={t('settings.board.priorityIndicatorsDescription')}
          checked={
            settings.board?.showPriorityIndicators ??
            DEFAULT_FEATURE_SETTINGS.board.showPriorityIndicators
          }
          onCheckedChange={(v) => update('showPriorityIndicators', v)}
        />
        <ToggleRow
          label={t('settings.board.projectBadges')}
          description={t('settings.board.projectBadgesDescription')}
          checked={
            settings.board?.showProjectBadges ?? DEFAULT_FEATURE_SETTINGS.board.showProjectBadges
          }
          onCheckedChange={(v) => update('showProjectBadges', v)}
        />
        <ToggleRow
          label={t('settings.board.sprintBadges')}
          description={t('settings.board.sprintBadgesDescription')}
          checked={
            settings.board?.showSprintBadges ?? DEFAULT_FEATURE_SETTINGS.board.showSprintBadges
          }
          onCheckedChange={(v) => update('showSprintBadges', v)}
        />
        <ToggleRow
          label={t('settings.board.dragDrop')}
          description={t('settings.board.dragDropDescription')}
          checked={
            settings.board?.enableDragAndDrop ?? DEFAULT_FEATURE_SETTINGS.board.enableDragAndDrop
          }
          onCheckedChange={(v) => update('enableDragAndDrop', v)}
        />
        <ToggleRow
          label={t('settings.board.doneMetrics')}
          description={t('settings.board.doneMetricsDescription')}
          checked={
            settings.board?.showDoneMetrics ?? DEFAULT_FEATURE_SETTINGS.board.showDoneMetrics
          }
          onCheckedChange={(v) => update('showDoneMetrics', v)}
        />
      </div>
    </div>
  );
}
