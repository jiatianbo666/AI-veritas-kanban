import 'dotenv/config';
import { validateEnv } from './config/env.js';
validateEnv();

import express from 'express';
import helmet from 'helmet';
import compression from 'compression';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { createServer } from 'http';
import { createLogger } from './lib/logger.js';
import { errorHandler } from './middleware/error-handler.js';
import { requestIdMiddleware } from './middleware/request-id.js';
import { authenticate } from './middleware/auth.js';
import authRoutes from './routes/auth.js';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger.js';

// 导入新的和改造后的路由
import taskRoutes from './routes/tasks.js';
import agentRoutes from './routes/agents.js';
import projectRoutes from './routes/projects.js';
import workflowRoutes from './routes/workflows.js';

const log = createLogger('server');

const app = express();
const PORT = process.env.PORT || 3001;

// 基本中间件
app.use(helmet());
app.use(compression());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(requestIdMiddleware);

// 静态文件服务 (如果需要)
// app.use(express.static('public'));

// API 文档
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// 认证路由
app.use('/api/auth', authRoutes);

// API 路由
// 所有核心 API 路由现在都需要认证
app.use('/api/tasks', authenticate, taskRoutes);
app.use('/api/agents', authenticate, agentRoutes);
app.use('/api/projects', authenticate, projectRoutes);
app.use('/api/workflows', authenticate, workflowRoutes);

// 错误处理中间件
app.use(errorHandler);

const server = createServer(app);

async function main() {
  try {
    // 在这里可以添加数据库连接检查等启动任务
    log.info('Database connection successful.');

    server.listen(PORT, () => {
      log.info(`Server is running on http://localhost:${PORT}`);
      log.info(`API docs available at http://localhost:${PORT}/api-docs`);
    });
  } catch (err) {
    log.fatal({ err }, 'Failed to start server');
    process.exit(1);
  }
}

main();

// 优雅关闭
const gracefulShutdown = async (signal: string) => {
  log.info(`Received ${signal}, shutting down gracefully...`);
  server.close(() => {
    log.info('HTTP server closed.');
    // 在这里可以添加数据库连接关闭等清理操作
    process.exit(0);
  });
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
