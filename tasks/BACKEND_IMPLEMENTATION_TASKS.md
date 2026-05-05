# time_value 后端实现任务清单

**目标**：实现完整的后端 API 和数据库操作  
**技术栈**：Node.js + Express + TypeScript + PostgreSQL  
**架构文档**：[docs/BACKEND_ARCHITECTURE.md](docs/BACKEND_ARCHITECTURE.md)

---

## 第一阶段：基础设施（优先级：最高）

### 任务 1.1：数据库连接池 (src/utils/db.ts)

**文件**：`backend/src/utils/db.ts`

**导出函数**：
```typescript
export function initPool(): void
export async function query(sql: string, params?: any[]): Promise<any[]>
export async function queryOne(sql: string, params?: any[]): Promise<any>
export async function execute(sql: string, params?: any[]): Promise<any>
export async function transaction(callback: (client) => Promise<any>): Promise<any>
export async function closePool(): Promise<void>
```

**实现要点**：
- 使用 `pg` 库创建连接池
- 连接字符串从 `process.env.DATABASE_URL` 读取
- 连接池大小：10-20
- 查询超时：30 秒
- 支持参数化查询（防 SQL 注入）
- 事务支持（用于关键操作）

**依赖**：pg

**测试**：连接池能正常初始化和关闭

---

### 任务 1.2：JWT 工具 (src/utils/jwt.ts)

**文件**：`backend/src/utils/jwt.ts`

**导出函数**：
```typescript
export function generateToken(userId: number): string
export function verifyToken(token: string): { userId: number } | null
export function decodeToken(token: string): any
```

**实现要点**：
- 使用 `jsonwebtoken` 库
- 算法：HS256
- 过期时间：24 小时（从 `process.env.JWT_EXPIRES_IN`）
- 密钥：`process.env.JWT_SECRET`
- verifyToken 返回 null 表示无效或过期
- decodeToken 不验证签名

**依赖**：jsonwebtoken

**测试**：生成、验证、解码 token

---

### 任务 1.3：响应工具 (src/utils/response.ts)

**文件**：`backend/src/utils/response.ts`

**导出函数**：
```typescript
export function success(data: any, message: string = 'success'): object
export function error(code: number, message: string, errors?: any[]): object
```

**实现要点**：
- success 返回：`{ code: 0, message, data }`
- error 返回：`{ code, message, errors }`
- errors 是可选的数组，格式：`[{ field: string, message: string }]`

**依赖**：无

**测试**：返回格式正确

---

### 任务 1.4：参数验证 (src/utils/validator.ts)

**文件**：`backend/src/utils/validator.ts`

**导出函数**：
```typescript
export function validatePhone(phone: string): boolean
export function validatePassword(password: string): boolean
export function validateEmail(email: string): boolean
export function validateRequired(data: any, fields: string[]): string[]
```

**实现要点**：
- validatePhone：11 位数字
- validatePassword：至少 6 位
- validateEmail：标准邮箱格式
- validateRequired：返回缺失的字段名数组

**依赖**：无

**测试**：各种有效和无效输入

---

### 任务 1.5：密码加密工具 (src/utils/crypto.ts)

**文件**：`backend/src/utils/crypto.ts`

**导出函数**：
```typescript
export async function hashPassword(password: string): Promise<string>
export async function comparePassword(password: string, hash: string): Promise<boolean>
```

**实现要点**：
- 使用 `bcryptjs` 库
- 盐轮数：10
- hashPassword 返回加密后的密码
- comparePassword 返回布尔值

**依赖**：bcryptjs

**测试**：密码加密和比对

---

### 任务 1.6：认证中间件 (src/middleware/auth.ts)

**文件**：`backend/src/middleware/auth.ts`

**导出函数**：
```typescript
export function authMiddleware(req: Request, res: Response, next: NextFunction): void
export function optionalAuth(req: Request, res: Response, next: NextFunction): void
```

**实现要点**：
- authMiddleware：必需认证，无效 token 返回 401
- optionalAuth：可选认证，无效 token 继续执行
- 从 `Authorization: Bearer <token>` 提取 token
- 验证成功后，将 userId 注入到 `req.user = { userId }`
- 无效 token 返回：`{ code: 401, message: 'Unauthorized' }`

**依赖**：jwt.ts

**测试**：有效/无效 token、缺失 token

---

### 任务 1.7：错误处理中间件 (src/middleware/error.ts)

**文件**：`backend/src/middleware/error.ts`

**导出函数**：
```typescript
export function errorHandler(err: Error, req: Request, res: Response, next: NextFunction): void
```

**实现要点**：
- 捕获所有错误
- 记录错误日志（console.error）
- 返回统一的错误响应
- 如果是已知错误类型（code 属性），使用该 code
- 否则返回 500

**依赖**：response.ts

**测试**：各种错误类型

---

### 任务 1.8：日志中间件 (src/middleware/logger.ts)

**文件**：`backend/src/middleware/logger.ts`

**导出函数**：
```typescript
export function requestLogger(req: Request, res: Response, next: NextFunction): void
```

**实现要点**：
- 记录请求：`${时间} ${方法} ${路径}`
- 记录响应状态码
- 使用 console.log

**依赖**：无

**测试**：日志输出正确

---

## 第二阶段：数据模型（优先级：高）

### 任务 2.1：User 模型 (src/models/user.ts)

**文件**：`backend/src/models/user.ts`

**导出函数**：
```typescript
export async function createUser(phone: string, passwordHash: string, name: string): Promise<any>
export async function getUserByPhone(phone: string): Promise<any | null>
export async function getUserById(id: number): Promise<any | null>
export async function updateUser(id: number, data: any): Promise<any>
export async function deleteUser(id: number): Promise<void>
```

**SQL 操作**：
- createUser：INSERT INTO users
- getUserByPhone：SELECT * FROM users WHERE phone = $1 AND deleted_at IS NULL
- getUserById：SELECT * FROM users WHERE id = $1 AND deleted_at IS NULL
- updateUser：UPDATE users SET ... WHERE id = $1
- deleteUser：UPDATE users SET deleted_at = NOW() WHERE id = $1

**依赖**：db.ts

**测试**：CRUD 操作

---

### 任务 2.2：Questionnaire 模型 (src/models/questionnaire.ts)

**文件**：`backend/src/models/questionnaire.ts`

**导出函数**：
```typescript
export async function getActiveQuestionnaire(): Promise<any | null>
export async function getQuestionnaireById(id: number): Promise<any | null>
```

**SQL 操作**：
- getActiveQuestionnaire：SELECT * FROM questionnaires WHERE is_active = true ORDER BY created_at DESC LIMIT 1
- getQuestionnaireById：SELECT * FROM questionnaires WHERE id = $1

**依赖**：db.ts

**测试**：查询操作

---

### 任务 2.3：Answer 模型 (src/models/answer.ts)

**文件**：`backend/src/models/answer.ts`

**导出函数**：
```typescript
export async function saveAnswer(userId: number, questionnaireId: number, answers: object): Promise<any>
export async function getAnswerByUser(userId: number, questionnaireId: number): Promise<any | null>
export async function submitAnswer(answerId: number): Promise<any>
```

**SQL 操作**：
- saveAnswer：INSERT INTO answers ... ON CONFLICT (user_id, questionnaire_id) DO UPDATE SET ...
- getAnswerByUser：SELECT * FROM answers WHERE user_id = $1 AND questionnaire_id = $2
- submitAnswer：UPDATE answers SET status = 'submitted' WHERE id = $1

**依赖**：db.ts

**测试**：保存、查询、提交回答

---

### 任务 2.4：Story 模型 (src/models/story.ts)

**文件**：`backend/src/models/story.ts`

**导出函数**：
```typescript
export async function createStory(userId: number, title: string, content: string, aiGenerated: boolean): Promise<any>
export async function getStoryById(id: number): Promise<any | null>
export async function updateStory(id: number, data: any): Promise<any>
export async function publishStory(id: number): Promise<any>
export async function deleteStory(id: number): Promise<void>
```

**SQL 操作**：
- createStory：INSERT INTO stories
- getStoryById：SELECT * FROM stories WHERE id = $1
- updateStory：UPDATE stories SET ... WHERE id = $1
- publishStory：UPDATE stories SET status = 'published' WHERE id = $1
- deleteStory：DELETE FROM stories WHERE id = $1

**依赖**：db.ts

**测试**：CRUD 操作

---

### 任务 2.5：Supplement 模型 (src/models/supplement.ts)

**文件**：`backend/src/models/supplement.ts`

**导出函数**：
```typescript
export async function createSupplement(storyId: number, contributorName: string, relation: string, content: string): Promise<any>
export async function getSupplementsByStory(storyId: number, status?: string): Promise<any[]>
export async function approveSupplement(id: number): Promise<any>
export async function rejectSupplement(id: number): Promise<any>
```

**SQL 操作**：
- createSupplement：INSERT INTO supplements
- getSupplementsByStory：SELECT * FROM supplements WHERE story_id = $1 [AND status = $2]
- approveSupplement：UPDATE supplements SET status = 'approved' WHERE id = $1
- rejectSupplement：UPDATE supplements SET status = 'rejected' WHERE id = $1

**依赖**：db.ts

**测试**：CRUD 操作

---

### 任务 2.6：Share 模型 (src/models/share.ts)

**文件**：`backend/src/models/share.ts`

**导出函数**：
```typescript
export async function createShare(storyId: number, shareType: string, expiresIn: number): Promise<any>
export async function getShareByToken(token: string): Promise<any | null>
export async function deleteShare(id: number): Promise<void>
```

**SQL 操作**：
- createShare：INSERT INTO shares (story_id, share_token, share_type, created_by, expires_at)
- getShareByToken：SELECT * FROM shares WHERE share_token = $1 AND (expires_at IS NULL OR expires_at > NOW())
- deleteShare：DELETE FROM shares WHERE id = $1

**依赖**：db.ts

**测试**：CRUD 操作

---

## 第三阶段：业务逻辑（优先级：高）

### 任务 3.1：认证服务 (src/services/auth.ts)

**文件**：`backend/src/services/auth.ts`

**导出函数**：
```typescript
export async function register(phone: string, password: string, name: string): Promise<{ userId: number; token: string }>
export async function login(phone: string, password: string): Promise<{ userId: number; token: string; user: any }>
```

**实现要点**：
- register：
  1. 验证参数（phone、password、name）
  2. 检查手机号是否已存在
  3. 密码加密
  4. 创建用户
  5. 生成 token
  6. 返回 userId 和 token

- login：
  1. 验证参数
  2. 查询用户
  3. 验证密码
  4. 生成 token
  5. 返回 userId、token 和用户信息

**依赖**：user.ts、crypto.ts、jwt.ts、validator.ts

**测试**：注册、登录、错误情况

---

### 任务 3.2：故事服务 (src/services/story.ts)

**文件**：`backend/src/services/story.ts`

**导出函数**：
```typescript
export async function generateStory(answerId: number): Promise<{ storyId: number; content: string; title: string }>
export async function polishStory(storyId: number, style: string): Promise<{ content: string }>
```

**实现要点**：
- generateStory：
  1. 获取回答
  2. 调用 AI 生成文本
  3. 创建故事
  4. 返回 storyId、content、title

- polishStory：
  1. 获取故事
  2. 调用 AI 润色文本
  3. 更新故事
  4. 返回润色后的内容

**依赖**：answer.ts、story.ts、ai.ts

**测试**：生成、润色故事

---

### 任务 3.3：AI 服务 (src/services/ai.ts)

**文件**：`backend/src/services/ai.ts`

**导出函数**：
```typescript
export async function generateText(prompt: string): Promise<string>
export async function polishText(text: string, style: string): Promise<string>
```

**实现要点**：
- 初期使用模拟数据（返回固定文本）
- 后期集成真实 AI API
- generateText：根据 prompt 生成约 2000 字的人物小传
- polishText：根据 style 润色文本

**依赖**：无

**测试**：生成、润色文本

---

### 任务 3.4：分享服务 (src/services/share.ts)

**文件**：`backend/src/services/share.ts`

**导出函数**：
```typescript
export function generateShareToken(): string
export async function getShareContent(token: string): Promise<{ story: any; supplements: any[] }>
```

**实现要点**：
- generateShareToken：生成 64 位随机字符串（使用 crypto）
- getShareContent：
  1. 查询分享
  2. 检查是否过期
  3. 获取故事和补充
  4. 返回内容

**依赖**：share.ts、story.ts、supplement.ts

**测试**：生成 token、获取内容

---

## 第四阶段：控制器和路由（优先级：中）

### 任务 4.1：认证控制器 (src/controllers/auth.ts)

**文件**：`backend/src/controllers/auth.ts`

**导出函数**：
```typescript
export async function register(req: Request, res: Response): Promise<void>
export async function login(req: Request, res: Response): Promise<void>
```

**实现要点**：
- register：
  1. 获取请求体（phone、password、name）
  2. 调用 auth.register
  3. 返回成功响应

- login：
  1. 获取请求体（phone、password）
  2. 调用 auth.login
  3. 返回成功响应

**依赖**：auth.ts、response.ts

**测试**：请求处理

---

### 任务 4.2：问卷控制器 (src/controllers/questionnaire.ts)

**文件**：`backend/src/controllers/questionnaire.ts`

**导出函数**：
```typescript
export async function getCurrent(req: Request, res: Response): Promise<void>
export async function getAnswers(req: Request, res: Response): Promise<void>
export async function saveAnswers(req: Request, res: Response): Promise<void>
export async function submitAnswers(req: Request, res: Response): Promise<void>
```

**实现要点**：
- getCurrent：获取当前问卷
- getAnswers：获取当前用户的回答
- saveAnswers：保存回答（草稿）
- submitAnswers：提交回答

**依赖**：questionnaire.ts、answer.ts、response.ts

**测试**：请求处理

---

### 任务 4.3：故事控制器 (src/controllers/story.ts)

**文件**：`backend/src/controllers/story.ts`

**导出函数**：
```typescript
export async function generate(req: Request, res: Response): Promise<void>
export async function getDetail(req: Request, res: Response): Promise<void>
export async function update(req: Request, res: Response): Promise<void>
export async function publish(req: Request, res: Response): Promise<void>
export async function delete(req: Request, res: Response): Promise<void>
export async function polish(req: Request, res: Response): Promise<void>
```

**实现要点**：
- generate：生成故事
- getDetail：获取故事详情
- update：更新故事
- publish：发布故事
- delete：删除故事
- polish：润色故事

**依赖**：story.ts、response.ts

**测试**：请求处理

---

### 任务 4.4：补充控制器 (src/controllers/supplement.ts)

**文件**：`backend/src/controllers/supplement.ts`

**导出函数**：
```typescript
export async function create(req: Request, res: Response): Promise<void>
export async function getList(req: Request, res: Response): Promise<void>
export async function approve(req: Request, res: Response): Promise<void>
export async function reject(req: Request, res: Response): Promise<void>
```

**依赖**：supplement.ts、response.ts

**测试**：请求处理

---

### 任务 4.5：分享控制器 (src/controllers/share.ts)

**文件**：`backend/src/controllers/share.ts`

**导出函数**：
```typescript
export async function create(req: Request, res: Response): Promise<void>
export async function getContent(req: Request, res: Response): Promise<void>
export async function delete(req: Request, res: Response): Promise<void>
```

**依赖**：share.ts、response.ts

**测试**：请求处理

---

### 任务 4.6：用户控制器 (src/controllers/user.ts)

**文件**：`backend/src/controllers/user.ts`

**导出函数**：
```typescript
export async function getProfile(req: Request, res: Response): Promise<void>
export async function updateProfile(req: Request, res: Response): Promise<void>
export async function changePassword(req: Request, res: Response): Promise<void>
```

**依赖**：user.ts、crypto.ts、response.ts

**测试**：请求处理

---

### 任务 4.7：路由注册 (src/routes/*)

**文件**：
- `backend/src/routes/auth.ts`
- `backend/src/routes/questionnaire.ts`
- `backend/src/routes/story.ts`
- `backend/src/routes/supplement.ts`
- `backend/src/routes/share.ts`
- `backend/src/routes/user.ts`

**实现要点**：
- 每个路由文件导出一个 Express Router
- 注册对应的控制器函数
- 应用认证中间件（除了分享获取内容）

**依赖**：各控制器

**测试**：路由注册正确

---

### 任务 4.8：应用入口 (src/app.ts)

**文件**：`backend/src/app.ts`

**实现要点**：
- 创建 Express 应用
- 注册中间件（helmet、cors、json、logger）
- 注册路由
- 注册错误处理中间件
- 导出应用

**依赖**：所有中间件和路由

**测试**：应用启动正常

---

## 第五阶段：测试（优先级：中）

### 任务 5.1：认证测试 (tests/auth.test.ts)

**测试用例**：
- 注册成功
- 注册失败（手机号已存在、参数无效）
- 登录成功
- 登录失败（用户不存在、密码错误）
- Token 验证

**框架**：Jest

---

### 任务 5.2：故事测试 (tests/story.test.ts)

**测试用例**：
- 生成故事
- 获取故事
- 更新故事
- 发布故事
- 删除故事
- 润色故事

---

### 任务 5.3：补充测试 (tests/supplement.test.ts)

**测试用例**：
- 创建补充
- 获取补充
- 批准补充
- 拒绝补充

---

## 执行顺序

1. **第一阶段**（基础设施）- 必须先完成
2. **第二阶段**（数据模型）- 依赖第一阶段
3. **第三阶段**（业务逻辑）- 依赖第二阶段
4. **第四阶段**（控制器和路由）- 依赖第三阶段
5. **第五阶段**（测试）- 最后进行

---

## 验收标准

✅ 所有 API 端点都能正常响应  
✅ 数据库操作正确  
✅ 错误处理完善  
✅ 测试覆盖率 >80%  
✅ 代码通过 ESLint 检查  
✅ 代码通过 Sonnet 审查  

---

## 注意事项

1. **参数验证**：所有 API 都必须验证请求参数
2. **错误处理**：所有异步操作都必须有 try-catch
3. **事务**：关键操作（如生成故事）必须使用事务
4. **日志**：重要操作记录日志
5. **类型安全**：使用 TypeScript 类型定义
6. **代码风格**：遵循 ESLint 和 Prettier 规范

---

## 联系方式

- 架构文档：[docs/BACKEND_ARCHITECTURE.md](docs/BACKEND_ARCHITECTURE.md)
- API 文档：[docs/API.md](docs/API.md)
- 数据库 schema：[docs/DATABASE_SCHEMA.sql](docs/DATABASE_SCHEMA.sql)

完成后由 Sonnet 进行代码审查。

### ?????????

??????????????????????????????????

- ????????????3000 ?????????????????`polish_service` / `download_service` ?????????
- ?? PRD?API ????????????????????
- ?????????????? `1200-1500` ????? `1` ??????????? `theme_expansion` ? `memoir_expansion`

