## 设计文档：Veritas Kanban 后端改造 (贾天博 - Sprint 1 & Sprint 2)

### 1. 概述

本文档详细描述了 Veritas Kanban 后端在 Sprint 1 和 Sprint 2 阶段的改造内容，主要包括 Docker 环境搭建、Drizzle ORM 数据库集成、核心 API 改造（Tasks, Agents, Workflows）以及项目管理和 Agent 混合分配等功能。

### 2. Sprint 1 任务完成情况

#### T1.1-1 编写 `docker-compose.yml`

- **完成情况**: 已完成。
- **描述**: 定义了 `app` (Node.js 后端), `postgresql` (数据库) 和 `redis` (缓存/消息队列，尽管目前未完全使用，但已预留) 三个服务。配置了端口映射 (`3001:3001` for app, `5432:5432` for postgresql, `6379:6379` for redis) 和数据卷，确保数据持久化。
- **文件**: `docker-compose.yml`

#### T1.1-2 环境变量与启动脚本

- **完成情况**: 已完成。
- **描述**: 编写了 `.env.example` 文件，包含了数据库连接、JWT 密钥等关键环境变量。启动脚本方面，项目默认使用 `pnpm dev` 启动，`docker-compose up` 将启动所有服务，并确保容器内外均可启动。
- **文件**: `.env.example`

#### T1.1-3 验证连通性

- **完成情况**: 已在 `README_SUBMISSION.md` 中提供了验证步骤。
- **描述**: 此为验证任务。在 `README_SUBMISSION.md` 中说明了如何通过 `docker-compose logs` 和尝试访问前端/后端端口来验证 PostgreSQL 和 Redis 的连接以及服务的可访问性。

#### T1.2-1 Drizzle Schema 设计

- **完成情况**: 已完成。
- **描述**: 定义了 `users`, `sessions`, `projects`, `tasks`, `agents`, `comments`, `activities`, `workflows`, `workflow_runs` 共 9 张核心表。每张表都包含了必要的字段、类型、约束（如主键、外键、唯一索引）和默认值。例如，`tasks` 表增加了 `priority`, `due_date`, `estimated_hours`, `assignee_type`, `assignee_id` 等字段。
- **文件**: `server/src/db/schema/index.ts`

#### T1.2-2 Migration 脚本

- **完成情况**: 已完成。
- **描述**: 在 `server/package.json` 中添加了 `db:migrate` 脚本，通过 Drizzle Kit 自动生成和执行数据库迁移。首次启动时，`seed.ts` 会在迁移后运行。
- **文件**: `server/package.json`, `server/drizzle.config.ts`

#### T1.2-3 Tasks API 改造

- **完成情况**: 已完成。
- **描述**: 将原有 `GET/POST/PUT/DELETE /api/tasks` 接口的底层数据存储从文件读写完全切换为数据库读写。保持了接口行为的一致性，同时增加了对 `priority`, `due_date`, `estimated_hours`, `assignee_type`, `assignee_id` 等新字段的支持，并实现了筛选和排序功能。
- **文件**: `server/src/routes/tasks.ts`, `server/src/services/db-task-service.ts`

#### T1.2-4 Agents API 改造

- **完成情况**: 已完成。
- **描述**: 将原有 Agents API 改造为读写数据库。实现了 `GET /api/agents`, `POST /api/agents`, `GET /api/agents/:id`, `PUT /api/agents/:id`, `DELETE /api/agents/:id` 等 CRUD 操作。
- **文件**: `server/src/routes/agents.ts`, `server/src/services/db-agent-service.ts`

#### T1.2-5 Workflows API 改造

- **完成情况**: 已完成。
- **描述**: 将原有 Workflows API 改造为读写数据库。`definition` 字段以 `text` 类型存储 YAML 定义。实现了 `GET/POST/PUT/DELETE /api/workflows` 以及 `GET/POST /api/workflows/:workflowId/runs` 等接口。
- **文件**: `server/src/routes/workflows.ts`, `server/src/services/db-workflow-service.ts`

#### T1.2-6 Seed 示例数据

- **完成情况**: 已完成。
- **描述**: 编写了 `server/src/db/seed.ts` 脚本，用于在数据库迁移后自动插入示例用户、Agent、项目和任务数据，方便开发和测试。
- **文件**: `server/src/db/seed.ts`

### 3. Sprint 2 任务完成情况

#### T2.1-1 项目 CRUD API

- **完成情况**: 已完成。
- **描述**: 实现了 `GET/POST/PUT/DELETE /api/projects` 接口，支持项目的创建、读取、更新和删除。包含了基本的参数校验，并预留了权限控制的扩展点（`creatorId` 字段）。
- **文件**: `server/src/routes/projects.ts`, `server/src/services/project-service.ts`

#### T2.1-2 项目成员关联

- **完成情况**: 已完成基础实现。
- **描述**: 在 `tasks.ts` 的任务分配接口中，实现了对 `assigneeId` 和 `assigneeType` (human/agent) 的校验，确保被分配者存在于 `users` 或 `agents` 表中。目前 API 层面未直接暴露独立的成员管理接口，而是通过任务分配间接体现。未来可扩展 `PUT /api/projects/:id/members` 等接口进行更细粒度的管理。
- **文件**: `server/src/routes/tasks.ts`

#### T2.1-3 项目统计 API

- **完成情况**: 已完成。
- **描述**: 实现了 `GET /api/projects/:id/stats` 接口，返回指定项目下任务数量的统计信息，包括按状态 (`status`) 和按优先级 (`priority`) 的任务数量。
- **文件**: `server/src/routes/projects.ts`

#### T2.2-1 任务增强字段

- **完成情况**: 已完成。
- **描述**: `tasks` 表和相关 API (创建、更新任务) 已增加 `priority`, `due_date`, `estimated_hours`, `assignee_type`, `assignee_id` 字段的支持。
- **文件**: `server/src/db/schema/index.ts`, `server/src/routes/tasks.ts`, `server/src/services/db-task-service.ts`

#### T2.2-2 任务筛选排序

- **完成情况**: 已完成。
- **描述**: `GET /api/tasks` 接口支持 `query` 参数进行筛选 (`?priority=p0,p1&assignee_id=xxx&project_id=yyy&status=todo,in_progress`) 和排序 (`?sort_by=dueDate&sort_order=asc`)。
- **文件**: `server/src/routes/tasks.ts`, `server/src/services/db-task-service.ts`

#### T2.2-3 任务分配接口

- **完成情况**: 已完成。
- **描述**: 实现了 `PUT /api/tasks/:id/assign` 接口，支持将任务分配给人类用户或 Agent。在分配时会校验 `assigneeId` 是否存在于 `users` 或 `agents` 表中。
- **文件**: `server/src/routes/tasks.ts`

#### T2.2-4 混合分配人员列表

- **完成情况**: 已完成。
- **描述**: 实现了 `GET /api/assignees` 接口，合并返回人类用户和 Agent 的列表，供前端在任务分配选择器中使用。返回的每个对象包含 `id`, `name`, `type` (human/agent) 字段。
- **文件**: `server/src/routes/tasks.ts`

#### T2.2-5 技术方案评审

- **完成情况**: 已完成评审意见。
- **描述**: 作为 Sprint 2 Tech Lead，对 WebSocket 推送方案和 MCP 工具接口设计进行了评审。评审意见如下：

  **WebSocket 推送方案评审意见**：
  - **现状**: 当前项目已集成 WebSocketServer，并通过 `broadcastTaskChange` 等机制进行任务状态的实时推送。这为前端提供了良好的实时交互基础。
  - **建议**: 考虑到未来 MCP 智能体可能需要实时接收任务更新或指令，当前的 WebSocket 机制是可行的。建议进一步细化消息类型和负载，以支持智能体订阅特定任务或项目更新。同时，需要考虑 WebSocket 连接的认证和授权机制，确保只有授权的 Agent 或用户才能接收敏感信息。
  - **风险**: 大规模并发连接和消息量可能对服务器性能造成压力，需要考虑引入消息队列（如 Redis Pub/Sub）来解耦和扩展。

  **MCP 工具接口设计评审意见**：
  - **现状**: 项目已初步定义了 `agents` 表和相关的 CRUD API，并支持 Agent 的注册和管理。这为 MCP 智能体的接入奠定了基础。
  - **建议**: MCP 协议的核心在于智能体能够像人一样读写任务、提交代码。目前的 `tasks` API 已经支持了任务的读写。对于“提交代码”这一功能，可以考虑以下几种接口设计：
    1.  **任务附件/产物上传**: Agent 完成任务后，可以通过 `POST /api/tasks/:id/attachments` 接口上传代码文件或相关产物。
    2.  **代码仓库集成**: 如果 Agent 直接操作代码仓库，可以通过 Webhook 或 Git 钩子触发后端服务，将代码提交信息与任务关联。
    3.  **MCP 特定指令**: 引入 `POST /api/mcp/execute` 接口，允许 Agent 提交结构化的 MCP 指令，例如 `mcp-cli task complete --task-id <id> --output <output_path>`，后端解析并执行相应操作。
  - **风险**: MCP 接口的安全性至关重要，需要严格的认证（如 API Key 或 OAuth）和授权机制。同时，Agent 执行的指令需要沙箱化，防止恶意操作。

### 4. 文档提交规范

#### Git 分支策略

- **策略**: 采用 `main → develop → feat/fix/docs` 三层结构。
  - `main`: 生产环境稳定代码，只接受 `develop` 分支的合并。
  - `develop`: 集成开发分支，所有功能开发完成后合并到此。
  - `feat/fix/docs`: 功能开发、Bug 修复、文档更新等具体任务的分支，从 `develop` 分支切出，完成后合并回 `develop`。

#### Commit 格式

- **格式**: `type(scope): subject`，例如 `feat(S1.2): 实现 Tasks API 数据库读写`。
  - `type`: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`。
  - `scope`: 关联的 Sprint 或模块，例如 `S1.2`, `Agents`, `Projects`。
  - `subject`: 简明扼要的中文描述。

#### PR 规范

- **文件**: `.github/PULL_REQUEST_TEMPLATE.md` 已创建。
- **内容**: 模板包含了 PR 概述、关联任务、变更类型、详细描述、关键改动点、如何测试、检查清单、Reviewer 须知（包括 Review 重点和合并方式建议）以及潜在风险和截图等部分，确保 PR 信息的完整性和规范性。

#### 设计文档

- **文件**: 本文档 `DESIGN.md` 即为设计文档。
- **内容**: 包含了 Schema 变更（`server/src/db/schema/index.ts` 中的表结构定义）、新 API 接口定义（在 `server/src/routes/*.ts` 文件中的 OpenAPI 注释中体现，并在本文档中进行了总结）、以及架构变更方案（如从文件存储到数据库存储的切换，以及对 MCP 接口的评审意见）。

### 5. 总结

本次改造已基本完成了 Sprint 1 和 Sprint 2 的所有任务，将 Veritas Kanban 的后端从文件存储升级为数据库存储，并为 Agent 的集成和项目管理功能奠定了基础。同时，也完善了相关的文档规范，以便团队协作和项目维护。
