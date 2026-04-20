/**
 * DelegationTab — Approval Delegation (Vacation Mode) Settings
 */

import { useState } from 'react';
import { API_BASE } from '@/lib/config';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/useToast';
import { useI18n } from '@/contexts/I18nContext';
import { Plane, ShieldCheck, AlertCircle, Clock, CheckCircle2 } from 'lucide-react';
import type { DelegationSettings } from '@veritas-kanban/shared';

interface DelegationResponse {
  delegation: DelegationSettings | null;
}

function formatDateTime(isoString: string, locale: string): string {
  const date = new Date(isoString);
  return date.toLocaleString(locale === 'zh-CN' ? 'zh-CN' : 'en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

function addHours(date: Date, hours: number): Date {
  const result = new Date(date);
  result.setHours(result.getHours() + hours);
  return result;
}

export function DelegationTab() {
  const { toast } = useToast();
  const { t, locale } = useI18n();
  const queryClient = useQueryClient();

  // Local form state
  const [delegateAgent, setDelegateAgent] = useState('veritas');
  const [durationHours, setDurationHours] = useState(24);
  const [scopeType, setScopeType] = useState<'all' | 'project' | 'priority'>('all');
  const [excludeCritical, setExcludeCritical] = useState(true);

  // Fetch current delegation
  const { data, isLoading } = useQuery<DelegationResponse>({
    queryKey: ['delegation'],
    queryFn: async () => {
      const res = await fetch(`${API_BASE}/delegation`);
      if (!res.ok) throw new Error(t('settings.delegation.loading'));
      return res.json();
    },
  });

  const delegation = data?.delegation;

  // Set delegation mutation
  const setDelegationMutation = useMutation({
    mutationFn: async (params: {
      delegateAgent: string;
      expires: string;
      scope: { type: 'all' | 'project' | 'priority' };
      excludePriorities?: string[];
      createdBy: string;
    }) => {
      const res = await fetch(`${API_BASE}/delegation`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to set delegation');
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['delegation'] });
      toast({
        title: t('settings.delegation.enabledToast'),
        description: t('settings.delegation.enabledToastDescription', { agent: delegateAgent }),
      });
    },
    onError: (error: Error) => {
      toast({
        title: t('settings.delegation.enableFailed'),
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  // Revoke delegation mutation
  const revokeDelegationMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`${API_BASE}/delegation`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to revoke delegation');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['delegation'] });
      toast({
        title: t('settings.delegation.revokedToast'),
        description: t('settings.delegation.revokedToastDescription'),
      });
    },
    onError: (error: Error) => {
      toast({
        title: t('settings.delegation.revokeFailed'),
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const handleEnableDelegation = () => {
    const expires = addHours(new Date(), durationHours).toISOString();
    const excludePriorities = excludeCritical ? ['critical'] : undefined;

    setDelegationMutation.mutate({
      delegateAgent,
      expires,
      scope: { type: scopeType },
      excludePriorities,
      createdBy: 'human', // Could be dynamic based on auth
    });
  };

  const handleRevokeDelegation = () => {
    revokeDelegationMutation.mutate();
  };

  if (isLoading) {
    return <div className="text-sm text-muted-foreground">{t('settings.delegation.loading')}</div>;
  }

  const isActive = delegation?.enabled;
  const hasExpired = delegation && new Date(delegation.expires) < new Date();

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium flex items-center gap-2">
          <Plane className="h-5 w-5 text-blue-500" />
          {t('settings.delegation.title')}
        </h3>
        <p className="text-sm text-muted-foreground mt-1">{t('settings.delegation.description')}</p>
      </div>

      {/* Active Delegation Banner */}
      {isActive && !hasExpired && delegation && (
        <div className="border-2 border-blue-500 bg-blue-50 dark:bg-blue-950 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <span className="font-semibold text-base">{t('settings.delegation.active')}</span>
            </div>
            <span className="px-2 py-1 text-xs rounded-full bg-blue-100 dark:bg-blue-900">
              {t('settings.delegation.activeBadge')}
            </span>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <span className="font-medium">{t('settings.delegation.delegateAgent')}:</span>
              <span className="px-2 py-0.5 text-xs rounded bg-gray-200 dark:bg-gray-800">
                {delegation.delegateAgent}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4" />
              <span>
                {t('settings.delegation.expires', {
                  value: formatDateTime(delegation.expires, locale),
                })}
              </span>
            </div>
            {delegation.excludePriorities && delegation.excludePriorities.length > 0 && (
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                <span>
                  {t('settings.delegation.excludes', {
                    value: `${delegation.excludePriorities.join(', ')} priority`,
                  })}
                </span>
              </div>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={handleRevokeDelegation}
              disabled={revokeDelegationMutation.isPending}
              className="mt-3"
            >
              {t('settings.delegation.revoke')}
            </Button>
          </div>
        </div>
      )}

      {/* Expired Notice */}
      {delegation && hasExpired && (
        <div className="border-2 border-yellow-500 bg-yellow-50 dark:bg-yellow-950 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
            <span className="font-semibold text-base">{t('settings.delegation.expired')}</span>
          </div>
          <p className="text-sm">
            {t('settings.delegation.expiredDescription', {
              value: formatDateTime(delegation.expires, locale),
            })}
          </p>
        </div>
      )}

      <hr className="border-t border-gray-200 dark:border-gray-700" />

      {/* Setup Form */}
      <div className="border border-gray-200 dark:border-gray-800 rounded-lg p-4">
        <div className="mb-3">
          <h4 className="font-semibold text-base">{t('settings.delegation.setUp')}</h4>
          <p className="text-sm text-muted-foreground">
            {t('settings.delegation.setUpDescription')}
          </p>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="delegate-agent">{t('settings.delegation.delegateAgentLabel')}</Label>
            <Select value={delegateAgent} onValueChange={setDelegateAgent}>
              <SelectTrigger id="delegate-agent">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="veritas">VERITAS</SelectItem>
                <SelectItem value="claude-code">Claude Code</SelectItem>
                <SelectItem value="amp">Amp</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {t('settings.delegation.delegateAgentDescription')}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="duration">{t('settings.delegation.duration')}</Label>
            <Select
              value={durationHours.toString()}
              onValueChange={(v) => setDurationHours(parseInt(v, 10))}
            >
              <SelectTrigger id="duration">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">{t('settings.delegation.durationOptions.hour1')}</SelectItem>
                <SelectItem value="4">{t('settings.delegation.durationOptions.hour4')}</SelectItem>
                <SelectItem value="8">{t('settings.delegation.durationOptions.hour8')}</SelectItem>
                <SelectItem value="12">
                  {t('settings.delegation.durationOptions.hour12')}
                </SelectItem>
                <SelectItem value="24">
                  {t('settings.delegation.durationOptions.hour24')}
                </SelectItem>
                <SelectItem value="48">
                  {t('settings.delegation.durationOptions.hour48')}
                </SelectItem>
                <SelectItem value="72">
                  {t('settings.delegation.durationOptions.hour72')}
                </SelectItem>
                <SelectItem value="168">
                  {t('settings.delegation.durationOptions.week1')}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="scope">{t('settings.delegation.scope')}</Label>
            <Select value={scopeType} onValueChange={(v: any) => setScopeType(v)}>
              <SelectTrigger id="scope">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('settings.delegation.scopeOptions.all')}</SelectItem>
                <SelectItem value="project">
                  {t('settings.delegation.scopeOptions.project')}
                </SelectItem>
                <SelectItem value="priority">
                  {t('settings.delegation.scopeOptions.priority')}
                </SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              {t('settings.delegation.scopeDescription')}
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Switch
                id="exclude-critical"
                checked={excludeCritical}
                onCheckedChange={setExcludeCritical}
              />
              <Label htmlFor="exclude-critical">{t('settings.delegation.excludeCritical')}</Label>
            </div>
            <p className="text-xs text-muted-foreground">
              {t('settings.delegation.excludeCriticalDescription')}
            </p>
          </div>

          <Button
            onClick={handleEnableDelegation}
            disabled={setDelegationMutation.isPending || (isActive && !hasExpired)}
            className="w-full"
          >
            {isActive && !hasExpired ? (
              <>
                <CheckCircle2 className="mr-2 h-4 w-4" />
                {t('settings.delegation.activeButton')}
              </>
            ) : (
              <>
                <Plane className="mr-2 h-4 w-4" />
                {t('settings.delegation.enable')}
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Info Card */}
      <div className="border border-gray-200 dark:border-gray-800 rounded-lg p-4">
        <h4 className="font-semibold text-sm mb-2">{t('settings.delegation.howItWorks')}</h4>
        <div className="space-y-2 text-sm text-muted-foreground">
          <p>• {t('settings.delegation.bullets.one')}</p>
          <p>• {t('settings.delegation.bullets.two')}</p>
          <p>• {t('settings.delegation.bullets.three')}</p>
          <p>• {t('settings.delegation.bullets.four')}</p>
        </div>
      </div>
    </div>
  );
}
