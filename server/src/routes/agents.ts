import { Router, type Router as RouterType } from 'express';
import { z } from 'zod';
import { dbAgentService } from '../services/db-agent-service.js';
import { asyncHandler } from '../middleware/async-handler.js';
import { NotFoundError, ValidationError } from '../middleware/error-handler.js';

const router: RouterType = Router();

// Validation schemas
const agentIdSchema = z.string().uuid();
const createAgentSchema = z.object({
  name: z.string().min(1).max(100),
  type: z.string().min(1).max(50),
  capabilities: z.array(z.string()).optional().default([]),
  mcpConfig: z.record(z.any()).optional(),
  status: z.string().optional().default('idle'),
});

const updateAgentSchema = createAgentSchema.partial();

// T1.2-4: GET /api/agents
router.get('/', asyncHandler(async (req, res) => {
  const agents = await dbAgentService.listAgents();
  res.json(agents);
}));

// T1.2-4: POST /api/agents
router.post('/', asyncHandler(async (req, res) => {
  const agentData = createAgentSchema.parse(req.body);
  const agent = await dbAgentService.createAgent(agentData);
  res.status(201).json(agent);
}));

// T1.2-4: GET /api/agents/:id
router.get('/:id', asyncHandler(async (req, res) => {
  const { id } = agentIdSchema.parse(req.params.id);
  const agent = await dbAgentService.getAgent(id);
  res.json(agent);
}));

// T1.2-4: PUT /api/agents/:id
router.put('/:id', asyncHandler(async (req, res) => {
  const { id } = agentIdSchema.parse(req.params.id);
  const update = updateAgentSchema.parse(req.body);
  const updatedAgent = await dbAgentService.updateAgent(id, update);
  res.json(updatedAgent);
}));

// T1.2-4: DELETE /api/agents/:id
router.delete('/:id', asyncHandler(async (req, res) => {
  const { id } = agentIdSchema.parse(req.params.id);
  await dbAgentService.deleteAgent(id);
  res.status(204).send();
}));

export default router;
