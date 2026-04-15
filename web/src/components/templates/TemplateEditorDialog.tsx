import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useCreateTemplate, useUpdateTemplate, type TaskTemplate } from '@/hooks/useTemplates';
import { useTaskTypesManager, getTypeIcon } from '@/hooks/useTaskTypes';
import { useToast } from '@/hooks/useToast';
import { TEMPLATE_CATEGORIES, getCategoryIcon } from '@/lib/template-categories';
import type { TaskPriority, AgentType } from '@veritas-kanban/shared';
import { Loader2 } from 'lucide-react';
import { useI18n } from '@/contexts/I18nContext';

interface TemplateEditorDialogProps {
  template: TaskTemplate | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TemplateEditorDialog({ template, open, onOpenChange }: TemplateEditorDialogProps) {
  const { t } = useI18n();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>('');
  const [type, setType] = useState<string>('');
  const [priority, setPriority] = useState<TaskPriority | ''>('');
  const [project, setProject] = useState('');
  const [agent, setAgent] = useState<AgentType | ''>('');
  const [descriptionTemplate, setDescriptionTemplate] = useState('');

  const { toast } = useToast();
  const { items: taskTypes } = useTaskTypesManager();
  const createTemplate = useCreateTemplate();
  const updateTemplate = useUpdateTemplate();
  const isLoading = createTemplate.isPending || updateTemplate.isPending;

  // Populate form when editing
  useEffect(() => {
    if (template) {
      setName(template.name);
      setDescription(template.description || '');
      setCategory(template.category || '');
      setType(template.taskDefaults?.type || '');
      setPriority((template.taskDefaults?.priority as TaskPriority) || '');
      setProject(template.taskDefaults?.project || '');
      setAgent((template.taskDefaults?.agent as AgentType) || '');
      setDescriptionTemplate(template.taskDefaults?.descriptionTemplate || '');
    } else {
      resetForm();
    }
  }, [template, open]);

  const resetForm = () => {
    setName('');
    setDescription('');
    setCategory('');
    setType('');
    setPriority('');
    setProject('');
    setAgent('');
    setDescriptionTemplate('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast({
        title: t('templates.validationError'),
        description: t('templates.templateNameRequired'),
        variant: 'destructive',
      });
      return;
    }

    try {
      const input = {
        name: name.trim(),
        description: description.trim() || undefined,
        category: category || undefined,
        taskDefaults: {
          type: type || undefined,
          priority: priority || undefined,
          project: project.trim() || undefined,
          agent: agent || undefined,
          descriptionTemplate: descriptionTemplate.trim() || undefined,
        },
      };

      if (template) {
        await updateTemplate.mutateAsync({ id: template.id, input });
        toast({
          title: t('templates.saveSuccess'),
          description: t('templates.templateUpdated', { name }),
        });
      } else {
        await createTemplate.mutateAsync(input);
        toast({
          title: t('templates.saveSuccess'),
          description: t('templates.templateCreated', { name }),
        });
      }

      resetForm();
      onOpenChange(false);
    } catch (err) {
      toast({
        title: t('common.error'),
        description: err instanceof Error ? err.message : t('templates.saveFailed'),
        variant: 'destructive',
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {template ? t('templates.dialogEditTitle') : t('templates.dialogCreateTitle')}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="basic">{t('templates.basicInfo')}</TabsTrigger>
              <TabsTrigger value="defaults">{t('templates.taskDefaults')}</TabsTrigger>
            </TabsList>

            {/* Basic Info Tab */}
            <TabsContent value="basic" className="space-y-4 mt-4">
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">
                    {t('templates.templateName')} <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t('templates.templateNamePlaceholder')}
                    required
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="description">{t('templates.description')}</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={t('templates.descriptionPlaceholder')}
                    rows={3}
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="category">{t('templates.category')}</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger id="category">
                      <SelectValue placeholder={t('templates.selectCategory')} />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(TEMPLATE_CATEGORIES).map(([key, { label }]) => (
                        <SelectItem key={key} value={key}>
                          {getCategoryIcon(key)} {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </TabsContent>

            {/* Task Defaults Tab */}
            <TabsContent value="defaults" className="space-y-4 mt-4">
              <div className="grid gap-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="type">{t('templates.defaultType')}</Label>
                    <Select value={type} onValueChange={setType}>
                      <SelectTrigger id="type">
                        <SelectValue placeholder={t('templates.any')} />
                      </SelectTrigger>
                      <SelectContent>
                        {taskTypes.map((taskType) => {
                          const IconComponent = getTypeIcon(taskType.icon);
                          return (
                            <SelectItem key={taskType.id} value={taskType.id}>
                              <div className="flex items-center gap-2">
                                {IconComponent && <IconComponent className="h-4 w-4" />}
                                {taskType.label}
                              </div>
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="priority">{t('templates.defaultPriority')}</Label>
                    <Select
                      value={priority}
                      onValueChange={(v) => setPriority(v as TaskPriority | '')}
                    >
                      <SelectTrigger id="priority">
                        <SelectValue placeholder={t('templates.none')} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">{t('task.createDialog.low')}</SelectItem>
                        <SelectItem value="medium">{t('task.createDialog.medium')}</SelectItem>
                        <SelectItem value="high">{t('task.createDialog.high')}</SelectItem>
                        <SelectItem value="urgent">{t('templates.urgent')}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="project">{t('templates.defaultProject')}</Label>
                    <Input
                      id="project"
                      value={project}
                      onChange={(e) => setProject(e.target.value)}
                      placeholder={t('templates.defaultProjectPlaceholder')}
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="agent">{t('templates.defaultAgent')}</Label>
                    <Select value={agent} onValueChange={(v) => setAgent(v as AgentType | '')}>
                      <SelectTrigger id="agent">
                        <SelectValue placeholder={t('templates.none')} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="claude-opus-4">Claude Opus 4</SelectItem>
                        <SelectItem value="claude-sonnet-4">Claude Sonnet 4</SelectItem>
                        <SelectItem value="gpt-4">GPT-4</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="descriptionTemplate">{t('templates.descriptionTemplate')}</Label>
                  <Textarea
                    id="descriptionTemplate"
                    value={descriptionTemplate}
                    onChange={(e) => setDescriptionTemplate(e.target.value)}
                    placeholder={t('templates.descriptionTemplatePlaceholder')}
                    rows={4}
                  />
                  <p className="text-xs text-muted-foreground">
                    {t('templates.descriptionTemplateTip')}
                  </p>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {template ? t('templates.updateTemplate') : t('templates.createTemplate')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
