import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
import {
  useConfig,
  useAddRepo,
  useRemoveRepo,
  useValidateRepoPath,
  useSetDefaultAgent,
} from '@/hooks/useConfig';
import { useFeatureSettings, useDebouncedFeatureUpdate } from '@/hooks/useFeatureSettings';
import {
  Plus,
  Trash2,
  Check,
  X,
  Loader2,
  FolderGit2,
  Bot,
  Star,
  Moon,
  Sun,
  User,
} from 'lucide-react';
import type { RepoConfig, AgentConfig } from '@veritas-kanban/shared';
import { DEFAULT_FEATURE_SETTINGS } from '@veritas-kanban/shared';
import { cn } from '@/lib/utils';
import { useTheme } from '@/hooks/useTheme';
import { useI18n } from '@/contexts/I18nContext';

export function GeneralTab() {
  const { data: config, isLoading } = useConfig();
  const [showAddForm, setShowAddForm] = useState(false);
  const { theme, setTheme } = useTheme();
  const { t } = useI18n();
  const { settings } = useFeatureSettings();
  const { debouncedUpdate } = useDebouncedFeatureUpdate();
  const [localDisplayName, setLocalDisplayName] = useState(
    settings.general?.humanDisplayName ?? DEFAULT_FEATURE_SETTINGS.general.humanDisplayName
  );

  return (
    <div className="space-y-6">
      {/* Appearance */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium">{t('settings.general.appearance')}</h3>
        <div className="flex items-center justify-between py-2 px-3 rounded-md border bg-card">
          <div className="flex items-center gap-3">
            {theme === 'dark' ? (
              <Moon className="h-4 w-4 text-muted-foreground" />
            ) : (
              <Sun className="h-4 w-4 text-muted-foreground" />
            )}
            <div>
              <div className="font-medium text-sm">{t('settings.general.darkMode')}</div>
              <div className="text-xs text-muted-foreground">
                {theme === 'dark'
                  ? t('settings.general.darkThemeActive')
                  : t('settings.general.lightThemeActive')}
              </div>
            </div>
          </div>
          <Switch
            checked={theme === 'dark'}
            onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
            aria-label={t('settings.general.toggleDarkMode')}
          />
        </div>
      </div>

      {/* User Preferences */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium">{t('settings.general.userPreferences')}</h3>
        <div className="rounded-md border p-4 bg-card space-y-3">
          <div className="grid gap-2">
            <Label htmlFor="human-display-name" className="flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              {t('settings.general.displayName')}
            </Label>
            <Input
              id="human-display-name"
              value={localDisplayName}
              onChange={(e) => setLocalDisplayName(e.target.value)}
              onBlur={() =>
                debouncedUpdate({ general: { humanDisplayName: localDisplayName || 'Human' } })
              }
              placeholder={t('settings.general.displayNamePlaceholder')}
              className="max-w-xs"
            />
            <p className="text-xs text-muted-foreground">
              {t('settings.general.displayNameHelp', { name: localDisplayName })}
            </p>
          </div>
        </div>
      </div>

      {/* Repositories */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium">{t('settings.general.gitRepositories')}</h3>
          {!showAddForm && (
            <Button variant="outline" size="sm" onClick={() => setShowAddForm(true)}>
              <Plus className="h-4 w-4 mr-1" /> {t('settings.general.addRepo')}
            </Button>
          )}
        </div>
        {showAddForm && <AddRepoForm onClose={() => setShowAddForm(false)} />}
        {isLoading ? (
          <div className="text-sm text-muted-foreground">{t('settings.general.loading')}</div>
        ) : config?.repos.length === 0 ? (
          <div className="text-sm text-muted-foreground py-4 text-center border rounded-md border-dashed">
            {t('settings.general.noRepositories')}
          </div>
        ) : (
          <div className="space-y-2">
            {config?.repos.map((repo) => (
              <RepoItem key={repo.name} repo={repo} />
            ))}
          </div>
        )}
      </div>

      {/* Default Agent */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium">{t('settings.general.defaultAgent')}</h3>
        {isLoading ? (
          <div className="text-sm text-muted-foreground">{t('settings.general.loading')}</div>
        ) : (
          <div className="space-y-2">
            {config?.agents
              .filter((a) => a.enabled)
              .map((agent) => (
                <AgentDefaultItem
                  key={agent.type}
                  agent={agent}
                  isDefault={config.defaultAgent === agent.type}
                />
              ))}
          </div>
        )}
      </div>
    </div>
  );
}

function AgentDefaultItem({ agent, isDefault }: { agent: AgentConfig; isDefault: boolean }) {
  const setDefaultAgent = useSetDefaultAgent();
  const { t } = useI18n();
  return (
    <div className="flex items-center justify-between py-2 px-3 rounded-md border bg-card">
      <div className="flex items-center gap-3">
        <Bot className="h-4 w-4 text-muted-foreground" />
        <span className="font-medium">{agent.name}</span>
      </div>
      <Button
        variant={isDefault ? 'default' : 'ghost'}
        size="sm"
        className="h-7"
        onClick={() => setDefaultAgent.mutate(agent.type)}
        disabled={isDefault}
      >
        <Star className={cn('h-3 w-3 mr-1', isDefault && 'fill-current')} />
        {isDefault ? t('settings.general.default') : t('settings.general.setDefault')}
      </Button>
    </div>
  );
}

function AddRepoForm({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('');
  const [path, setPath] = useState('');
  const [defaultBranch, setDefaultBranch] = useState('main');
  const [branches, setBranches] = useState<string[]>([]);
  const [pathValid, setPathValid] = useState<boolean | null>(null);
  const addRepo = useAddRepo();
  const validatePath = useValidateRepoPath();
  const { t } = useI18n();

  const handleValidatePath = async () => {
    if (!path) return;
    try {
      const result = await validatePath.mutateAsync(path);
      setPathValid(result.valid);
      setBranches(result.branches);
      if (result.branches.includes('main')) setDefaultBranch('main');
      else if (result.branches.includes('master')) setDefaultBranch('master');
      else if (result.branches.length > 0) setDefaultBranch(result.branches[0]);
    } catch (err) {
      console.error('[Settings] Repo path validation failed:', err);
      setPathValid(false);
      setBranches([]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !path || !pathValid) return;
    await addRepo.mutateAsync({ name, path, defaultBranch });
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 border rounded-lg p-4 bg-muted/30">
      <div className="flex items-center gap-2 text-sm font-medium">
        <FolderGit2 className="h-4 w-4" /> {t('settings.general.addRepository')}
      </div>
      <div className="grid gap-3">
        <div className="grid gap-2">
          <Label htmlFor="repo-name">{t('settings.general.name')}</Label>
          <Input
            id="repo-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('settings.general.repoNamePlaceholder')}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="repo-path">{t('settings.general.path')}</Label>
          <div className="flex gap-2">
            <Input
              id="repo-path"
              value={path}
              onChange={(e) => {
                setPath(e.target.value);
                setPathValid(null);
                setBranches([]);
              }}
              placeholder={t('settings.general.repoPathPlaceholder')}
              className={cn(
                pathValid === true && 'border-green-500',
                pathValid === false && 'border-red-500'
              )}
            />
            <Button
              type="button"
              variant="outline"
              onClick={handleValidatePath}
              disabled={!path || validatePath.isPending}
            >
              {validatePath.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : pathValid === true ? (
                <Check className="h-4 w-4 text-green-500" />
              ) : pathValid === false ? (
                <X className="h-4 w-4 text-red-500" />
              ) : (
                t('settings.general.validate')
              )}
            </Button>
          </div>
          {pathValid === false && (
            <p className="text-xs text-red-500">
              {validatePath.error?.message || t('settings.general.invalidPath')}
            </p>
          )}
        </div>
        {branches.length > 0 && (
          <div className="grid gap-2">
            <Label htmlFor="default-branch">{t('settings.general.defaultBranch')}</Label>
            <Select value={defaultBranch} onValueChange={setDefaultBranch}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {branches.map((branch) => (
                  <SelectItem key={branch} value={branch}>
                    {branch}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onClose}>
          {t('common.cancel')}
        </Button>
        <Button type="submit" disabled={!name || !path || !pathValid || addRepo.isPending}>
          {addRepo.isPending
            ? t('settings.general.adding')
            : t('settings.general.addRepositoryAction')}
        </Button>
      </div>
    </form>
  );
}

function RepoItem({ repo }: { repo: RepoConfig }) {
  const removeRepo = useRemoveRepo();
  const { t } = useI18n();
  return (
    <div className="flex items-center justify-between py-2 px-3 rounded-md border bg-card">
      <div className="flex items-center gap-3">
        <FolderGit2 className="h-4 w-4 text-muted-foreground" />
        <div>
          <div className="font-medium">{repo.name}</div>
          <div className="text-xs text-muted-foreground">{repo.path}</div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs bg-muted px-2 py-0.5 rounded">{repo.defaultBranch}</span>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{t('settings.general.removeRepositoryTitle')}</AlertDialogTitle>
              <AlertDialogDescription>
                {t('settings.general.removeRepositoryDescription', { name: repo.name })}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => removeRepo.mutate(repo.name)}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {t('settings.general.removeAction')}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
