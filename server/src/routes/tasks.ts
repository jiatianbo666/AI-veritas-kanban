import { Router, type Router as RouterType } from 'express';
import { z } from 'zod';
import { getDbTaskService } from '../services/db-task-service.js';
import { broadcastTaskChange } from '../services/broadcast-service.js';
import { asyncHandler } from '../middleware/async-handler.js';
import { auditLog } from '../services/audit-service.js';
import type { AuthenticatedRequest } from '../middleware/auth.js';
import { db } from '../db/index.js';
import { users, agents } from '../db/schema/index.js';

const router: RouterType = Router();
const taskService = getDbTaskService();

// Schemas from original file, adapted for DB
const taskIdSchema = z.string().uuid('Invalid task ID format');
const reviewScoresSchema = z.array(z.number().int().min(0).max(10)).length(4);
const reviewCommentSchema = z.object({
  id: z.string(),
  file: z.string(),
  line: z.number(),
  content: z.string(),
  created: z.string(),
});

const updateTaskSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().optional(),
  status: z.enum(["todo", "in_progress", "review", "done", "blocked"]).optional(),
  priority: z.enum(["p0", "p1", "p2", "p3"]).optional(),
  projectId: z.string().uuid().optional(),
  estimatedHours: z.number().int().positive().optional(),
  dueDate: z.string().datetime().optional(),
  assigneeType: z.enum(["human", "agent"]).optional(),
  assigneeId: z.string().uuid().optional(),
});

const createTaskSchema = updateTaskSchema.extend({
  title: z.string().min(1).max(200),
  projectId: z.string().uuid(),
});

// T1.2-3: GET /api/tasks (改造)
router.get('/', asyncHandler(async (req, res) => {
  const { status, priority, project_id, assignee_id, sort, order } = req.query;
  const filters = {
    status: status ? (status as string).split(',') : undefined,
    priority: priority ? (priority as string).split(',') : undefined,
    projectId: project_id as string | undefined,
    assigneeId: assignee_id as string | undefined,
    sortBy: sort as string | undefined,
    sortOrder: order as 'asc' | 'desc' | undefined,
  };
  const tasks = await taskService.listTasks(filters);
  res.json(tasks);
}));

// T1.2-3: POST /api/tasks (改造)
router.post('/', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const taskData = createTaskSchema.parse(req.body);
  const task = await taskService.createTask({ ...taskData, creatorId: req.user?.id });
  broadcastTaskChange(task.id, 'created', task);
  auditLog('task', task.id, 'created', req.user);
  res.status(201).json(task);
}));

// T1.2-3: GET /api/tasks/:id (改造)
router.get('/:id', asyncHandler(async (req, res) => {
  const { id } = taskIdSchema.parse(req.params.id);
  const task = await taskService.getTask(id);
  res.json(task);
}));

// T1.2-3: PUT /api/tasks/:id (改造)
router.put('/:id', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { id } = taskIdSchema.parse(req.params.id);
  const update = updateTaskSchema.parse(req.body);
  const updatedTask = await taskService.updateTask(id, update);
  broadcastTaskChange(id, 'updated', updatedTask);
  auditLog('task', id, 'updated', req.user, update);
  res.json(updatedTask);
}));

// T1.2-3: DELETE /api/tasks/:id (改造)
router.delete('/:id', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { id } = taskIdSchema.parse(req.params.id);
  await taskService.deleteTask(id);
  broadcastTaskChange(id, 'deleted');
  auditLog('task', id, 'deleted', req.user);
  res.status(204).send();
}));

// T2.2-3: 任务分配接口
router.put('/:id/assign', asyncHandler(async (req: AuthenticatedRequest, res) => {
    const { id } = taskIdSchema.parse(req.params.id);
    const { assigneeId, assigneeType } = z.object({
      assigneeId: z.string().uuid(),
      assigneeType: z.enum(['human', 'agent']),
    }).parse(req.body);

    // 校验被分配者存在性
    if (assigneeType === 'human') {
        const userExists = await db.select().from(users).where({ id: assigneeId });
        if (!userExists) throw new Error('Assigned user not found.');
    } else {
        const agentExists = await db.select().from(agents).where({ id: assigneeId });
        if (!agentExists) throw new Error('Assigned agent not found.');
    }

    const updatedTask = await taskService.updateTask(id, { assigneeId, assigneeType });
    broadcastTaskChange(id, 'assigned', updatedTask);
    auditLog('task', id, 'assigned', req.user, { assigneeId, assigneeType });
    res.json(updatedTask);
  })
);

// T2.2-4: 混合分配人员列表
router.get('/assignees', asyncHandler(async (req, res) => {
    const humanUsers = await db.select({ id: users.id, name: users.username, type: z.literal('human') }).from(users);
    const aiAgents = await db.select({ id: agents.id, name: agents.name, type: z.literal('agent') }).from(agents);
    res.json([...humanUsers, ...aiAgents]);
}));

export default router;
