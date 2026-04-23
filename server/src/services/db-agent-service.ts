import { db } from "../db/index.js";
import { agents } from "../db/schema/index.js";
import { eq } from "drizzle-orm";
import { NotFoundError } from "../middleware/error-handler.js";

export class DbAgentService {
  async listAgents() {
    return await db.select().from(agents);
  }

  async getAgent(id: string) {
    const result = await db.select().from(agents).where(eq(agents.id, id)).limit(1);
    if (result.length === 0) throw new NotFoundError(`Agent ${id} not found`);
    return result[0];
  }

  async createAgent(data: any) {
    const result = await db.insert(agents).values({
      ...data,
      createdAt: new Date(),
    }).returning();
    return result[0];
  }

  async updateAgent(id: string, data: any) {
    const result = await db.update(agents)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(agents.id, id))
      .returning();
    if (result.length === 0) throw new NotFoundError(`Agent ${id} not found`);
    return result[0];
  }

  async deleteAgent(id: string) {
    const result = await db.delete(agents).where(eq(agents.id, id)).returning();
    if (result.length === 0) throw new NotFoundError(`Agent ${id} not found`);
    return result[0];
  }
}

export const dbAgentService = new DbAgentService();
