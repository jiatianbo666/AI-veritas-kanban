import { db } from './index.js';
import { users, projects, agents, tasks } from './schema/index.js';
import bcrypt from 'bcrypt';

async function seed() {
  console.log('🌱 Seeding database...');

  // 1. Create User
  const passwordHash = await bcrypt.hash('password123', 10);
  const [user] = await db.insert(users).values({
    username: 'jiatianbo',
    email: 'jiatianbo@example.com',
    passwordHash,
    role: 'admin',
  }).returning();

  // 2. Create Project
  const [project] = await db.insert(projects).values({
    name: 'AI Veritas Kanban',
    description: 'AI-native project management platform with MCP support',
    ownerId: user.id,
  }).returning();

  // 3. Create Agent
  const [agent] = await db.insert(agents).values({
    name: 'CoderAgent',
    type: 'coder',
    capabilities: ['typescript', 'nodejs', 'drizzle'],
    status: 'idle',
  }).returning();

  // 4. Create Tasks
  await db.insert(tasks).values([
    {
      projectId: project.id,
      title: 'S1.1 Docker Environment',
      description: 'Setup docker-compose for the project',
      status: 'done',
      priority: 'p0',
      assigneeType: 'human',
      assigneeId: user.id,
    },
    {
      projectId: project.id,
      title: 'S1.2 Database Schema',
      description: 'Design and implement Drizzle schema',
      status: 'in_progress',
      priority: 'p0',
      assigneeType: 'human',
      assigneeId: user.id,
    },
    {
      projectId: project.id,
      title: 'Implement MCP Tool',
      description: 'Add MCP protocol support for agents',
      status: 'todo',
      priority: 'p1',
      assigneeType: 'agent',
      assigneeId: agent.id,
    }
  ]);

  console.log('✅ Seeding completed!');
  process.exit(0);
}

seed().catch(err => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});
