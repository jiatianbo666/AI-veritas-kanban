import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useFeatureSettings, useDebouncedFeatureUpdate } from '@/hooks/useFeatureSettings';
import { DEFAULT_FEATURE_SETTINGS } from '@veritas-kanban/shared';
import { SettingRow, ToggleRow, NumberRow, SectionHeader, SaveIndicator } from '../shared';
import { useI18n } from '@/contexts/I18nContext';

export function TasksTab() {
  const { settings } = useFeatureSettings();
  const { debouncedUpdate, isPending } = useDebouncedFeatureUpdate();
  const { t } = useI18n();

  const update = (key: string, value: any) => {
    debouncedUpdate({ tasks: { [key]: value } });
  };

  const updateMarkdown = (key: string, value: any) => {
    debouncedUpdate({ markdown: { [key]: value } });
  };

  const resetTasks = () => {
    debouncedUpdate({ tasks: DEFAULT_FEATURE_SETTINGS.tasks });
  };

  const resetMarkdown = () => {
    debouncedUpdate({ markdown: DEFAULT_FEATURE_SETTINGS.markdown });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <SectionHeader title={t('settings.tasks.title')} onReset={resetTasks} />
        <SaveIndicator isPending={isPending} />
      </div>
      <div className="divide-y">
        <ToggleRow
          label={t('settings.tasks.timeTracking')}
          description={t('settings.tasks.timeTrackingDescription')}
          checked={
            settings.tasks?.enableTimeTracking ?? DEFAULT_FEATURE_SETTINGS.tasks.enableTimeTracking
          }
          onCheckedChange={(v) => update('enableTimeTracking', v)}
        />
        <ToggleRow
          label={t('settings.tasks.autoCompleteSubtasks')}
          description={t('settings.tasks.autoCompleteSubtasksDescription')}
          checked={
            settings.tasks?.enableSubtaskAutoComplete ??
            DEFAULT_FEATURE_SETTINGS.tasks.enableSubtaskAutoComplete
          }
          onCheckedChange={(v) => update('enableSubtaskAutoComplete', v)}
        />
        <ToggleRow
          label={t('settings.tasks.dependencies')}
          description={t('settings.tasks.dependenciesDescription')}
          checked={
            settings.tasks?.enableDependencies ?? DEFAULT_FEATURE_SETTINGS.tasks.enableDependencies
          }
          onCheckedChange={(v) => update('enableDependencies', v)}
        />
        <ToggleRow
          label={t('settings.tasks.attachments')}
          description={t('settings.tasks.attachmentsDescription')}
          checked={
            settings.tasks?.enableAttachments ?? DEFAULT_FEATURE_SETTINGS.tasks.enableAttachments
          }
          onCheckedChange={(v) => update('enableAttachments', v)}
        />
        {(settings.tasks?.enableAttachments ??
          DEFAULT_FEATURE_SETTINGS.tasks.enableAttachments) && (
          <>
            <NumberRow
              label={t('settings.tasks.maxFileSize')}
              description={t('settings.tasks.maxFileSizeDescription')}
              value={Math.round(
                (settings.tasks?.attachmentMaxFileSize ??
                  DEFAULT_FEATURE_SETTINGS.tasks.attachmentMaxFileSize) /
                  (1024 * 1024)
              )}
              onChange={(v) => update('attachmentMaxFileSize', v * 1024 * 1024)}
              min={1}
              max={9999}
              unit="MB"
              hideSpinners
              maxLength={4}
            />
            <NumberRow
              label={t('settings.tasks.maxFilesPerTask')}
              description={t('settings.tasks.maxFilesPerTaskDescription')}
              value={
                settings.tasks?.attachmentMaxPerTask ??
                DEFAULT_FEATURE_SETTINGS.tasks.attachmentMaxPerTask
              }
              onChange={(v) => update('attachmentMaxPerTask', v)}
              min={1}
              max={9999}
              hideSpinners
              maxLength={4}
            />
            <NumberRow
              label={t('settings.tasks.maxTotalSize')}
              description={t('settings.tasks.maxTotalSizeDescription')}
              value={Math.round(
                (settings.tasks?.attachmentMaxTotalSize ??
                  DEFAULT_FEATURE_SETTINGS.tasks.attachmentMaxTotalSize) /
                  (1024 * 1024)
              )}
              onChange={(v) => update('attachmentMaxTotalSize', v * 1024 * 1024)}
              min={1}
              max={9999}
              unit="MB"
              hideSpinners
              maxLength={4}
            />
          </>
        )}
        <ToggleRow
          label={t('settings.tasks.comments')}
          description={t('settings.tasks.commentsDescription')}
          checked={settings.tasks?.enableComments ?? DEFAULT_FEATURE_SETTINGS.tasks.enableComments}
          onCheckedChange={(v) => update('enableComments', v)}
        />
        <ToggleRow
          label={t('settings.tasks.requireDeliverable')}
          description={t('settings.tasks.requireDeliverableDescription')}
          checked={
            settings.tasks?.requireDeliverableForDone ??
            DEFAULT_FEATURE_SETTINGS.tasks.requireDeliverableForDone
          }
          onCheckedChange={(v) => update('requireDeliverableForDone', v)}
        />
        <NumberRow
          label={t('settings.tasks.autoSaveDelay')}
          description={t('settings.tasks.autoSaveDelayDescription')}
          value={settings.tasks?.autoSaveDelayMs ?? DEFAULT_FEATURE_SETTINGS.tasks.autoSaveDelayMs}
          onChange={(v) => update('autoSaveDelayMs', v)}
          min={200}
          max={5000}
          step={100}
          unit="ms"
          hideSpinners
          maxLength={4}
        />
        <SettingRow
          label={t('settings.tasks.defaultPriority')}
          description={t('settings.tasks.defaultPriorityDescription')}
        >
          <Select
            value={
              settings.tasks?.defaultPriority ?? DEFAULT_FEATURE_SETTINGS.tasks.defaultPriority
            }
            onValueChange={(v) => update('defaultPriority', v)}
          >
            <SelectTrigger className="w-28 h-8">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">{t('task.createDialog.low')}</SelectItem>
              <SelectItem value="medium">{t('task.createDialog.medium')}</SelectItem>
              <SelectItem value="high">{t('task.createDialog.high')}</SelectItem>
            </SelectContent>
          </Select>
        </SettingRow>
      </div>

      <div className="flex items-center justify-between">
        <SectionHeader title={t('settings.tasks.markdownTitle')} onReset={resetMarkdown} />
        <SaveIndicator isPending={isPending} />
      </div>
      <div className="divide-y">
        <ToggleRow
          label={t('settings.tasks.enableMarkdown')}
          description={t('settings.tasks.enableMarkdownDescription')}
          checked={
            settings.markdown?.enableMarkdown ?? DEFAULT_FEATURE_SETTINGS.markdown.enableMarkdown
          }
          onCheckedChange={(v) => updateMarkdown('enableMarkdown', v)}
        />
        <ToggleRow
          label={t('settings.tasks.codeHighlighting')}
          description={t('settings.tasks.codeHighlightingDescription')}
          checked={
            settings.markdown?.enableCodeHighlighting ??
            DEFAULT_FEATURE_SETTINGS.markdown.enableCodeHighlighting
          }
          onCheckedChange={(v) => updateMarkdown('enableCodeHighlighting', v)}
        />
      </div>
    </div>
  );
}
