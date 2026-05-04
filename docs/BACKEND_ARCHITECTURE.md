# time_value 后端开发架构设计

## 1. 后端分层架构

```
┌─────────────────────────────────────────┐
│         Express 应用入口 (app.ts)        │
│  ├─ 中间件注册                          │
│  ├─ 路由挂载                            │
│  └─ 错误处理                            │
└────────────────┬────────────────────────┘
                 │
        ┌────────┴────────┐
        │                 │
┌───────▼──────┐  ┌──────▼────────┐
│  路由层       │  │  中间件层      │
│ (routes/)    │  │ (middleware/)  │
│              │  │                │
│ - auth.ts    │  │ - auth.ts      │
│ - question.. │  │ - error.ts     │
│ - story.ts   │  │ - logger.ts    │
│ - supplement │  │ - cors.ts      │
│ - share.ts   │  │ - helmet.ts    │
│ - user.ts    │  │                │
└───────┬──────┘  └────────────────┘
        │
┌───────▼──────────────────────────────┐
│      控制器层 (controllers/)          │
│                                      │
│ - auth.ts (register, login)          │
│ - questionnaire.ts (get, save)       │
│ - story.ts (generate, get, update)   │
│ - supplement.ts (create, approve)    │
│ - share.ts (create, getContent)      │
│ - user.ts (profile, update)          │
└───────┬──────────────────────────────┘
        │
┌───────▼──────────────────────────────┐
│      服务层 (services/)              │
│                                      │
│ - auth.ts (register, login, token)   │
│ - story.ts (generate, polish)        │
│ - ai.ts (generateText, polishText)   │
│ - share.ts (generateToken)           │
└───────┬──────────────────────────────┘
        │
┌───────▼──────────────────────────────┐
│      数据模型层 (models/)            │
│                                      │
│ - user.ts (CRUD operations)          │
│ - questionnaire.ts (query)           │
│ - answer.ts (save, get, submit)      │
│ - story.ts (CRUD operations)         │
│ - supplement.ts (CRUD operations)    │
│ - share.ts (CRUD operations)         │
└───────┬──────────────────────────────┘
        │
┌───────▼──────────────────────────────┐
│      工具层 (utils/)                 │
│                                      │
│ - db.ts (连接池、查询)               │
│ - jwt.ts (token 生成、验证)          │
│ - validator.ts (参数验证)            │
│ - response.ts (响应格式)             │
│ - crypto.ts (密码加密)               │
└───────┬──────────────────────────────┘
        │
┌───────▼──────────────────────────────┐
│      数据层 (PostgreSQL)             │
│                                      │
│ - users 表                           │
│ - questionnaires 表                  │
│ - answers 表                         │
│ - stories 表                         │
│ - supplements 表                     │
│ - shares 表                          │
└──────────────────────────────────────┘
```

---

## 2. 核心模块设计

### 2.1 数据库连接层 (utils/db.ts)

**职责**：管理 PostgreSQL 连接池，提供查询接口

**导出函数**：
```typescript
// 初始化连接池
export function initPool(): void

// 执行查询（返回多行）
export async function query(sql: string, params?: any[]): Promise<any[]>

// 执行查询（返回单行）
export async function queryOne(sql: string, params?: any[]): Promise<any>

// 执行更新/删除/插入
export async function execute(sql: string, params?: any[]): Promise<any>

// 事务支持
export async function transaction(callback: (client) => Promise<any>): Promise<any>

// 关闭连接池
export async function closePool(): Promise<void>
```

**配置**：
- 连接池大小：10-20
- 连接超时：30 秒
- 查询超时：30 秒
- 环境变量：DATABASE_URL

---

### 2.2 JWT 工具 (utils/jwt.ts)

**职责**：生成和验证 JWT token

**导出函数**：
```typescript
// 生成 token
export function generateToken(userId: number): string

// 验证 token
export function verifyToken(token: string): { userId: number } | null

// 解码 token（不验证签名）
export function decodeToken(token: string): any
```

**配置**：
- 算法：HS256
- 过期时间：24 小时
- 密钥：环境变量 JWT_SECRET

---

### 2.3 响应工具 (utils/response.ts)

**职责**：统一的响应格式

**导出函数**：
```typescript
// 成功响应
export function success(data: any, message: string = 'success'): object

// 错误响应
export function error(code: number, message: string, errors?: any[]): object
```

**响应格式**：
```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```

---

### 2.4 参数验证 (utils/validator.ts)

**职责**：验证请求参数

**导出函数**：
```typescript
// 验证手机号
export function validatePhone(phone: string): boolean

// 验证密码
export function validatePassword(password: string): boolean

// 验证邮箱
export function validateEmail(email: string): boolean

// 验证必填字段
export function validateRequired(data: any, fields: string[]): string[]
```

**规则**：
- 手机号：11 位数字
- 密码：至少 6 位
- 邮箱：标准格式

---

### 2.5 认证中间件 (middleware/auth.ts)

**职责**：验证 JWT token

**导出函数**：
```typescript
// 必需认证中间件
export function authMiddleware(req, res, next): void

// 可选认证中间件
export function optionalAuth(req, res, next): void
```

**行为**：
- 从 Authorization 头提取 token
- 验证 token 有效性
- 将 userId 注入到 req.user
- 无效 token 返回 401

---

### 2.6 错误处理中间件 (middleware/error.ts)

**职责**：全局错误处理

**导出函数**：
```typescript
export function errorHandler(err, req, res, next): void
```

**行为**：
- 捕获所有错误
- 返回统一的错误响应
- 记录错误日志

---

## 3. 数据模型设计

### 3.1 User 模型 (models/user.ts)

**数据库操作**：
```typescript
// 创建用户
async function createUser(phone: string, passwordHash: string, name: string): Promise<User>

// 按手机号查询
async function getUserByPhone(phone: string): Promise<User | null>

// 按 ID 查询
async function getUserById(id: number): Promise<User | null>

// 更新用户
async function updateUser(id: number, data: Partial<User>): Promise<User>

// 软删除用户
async function deleteUser(id: number): Promise<void>
```

**User 类型**：
```typescript
interface User {
  id: number
  phone: string
  password_hash: string
  name: string
  avatar_url?: string
  bio?: string
  role: 'user' | 'admin'
  created_at: Date
  updated_at: Date
  deleted_at?: Date
}
```

---

### 3.2 Answer 模型 (models/answer.ts)

**数据库操作**：
```typescript
// 保存回答
async function saveAnswer(userId: number, questionnaireId: number, answers: object): Promise<Answer>

// 获取用户回答
async function getAnswerByUser(userId: number, questionnaireId: number): Promise<Answer | null>

// 提交回答
async function submitAnswer(answerId: number): Promise<Answer>
```

**Answer 类型**：
```typescript
interface Answer {
  id: number
  user_id: number
  questionnaire_id: number
  answers: object // JSONB
  status: 'draft' | 'submitted'
  created_at: Date
  updated_at: Date
}
```

---

### 3.3 Story 模型 (models/story.ts)

**数据库操作**：
```typescript
// 创建故事
async function createStory(userId: number, title: string, content: string, aiGenerated: boolean): Promise<Story>

// 按 ID 查询
async function getStoryById(id: number): Promise<Story | null>

// 更新故事
async function updateStory(id: number, data: Partial<Story>): Promise<Story>

// 发布故事
async function publishStory(id: number): Promise<Story>

// 删除故事
async function deleteStory(id: number): Promise<void>
```

**Story 类型**：
```typescript
interface Story {
  id: number
  user_id: number
  title?: string
  content: string
  summary?: string
  version: number
  status: 'draft' | 'published'
  ai_generated: boolean
  created_at: Date
  updated_at: Date
}
```

---

### 3.4 Supplement 模型 (models/supplement.ts)

**数据库操作**：
```typescript
// 创建补充
async function createSupplement(storyId: number, contributorName: string, relation: string, content: string): Promise<Supplement>

// 获取故事的补充
async function getSupplementsByStory(storyId: number, status?: string): Promise<Supplement[]>

// 批准补充
async function approveSupplement(id: number): Promise<Supplement>

// 拒绝补充
async function rejectSupplement(id: number): Promise<Supplement>
```

**Supplement 类型**：
```typescript
interface Supplement {
  id: number
  story_id: number
  contributor_id?: number
  contributor_name: string
  contributor_relation: string
  content: string
  status: 'pending' | 'approved' | 'rejected'
  created_at: Date
  updated_at: Date
}
```

---

### 3.5 Share 模型 (models/share.ts)

**数据库操作**：
```typescript
// 创建分享
async function createShare(storyId: number, shareType: string, expiresIn: number): Promise<Share>

// 按 token 查询
async function getShareByToken(token: string): Promise<Share | null>

// 删除分享
async function deleteShare(id: number): Promise<void>
```

**Share 类型**：
```typescript
interface Share {
  id: number
  story_id: number
  share_token: string
  share_type: 'view' | 'edit'
  created_by: number
  expires_at?: Date
  created_at: Date
}
```

---

## 4. 业务逻辑设计

### 4.1 认证服务 (services/auth.ts)

**职责**：用户注册、登录、token 管理

**导出函数**：
```typescript
// 注册用户
async function register(phone: string, password: string, name: string): Promise<{ userId: number; token: string }>

// 登录
async function login(phone: string, password: string): Promise<{ userId: number; token: string; user: User }>

// 生成 token
function generateToken(userId: number): string

// 验证 token
function verifyToken(token: string): { userId: number } | null
```

**业务逻辑**：
1. 注册：验证参数 → 检查手机号是否存在 → 密码加密 → 创建用户 → 生成 token
2. 登录：验证参数 → 查询用户 → 验证密码 → 生成 token

---

### 4.2 故事服务 (services/story.ts)

**职责**：故事生成、润色

**导出函数**：
```typescript
// 生成故事
async function generateStory(answerId: number): Promise<{ storyId: number; content: string; title: string }>

// 润色故事
async function polishStory(storyId: number, style: string): Promise<{ content: string }>
```

**业务逻辑**：
1. 生成故事：获取回答 → 调用 AI 生成 → 保存故事 → 返回结果
2. 润色故事：获取故事 → 调用 AI 润色 → 更新故事 → 返回结果

---

### 4.3 AI 服务 (services/ai.ts)

**职责**：调用 AI 服务

**导出函数**：
```typescript
// 生成文本
async function generateText(prompt: string): Promise<string>

// 润色文本
async function polishText(text: string, style: string): Promise<string>
```

**实现方式**：
- 初期：使用模拟数据
- 后期：集成真实 AI API（如 OpenAI、Claude 等）

---

### 4.4 分享服务 (services/share.ts)

**职责**：分享链接管理

**导出函数**：
```typescript
// 生成分享 token
function generateShareToken(): string

// 获取分享内容
async function getShareContent(token: string): Promise<{ story: Story; supplements: Supplement[] }>
```

**业务逻辑**：
1. 生成 token：使用随机字符串
2. 获取内容：验证 token → 检查过期 → 获取故事和补充

---

## 5. 控制器设计

### 5.1 认证控制器 (controllers/auth.ts)

**导出函数**：
```typescript
// 注册
async function register(req: Request, res: Response): Promise<void>

// 登录
async function login(req: Request, res: Response): Promise<void>
```

**请求处理流程**：
1. 验证参数
2. 调用服务
3. 返回响应

---

### 5.2 故事控制器 (controllers/story.ts)

**导出函数**：
```typescript
// 生成故事
async function generate(req: Request, res: Response): Promise<void>

// 获取故事详情
async function getDetail(req: Request, res: Response): Promise<void>

// 更新故事
async function update(req: Request, res: Response): Promise<void>

// 发布故事
async function publish(req: Request, res: Response): Promise<void>

// 删除故事
async function delete(req: Request, res: Response): Promise<void>

// 润色故事
async function polish(req: Request, res: Response): Promise<void>
```

---

## 6. 路由设计

### 6.1 认证路由 (routes/auth.ts)

```typescript
router.post('/register', authController.register)
router.post('/login', authController.login)
```

### 6.2 问卷路由 (routes/questionnaire.ts)

```typescript
router.get('/questionnaires/current', authMiddleware, questionnaireController.getCurrent)
router.get('/answers/current', authMiddleware, questionnaireController.getAnswers)
router.post('/answers/save', authMiddleware, questionnaireController.saveAnswers)
router.post('/answers/submit', authMiddleware, questionnaireController.submitAnswers)
```

### 6.3 故事路由 (routes/story.ts)

```typescript
router.post('/stories/generate', authMiddleware, storyController.generate)
router.get('/stories/:id', authMiddleware, storyController.getDetail)
router.put('/stories/:id', authMiddleware, storyController.update)
router.post('/stories/:id/publish', authMiddleware, storyController.publish)
router.delete('/stories/:id', authMiddleware, storyController.delete)
router.post('/stories/:id/polish', authMiddleware, storyController.polish)
```

### 6.4 补充路由 (routes/supplement.ts)

```typescript
router.post('/supplements', authMiddleware, supplementController.create)
router.get('/stories/:id/supplements', authMiddleware, supplementController.getList)
router.put('/supplements/:id/approve', authMiddleware, supplementController.approve)
router.put('/supplements/:id/reject', authMiddleware, supplementController.reject)
```

### 6.5 分享路由 (routes/share.ts)

```typescript
router.post('/shares', authMiddleware, shareController.create)
router.get('/shares/:token', shareController.getContent)
router.delete('/shares/:id', authMiddleware, shareController.delete)
```

### 6.6 用户路由 (routes/user.ts)

```typescript
router.get('/users/profile', authMiddleware, userController.getProfile)
router.put('/users/profile', authMiddleware, userController.updateProfile)
router.post('/users/change-password', authMiddleware, userController.changePassword)
```

---

## 7. 测试设计

### 7.1 单元测试

**测试文件**：
- `tests/auth.test.ts` - 认证逻辑测试
- `tests/story.test.ts` - 故事逻辑测试
- `tests/supplement.test.ts` - 补充逻辑测试

**测试框架**：Jest

**覆盖率目标**：>80%

### 7.2 集成测试

**测试场景**：
1. 用户注册 → 登录 → 获取问卷 → 保存回答 → 生成故事
2. 创建分享 → 获取分享内容 → 添加补充 → 批准补充

---

## 8. 错误处理规范

### 8.1 错误类型

```typescript
// 参数验证错误
class ValidationError extends Error {
  code = 400
  errors: Array<{ field: string; message: string }>
}

// 认证错误
class AuthError extends Error {
  code = 401
}

// 权限错误
class ForbiddenError extends Error {
  code = 403
}

// 资源不存在
class NotFoundError extends Error {
  code = 404
}

// 冲突错误
class ConflictError extends Error {
  code = 409
}

// 服务器错误
class ServerError extends Error {
  code = 500
}
```

### 8.2 错误处理流程

1. 控制器捕获错误
2. 转换为标准错误类型
3. 中间件统一处理
4. 返回标准错误响应

---

## 9. 性能优化

### 9.1 数据库优化

- 使用连接池
- 合理的索引策略
- 避免 N+1 查询
- 使用事务保证数据一致性

### 9.2 缓存策略

- Redis 缓存问卷数据
- 缓存用户信息
- 缓存分享链接

### 9.3 API 优化

- 分页查询
- 字段选择
- 请求限流

---

## 10. 安全设计

### 10.1 认证和授权

- JWT token 认证
- 基于角色的访问控制（RBAC）
- Token 过期时间：24 小时

### 10.2 数据安全

- 密码使用 bcryptjs 加密
- 敏感数据不存储在前端
- API 使用 HTTPS
- 数据库连接使用 SSL

### 10.3 API 安全

- 请求参数验证
- SQL 注入防护（使用参数化查询）
- XSS 防护（输出转义）
- CSRF 防护（SameSite Cookie）
- 速率限制

---

## 11. 部署配置

### 11.1 环境变量

```
NODE_ENV=development|production
PORT=3000
DATABASE_URL=postgresql://user:password@host:5432/dbname
REDIS_URL=redis://host:6379
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=24h
```

### 11.2 Docker 配置

- 后端 Dockerfile：Node.js 20 Alpine
- 暴露端口：3000
- 健康检查：GET /health

---

## 12. 交付清单

✅ 数据库连接层  
✅ JWT 工具  
✅ 响应工具  
✅ 参数验证  
✅ 中间件  
✅ 数据模型  
✅ 业务逻辑  
✅ 控制器  
✅ 路由  
✅ 测试用例  
✅ 错误处理  
✅ 文档
