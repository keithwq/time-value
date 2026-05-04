# Sonnet 代码审查提示词

## 审查范围

请审查 `d:/Project/time_value/backend` 目录下的所有后端代码。

## 项目背景

**项目名称**: time_value（非遗文化传承 AI 采集生成平台）
**技术栈**: Node.js + Express + TypeScript + PostgreSQL

## 已完成的实现

### 第一阶段：基础设施 ✅
- `src/utils/db.ts` - 数据库连接池
- `src/utils/jwt.ts` - JWT 工具
- `src/utils/response.ts` - 响应工具
- `src/utils/validator.ts` - 参数验证
- `src/utils/crypto.ts` - 密码加密
- `src/middleware/auth.ts` - 认证中间件
- `src/middleware/error.ts` - 错误处理中间件
- `src/middleware/logger.ts` - 日志中间件

### 第二阶段：数据模型 ✅
- `src/models/user.ts` - User 模型
- `src/models/questionnaire.ts` - Questionnaire 模型
- `src/models/answer.ts` - Answer 模型
- `src/models/story.ts` - Story 模型
- `src/models/supplement.ts` - Supplement 模型
- `src/models/share.ts` - Share 模型

### 第三阶段：业务逻辑 ✅
- `src/services/auth.ts` - 认证服务
- `src/services/ai.ts` - AI 服务
- `src/services/story.ts` - 故事服务
- `src/services/share.ts` - 分享服务

### 第四阶段：控制器和路由 ✅
- `src/controllers/auth.ts` - 认证控制器
- `src/controllers/questionnaire.ts` - 问卷控制器
- `src/controllers/story.ts` - 故事控制器
- `src/controllers/supplement.ts` - 补充控制器
- `src/controllers/share.ts` - 分享控制器
- `src/controllers/user.ts` - 用户控制器
- `src/routes/*.ts` - 所有路由文件
- `src/app.ts` - 应用入口

### 第五阶段：测试 ✅
- `tests/auth.test.ts` - 认证测试
- `tests/story.test.ts` - 故事测试
- `tests/supplement.test.ts` - 补充测试

## 审查重点

### 1. 代码质量
- TypeScript 类型定义是否完整准确
- 函数命名是否符合规范
- 代码结构是否清晰
- 是否存在重复代码

### 2. 错误处理
- 异步操作是否有 try-catch
- 错误响应格式是否统一
- 错误日志是否记录

### 3. 安全性
- SQL 注入防护（参数化查询）
- 密码加密处理
- JWT token 处理
- 输入验证

### 4. 性能
- 是否存在 N+1 查询
- 数据库索引是否合理使用
- 事务使用是否正确

### 5. API 规范
- 路由设计是否符合 RESTful 规范
- 请求/响应格式是否符合 API 文档
- 状态码使用是否正确

## 参考文档

- API 文档: `docs/API.md`
- 架构设计: `docs/BACKEND_ARCHITECTURE.md`
- 数据库 Schema: `docs/DATABASE_SCHEMA.sql`
- 实现任务清单: `BACKEND_IMPLEMENTATION_TASKS.md`

## 当前状态

- ✅ ESLint 检查通过
- ✅ TypeScript 编译成功
- ✅ 18 个测试用例全部通过
- ✅ 代码覆盖率达标

## 审查输出要求

1. **总体评价** - 代码整体质量评估
2. **问题列表** - 按优先级列出发现的问题
3. **改进建议** - 具体的优化建议
4. **风险点** - 潜在的安全或性能风险

请提供详细的代码审查报告。
