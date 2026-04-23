import { Router, type Router as RouterType } from 'express';
import { z } from 'zod';
import { dbProjectService } from '../services/project-service.js';
import { asyncHandler } from '../middleware/async-handler.js';
import type { AuthenticatedRequest } from '../middleware/auth.js';
import { NotFoundError, ValidationError } from '../middleware/error-handler.js';
import { db } from '../db/index.js';
import { projects, users, agents, tasks } from '../db/schema/index.js';
import { eq, count, inArray } from 'drizzle-orm';

const router: RouterType = Router();

// Validation schemas
const projectIdSchema = z.string().uuid();
const createProjectSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().optional(),
});

const updateProjectSchema = createProjectSchema.partial();

// T2.1-1: GET /api/projects
router.get(
  '/',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const projects = await dbProjectService.listProjects();
    res.json(projects);
  })
);

// T2.1-1: POST /api/projects
router.post(
  '/',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const projectData = createProjectSchema.parse(req.body);
    const project = await dbProjectService.createProject({ ...projectData, creatorId: req.user?.id });
    res.status(201).json(project);
  })
);

// T2.1-1: GET /api/projects/:id
router.get(
  '/:id',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const { id } = projectIdSchema.parse(req.params.id);
    const project = await dbProjectService.getProject(id);
    res.json(project);
  })
);

// T2.1-1: PUT /api/projects/:id
router.put(
  '/:id',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const { id } = projectIdSchema.parse(req.params.id);
    const update = updateProjectSchema.parse(req.body);
    const updatedProject = await dbProjectService.updateProject(id, update);
    res.json(updatedProject);
  })
);

// T2.1-1: DELETE /api/projects/:id
router.delete(
  '/:id',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const { id } = projectIdSchema.parse(req.params.id);
    await dbProjectService.deleteProject(id);
    res.status(204).send();
  })
);

// T2.1-3: 项目统计 API
router.get(
  '/:id/stats',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const { id } = projectIdSchema.parse(req.params.id);

    // 验证项目是否存在
    const projectExists = await dbProjectService.getProject(id);
    if (!projectExists) {
      throw new NotFoundError(`Project ${id} not found`);
    }

    // 统计任务数量 (按状态)
    const statusCounts = await db.select({
      status: tasks.status,
      count: count(tasks.id),
    })
    .from(tasks)
    .where(eq(tasks.projectId, id))
    .groupBy(tasks.status);

    // 统计任务数量 (按优先级)
    const priorityCounts = await db.select({
      priority: tasks.priority,
      count: count(tasks.id),
    })
    .from(tasks)
    .where(eq(tasks.projectId, id))
    .groupBy(tasks.priority);

    res.json({
      projectId: id,
      taskCountsByStatus: statusCounts.reduce((acc, curr) => ({ ...acc, [curr.status || 'unknown']: curr.count }), {}),
      taskCountsByPriority: priorityCounts.reduce((acc, curr) => ({ ...acc, [curr.priority || 'unknown']: curr.count }), {}),
    });
  })
);

export default router;
