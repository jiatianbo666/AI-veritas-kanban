import { useState, useMemo } from 'react';
import { X, Trash2, Archive, ArrowRight, Inbox } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select';
import { useToast } from '@/hooks/useToast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useBulkActions } from '@/hooks/useBulkActions';
import { useDeleteTask, useBulkUpdate, useBulkArchiveByIds } from '@/hooks/useTasks';
import { useBulkDemote } from '@/hooks/useBacklog';
import { cn } from '@/lib/utils';
import type { Task, TaskStatus } from '@veritas-kanban/shared';
import { useI18n } from '@/contexts/I18nContext';
import { getBoardColumnTitle } from '@/lib/i18n';

const STATUS_BUTTONS: { id: TaskStatus; label: string; color: string; activeColor: string }[] = [
  {
    id: 'todo',
    label: 'Todo',
    color: 'border-slate-400 text-slate-600',
    activeColor: 'bg-slate-500 text-white border-slate-500',
  },
  {
    id: 'in-progress',
    label: 'In Progress',
    color: 'border-blue-400 text-blue-600',
    activeColor: 'bg-blue-500 text-white border-blue-500',
  },
  {
    id: 'blocked',
    label: 'Blocked',
    color: 'border-red-400 text-red-600',
    activeColor: 'bg-red-500 text-white border-red-500',
  },
  {
    id: 'done',
    label: 'Done',
    color: 'border-green-400 text-green-600',
    activeColor: 'bg-green-500 text-white border-green-500',
  },
];

interface BulkActionsBarProps {
  tasks: Task[];
}

export function BulkActionsBar({ tasks }: BulkActionsBarProps) {
  const { selectedIds, isSelecting, toggleSelecting, selectAll, toggleGroup, clearSelection } =
    useBulkActions();
  const { toast } = useToast();
  const { locale, t } = useI18n();

  const bulkUpdate = useBulkUpdate();
  const deleteTask = useDeleteTask();
  const bulkArchiveByIds = useBulkArchiveByIds();
  const bulkDemote = useBulkDemote();

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [moveTarget, setMoveTarget] = useState<TaskStatus | null>(null);

  // Group task IDs by status
  const taskIdsByStatus = useMemo(() => {
    const map: Record<TaskStatus, string[]> = {
      todo: [],
      'in-progress': [],
      blocked: [],
      done: [],
      cancelled: [],
    };
    for (const task of tasks) {
      if (map[task.status]) {
        map[task.status].push(task.id);
      }
    }
    return map;
  }, [tasks]);

  const allTaskIds = useMemo(() => tasks.map((t) => t.id), [tasks]);
  const selectedCount = selectedIds.size;
  const allSelected = selectedCount === allTaskIds.length && allTaskIds.length > 0;
  const statusOptions = useMemo(
    () =>
      STATUS_BUTTONS.map((status) => ({
        ...status,
        label: getBoardColumnTitle(status.id, locale, status.label),
      })),
    [locale]
  );

  const handleSelectAll = () => {
    if (allSelected) {
      clearSelection();
    } else {
      selectAll(allTaskIds);
    }
  };

  /** Check if all tasks of a given status are selected */
  const isStatusFullySelected = (status: TaskStatus): boolean => {
    const ids = taskIdsByStatus[status];
    return ids.length > 0 && ids.every((id) => selectedIds.has(id));
  };

  /** Check if some (but not all) tasks of a given status are selected */
  const isStatusPartiallySelected = (status: TaskStatus): boolean => {
    const ids = taskIdsByStatus[status];
    if (ids.length === 0) return false;
    const someSelected = ids.some((id) => selectedIds.has(id));
    const allSelectedInGroup = ids.every((id) => selectedIds.has(id));
    return someSelected && !allSelectedInGroup;
  };

  const handleMoveToStatus = async () => {
    if (!moveTarget) return;
    setIsProcessing(true);
    try {
      const ids = Array.from(selectedIds);
      // Type assertion since BulkActionsBar only allows the 4 valid statuses
      const result = await bulkUpdate.mutateAsync({
        ids,
        status: moveTarget as 'todo' | 'in-progress' | 'blocked' | 'done',
      });

      if (result.failed.length > 0) {
        toast({
          variant: 'default',
          title: t('board.partialSuccess'),
          description: t('board.movedTasksWithTotal', {
            updated: result.updated.length,
            total: ids.length,
            failed: result.failed.length,
          }),
        });
      } else {
        toast({
          variant: 'default',
          title: t('board.moveSuccess'),
          description: t('board.movedTasks', { count: result.updated.length }),
        });
      }

      clearSelection();
      setMoveTarget(null);
    } catch (error) {
      const err = error as Error & { details?: Array<{ code: string; message: string }> };
      const gateDetail = err.details?.[0];
      toast({
        variant: 'destructive',
        title: gateDetail
          ? `⚠️ ${t('board.enforcement')}: ${gateDetail.code}`
          : t('board.moveFailed'),
        description: gateDetail?.message || t('board.moveFailed'),
        duration: gateDetail ? 10000 : 5000,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleArchiveSelected = async () => {
    setIsProcessing(true);
    const taskIds = Array.from(selectedIds);

    try {
      const result = await bulkArchiveByIds.mutateAsync(taskIds);

      if (result.failed.length > 0 && result.archived.length > 0) {
        toast({
          variant: 'default',
          title: t('board.archivePartial'),
          description: t('board.archivedTasksWithTotal', {
            archived: result.archived.length,
            total: taskIds.length,
            failed: result.failed.length,
          }),
        });
      } else if (result.failed.length > 0) {
        toast({
          variant: 'destructive',
          title: t('board.archiveFailed'),
          description: t('board.archiveFailed'),
        });
      } else {
        toast({
          variant: 'default',
          title: t('board.moveSuccess'),
          description: t('board.archivedTasks', { count: result.archived.length }),
        });
      }

      clearSelection();
    } catch {
      toast({
        variant: 'destructive',
        title: t('board.archiveFailed'),
        description: t('board.archiveFailed'),
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleMoveToBacklog = async () => {
    setIsProcessing(true);
    const taskIds = Array.from(selectedIds);

    try {
      const result = await bulkDemote.mutateAsync(taskIds);

      if (result.failed.length > 0 && result.demoted.length > 0) {
        toast({
          variant: 'default',
          title: t('board.partialSuccess'),
          description: t('board.movedToBacklogWithTotal', {
            demoted: result.demoted.length,
            total: taskIds.length,
            failed: result.failed.length,
          }),
        });
      } else if (result.failed.length > 0) {
        toast({
          variant: 'destructive',
          title: t('board.moveToBacklogFailed'),
          description: t('board.moveToBacklogFailed'),
        });
      } else {
        toast({
          variant: 'default',
          title: t('board.moveSuccess'),
          description: t('board.movedToBacklog', { count: result.demoted.length }),
        });
      }

      clearSelection();
    } catch {
      toast({
        variant: 'destructive',
        title: t('board.moveToBacklogFailed'),
        description: t('board.moveToBacklogFailed'),
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteSelected = async () => {
    setIsProcessing(true);
    try {
      await Promise.all(Array.from(selectedIds).map((id) => deleteTask.mutateAsync(id)));
      clearSelection();
    } finally {
      setIsProcessing(false);
      setShowDeleteConfirm(false);
    }
  };

  if (!isSelecting) {
    return null;
  }

  return (
    <>
      <div
        className="flex items-center justify-between gap-4 mb-4 p-3 rounded-lg bg-muted/50 border"
        role="toolbar"
        aria-label={t('board.bulkActions')}
      >
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleSelecting}
            aria-label={t('board.cancelSelection')}
          >
            <X className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleSelectAll}
            aria-label={t('board.selectAll')}
          >
            {t('board.selectAll')}
          </Button>

          {/* Status filter buttons */}
          <div className="flex items-center gap-1.5 ml-1">
            {statusOptions.map(({ id, label, color, activeColor }) => {
              const count = taskIdsByStatus[id].length;
              if (count === 0) return null;
              const fullySelected = isStatusFullySelected(id);
              const partiallySelected = isStatusPartiallySelected(id);
              return (
                <Button
                  key={id}
                  variant="outline"
                  size="sm"
                  onClick={() => toggleGroup(taskIdsByStatus[id])}
                  className={cn(
                    'text-xs h-7 px-2 border transition-colors',
                    fullySelected ? activeColor : partiallySelected ? `${color} opacity-70` : color
                  )}
                  aria-label={t('board.selectAllTasksInColumn', { title: `${label} (${count})` })}
                  aria-pressed={fullySelected}
                >
                  {label} ({count})
                </Button>
              );
            })}
          </div>

          <span className="text-sm text-muted-foreground ml-1">
            {t('board.selectedCount', { count: selectedCount })}
          </span>
        </div>

        {selectedCount > 0 && (
          <div className="flex items-center gap-2">
            {/* Move to status — two-step: pick target → confirm */}
            <Select
              value={moveTarget ?? ''}
              onValueChange={(value) => setMoveTarget(value as TaskStatus)}
              disabled={isProcessing}
            >
              <SelectTrigger className="w-[140px]">
                <div className="flex items-center gap-1">
                  <ArrowRight className="h-4 w-4" />
                  <span>
                    {moveTarget
                      ? (statusOptions.find((s) => s.id === moveTarget)?.label ??
                        t('board.moveToStatus'))
                      : t('board.moveToStatus')}
                  </span>
                </div>
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map((status) => (
                  <SelectItem key={status.id} value={status.id}>
                    {status.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {moveTarget && (
              <Button
                variant="default"
                size="sm"
                onClick={handleMoveToStatus}
                disabled={isProcessing}
              >
                <ArrowRight className="h-4 w-4 mr-1" />
                {isProcessing ? t('board.processing') : t('board.moveToStatus')}
              </Button>
            )}

            {/* Move to Backlog */}
            <Button
              variant="outline"
              size="sm"
              onClick={handleMoveToBacklog}
              disabled={isProcessing}
            >
              <Inbox className="h-4 w-4 mr-1" />
              {t('board.moveToBacklog')}
            </Button>

            {/* Archive */}
            <Button
              variant="outline"
              size="sm"
              onClick={handleArchiveSelected}
              disabled={isProcessing}
            >
              <Archive className="h-4 w-4 mr-1" />
              {t('common.archive')}
            </Button>

            {/* Delete */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowDeleteConfirm(true)}
              disabled={isProcessing}
              className="text-destructive hover:text-destructive"
            >
              <Trash2 className="h-4 w-4 mr-1" />
              {t('common.delete')}
            </Button>
          </div>
        )}
      </div>

      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('board.deleteTasksTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('board.deleteTasksDescription', { count: selectedCount })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isProcessing}>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteSelected}
              disabled={isProcessing}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isProcessing ? t('board.processing') : t('common.delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
