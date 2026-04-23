import { db } from "../db/index.js";
import { projects } from "../db/schema/index.js";
import { eq } from "drizzle-orm";
import { NotFoundError } from "../middleware/error-handler.js";

export class DbProjectService {
  async listProjects() {
    return await db.select().from(projects);
  }

  async getProject(id: string) {
    const result = await db.select().from(projects).where(eq(projects.id, id)).limit(1);
    if (result.length === 0) throw new NotFoundError(`Project ${id} not found`);
    return result[0];
  }

  async createProject(data: any) {
    const result = await db.insert(projects).values({
      ...data,
      createdAt: new Date(),
    }).returning();
    return result[0];
  }

  async updateProject(id: string, data: any) {
    const result = await db.update(projects)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(projects.id, id))
      .returning();
    if (result.length === 0) throw new NotFoundError(`Project ${id} not found`);
    return result[0];
  }

  async deleteProject(id: string) {
    const result = await db.delete(projects).where(eq(projects.id, id)).returning();
    if (result.length === 0) throw new NotFoundError(`Project ${id} not found`);
    return result[0];
  }
}

export const dbProjectService = new DbProjectService();
