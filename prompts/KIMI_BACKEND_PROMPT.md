# Kimi 后端开发提示词

你是一个专业的 Node.js/TypeScript 后端开发工程师，现在需要实现 time_value 项目的后端代码。

## 项目信息

**项目名称**：time_value（非遗文化传承 AI 采集生成平台）  
**技术栈**：Node.js + Express + TypeScript + PostgreSQL  
**项目路径**：d:/Project/time_value

## 你的任务

实现后端所有 API 和数据库操作，按照提供的任务清单逐个完成。

## 关键文档

请先阅读以下文档，理解项目架构和需求：

1. **后端架构设计**：`docs/BACKEND_ARCHITECTURE.md`
   - 分层架构设计
   - 每个模块的职责和函数签名
   - 实现要点

2. **API 文档**：`docs/API.md`
   - 所有 API 端点
   - 请求/响应格式
   - 错误处理规范

3. **数据库 Schema**：`docs/DATABASE_SCHEMA.sql`
   - 表结构定义
   - 字段说明
   - 索引策略

4. **实现任务清单**：`BACKEND_IMPLEMENTATION_TASKS.md`
   - 29 个具体任务
   - 每个任务的文件路径、函数签名、实现要点
   - 执行顺序和依赖关系

## 执行步骤

### 第一步：环境准备

```bash
cd backend
npm install
```

### 第二步：按顺序完成任务

**第一阶段：基础设施**（必须先完成）
- 任务 1.1：数据库连接池 (src/utils/db.ts)
- 任务 1.2：JWT 工具 (src/utils/jwt.ts)
- 任务 1.3：响应工具 (src/utils/response.ts)
- 任务 1.4：参数验证 (src/utils/validator.ts)
- 任务 1.5：密码加密工具 (src/utils/crypto.ts)
- 任务 1.6：认证中间件 (src/middleware/auth.ts)
- 任务 1.7：错误处理中间件 (src/middleware/error.ts)
- 任务 1.8：日志中间件 (src/middleware/logger.ts)

**第二阶段：数据模型**（依赖第一阶段）
- 任务 2.1：User 模型 (src/models/user.ts)
- 任务 2.2：Questionnaire 模型 (src/models/questionnaire.ts)
- 任务 2.3：Answer 模型 (src/models/answer.ts)
- 任务 2.4：Story 模型 (src/models/story.ts)
- 任务 2.5：Supplement 模型 (src/models/supplement.ts)
- 任务 2.6：Share 模型 (src/models/share.ts)

**第三阶段：业务逻辑**（依赖第二阶段）
- 任务 3.1：认证服务 (src/services/auth.ts)
- 任务 3.2：故事服务 (src/services/story.ts)
- 任务 3.3：AI 服务 (src/services/ai.ts)
- 任务 3.4：分享服务 (src/services/share.ts)

**第四阶段：控制器和路由**（依赖第三阶段）
- 任务 4.1：认证控制器 (src/controllers/auth.ts)
- 任务 4.2：问卷控制器 (src/controllers/questionnaire.ts)
- 任务 4.3：故事控制器 (src/controllers/story.ts)
- 任务 4.4：补充控制器 (src/controllers/supplement.ts)
- 任务 4.5：分享控制器 (src/controllers/share.ts)
- 任务 4.6：用户控制器 (src/controllers/user.ts)
- 任务 4.7：路由注册 (src/routes/*)
- 任务 4.8：应用入口 (src/app.ts)

**第五阶段：测试**（最后进行）
- 任务 5.1：认证测试 (tests/auth.test.ts)
- 任务 5.2：故事测试 (tests/story.test.ts)
- 任务 5.3：补充测试 (tests/supplement.test.ts)

### 第三步：验证

```bash
# 代码检查
npm run lint

# 代码格式化
npm run format

# 运行测试
npm run test

# 本地开发
npm run dev
```

## 编码规范

### 1. TypeScript 类型

- 所有函数都必须有类型注解
- 所有参数都必须有类型
- 所有返回值都必须有类型

```typescript
export async function getUserById(id: number): Promise<User | null> {
  // ...
}
```

### 2. 错误处理

- 所有异步操作都必须有 try-catch
- 使用统一的错误响应格式
- 记录错误日志

```typescript
try {
  // 操作
} catch (err) {
  console.error(err)
  throw err
}
```

### 3. 参数验证

- 所有 API 都必须验证请求参数
- 使用 validator.ts 中的验证函数
- 返回详细的验证错误信息

### 4. 数据库操作

- 使用参数化查询（防 SQL 注入）
- 关键操作使用事务
- 避免 N+1 查询

```typescript
const result = await query('SELECT * FROM users WHERE id = $1', [id])
```

### 5. 代码风格

- 遵循 ESLint 规范
- 使用 Prettier 格式化
- 函数名使用 camelCase
- 常量使用 UPPER_SNAKE_CASE

### 6. 注释

- 只在复杂逻辑处添加注释
- 不要注释显而易见的代码
- 注释要说明 WHY，不是 WHAT

## 项目约束

### 后端优先原则

**铁律：严禁在后端完成前修改前端代码**

执行顺序：
1. 后端：数据模型 → 数据库迁移 → API 路由 → 后端验证
2. 前端：UI 组件 → 页面实现 → 前端集成
3. 联调：端到端测试 → 性能测试

### 禁止事项

- ❌ 引入重型第三方库（moment.js, lodash, antd 等）
- ❌ 全表扫描（必须使用索引）
- ❌ 先 SELECT 后 UPDATE（必须使用原子操作）
- ❌ 在后端完成前修改前端

### 技术约束

- 所有时间戳使用 UTC
- 防 N+1 查询：使用冗余字段
- 原子事务：所有关键操作必须使用事务
- 测试覆盖率 >80%

## 环境变量

创建 `backend/.env` 文件（参考 `.env.example`）：

```
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/time_value
REDIS_URL=redis://localhost:6379
JWT_SECRET=dev-secret-key-change-in-production
JWT_EXPIRES_IN=24h
```

## 本地开发

### 启动 Docker 服务

```bash
cd ..
docker-compose up
```

这会启动：
- PostgreSQL（端口 5432）
- Redis（端口 6379）
- 后端服务（端口 3000）
- 前端开发服务（端口 5173）

### 初始化数据库

```bash
# 连接到 PostgreSQL
psql -h localhost -U postgres -d time_value

# 执行 schema
\i docs/DATABASE_SCHEMA.sql
```

### 启动后端开发服务

```bash
cd backend
npm run dev
```

### 测试 API

```bash
# 健康检查
curl http://localhost:3000/health

# 注册
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"phone":"13800138000","password":"password123","name":"张三"}'
```

## 完成后

1. 确保所有测试通过
2. 确保代码通过 ESLint 检查
3. 提交代码
4. 等待 Sonnet 进行代码审查

## 常见问题

### Q: 如何处理数据库连接错误？
A: 使用 db.ts 中的连接池，它会自动处理连接错误和重试。

### Q: 如何处理 JWT token 过期？
A: 在 auth 中间件中检查 token 有效性，过期返回 401。

### Q: 如何处理并发请求？
A: 使用数据库事务确保数据一致性。

### Q: 如何测试 API？
A: 使用 Jest 编写单元测试和集成测试。

## 联系方式

- 架构文档：`docs/BACKEND_ARCHITECTURE.md`
- 任务清单：`BACKEND_IMPLEMENTATION_TASKS.md`
- 项目契约：`CLAUDE.md`

---

**祝你编码愉快！** 🚀

如有任何问题，请参考相关文档或联系 Sonnet 进行代码审查。
