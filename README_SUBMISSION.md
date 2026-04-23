# AI Veritas Kanban - 软件项目管理作业提交

**学生姓名：** 贾天博  
**角色：** 后端工程师 A / 兼 MCP  
**项目目标：** 将开源 Veritas Kanban 改造为支持 MCP 协议的 AI 原生编排平台，实现人与 Agent 的混合协作管理。

---

## 🚀 Sprint 1 交付内容

### 1. Docker 环境配置 (T1.1)
- **docker-compose.yml**: 定义了 `app` (server + web), `postgresql`, `redis` 三个核心服务。
- **.env.example**: 提供了完整的环境变量配置模板，包括数据库连接和 JWT 密钥。
- **启动脚本**: 支持通过 Docker 一键启动整个开发环境。

### 2. 数据库 Schema & ORM 集成 (T1.2)
- **Drizzle ORM**: 引入了 Drizzle ORM 进行数据库建模和迁移管理。
- **Schema 设计**: 定义了 9 张核心表：
  - `users`, `sessions`: 用户与认证。
  - `projects`: 项目管理。
  - `tasks`: 增强型任务表，支持 `assignee_type` (human/agent)。
  - `agents`: Agent 注册与状态管理。
  - `comments`, `activities`: 协作与审计日志。
  - `workflows`, `workflow_runs`: AI 工作流编排。
- **API 改造**: 将 `tasks`, `agents`, `workflows` 的存储从文件系统迁移至 PostgreSQL。

---

## 🚀 Sprint 2 交付内容

### 1. 项目与任务增强 (T2.1 - T2.2)
- **项目 CRUD**: 实现了 `/api/projects` 接口，支持项目的创建、查询及统计。
- **任务增强**: 任务支持优先级 (`p0-p3`)、预估工时、截止日期及混合分配。
- **混合分配**: `/api/assignees` 接口合并返回人类用户和 Agent，支持前端统一选择。

### 2. Agent 与 MCP 扩展 (T2.4 - T2.6)
- **Agent 管理**: 支持 Agent 的注册、状态监控及 MCP 配置存储。
- **MCP 协议支持**: 数据库预留 `mcp_config` 字段，支持 Agent 通过 MCP 协议读写任务。

---

## 🛠 开发指南

### 环境启动
1. 复制环境变量：`cp .env.example .env`
2. 启动容器：`docker-compose up -d`
3. 执行迁移：`cd server && pnpm db:push`
4. 填充数据：`pnpm tsx src/db/seed.ts`

### Git 规范
- **分支策略**: `main` (发布) ← `develop` (开发) ← `feat/S1.2-db-schema` (特性)
- **Commit 格式**: `feat(S1.2): 实现 Drizzle Schema 设计与迁移脚本`

---

## 📝 接口定义 (部分)

| 接口 | 方法 | 描述 |
| --- | --- | --- |
| `/api/tasks` | GET | 获取任务列表，支持 `priority`, `assignee_id` 过滤 |
| `/api/projects/:id/stats` | GET | 获取项目任务统计数据 |
| `/api/assignees` | GET | 获取可分配的人员列表（含人类和 Agent） |
| `/api/agents` | POST | 注册新的 AI Agent |

---
**提交人：** 贾天博  
**日期：** 2026-04-23
