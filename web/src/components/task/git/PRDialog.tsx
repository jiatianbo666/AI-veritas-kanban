import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useCreatePR } from '@/hooks/useGitHub';
import { Loader2, GitPullRequest } from 'lucide-react';
import type { Task } from '@veritas-kanban/shared';
import { useI18n } from '@/contexts/I18nContext';

interface PRDialogProps {
  task: Task;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PRDialog({ task, open, onOpenChange }: PRDialogProps) {
  const [prTitle, setPrTitle] = useState(task.title);
  const [prBody, setPrBody] = useState(task.description || '');
  const [prDraft, setPrDraft] = useState(false);

  const createPR = useCreatePR();
  const { t } = useI18n();

  const handleCreatePR = async () => {
    try {
      const result = await createPR.mutateAsync({
        taskId: task.id,
        title: prTitle,
        body: prBody,
        draft: prDraft,
      });
      onOpenChange(false);
      // Open the new PR in browser
      window.open(result.url, '_blank', 'noopener,noreferrer');
    } catch {
      // Intentionally silent: error is handled by the mutation's onError callback
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{t('task.prDialog.title')}</DialogTitle>
          <DialogDescription>
            {t('task.prDialog.description', {
              branch: task.git?.branch ?? '',
              baseBranch: task.git?.baseBranch ?? '',
            })}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="pr-title">{t('task.prDialog.titleLabel')}</Label>
            <Input
              id="pr-title"
              value={prTitle}
              onChange={(e) => setPrTitle(e.target.value)}
              placeholder={t('task.prDialog.titlePlaceholder')}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="pr-body">{t('task.prDialog.descriptionLabel')}</Label>
            <Textarea
              id="pr-body"
              value={prBody}
              onChange={(e) => setPrBody(e.target.value)}
              placeholder={t('task.prDialog.descriptionPlaceholder')}
              rows={5}
            />
          </div>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="pr-draft"
              checked={prDraft}
              onCheckedChange={(checked) => setPrDraft(checked === true)}
            />
            <Label htmlFor="pr-draft" className="text-sm font-normal">
              {t('task.prDialog.draft')}
            </Label>
          </div>
          {createPR.error && (
            <p className="text-sm text-red-500">{(createPR.error as Error).message}</p>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t('common.cancel')}
          </Button>
          <Button onClick={handleCreatePR} disabled={createPR.isPending || !prTitle}>
            {createPR.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                {t('task.prDialog.creating')}
              </>
            ) : (
              <>
                <GitPullRequest className="h-4 w-4 mr-2" />
                {t('common.create')}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
