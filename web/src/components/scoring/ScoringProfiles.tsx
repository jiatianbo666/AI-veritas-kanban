import { useEffect, useMemo, useState } from 'react';
import type {
  CreateScoringProfileInput,
  EvaluationRequest,
  Scorer,
  ScorerType,
  ScoringProfile,
} from '@veritas-kanban/shared';
import { ArrowLeft, Copy, Plus, Save, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/useToast';
import {
  useCreateScoringProfile,
  useDeleteScoringProfile,
  useRunEvaluation,
  useScoringProfiles,
  useUpdateScoringProfile,
} from '@/hooks/useScoring';
import { useI18n } from '@/contexts/I18nContext';
import { ScoreExplorer } from './ScoreExplorer';

interface ScoringProfilesProps {
  onBack: () => void;
}

type ProfileDraft = CreateScoringProfileInput;

const createScorer = (type: ScorerType = 'KeywordContains'): Scorer => {
  const base = {
    id: `scorer-${Math.random().toString(36).slice(2, 8)}`,
    name: 'New scorer',
    description: '',
    weight: 1,
    target: 'output' as const,
  };

  switch (type) {
    case 'RegexMatch':
      return { ...base, type, pattern: '', flags: '', invert: false };
    case 'NumericRange':
      return { ...base, type, valuePath: 'metadata.outputWordCount', min: 1, max: 500 };
    case 'CustomExpression':
      return { ...base, type, expression: 'output.length > 0 ? 1 : 0' };
    case 'KeywordContains':
    default:
      return {
        ...base,
        type: 'KeywordContains',
        keywords: ['verified'],
        matchMode: 'any',
        partialCredit: true,
      };
  }
};

const createEmptyDraft = (): ProfileDraft => ({
  name: '',
  description: '',
  compositeMethod: 'weightedAvg',
  scorers: [createScorer()],
});

const scorerTypeOptions: ScorerType[] = [
  'KeywordContains',
  'RegexMatch',
  'NumericRange',
  'CustomExpression',
];

function compositeMethodLabel(
  method: CreateScoringProfileInput['compositeMethod'],
  t: (key: string) => string
) {
  if (method === 'minimum') return t('scoring.minimum');
  if (method === 'geometricMean') return t('scoring.geometricMean');
  return t('scoring.weightedAverage');
}

export function ScoringProfiles({ onBack }: ScoringProfilesProps) {
  const { t } = useI18n();
  const { toast } = useToast();
  const { data: profiles = [], isLoading } = useScoringProfiles();
  const createProfile = useCreateScoringProfile();
  const updateProfile = useUpdateScoringProfile();
  const deleteProfile = useDeleteScoringProfile();
  const runEvaluation = useRunEvaluation();
  const [activeTab, setActiveTab] = useState('profiles');
  const [selectedProfileId, setSelectedProfileId] = useState<string>('');
  const [draft, setDraft] = useState<ProfileDraft>(createEmptyDraft());
  const [evaluationForm, setEvaluationForm] = useState<EvaluationRequest>({
    profileId: '',
    action: '',
    output: '',
    agent: '',
    taskId: '',
    metadata: {},
  });

  const selectedProfile = useMemo(
    () => profiles.find((profile) => profile.id === selectedProfileId) ?? null,
    [profiles, selectedProfileId]
  );

  useEffect(() => {
    if (profiles.length === 0) return;
    if (!selectedProfileId) {
      const first = profiles[0];
      setSelectedProfileId(first.id);
      setDraft({
        name: first.name,
        description: first.description || '',
        compositeMethod: first.compositeMethod,
        scorers: first.scorers,
      });
      setEvaluationForm((current) => ({ ...current, profileId: first.id }));
    }
  }, [profiles, selectedProfileId]);

  const loadProfileIntoDraft = (profile: ScoringProfile) => {
    setSelectedProfileId(profile.id);
    setDraft({
      name: profile.name,
      description: profile.description || '',
      compositeMethod: profile.compositeMethod,
      scorers: profile.scorers,
    });
    setEvaluationForm((current) => ({ ...current, profileId: profile.id }));
  };

  const handleCreateNew = () => {
    setSelectedProfileId('');
    setDraft(createEmptyDraft());
  };

  const handleDuplicate = (profile: ScoringProfile) => {
    setSelectedProfileId('');
    setDraft({
      name: `${profile.name} Copy`,
      description: profile.description || '',
      compositeMethod: profile.compositeMethod,
      scorers: profile.scorers.map((scorer) => ({ ...scorer, id: `${scorer.id}-copy` })),
    });
    setActiveTab('profiles');
  };

  const updateScorer = (index: number, updater: (scorer: Scorer) => Scorer) => {
    setDraft((current) => ({
      ...current,
      scorers: current.scorers.map((scorer, scorerIndex) =>
        scorerIndex === index ? updater(scorer) : scorer
      ),
    }));
  };

  const handleSave = async () => {
    if (!draft.name.trim()) {
      toast({ title: t('scoring.profileNameRequired'), variant: 'destructive' });
      return;
    }

    try {
      if (selectedProfile && !selectedProfile.builtIn) {
        const updated = await updateProfile.mutateAsync({
          id: selectedProfile.id,
          input: draft,
        });
        setSelectedProfileId(updated.id);
        toast({ title: t('scoring.profileUpdated') });
      } else {
        const created = await createProfile.mutateAsync(draft);
        setSelectedProfileId(created.id);
        setEvaluationForm((current) => ({ ...current, profileId: created.id }));
        toast({ title: t('scoring.profileCreated') });
      }
    } catch (error) {
      toast({
        title: t('scoring.failedToSave'),
        description: error instanceof Error ? error.message : t('common.unknownError'),
        variant: 'destructive',
      });
    }
  };

  const handleDelete = async (profile: ScoringProfile) => {
    try {
      await deleteProfile.mutateAsync(profile.id);
      setSelectedProfileId('');
      setDraft(createEmptyDraft());
      toast({ title: t('scoring.profileDeleted') });
    } catch (error) {
      toast({
        title: t('scoring.failedToDelete'),
        description: error instanceof Error ? error.message : t('common.unknownError'),
        variant: 'destructive',
      });
    }
  };

  const handleEvaluate = async () => {
    if (!evaluationForm.profileId || !evaluationForm.output.trim()) {
      toast({
        title: t('scoring.profileAndOutputRequired'),
        variant: 'destructive',
      });
      return;
    }

    try {
      await runEvaluation.mutateAsync({
        ...evaluationForm,
        agent: evaluationForm.agent || undefined,
        taskId: evaluationForm.taskId || undefined,
      });
      setActiveTab('explorer');
      toast({ title: t('scoring.evaluationRecorded') });
    } catch (error) {
      toast({
        title: t('scoring.evaluationFailed'),
        description: error instanceof Error ? error.message : t('common.unknownError'),
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="flex h-screen flex-col gap-4 bg-background">
      <div className="border-b bg-card px-6 py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              aria-label={t('scoring.backToBoard')}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold">{t('scoring.title')}</h1>
              <p className="text-sm text-muted-foreground">{t('scoring.description')}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleCreateNew}>
              <Plus className="mr-2 h-4 w-4" />
              {t('scoring.newProfile')}
            </Button>
            <Button
              onClick={handleSave}
              disabled={createProfile.isPending || updateProfile.isPending}
            >
              <Save className="mr-2 h-4 w-4" />
              {t('scoring.saveProfile')}
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden px-6 pb-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex h-full flex-col gap-4">
          <TabsList className="w-fit">
            <TabsTrigger value="profiles">{t('scoring.profilesTab')}</TabsTrigger>
            <TabsTrigger value="explorer">{t('scoring.explorerTab')}</TabsTrigger>
          </TabsList>

          <TabsContent value="profiles" className="m-0 flex min-h-0 flex-1 gap-4">
            <div className="flex w-[340px] min-w-[320px] flex-col rounded-lg border bg-card">
              <div className="border-b px-4 py-3">
                <div className="font-semibold">{t('scoring.profilesTitle')}</div>
                <div className="text-sm text-muted-foreground">
                  {t('scoring.profilesDescription')}
                </div>
              </div>
              <ScrollArea className="flex-1">
                <div className="divide-y">
                  {isLoading ? (
                    <div className="p-4 text-sm text-muted-foreground">{t('common.loading')}</div>
                  ) : (
                    profiles.map((profile) => (
                      <button
                        key={profile.id}
                        className={`w-full space-y-2 p-4 text-left transition-colors hover:bg-muted/30 ${
                          selectedProfileId === profile.id ? 'bg-primary/5' : ''
                        }`}
                        onClick={() => loadProfileIntoDraft(profile)}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="font-medium">{profile.name}</div>
                          <div className="flex gap-2">
                            {profile.builtIn && (
                              <Badge variant="secondary">{t('scoring.builtIn')}</Badge>
                            )}
                            <Badge variant="outline">
                              {compositeMethodLabel(profile.compositeMethod, t)}
                            </Badge>
                          </div>
                        </div>
                        {profile.description && (
                          <div className="text-sm text-muted-foreground">{profile.description}</div>
                        )}
                        <div className="text-xs text-muted-foreground">
                          {t('scoring.scorerCount', { count: profile.scorers.length })}
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </ScrollArea>
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-4 overflow-hidden">
              <div className="grid gap-4 xl:grid-cols-[1.4fr_0.9fr]">
                <div className="space-y-4 rounded-lg border bg-card p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold">
                        {selectedProfile ? selectedProfile.name : t('scoring.newScoringProfile')}
                      </h2>
                      <p className="text-sm text-muted-foreground">
                        {t('scoring.defineWeightedScorers')}
                      </p>
                    </div>
                    {selectedProfile && (
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDuplicate(selectedProfile)}
                        >
                          <Copy className="mr-2 h-4 w-4" />
                          {t('scoring.duplicate')}
                        </Button>
                        {!selectedProfile.builtIn && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(selectedProfile)}
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            {t('scoring.delete')}
                          </Button>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="grid gap-4 lg:grid-cols-2">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">{t('scoring.name')}</label>
                      <Input
                        value={draft.name}
                        onChange={(event) =>
                          setDraft((current) => ({ ...current, name: event.target.value }))
                        }
                        disabled={selectedProfile?.builtIn}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">{t('scoring.compositeMethod')}</label>
                      <Select
                        value={draft.compositeMethod}
                        onValueChange={(value) =>
                          setDraft((current) => ({
                            ...current,
                            compositeMethod: value as ProfileDraft['compositeMethod'],
                          }))
                        }
                        disabled={selectedProfile?.builtIn}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="weightedAvg">
                            {t('scoring.weightedAverage')}
                          </SelectItem>
                          <SelectItem value="minimum">{t('scoring.minimum')}</SelectItem>
                          <SelectItem value="geometricMean">
                            {t('scoring.geometricMean')}
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">{t('scoring.descriptionLabel')}</label>
                    <Textarea
                      value={draft.description || ''}
                      onChange={(event) =>
                        setDraft((current) => ({ ...current, description: event.target.value }))
                      }
                      rows={3}
                      disabled={selectedProfile?.builtIn}
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="font-semibold">{t('scoring.scorers')}</h3>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setDraft((current) => ({
                            ...current,
                            scorers: [...current.scorers, createScorer()],
                          }))
                        }
                        disabled={selectedProfile?.builtIn}
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        {t('scoring.addScorer')}
                      </Button>
                    </div>

                    <ScrollArea className="h-[440px] rounded-md border">
                      <div className="space-y-3 p-3">
                        {draft.scorers.map((scorer, index) => (
                          <div
                            key={scorer.id}
                            className="space-y-3 rounded-lg border bg-muted/10 p-3"
                          >
                            <div className="flex items-center justify-between gap-3">
                              <div className="grid flex-1 gap-3 lg:grid-cols-[1fr_180px_120px]">
                                <Input
                                  value={scorer.name}
                                  onChange={(event) =>
                                    updateScorer(index, (current) => ({
                                      ...current,
                                      name: event.target.value,
                                    }))
                                  }
                                  disabled={selectedProfile?.builtIn}
                                />
                                <Select
                                  value={scorer.type}
                                  onValueChange={(value) =>
                                    updateScorer(index, () => ({
                                      ...createScorer(value as ScorerType),
                                      id: scorer.id,
                                      name: scorer.name,
                                      weight: scorer.weight,
                                    }))
                                  }
                                  disabled={selectedProfile?.builtIn}
                                >
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {scorerTypeOptions.map((type) => (
                                      <SelectItem key={type} value={type}>
                                        {t(`scoring.scorerTypes.${type}`)}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                <Input
                                  type="number"
                                  min="0"
                                  step="0.1"
                                  value={String(scorer.weight)}
                                  aria-label={t('scoring.weight')}
                                  onChange={(event) =>
                                    updateScorer(index, (current) => ({
                                      ...current,
                                      weight: Number(event.target.value) || 0,
                                    }))
                                  }
                                  disabled={selectedProfile?.builtIn}
                                />
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() =>
                                  setDraft((current) => ({
                                    ...current,
                                    scorers: current.scorers.filter(
                                      (_, scorerIndex) => scorerIndex !== index
                                    ),
                                  }))
                                }
                                disabled={selectedProfile?.builtIn || draft.scorers.length === 1}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>

                            <div className="grid gap-3 lg:grid-cols-2">
                              <div className="space-y-2">
                                <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                  {t('scoring.target')}
                                </label>
                                <Select
                                  value={scorer.target || 'output'}
                                  onValueChange={(value) =>
                                    updateScorer(index, (current) => ({
                                      ...current,
                                      target: value as Scorer['target'],
                                    }))
                                  }
                                  disabled={selectedProfile?.builtIn}
                                >
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="output">{t('scoring.output')}</SelectItem>
                                    <SelectItem value="action">{t('scoring.action')}</SelectItem>
                                    <SelectItem value="combined">
                                      {t('scoring.combined')}
                                    </SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>

                              {'keywords' in scorer && (
                                <div className="space-y-2">
                                  <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                    {t('scoring.keywords')}
                                  </label>
                                  <Input
                                    value={scorer.keywords.join(', ')}
                                    onChange={(event) =>
                                      updateScorer(index, (current) => ({
                                        ...current,
                                        keywords: event.target.value
                                          .split(',')
                                          .map((keyword) => keyword.trim())
                                          .filter(Boolean),
                                      }))
                                    }
                                    disabled={selectedProfile?.builtIn}
                                  />
                                </div>
                              )}

                              {'pattern' in scorer && (
                                <>
                                  <div className="space-y-2">
                                    <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                      {t('scoring.regexPattern')}
                                    </label>
                                    <Input
                                      value={scorer.pattern}
                                      onChange={(event) =>
                                        updateScorer(index, (current) => ({
                                          ...current,
                                          pattern: event.target.value,
                                        }))
                                      }
                                      disabled={selectedProfile?.builtIn}
                                    />
                                  </div>
                                  <div className="space-y-2">
                                    <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                      {t('scoring.flags')}
                                    </label>
                                    <Input
                                      value={scorer.flags || ''}
                                      onChange={(event) =>
                                        updateScorer(index, (current) => ({
                                          ...current,
                                          flags: event.target.value,
                                        }))
                                      }
                                      disabled={selectedProfile?.builtIn}
                                    />
                                  </div>
                                </>
                              )}

                              {'valuePath' in scorer && (
                                <>
                                  <div className="space-y-2">
                                    <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                      {t('scoring.valuePath')}
                                    </label>
                                    <Input
                                      value={scorer.valuePath}
                                      onChange={(event) =>
                                        updateScorer(index, (current) => ({
                                          ...current,
                                          valuePath: event.target.value,
                                        }))
                                      }
                                      disabled={selectedProfile?.builtIn}
                                    />
                                  </div>
                                  <div className="grid gap-3 sm:grid-cols-2">
                                    <Input
                                      type="number"
                                      placeholder={t('scoring.min')}
                                      value={scorer.min ?? ''}
                                      onChange={(event) =>
                                        updateScorer(index, (current) => ({
                                          ...current,
                                          min:
                                            event.target.value === ''
                                              ? undefined
                                              : Number(event.target.value),
                                        }))
                                      }
                                      disabled={selectedProfile?.builtIn}
                                    />
                                    <Input
                                      type="number"
                                      placeholder={t('scoring.max')}
                                      value={scorer.max ?? ''}
                                      onChange={(event) =>
                                        updateScorer(index, (current) => ({
                                          ...current,
                                          max:
                                            event.target.value === ''
                                              ? undefined
                                              : Number(event.target.value),
                                        }))
                                      }
                                      disabled={selectedProfile?.builtIn}
                                    />
                                  </div>
                                </>
                              )}

                              {'expression' in scorer && (
                                <div className="space-y-2 lg:col-span-2">
                                  <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                    {t('scoring.expression')}
                                  </label>
                                  <Textarea
                                    rows={3}
                                    value={scorer.expression}
                                    onChange={(event) =>
                                      updateScorer(index, (current) => ({
                                        ...current,
                                        expression: event.target.value,
                                      }))
                                    }
                                    disabled={selectedProfile?.builtIn}
                                  />
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>
                </div>

                <div className="space-y-4 rounded-lg border bg-card p-4">
                  <div>
                    <h2 className="text-lg font-semibold">{t('scoring.runEvaluation')}</h2>
                    <p className="text-sm text-muted-foreground">
                      {t('scoring.runEvaluationDescription')}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <Select
                      value={evaluationForm.profileId}
                      onValueChange={(value) =>
                        setEvaluationForm((current) => ({ ...current, profileId: value }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder={t('scoring.selectProfile')} />
                      </SelectTrigger>
                      <SelectContent>
                        {profiles.map((profile) => (
                          <SelectItem key={profile.id} value={profile.id}>
                            {profile.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Input
                      placeholder={t('scoring.agentOptionalPlaceholder')}
                      value={evaluationForm.agent || ''}
                      onChange={(event) =>
                        setEvaluationForm((current) => ({ ...current, agent: event.target.value }))
                      }
                    />

                    <Input
                      placeholder={t('scoring.taskOptionalPlaceholder')}
                      value={evaluationForm.taskId || ''}
                      onChange={(event) =>
                        setEvaluationForm((current) => ({ ...current, taskId: event.target.value }))
                      }
                    />

                    <Textarea
                      rows={4}
                      placeholder={t('scoring.actionText')}
                      value={evaluationForm.action || ''}
                      onChange={(event) =>
                        setEvaluationForm((current) => ({ ...current, action: event.target.value }))
                      }
                    />

                    <Textarea
                      rows={10}
                      placeholder={t('scoring.agentOutput')}
                      value={evaluationForm.output}
                      onChange={(event) =>
                        setEvaluationForm((current) => ({ ...current, output: event.target.value }))
                      }
                    />

                    <Button onClick={handleEvaluate} disabled={runEvaluation.isPending}>
                      {t('scoring.scoreOutput')}
                    </Button>
                  </div>

                  {runEvaluation.data && (
                    <div className="space-y-3 rounded-lg border bg-muted/20 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div className="font-medium">{t('scoring.latestEvaluation')}</div>
                        <Badge>{Math.round(runEvaluation.data.compositeScore * 100)}%</Badge>
                      </div>
                      {runEvaluation.data.scores.map((score) => (
                        <div key={score.scorerId} className="space-y-1">
                          <div className="flex items-center justify-between gap-3 text-sm">
                            <span>{score.scorerName}</span>
                            <span className="text-muted-foreground">
                              {Math.round(score.score * 100)}%
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-muted">
                            <div
                              className="h-2 rounded-full bg-primary"
                              style={{ width: `${Math.round(score.score * 100)}%` }}
                            />
                          </div>
                          <div className="text-xs text-muted-foreground">{score.explanation}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="explorer" className="m-0 min-h-0 flex-1 overflow-auto">
            <ScoreExplorer profiles={profiles} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
