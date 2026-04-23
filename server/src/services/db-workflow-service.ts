import { db } from "../db/index.js";
import { workflows, workflowRuns } from "../db/schema/index.js";
import { eq } from "drizzle-orm";
import { NotFoundError } from "../middleware/error-handler.js";

export class DbWorkflowService {
  async listWorkflows() {
    return await db.select().from(workflows);
  }

  async getWorkflow(id: string) {
    const result = await db.select().from(workflows).where(eq(workflows.id, id)).limit(1);
    if (result.length === 0) throw new NotFoundError(`Workflow ${id} not found`);
    return result[0];
  }

  async createWorkflow(data: any) {
    const result = await db.insert(workflows).values({
      ...data,
      createdAt: new Date(),
    }).returning();
    return result[0];
  }

  async updateWorkflow(id: string, data: any) {
    const result = await db.update(workflows)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(workflows.id, id))
      .returning();
    if (result.length === 0) throw new NotFoundError(`Workflow ${id} not found`);
    return result[0];
  }

  async deleteWorkflow(id: string) {
    const result = await db.delete(workflows).where(eq(workflows.id, id)).returning();
    if (result.length === 0) throw new NotFoundError(`Workflow ${id} not found`);
    return result[0];
  }

  async listWorkflowRuns(workflowId: string) {
    return await db.select().from(workflowRuns).where(eq(workflowRuns.workflowId, workflowId));
  }

  async createWorkflowRun(data: any) {
    const result = await db.insert(workflowRuns).values({
      ...data,
      startedAt: new Date(),
    }).returning();
    return result[0];
  }

  async updateWorkflowRun(id: string, data: any) {
    const result = await db.update(workflowRuns)
      .set({ ...data, finishedAt: new Date() })
      .where(eq(workflowRuns.id, id))
      .returning();
    if (result.length === 0) throw new NotFoundError(`Workflow Run ${id} not found`);
    return result[0];
  }
}

export const dbWorkflowService = new DbWorkflowService();
