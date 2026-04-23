import { db } from '../db/index.js';
import { tasks, activities } from '../db/schema/index.js';
import { eq, and, desc, asc, inArray } from 'drizzle-orm';
import { NotFoundError } from '../middleware/error-handler.js';

export class DbTaskService {
  async listTasks(filters: { status?: string[], priority?: string[], projectId?: string, assigneeId?: string, sortBy?: string, sortOrder?: "asc" | "desc" } = {}) {
    let query = db.select().from(tasks);
    
    const conditions = [];
    if (filters.status && filters.status.length > 0) conditions.push(inArray(tasks.status, filters.status));
    if (filters.priority && filters.priority.length > 0) conditions.push(inArray(tasks.priority, filters.priority));
    if (filters.projectId) conditions.push(eq(tasks.projectId, filters.projectId));
    if (filters.assigneeId) conditions.push(eq(tasks.assigneeId, filters.assigneeId));

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    // Sorting
    let orderByColumn: any = tasks.updatedAt;
    switch (filters.sortBy) {
      case "createdAt":
        orderByColumn = tasks.createdAt;
        break;
      case "dueDate":
        orderByColumn = tasks.dueDate;
        break;
      case "priority":
        orderByColumn = tasks.priority;
        break;
      case "updatedAt":
      default:
        orderByColumn = tasks.updatedAt;
        break;
    }

    if (filters.sortOrder === "asc") {
      query = query.orderBy(asc(orderByColumn));
    } else {
      query = query.orderBy(desc(orderByColumn));
    }

    return await query;
  }

  async getTask(id: string) {
    const result = await db.select().from(tasks).where(eq(tasks.id, id)).limit(1);
    if (result.length === 0) throw new NotFoundError(`Task ${id} not found`);
    return result[0];
  }

  async createTask(data: any) {
    const result = await db.insert(tasks).values({
      ...data,
      createdAt: new Date(),
      updatedAt: new Date(),
    }).returning();
    
    await this.logActivity(result[0].id, data.creatorId, 'human', 'created', { title: data.title });
    return result[0];
  }

  async updateTask(id: string, data: any) {
    const result = await db.update(tasks)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(tasks.id, id))
      .returning();
    
    if (result.length === 0) throw new NotFoundError(`Task ${id} not found`);
    return result[0];
  }

  async deleteTask(id: string) {
    const result = await db.delete(tasks).where(eq(tasks.id, id)).returning();
    if (result.length === 0) throw new NotFoundError(`Task ${id} not found`);
    return result[0];
  }

  private async logActivity(taskId: string, actorId: string, actorType: string, action: string, details: any) {
    await db.insert(activities).values({
      taskId,
      actorId,
      actorType,
      action,
      details,
      createdAt: new Date(),
    });
  }
}

let dbTaskService: DbTaskService;
export function getDbTaskService() {
  if (!dbTaskService) dbTaskService = new DbTaskService();
  return dbTaskService;
}
