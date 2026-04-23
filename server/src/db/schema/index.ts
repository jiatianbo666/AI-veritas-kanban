import { pgTable, text, timestamp, uuid, integer, boolean, jsonb, pgEnum } from 'drizzle-orm/pg-core';

export const priorityEnum = pgEnum('priority', ['p0', 'p1', 'p2', 'p3']);
export const statusEnum = pgEnum('status', ['todo', 'in_progress', 'review', 'done', 'blocked']);
export const assigneeTypeEnum = pgEnum('assignee_type', ['human', 'agent']);

// 1. Users Table
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  username: text('username').notNull().unique(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: text('role').default('user'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// 2. Sessions Table
export const sessions = pgTable('sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id),
  token: text('token').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// 3. Projects Table
export const projects = pgTable('projects', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  description: text('description'),
  ownerId: uuid('owner_id').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// 4. Agents Table
export const agents = pgTable('agents', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  type: text('type').notNull(), // e.g., 'coder', 'reviewer', 'pm'
  capabilities: jsonb('capabilities').default([]),
  mcpConfig: jsonb('mcp_config'),
  status: text('status').default('idle'),
  createdAt: timestamp('created_at').defaultNow(),
});

// 5. Tasks Table
export const tasks = pgTable('tasks', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').references(() => projects.id),
  title: text('title').notNull(),
  description: text('description'),
  status: statusEnum('status').default('todo'),
  priority: priorityEnum('priority').default('p2'),
  estimatedHours: integer('estimated_hours'),
  actualHours: integer('actual_hours'),
  assigneeType: assigneeTypeEnum('assignee_type'),
  assigneeId: uuid('assignee_id'), // Can be user.id or agent.id
  dueDate: timestamp('due_date'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// 6. Comments Table
export const comments = pgTable('comments', {
  id: uuid('id').primaryKey().defaultRandom(),
  taskId: uuid('task_id').references(() => tasks.id),
  userId: uuid('user_id').references(() => users.id),
  content: text('content').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

// 7. Activities Table
export const activities = pgTable('activities', {
  id: uuid('id').primaryKey().defaultRandom(),
  taskId: uuid('task_id').references(() => tasks.id),
  actorId: uuid('actor_id'), // user or agent
  actorType: text('actor_type'),
  action: text('action').notNull(),
  details: jsonb('details'),
  createdAt: timestamp('created_at').defaultNow(),
});

// 8. Workflows Table
export const workflows = pgTable('workflows', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  definition: text('definition').notNull(), // YAML stored as text
  projectId: uuid('project_id').references(() => projects.id),
  createdAt: timestamp('created_at').defaultNow(),
});

// 9. Workflow Runs Table
export const workflowRuns = pgTable('workflow_runs', {
  id: uuid('id').primaryKey().defaultRandom(),
  workflowId: uuid('workflow_id').references(() => workflows.id),
  status: text('status').notNull(),
  logs: text('logs'),
  startedAt: timestamp('started_at').defaultNow(),
  finishedAt: timestamp('finished_at'),
});
