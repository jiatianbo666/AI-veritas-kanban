import { Router, type Router as RouterType } from 'express';
import { z } from 'zod';
import { dbWorkflowService } from '../services/db-workflow-service.js';
import { asyncHandler } from '../middleware/async-handler.js';
import type { AuthenticatedRequest } from '../middleware/auth.js';
import { NotFoundError, ValidationError, BadRequestError } from '../middleware/error-handler.js';
// import { checkWorkflowPermission, assertWorkflowPermission } from '../middleware/workflow-auth.js'; // Temporarily comment out as ACL is not yet implemented in DB
// import { diffWorkflows } from '../utils/workflow-diff.js'; // Temporarily comment out as diffing is not directly supported by simple DB service

const router: RouterType = Router();

// Helper to extract string param (handles Express types)
function getStringParam(param: string | string[] | undefined): string {
  if (Array.isArray(param)) return param[0];
  return param || '';
}

// Helper to get user ID from request (placeholder for now)
function getUserId(req: AuthenticatedRequest): string {
  return req.user?.id || 'unknown'; // Assuming req.user.id is available after authentication
}

// Validation schemas
const workflowIdSchema = z.string().uuid();
const createWorkflowSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().max(2000).optional(),
  definition: z.string().min(1), // YAML definition stored as text
  projectId: z.string().uuid(),
});

const updateWorkflowSchema = createWorkflowSchema.partial();

const startRunSchema = z.object({
  taskId: z.string().optional(),
  context: z.record(z.string(), z.unknown()).optional(),
});

const resumeRunSchema = z.object({
  context: z.record(z.string(), z.unknown()).optional(),
});

// ==================== Workflow CRUD Routes ====================

/**
 * @openapi
 * /api/workflows:
 *   get:
 *     summary: List all workflows
 *     tags: [Workflows]
 *     responses:
 *       200:
 *         description: List of workflows
 */
router.get(
  '/',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    // const userId = getUserId(req); // For future permission checks
    const workflows = await dbWorkflowService.listWorkflows();
    res.json(workflows);
  })
);

/**
 * @openapi
 * /api/workflows:
 *   post:
 *     summary: Create a new workflow
 *     tags: [Workflows]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateWorkflowInput'
 *     responses:
 *       201:
 *         description: Workflow created successfully
 */
router.post(
  '/',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const userId = getUserId(req);
    const workflowData = createWorkflowSchema.parse(req.body);
    const workflow = await dbWorkflowService.createWorkflow({ ...workflowData, creatorId: userId });
    // Audit log placeholder
    // await workflowService.auditChange({ action: 'create', workflowId: workflow.id, userId });
    res.status(201).json(workflow);
  })
);

/**
 * @openapi
 * /api/workflows/{id}:
 *   get:
 *     summary: Get a specific workflow by ID
 *     tags: [Workflows]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: Workflow ID
 *     responses:
 *       200:
 *         description: Workflow object
 *       404:
 *         description: Workflow not found
 */
router.get(
  '/:id',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const workflowId = workflowIdSchema.parse(req.params.id);
    // const userId = getUserId(req); // For future permission checks
    const workflow = await dbWorkflowService.getWorkflow(workflowId);
    res.json(workflow);
  })
);

/**
 * @openapi
 * /api/workflows/{id}:
 *   put:
 *     summary: Update an existing workflow
 *     tags: [Workflows]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: Workflow ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateWorkflowInput'
 *     responses:
 *       200:
 *         description: Workflow updated successfully
 *       404:
 *         description: Workflow not found
 */
router.put(
  '/:id',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const workflowId = workflowIdSchema.parse(req.params.id);
    // const userId = getUserId(req); // For future permission checks
    const updateData = updateWorkflowSchema.parse(req.body);
    const updatedWorkflow = await dbWorkflowService.updateWorkflow(workflowId, updateData);
    // Audit log placeholder
    // await workflowService.auditChange({ action: 'update', workflowId, userId, changes: diffWorkflows(oldWorkflow, updatedWorkflow) });
    res.json(updatedWorkflow);
  })
);

/**
 * @openapi
 * /api/workflows/{id}:
 *   delete:
 *     summary: Delete a workflow
 *     tags: [Workflows]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: Workflow ID
 *     responses:
 *       204:
 *         description: Workflow deleted successfully
 *       404:
 *         description: Workflow not found
 */
router.delete(
  '/:id',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const workflowId = workflowIdSchema.parse(req.params.id);
    // const userId = getUserId(req); // For future permission checks
    await dbWorkflowService.deleteWorkflow(workflowId);
    // Audit log placeholder
    // await workflowService.auditChange({ action: 'delete', workflowId, userId });
    res.status(204).send();
  })
);

// ==================== Workflow Run Routes ====================

/**
 * @openapi
 * /api/workflows/{workflowId}/runs:
 *   get:
 *     summary: List all runs for a specific workflow
 *     tags: [Workflow Runs]
 *     parameters:
 *       - in: path
 *         name: workflowId
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: Workflow ID
 *     responses:
 *       200:
 *         description: List of workflow runs
 */
router.get(
  '/:workflowId/runs',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const workflowId = workflowIdSchema.parse(req.params.workflowId);
    const runs = await dbWorkflowService.listWorkflowRuns(workflowId);
    res.json(runs);
  })
);

/**
 * @openapi
 * /api/workflows/{workflowId}/runs:
 *   post:
 *     summary: Start a new run for a specific workflow
 *     tags: [Workflow Runs]
 *     parameters:
 *       - in: path
 *         name: workflowId
 *         schema:
 *           type: string
 *           format: uuid
 *         required: true
 *         description: Workflow ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateWorkflowRunInput'
 *     responses:
 *       201:
 *         description: Workflow run created successfully
 */
router.post(
  '/:workflowId/runs',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const workflowId = workflowIdSchema.parse(req.params.workflowId);
    const { taskId, context, status, logs } = startRunSchema.parse(req.body);
    const run = await dbWorkflowService.createWorkflowRun({
      workflowId,
      taskId,
      context: context ? JSON.stringify(context) : null, // Store context as JSON string
      status: status || 'pending',
      logs,
      creatorId: getUserId(req),
    });
    res.status(201).json(run);
  })
);

// PUT /api/workflow-runs/:id - Update a workflow run (e.g., status, logs, context)
router.put(
  '/runs/:id',
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const runId = workflowIdSchema.parse(req.params.id);
    const updateData = z.object({
      status: z.string().optional(),
      logs: z.string().optional(),
      context: z.record(z.string(), z.unknown()).optional(),
      finishedAt: z.string().datetime().optional(),
    }).partial().parse(req.body);

    const updatedRun = await dbWorkflowService.updateWorkflowRun(runId, {
      ...updateData,
      context: updateData.context ? JSON.stringify(updateData.context) : undefined,
    });
    res.json(updatedRun);
  })
);

export default router;
