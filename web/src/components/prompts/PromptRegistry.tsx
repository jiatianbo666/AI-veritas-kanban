/**
 * Prompt Registry Component
 * Multi-tab interface for managing prompt templates, versions, usage, and statistics
 * Tabs: Templates, Versions, Usage, Stats, Preview
 */
import { useState } from 'react';
import {
  usePromptTemplates,
  usePromptTemplate,
  useCreatePromptTemplate,
  useDeletePromptTemplate,
  usePromptVersionHistory,
  usePromptUsageRecords,
  usePromptStatsAll,
  useRenderPromptPreview,
} from '../../hooks/usePromptRegistry.js';
import type { CreatePromptTemplateInput, PromptCategory } from '@veritas-kanban/shared';
import { useI18n } from '@/contexts/I18nContext';
import styles from './PromptRegistry.module.css';

type TabType = 'templates' | 'versions' | 'usage' | 'stats' | 'preview';

/**
 * Templates Tab - CRUD for prompt templates
 */
function TemplatesTab() {
  const { t } = useI18n();
  const { data: templates, isLoading } = usePromptTemplates();
  const createMutation = useCreatePromptTemplate();
  const deleteMutation = useDeletePromptTemplate();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<CreatePromptTemplateInput>({
    name: '',
    description: '',
    category: 'system',
    content: '',
  });

  const handleCreate = async () => {
    if (!formData.name || !formData.content) {
      alert(t('prompts.nameRequired'));
      return;
    }
    await createMutation.mutateAsync(formData);
    resetForm();
  };

  const handleDelete = async (id: string) => {
    if (confirm(t('prompts.deleteTemplateConfirm'))) {
      await deleteMutation.mutateAsync(id);
      setSelectedId(null);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      category: 'system',
      content: '',
    });
    setIsEditing(false);
  };

  if (isLoading) return <div>{t('prompts.loadingTemplates')}</div>;

  return (
    <div className={styles.tab}>
      <div className={styles.header}>
        <h3>{t('prompts.templatesTitle')}</h3>
        <button
          onClick={() => {
            setIsEditing(true);
            resetForm();
          }}
          className={styles.primaryBtn}
        >
          + {t('prompts.newTemplate')}
        </button>
      </div>

      {isEditing && (
        <div className={styles.form}>
          <div className={styles.formGroup}>
            <label>
              {t('prompts.name')} {t('prompts.required')}
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder={t('prompts.namePlaceholder')}
            />
          </div>
          <div className={styles.formGroup}>
            <label>{t('prompts.description')}</label>
            <input
              type="text"
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder={t('prompts.descriptionPlaceholder')}
            />
          </div>
          <div className={styles.formGroup}>
            <label>
              {t('prompts.category')} {t('prompts.required')}
            </label>
            <select
              value={formData.category}
              onChange={(e) =>
                setFormData({ ...formData, category: e.target.value as PromptCategory })
              }
            >
              <option value="system">{t('prompts.categories.system')}</option>
              <option value="agent">{t('prompts.categories.agent')}</option>
              <option value="tool">{t('prompts.categories.tool')}</option>
              <option value="evaluation">{t('prompts.categories.evaluation')}</option>
            </select>
          </div>
          <div className={styles.formGroup}>
            <label>
              {t('prompts.content')} {t('prompts.required')}
            </label>
            <textarea
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              placeholder={t('prompts.contentPlaceholder')}
              rows={6}
            />
          </div>
          <div className={styles.formActions}>
            <button
              onClick={handleCreate}
              className={styles.primaryBtn}
              disabled={createMutation.isPending}
            >
              {createMutation.isPending ? t('prompts.creating') : t('prompts.create')}
            </button>
            <button onClick={resetForm} className={styles.secondaryBtn}>
              {t('prompts.cancel')}
            </button>
          </div>
        </div>
      )}

      <div className={styles.list}>
        {templates &&
          templates.map((template) => (
            <div
              key={template.id}
              className={`${styles.listItem} ${selectedId === template.id ? styles.selected : ''}`}
              onClick={() => setSelectedId(template.id)}
            >
              <div className={styles.itemHeader}>
                <h4>{template.name}</h4>
                <span className={styles.badge}>{template.category}</span>
              </div>
              <p>{template.description || t('prompts.noDescription')}</p>
              <div className={styles.itemMeta}>
                <small>
                  {t('prompts.variables', {
                    value: template.variables.join(', ') || t('prompts.none'),
                  })}
                </small>
                <small>
                  {t('prompts.updated', { value: new Date(template.updated).toLocaleDateString() })}
                </small>
              </div>
              <div className={styles.itemActions}>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(template.id);
                  }}
                  className={styles.dangerBtn}
                >
                  {t('prompts.delete')}
                </button>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

/**
 * Versions Tab - View version history with changelogs
 */
function VersionsTab() {
  const { t } = useI18n();
  const { data: templates } = usePromptTemplates();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { data: versions } = usePromptVersionHistory(selectedId);

  return (
    <div className={styles.tab}>
      <div className={styles.header}>
        <h3>{t('prompts.versionsTitle')}</h3>
      </div>

      <div className={styles.selector}>
        <label>{t('prompts.selectTemplate')}</label>
        <select value={selectedId || ''} onChange={(e) => setSelectedId(e.target.value || null)}>
          <option value="">{t('prompts.chooseTemplate')}</option>
          {templates &&
            templates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
        </select>
      </div>

      {versions && versions.length > 0 ? (
        <div className={styles.versionList}>
          {versions.map((version) => (
            <div key={version.id} className={styles.versionCard}>
              <div className={styles.versionHeader}>
                <h4>{t('prompts.versionLabel', { number: version.versionNumber })}</h4>
                <small>{new Date(version.createdAt).toLocaleString()}</small>
              </div>
              <p className={styles.changelog}>{version.changelog}</p>
              <details>
                <summary>{t('prompts.viewContent')}</summary>
                <pre className={styles.codeBlock}>{version.content}</pre>
              </details>
            </div>
          ))}
        </div>
      ) : (
        <p className={styles.empty}>{t('prompts.noVersionsFound')}</p>
      )}
    </div>
  );
}

/**
 * Usage Tab - View usage statistics by agent/user
 */
function UsageTab() {
  const { t } = useI18n();
  const { data: templates } = usePromptTemplates();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { data: usageRecords } = usePromptUsageRecords(selectedId);

  return (
    <div className={styles.tab}>
      <div className={styles.header}>
        <h3>{t('prompts.usageTitle')}</h3>
      </div>

      <div className={styles.selector}>
        <label>{t('prompts.selectTemplate')}</label>
        <select value={selectedId || ''} onChange={(e) => setSelectedId(e.target.value || null)}>
          <option value="">{t('prompts.chooseTemplate')}</option>
          {templates &&
            templates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
        </select>
      </div>

      {usageRecords && usageRecords.length > 0 ? (
        <div className={styles.table}>
          <table>
            <thead>
              <tr>
                <th>{t('prompts.usedAt')}</th>
                <th>{t('prompts.usedBy')}</th>
                <th>{t('prompts.model')}</th>
                <th>{t('prompts.tokensInOut')}</th>
              </tr>
            </thead>
            <tbody>
              {usageRecords.map((record) => (
                <tr key={record.id}>
                  <td>{new Date(record.usedAt).toLocaleString()}</td>
                  <td>{record.usedBy || t('prompts.unknown')}</td>
                  <td>{record.model || t('prompts.na')}</td>
                  <td>
                    {record.inputTokens ?? 0} / {record.outputTokens ?? 0}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className={styles.empty}>{t('prompts.noUsageRecords')}</p>
      )}
    </div>
  );
}

/**
 * Stats Tab - Dashboard with template statistics
 */
function StatsTab() {
  const { t } = useI18n();
  const { data: stats } = usePromptStatsAll();

  return (
    <div className={styles.tab}>
      <div className={styles.header}>
        <h3>{t('prompts.statsTitle')}</h3>
      </div>

      {stats && stats.length > 0 ? (
        <div className={styles.statsList}>
          {stats.map((stat) => (
            <div key={stat.templateId} className={styles.statCard}>
              <h4>{stat.templateName}</h4>
              <div className={styles.statGrid}>
                <div className={styles.statItem}>
                  <label>{t('prompts.totalUsages')}</label>
                  <span className={styles.statValue}>{stat.totalUsages}</span>
                </div>
                <div className={styles.statItem}>
                  <label>{t('prompts.versions')}</label>
                  <span className={styles.statValue}>{stat.totalVersions}</span>
                </div>
                <div className={styles.statItem}>
                  <label>{t('prompts.mostUsedBy')}</label>
                  <span className={styles.statValue}>
                    {stat.mostFrequentUser || t('prompts.na')}
                  </span>
                </div>
                <div className={styles.statItem}>
                  <label>{t('prompts.avgTokensPerUse')}</label>
                  <span className={styles.statValue}>
                    {(stat.averageTokensPerUsage ?? 0).toFixed(0)}
                  </span>
                </div>
              </div>
              <small>
                {stat.lastUsedAt
                  ? t('prompts.lastUsed', { value: new Date(stat.lastUsedAt).toLocaleDateString() })
                  : t('prompts.neverUsed')}
              </small>
            </div>
          ))}
        </div>
      ) : (
        <p className={styles.empty}>{t('prompts.noStatsAvailable')}</p>
      )}
    </div>
  );
}

/**
 * Preview Tab - Render template with sample variables
 */
function PreviewTab() {
  const { t } = useI18n();
  const { data: templates } = usePromptTemplates();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sampleVariables, setSampleVariables] = useState<Record<string, string>>({});
  const { data: template } = usePromptTemplate(selectedId);
  const { data: preview } = useRenderPromptPreview(selectedId, sampleVariables);

  return (
    <div className={styles.tab}>
      <div className={styles.header}>
        <h3>{t('prompts.previewTitle')}</h3>
      </div>

      <div className={styles.selector}>
        <label>{t('prompts.selectTemplate')}</label>
        <select value={selectedId || ''} onChange={(e) => setSelectedId(e.target.value || null)}>
          <option value="">{t('prompts.chooseTemplate')}</option>
          {templates &&
            templates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
        </select>
      </div>

      {template && (
        <>
          <div className={styles.variablesSection}>
            <h4>{t('prompts.variablesTitle')}</h4>
            <p>
              {t('prompts.templateContains', {
                value: template.variables.join(', ') || t('prompts.noVariables'),
              })}
            </p>
            <div className={styles.variableInputs}>
              {template.variables.map((varName) => (
                <div key={varName} className={styles.formGroup}>
                  <label>{varName}</label>
                  <input
                    type="text"
                    value={sampleVariables[varName] || ''}
                    onChange={(e) =>
                      setSampleVariables({ ...sampleVariables, [varName]: e.target.value })
                    }
                    placeholder={t('prompts.enterValueFor', { name: varName })}
                  />
                </div>
              ))}
            </div>
          </div>

          {preview && (
            <>
              <div className={styles.previewSection}>
                <h4>{t('prompts.renderedPreview')}</h4>
                <pre className={styles.codeBlock}>{preview.renderedPrompt}</pre>
              </div>
              {preview.unmatchedVariables.length > 0 && (
                <div className={styles.warning}>
                  <p>
                    {t('prompts.unmatchedVariables', {
                      value: preview.unmatchedVariables.join(', '),
                    })}
                  </p>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}

/**
 * Main Prompt Registry Component
 */
export function PromptRegistry() {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<TabType>('templates');

  return (
    <div className={styles.container}>
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'templates' ? styles.active : ''}`}
          onClick={() => setActiveTab('templates')}
        >
          {t('prompts.tabs.templates')}
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'versions' ? styles.active : ''}`}
          onClick={() => setActiveTab('versions')}
        >
          {t('prompts.tabs.versions')}
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'usage' ? styles.active : ''}`}
          onClick={() => setActiveTab('usage')}
        >
          {t('prompts.tabs.usage')}
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'stats' ? styles.active : ''}`}
          onClick={() => setActiveTab('stats')}
        >
          {t('prompts.tabs.stats')}
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'preview' ? styles.active : ''}`}
          onClick={() => setActiveTab('preview')}
        >
          {t('prompts.tabs.preview')}
        </button>
      </div>

      <div className={styles.content}>
        {activeTab === 'templates' && <TemplatesTab />}
        {activeTab === 'versions' && <VersionsTab />}
        {activeTab === 'usage' && <UsageTab />}
        {activeTab === 'stats' && <StatsTab />}
        {activeTab === 'preview' && <PreviewTab />}
      </div>
    </div>
  );
}

export default PromptRegistry;
