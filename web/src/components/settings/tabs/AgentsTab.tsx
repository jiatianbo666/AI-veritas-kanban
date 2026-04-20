import { useState, useCallback } from 'react';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useConfig, useUpdateAgents } from '@/hooks/useConfig';
import { useFeatureSettings, useDebouncedFeatureUpdate } from '@/hooks/useFeatureSettings';
import { useRoutingConfig, useUpdateRoutingConfig } from '@/hooks/useRouting';
import {
  Bot,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Route,
  ChevronDown,
  ChevronUp,
  Loader2,
} from 'lucide-react';
import type {
  AgentConfig,
  AgentType,
  RoutingRule,
  AgentRoutingConfig,
} from '@veritas-kanban/shared';
import { DEFAULT_FEATURE_SETTINGS, DEFAULT_ROUTING_CONFIG } from '@veritas-kanban/shared';
import { cn } from '@/lib/utils';
import { ToggleRow, NumberRow, SectionHeader, SaveIndicator } from '../shared';
import { useI18n } from '@/contexts/I18nContext';

export function AgentsTab() {
  const { data: config, isLoading } = useConfig();
  const { settings } = useFeatureSettings();
  const { debouncedUpdate, isPending } = useDebouncedFeatureUpdate();
  const { t } = useI18n();
  const updateAgents = useUpdateAgents();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingAgent, setEditingAgent] = useState<string | null>(null);

  const update = (key: string, value: any) => {
    debouncedUpdate({ agents: { [key]: value } });
  };

  const handleToggleAgent = (agentType: AgentType) => {
    if (!config) return;
    const updatedAgents = config.agents.map((a) =>
      a.type === agentType ? { ...a, enabled: !a.enabled } : a
    );
    updateAgents.mutate(updatedAgents);
  };

  const handleAddAgent = (agent: AgentConfig) => {
    if (!config) return;
    updateAgents.mutate([...config.agents, agent]);
    setShowAddForm(false);
  };

  const handleEditAgent = (originalType: string, updated: AgentConfig) => {
    if (!config) return;
    const updatedAgents = config.agents.map((a) => (a.type === originalType ? updated : a));
    updateAgents.mutate(updatedAgents);
    setEditingAgent(null);
  };

  const handleRemoveAgent = (agentType: string) => {
    if (!config) return;
    const updatedAgents = config.agents.filter((a) => a.type !== agentType);
    updateAgents.mutate(updatedAgents);
  };

  const resetAgents = () => {
    debouncedUpdate({ agents: DEFAULT_FEATURE_SETTINGS.agents });
  };

  const isDefault = (type: string) => config?.defaultAgent === type;

  return (
    <div className="space-y-6">
      {/* Agent List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium">{t('settings.agents.installedAgents')}</h3>
          {!showAddForm && (
            <Button variant="outline" size="sm" onClick={() => setShowAddForm(true)}>
              <Plus className="h-4 w-4 mr-1" /> {t('settings.agents.addAgent')}
            </Button>
          )}
        </div>

        {showAddForm && (
          <AgentForm
            existingTypes={config?.agents.map((a) => a.type) || []}
            onSubmit={handleAddAgent}
            onCancel={() => setShowAddForm(false)}
          />
        )}

        {isLoading ? (
          <div className="text-sm text-muted-foreground">{t('settings.agents.loading')}</div>
        ) : config?.agents.length === 0 ? (
          <div className="text-sm text-muted-foreground py-4 text-center border rounded-md border-dashed">
            {t('settings.agents.noAgents')}
          </div>
        ) : (
          <div className="space-y-2">
            {config?.agents.map((agent) =>
              editingAgent === agent.type ? (
                <AgentForm
                  key={agent.type}
                  agent={agent}
                  existingTypes={config.agents
                    .filter((a) => a.type !== agent.type)
                    .map((a) => a.type)}
                  onSubmit={(updated) => handleEditAgent(agent.type, updated)}
                  onCancel={() => setEditingAgent(null)}
                />
              ) : (
                <AgentItem
                  key={agent.type}
                  agent={agent}
                  isDefault={isDefault(agent.type)}
                  onToggle={() => handleToggleAgent(agent.type)}
                  onEdit={() => setEditingAgent(agent.type)}
                  onRemove={() => handleRemoveAgent(agent.type)}
                />
              )
            )}
          </div>
        )}
      </div>

      {/* Agent Behavior */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <SectionHeader title={t('settings.agents.behaviorTitle')} onReset={resetAgents} />
          <SaveIndicator isPending={isPending} />
        </div>
        <div className="divide-y">
          <NumberRow
            label={t('settings.agents.timeout')}
            description={t('settings.agents.timeoutDescription')}
            value={
              settings.agents?.timeoutMinutes ?? DEFAULT_FEATURE_SETTINGS.agents.timeoutMinutes
            }
            onChange={(v) => update('timeoutMinutes', v)}
            min={5}
            max={480}
            unit="min"
            hideSpinners
            maxLength={3}
          />
          <ToggleRow
            label={t('settings.agents.autoCommitOnComplete')}
            description={t('settings.agents.autoCommitOnCompleteDescription')}
            checked={
              settings.agents?.autoCommitOnComplete ??
              DEFAULT_FEATURE_SETTINGS.agents.autoCommitOnComplete
            }
            onCheckedChange={(v) => update('autoCommitOnComplete', v)}
          />
          <ToggleRow
            label={t('settings.agents.autoCleanupWorktrees')}
            description={t('settings.agents.autoCleanupWorktreesDescription')}
            checked={
              settings.agents?.autoCleanupWorktrees ??
              DEFAULT_FEATURE_SETTINGS.agents.autoCleanupWorktrees
            }
            onCheckedChange={(v) => update('autoCleanupWorktrees', v)}
          />
          <ToggleRow
            label={t('settings.agents.previewPanel')}
            description={t('settings.agents.previewPanelDescription')}
            checked={
              settings.agents?.enablePreview ?? DEFAULT_FEATURE_SETTINGS.agents.enablePreview
            }
            onCheckedChange={(v) => update('enablePreview', v)}
          />
        </div>
      </div>

      {/* Agent Routing Rules */}
      <RoutingRulesSection agents={config?.agents || []} />
    </div>
  );
}

// ============ Agent Item (display mode) ============

interface AgentItemProps {
  agent: AgentConfig;
  isDefault: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onRemove: () => void;
}

function AgentItem({ agent, isDefault, onToggle, onEdit, onRemove }: AgentItemProps) {
  const { t } = useI18n();
  return (
    <div
      className={cn(
        'flex items-center justify-between py-2 px-3 rounded-md border',
        agent.enabled ? 'bg-card' : 'bg-muted/30'
      )}
    >
      <div className="flex items-center gap-3">
        <Bot className="h-4 w-4 text-muted-foreground" />
        <div>
          <div className="flex items-center gap-2">
            <span className={cn('font-medium text-sm', !agent.enabled && 'text-muted-foreground')}>
              {agent.name}
            </span>
            {isDefault && (
              <span className="text-xs bg-primary/20 text-primary px-1.5 py-0.5 rounded">
                {t('settings.general.default')}
              </span>
            )}
          </div>
          <code className="text-xs text-muted-foreground">
            {agent.command} {agent.args.join(' ')}
          </code>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={onEdit}
          aria-label={t('settings.agents.editAgentAria', { name: agent.name })}
        >
          <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
        </Button>
        {isDefault ? (
          <span
            className="text-xs text-muted-foreground px-1"
            title={t('settings.agents.cannotRemoveDefault')}
          >
            —
          </span>
        ) : (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                aria-label={t('settings.agents.removeAgentAria', { name: agent.name })}
              >
                <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{t('settings.agents.removeAgentTitle')}</AlertDialogTitle>
                <AlertDialogDescription>
                  {t('settings.agents.removeAgentDescription', {
                    name: agent.name,
                    type: agent.type,
                  })}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
                <AlertDialogAction
                  onClick={onRemove}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {t('common.remove')}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
        <Switch
          checked={agent.enabled}
          onCheckedChange={onToggle}
          aria-label={t('settings.agents.enableAgentAria', { name: agent.name })}
        />
      </div>
    </div>
  );
}

// ============ Agent Form (add/edit mode) ============

interface AgentFormProps {
  agent?: AgentConfig;
  existingTypes: string[];
  onSubmit: (agent: AgentConfig) => void;
  onCancel: () => void;
}

// ============ Routing Rules Section ============

interface RoutingRulesSectionProps {
  agents: AgentConfig[];
}

function RoutingRulesSection({ agents }: RoutingRulesSectionProps) {
  const { data: routingConfig, isLoading } = useRoutingConfig();
  const updateRouting = useUpdateRoutingConfig();
  const { t } = useI18n();
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [showAddRule, setShowAddRule] = useState(false);
  const [expanded, setExpanded] = useState(true);

  const config = routingConfig || DEFAULT_ROUTING_CONFIG;
  const enabledAgents = agents.filter((a) => a.enabled);

  const saveConfig = useCallback(
    (updated: AgentRoutingConfig) => {
      updateRouting.mutate(updated);
    },
    [updateRouting]
  );

  const handleToggleEnabled = () => {
    saveConfig({ ...config, enabled: !config.enabled });
  };

  const handleToggleRule = (ruleId: string) => {
    const updated = {
      ...config,
      rules: config.rules.map((r) => (r.id === ruleId ? { ...r, enabled: !r.enabled } : r)),
    };
    saveConfig(updated);
  };

  const handleAddRule = (rule: RoutingRule) => {
    saveConfig({ ...config, rules: [...config.rules, rule] });
    setShowAddRule(false);
  };

  const handleEditRule = (originalId: string, updated: RoutingRule) => {
    saveConfig({
      ...config,
      rules: config.rules.map((r) => (r.id === originalId ? updated : r)),
    });
    setEditingRuleId(null);
  };

  const handleRemoveRule = (ruleId: string) => {
    saveConfig({
      ...config,
      rules: config.rules.filter((r) => r.id !== ruleId),
    });
  };

  const handleMoveRule = (ruleId: string, direction: 'up' | 'down') => {
    const idx = config.rules.findIndex((r) => r.id === ruleId);
    if (idx < 0) return;
    const newIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (newIdx < 0 || newIdx >= config.rules.length) return;
    const newRules = [...config.rules];
    [newRules[idx], newRules[newIdx]] = [newRules[newIdx], newRules[idx]];
    saveConfig({ ...config, rules: newRules });
  };

  const handleDefaultAgentChange = (agent: string) => {
    saveConfig({ ...config, defaultAgent: agent as AgentType });
  };

  const handleDefaultModelChange = (model: string) => {
    saveConfig({ ...config, defaultModel: model || undefined });
  };

  const handleFallbackToggle = () => {
    saveConfig({ ...config, fallbackOnFailure: !config.fallbackOnFailure });
  };

  const handleMaxRetriesChange = (value: number) => {
    saveConfig({ ...config, maxRetries: Math.min(3, Math.max(0, value)) });
  };

  const resetRouting = () => {
    saveConfig(DEFAULT_ROUTING_CONFIG);
  };

  if (isLoading) {
    return (
      <div className="text-sm text-muted-foreground flex items-center gap-2">
        <Loader2 className="h-4 w-4 animate-spin" /> {t('settings.agents.loadingRoutingConfig')}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          className="flex items-center gap-2 text-sm font-medium hover:text-foreground transition-colors"
          onClick={() => setExpanded(!expanded)}
        >
          <Route className="h-4 w-4" />
          {t('settings.agents.agentRouting')}
          {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
        </button>
        <div className="flex items-center gap-2">
          {updateRouting.isPending && <SaveIndicator isPending />}
          <Switch
            checked={config.enabled}
            onCheckedChange={handleToggleEnabled}
            aria-label={t('settings.agents.enableAgentRouting')}
          />
        </div>
      </div>

      {expanded && (
        <div className={cn('space-y-4', !config.enabled && 'opacity-50 pointer-events-none')}>
          {/* Rules list */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                {t('settings.agents.rulesFirstMatchWins')}
              </h4>
              {!showAddRule && (
                <Button variant="outline" size="sm" onClick={() => setShowAddRule(true)}>
                  <Plus className="h-3.5 w-3.5 mr-1" /> {t('settings.agents.addRule')}
                </Button>
              )}
            </div>

            {showAddRule && (
              <RoutingRuleForm
                agents={enabledAgents}
                existingIds={config.rules.map((r) => r.id)}
                onSubmit={handleAddRule}
                onCancel={() => setShowAddRule(false)}
              />
            )}

            {config.rules.length === 0 ? (
              <div className="text-sm text-muted-foreground py-3 text-center border rounded-md border-dashed">
                {t('settings.agents.noRoutingRules')}
              </div>
            ) : (
              <div className="space-y-1">
                {config.rules.map((rule, idx) =>
                  editingRuleId === rule.id ? (
                    <RoutingRuleForm
                      key={rule.id}
                      rule={rule}
                      agents={enabledAgents}
                      existingIds={config.rules.filter((r) => r.id !== rule.id).map((r) => r.id)}
                      onSubmit={(updated) => handleEditRule(rule.id, updated)}
                      onCancel={() => setEditingRuleId(null)}
                    />
                  ) : (
                    <RoutingRuleItem
                      key={rule.id}
                      rule={rule}
                      agents={agents}
                      isFirst={idx === 0}
                      isLast={idx === config.rules.length - 1}
                      onToggle={() => handleToggleRule(rule.id)}
                      onEdit={() => setEditingRuleId(rule.id)}
                      onRemove={() => handleRemoveRule(rule.id)}
                      onMoveUp={() => handleMoveRule(rule.id, 'up')}
                      onMoveDown={() => handleMoveRule(rule.id, 'down')}
                    />
                  )
                )}
              </div>
            )}
          </div>

          {/* Default & Fallback settings */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                {t('settings.agents.defaults')}
              </h4>
              <Button variant="ghost" size="sm" className="text-xs h-6" onClick={resetRouting}>
                {t('settings.agents.resetToDefaults')}
              </Button>
            </div>
            <div className="divide-y">
              <div className="flex items-center justify-between py-2">
                <div>
                  <Label className="text-sm">{t('settings.agents.defaultAgent')}</Label>
                  <p className="text-xs text-muted-foreground">
                    {t('settings.agents.defaultAgentDescription')}
                  </p>
                </div>
                <Select value={config.defaultAgent} onValueChange={handleDefaultAgentChange}>
                  <SelectTrigger className="w-[180px] h-8">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {enabledAgents.map((a) => (
                      <SelectItem key={a.type} value={a.type}>
                        {a.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between py-2">
                <div>
                  <Label className="text-sm">{t('settings.agents.defaultModel')}</Label>
                  <p className="text-xs text-muted-foreground">
                    {t('settings.agents.defaultModelDescription')}
                  </p>
                </div>
                <Input
                  value={config.defaultModel || ''}
                  onChange={(e) => handleDefaultModelChange(e.target.value)}
                  placeholder={t('settings.agents.defaultModelPlaceholder')}
                  className="w-[180px] h-8 text-sm"
                />
              </div>
              <ToggleRow
                label={t('settings.agents.fallbackOnFailure')}
                description={t('settings.agents.fallbackOnFailureDescription')}
                checked={config.fallbackOnFailure}
                onCheckedChange={handleFallbackToggle}
              />
              <NumberRow
                label={t('settings.agents.maxRetries')}
                description={t('settings.agents.maxRetriesDescription')}
                value={config.maxRetries}
                onChange={handleMaxRetriesChange}
                min={0}
                max={3}
                hideSpinners
                maxLength={1}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============ Routing Rule Item (display mode) ============

interface RoutingRuleItemProps {
  rule: RoutingRule;
  agents: AgentConfig[];
  isFirst: boolean;
  isLast: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onRemove: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}

function RoutingRuleItem({
  rule,
  agents,
  isFirst,
  isLast,
  onToggle,
  onEdit,
  onRemove,
  onMoveUp,
  onMoveDown,
}: RoutingRuleItemProps) {
  const { t } = useI18n();
  const agentName = agents.find((a) => a.type === rule.agent)?.name || rule.agent;
  const fallbackName = rule.fallback
    ? agents.find((a) => a.type === rule.fallback)?.name || rule.fallback
    : null;

  const matchLabels: string[] = [];
  if (rule.match.type) {
    const types = Array.isArray(rule.match.type) ? rule.match.type : [rule.match.type];
    matchLabels.push(`${t('task.applyTemplate.fields.type')}: ${types.join(', ')}`);
  }
  if (rule.match.priority) {
    const priorities = Array.isArray(rule.match.priority)
      ? rule.match.priority
      : [rule.match.priority];
    matchLabels.push(`${t('task.createDialog.priorityLabel')}: ${priorities.join(', ')}`);
  }
  if (rule.match.project) {
    const projects = Array.isArray(rule.match.project) ? rule.match.project : [rule.match.project];
    matchLabels.push(`${t('task.applyTemplate.fields.project')}: ${projects.join(', ')}`);
  }
  if (rule.match.minSubtasks) {
    matchLabels.push(`${t('settings.agents.minSubtasks')}: ${rule.match.minSubtasks}`);
  }

  return (
    <div
      className={cn(
        'flex items-center gap-2 py-2 px-3 rounded-md border text-sm',
        rule.enabled ? 'bg-card' : 'bg-muted/30 opacity-60'
      )}
    >
      {/* Reorder buttons */}
      <div className="flex flex-col gap-0.5">
        <button
          type="button"
          disabled={isFirst}
          onClick={onMoveUp}
          className="text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label={t('settings.agents.moveUp')}
        >
          <ChevronUp className="h-3 w-3" />
        </button>
        <button
          type="button"
          disabled={isLast}
          onClick={onMoveDown}
          className="text-muted-foreground hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label={t('settings.agents.moveDown')}
        >
          <ChevronDown className="h-3 w-3" />
        </button>
      </div>

      {/* Rule info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-medium truncate">{rule.name}</span>
        </div>
        <div className="flex flex-wrap gap-1 mt-1">
          {matchLabels.map((label, i) => (
            <Badge key={i} variant="secondary" className="text-xs font-mono">
              {label}
            </Badge>
          ))}
          <span className="text-xs text-muted-foreground">→</span>
          <Badge variant="outline" className="text-xs">
            {agentName}
            {rule.model ? ` (${rule.model})` : ''}
          </Badge>
          {fallbackName && (
            <>
              <span className="text-xs text-muted-foreground">
                {t('settings.agents.fallbackTag')}
              </span>
              <Badge variant="outline" className="text-xs">
                {fallbackName}
              </Badge>
            </>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 shrink-0">
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onEdit}>
          <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
        </Button>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onRemove}>
          <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
        </Button>
        <Switch checked={rule.enabled} onCheckedChange={onToggle} />
      </div>
    </div>
  );
}

// ============ Routing Rule Form (add/edit mode) ============

interface RoutingRuleFormProps {
  rule?: RoutingRule;
  agents: AgentConfig[];
  existingIds: string[];
  onSubmit: (rule: RoutingRule) => void;
  onCancel: () => void;
}

function RoutingRuleForm({ rule, agents, existingIds, onSubmit, onCancel }: RoutingRuleFormProps) {
  const { t } = useI18n();
  const isEditing = !!rule;
  const [name, setName] = useState(rule?.name || '');
  const [id, setId] = useState(rule?.id || '');
  const [matchType, setMatchType] = useState(
    rule?.match.type
      ? Array.isArray(rule.match.type)
        ? rule.match.type.join(', ')
        : rule.match.type
      : ''
  );
  const [matchPriority, setMatchPriority] = useState(
    rule?.match.priority
      ? Array.isArray(rule.match.priority)
        ? rule.match.priority.join(', ')
        : rule.match.priority
      : ''
  );
  const [matchProject, setMatchProject] = useState(
    rule?.match.project
      ? Array.isArray(rule.match.project)
        ? rule.match.project.join(', ')
        : rule.match.project
      : ''
  );
  const [minSubtasks, setMinSubtasks] = useState(rule?.match.minSubtasks?.toString() || '');
  const [agent, setAgent] = useState(rule?.agent || agents[0]?.type || '');
  const [model, setModel] = useState(rule?.model || '');
  const [fallback, setFallback] = useState(rule?.fallback || '');

  const autoId = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const effectiveId = id || autoId;
  const isDuplicate = !isEditing && existingIds.includes(effectiveId);
  const isValid = name.trim() && effectiveId && agent && !isDuplicate;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    const parseList = (val: string): string | string[] | undefined => {
      if (!val.trim()) return undefined;
      const items = val
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      return items.length === 1 ? items[0] : items.length > 0 ? items : undefined;
    };

    onSubmit({
      id: isEditing ? rule.id : effectiveId,
      name: name.trim(),
      match: {
        type: parseList(matchType),
        priority: parseList(matchPriority) as any,
        project: parseList(matchProject),
        minSubtasks: minSubtasks ? parseInt(minSubtasks, 10) : undefined,
      },
      agent: agent as AgentType,
      model: model.trim() || undefined,
      fallback: (fallback.trim() || undefined) as AgentType | undefined,
      enabled: rule?.enabled ?? true,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 border rounded-lg p-4 bg-muted/30">
      <div className="flex items-center gap-2 text-sm font-medium">
        <Route className="h-4 w-4" />
        {isEditing
          ? t('settings.agents.editRule', { name: rule.name })
          : t('settings.agents.addRoutingRule')}
      </div>

      <div className="grid gap-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-1.5">
            <Label>{t('settings.agents.ruleName')}</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('settings.agents.ruleNamePlaceholder')}
            />
          </div>
          <div className="grid gap-1.5">
            <Label>
              {t('settings.agents.id')}{' '}
              {!isEditing && effectiveId && (
                <span className="text-xs text-muted-foreground ml-1">({effectiveId})</span>
              )}
            </Label>
            <Input
              value={isEditing ? rule.id : id}
              onChange={(e) => setId(e.target.value)}
              placeholder={t('settings.agents.autoFromName')}
              disabled={isEditing}
              className={cn(isDuplicate && 'border-red-500')}
            />
          </div>
        </div>

        {/* Match criteria */}
        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-1.5">
            <Label>
              {t('settings.agents.matchTypes')}{' '}
              <span className="text-xs text-muted-foreground">
                ({t('settings.agents.commaSeparated')})
              </span>
            </Label>
            <Input
              value={matchType}
              onChange={(e) => setMatchType(e.target.value)}
              placeholder={t('settings.agents.matchTypesPlaceholder')}
              className="font-mono text-sm"
            />
          </div>
          <div className="grid gap-1.5">
            <Label>
              {t('settings.agents.matchPriority')}{' '}
              <span className="text-xs text-muted-foreground">
                ({t('settings.agents.priorityOptions')})
              </span>
            </Label>
            <Input
              value={matchPriority}
              onChange={(e) => setMatchPriority(e.target.value)}
              placeholder={t('settings.agents.matchPriorityPlaceholder')}
              className="font-mono text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-1.5">
            <Label>
              {t('settings.agents.matchProject')}{' '}
              <span className="text-xs text-muted-foreground">
                ({t('settings.agents.optional')})
              </span>
            </Label>
            <Input
              value={matchProject}
              onChange={(e) => setMatchProject(e.target.value)}
              placeholder={t('settings.agents.matchProjectPlaceholder')}
              className="font-mono text-sm"
            />
          </div>
          <div className="grid gap-1.5">
            <Label>
              {t('settings.agents.minSubtasks')}{' '}
              <span className="text-xs text-muted-foreground">
                ({t('settings.agents.complexity')})
              </span>
            </Label>
            <Input
              type="number"
              value={minSubtasks}
              onChange={(e) => setMinSubtasks(e.target.value)}
              placeholder={t('settings.agents.minSubtasksPlaceholder')}
              className="font-mono text-sm"
              min="0"
            />
          </div>
        </div>

        {/* Agent selection */}
        <div className="grid grid-cols-3 gap-3">
          <div className="grid gap-1.5">
            <Label>{t('settings.agents.primaryAgent')}</Label>
            <Select value={agent} onValueChange={setAgent}>
              <SelectTrigger className="h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {agents.map((a) => (
                  <SelectItem key={a.type} value={a.type}>
                    {a.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-1.5">
            <Label>
              {t('settings.agents.model')}{' '}
              <span className="text-xs text-muted-foreground">
                ({t('settings.agents.optional')})
              </span>
            </Label>
            <Input
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder={t('settings.agents.modelPlaceholder')}
              className="font-mono text-sm"
            />
          </div>
          <div className="grid gap-1.5">
            <Label>
              {t('settings.agents.fallbackAgent')}{' '}
              <span className="text-xs text-muted-foreground">
                ({t('settings.agents.optional')})
              </span>
            </Label>
            <Select
              value={fallback || '__none__'}
              onValueChange={(v) => setFallback(v === '__none__' ? '' : v)}
            >
              <SelectTrigger className="h-8">
                <SelectValue placeholder={t('settings.agents.none')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">{t('settings.agents.none')}</SelectItem>
                {agents
                  .filter((a) => a.type !== agent)
                  .map((a) => (
                    <SelectItem key={a.type} value={a.type}>
                      {a.name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          <X className="h-3.5 w-3.5 mr-1" /> {t('settings.agents.cancel')}
        </Button>
        <Button type="submit" size="sm" disabled={!isValid}>
          <Check className="h-3.5 w-3.5 mr-1" />{' '}
          {isEditing ? t('settings.agents.saveRule') : t('settings.agents.addRule')}
        </Button>
      </div>
    </form>
  );
}

// ============ Agent Form (add/edit mode) ============

function AgentForm({ agent, existingTypes, onSubmit, onCancel }: AgentFormProps) {
  const { t } = useI18n();
  const isEditing = !!agent;
  const [name, setName] = useState(agent?.name || '');
  const [type, setType] = useState(agent?.type || '');
  const [command, setCommand] = useState(agent?.command || '');
  const [argsStr, setArgsStr] = useState(agent?.args.join(' ') || '');

  const typeSlug =
    type ||
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  const isDuplicate = !isEditing && existingTypes.includes(typeSlug);
  const isValid = name.trim() && command.trim() && !isDuplicate;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    onSubmit({
      type: (isEditing ? agent.type : typeSlug) as AgentType,
      name: name.trim(),
      command: command.trim(),
      args: argsStr
        .trim()
        .split(/\s+/)
        .filter((a) => a),
      enabled: agent?.enabled ?? true,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 border rounded-lg p-4 bg-muted/30">
      <div className="flex items-center gap-2 text-sm font-medium">
        <Bot className="h-4 w-4" />
        {isEditing
          ? t('settings.agents.editAgent', { name: agent.name })
          : t('settings.agents.addAgentForm')}
      </div>

      <div className="grid gap-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="agent-name">{t('settings.agents.displayName')}</Label>
            <Input
              id="agent-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('settings.agents.displayNamePlaceholder')}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="agent-type">
              {t('settings.agents.typeSlug')}
              {!isEditing && typeSlug && (
                <span className="text-xs text-muted-foreground ml-1">({typeSlug})</span>
              )}
            </Label>
            <Input
              id="agent-type"
              value={isEditing ? agent.type : type}
              onChange={(e) => setType(e.target.value)}
              placeholder={t('settings.agents.typeAutoGenerated')}
              disabled={isEditing}
              className={cn(isDuplicate && 'border-red-500')}
            />
            {isDuplicate && (
              <p className="text-xs text-red-500">{t('settings.agents.typeAlreadyExists')}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="agent-command">{t('settings.agents.command')}</Label>
            <Input
              id="agent-command"
              value={command}
              onChange={(e) => setCommand(e.target.value)}
              placeholder={t('settings.agents.commandPlaceholder')}
              className="font-mono text-sm"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="agent-args">{t('settings.agents.arguments')}</Label>
            <Input
              id="agent-args"
              value={argsStr}
              onChange={(e) => setArgsStr(e.target.value)}
              placeholder={t('settings.agents.argumentsPlaceholder')}
              className="font-mono text-sm"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          <X className="h-3.5 w-3.5 mr-1" /> {t('settings.agents.cancel')}
        </Button>
        <Button type="submit" size="sm" disabled={!isValid}>
          <Check className="h-3.5 w-3.5 mr-1" />{' '}
          {isEditing ? t('common.save') : t('settings.agents.addAgentAction')}
        </Button>
      </div>
    </form>
  );
}
