import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Download } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { MetricsPeriod } from '@/hooks/useMetrics';
import type { ProjectConfig } from '@veritas-kanban/shared';
import { useI18n } from '@/contexts/I18nContext';

interface DashboardFilterBarProps {
  period: MetricsPeriod;
  onPeriodChange: (period: MetricsPeriod, from?: string, to?: string) => void;
  project?: string;
  onProjectChange: (project?: string) => void;
  projects: ProjectConfig[];
  onExportClick: () => void;
}

type PresetPeriod = Exclude<MetricsPeriod, 'custom'>;

export function DashboardFilterBar({
  period,
  onPeriodChange,
  project,
  onProjectChange,
  projects,
  onExportClick,
}: DashboardFilterBarProps) {
  const { t } = useI18n();
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const periodPresets: { value: PresetPeriod; label: string }[] = [
    { value: 'today', label: t('dashboard.filterBar.today') },
    { value: '3d', label: t('dashboard.filterBar.day3') },
    { value: '7d', label: t('dashboard.filterBar.week1') },
    { value: '30d', label: t('dashboard.filterBar.month1') },
    { value: 'wtd', label: t('dashboard.filterBar.wtd') },
    { value: 'mtd', label: t('dashboard.filterBar.mtd') },
    { value: 'ytd', label: t('dashboard.filterBar.ytd') },
    { value: 'all', label: t('dashboard.filterBar.all') },
  ];

  const handlePresetClick = (preset: PresetPeriod) => {
    onPeriodChange(preset);
  };

  const handleCustomApply = () => {
    if (customFrom && customTo) {
      const fromISO = new Date(customFrom + 'T00:00:00').toISOString();
      const toISO = new Date(customTo + 'T23:59:59').toISOString();
      onPeriodChange('custom', fromISO, toISO);
    }
  };

  const isPresetActive = (preset: PresetPeriod) => period === preset;
  const isCustomActive = period === 'custom';

  return (
    <div className="flex items-center gap-3 border-b pb-4 w-full">
      {/* Left: Preset Pills */}
      <div className="flex items-center gap-1.5 shrink-0">
        {periodPresets.map((preset) => (
          <Button
            key={preset.value}
            variant={isPresetActive(preset.value) ? 'default' : 'ghost'}
            size="sm"
            className={cn(
              'h-8 px-3 text-xs font-medium transition-all',
              isPresetActive(preset.value) && 'shadow-sm'
            )}
            onClick={() => handlePresetClick(preset.value)}
          >
            {preset.label}
          </Button>
        ))}
      </div>

      {/* Right: Project + Custom Range + Export */}
      <div className="flex items-center gap-3 ml-auto shrink-0">
        {/* Project Selector */}
        <Select
          value={project || 'all'}
          onValueChange={(v) => onProjectChange(v === 'all' ? undefined : v)}
        >
          <SelectTrigger className="w-[160px] h-8 text-xs">
            <SelectValue placeholder={t('dashboard.filterBar.allProjects')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('dashboard.filterBar.allProjects')}</SelectItem>
            {projects.map((p) => (
              <SelectItem key={p.id} value={p.id}>
                {p.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Custom Date Range */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground whitespace-nowrap">
            {t('dashboard.filterBar.custom')}
          </span>
          <input
            type="date"
            value={customFrom}
            onChange={(e) => setCustomFrom(e.target.value)}
            className={cn(
              'h-8 px-2 text-xs rounded-md border border-input bg-background',
              'focus:outline-none focus:ring-2 focus:ring-ring',
              'disabled:cursor-not-allowed disabled:opacity-50'
            )}
            max={customTo || undefined}
          />
          <span className="text-xs text-muted-foreground">→</span>
          <input
            type="date"
            value={customTo}
            onChange={(e) => setCustomTo(e.target.value)}
            className={cn(
              'h-8 px-2 text-xs rounded-md border border-input bg-background',
              'focus:outline-none focus:ring-2 focus:ring-ring',
              'disabled:cursor-not-allowed disabled:opacity-50'
            )}
            min={customFrom || undefined}
          />
          <Button
            size="sm"
            variant={isCustomActive ? 'default' : 'outline'}
            className="h-8 px-3 text-xs"
            onClick={handleCustomApply}
            disabled={!customFrom || !customTo}
          >
            {t('dashboard.filterBar.apply')}
          </Button>
        </div>

        {/* Export Button */}
        <Button variant="outline" size="sm" className="h-8 px-3 text-xs" onClick={onExportClick}>
          <Download className="h-3 w-3 mr-1.5" />
          {t('dashboard.filterBar.export')}
        </Button>
      </div>
    </div>
  );
}
