# time_value 前端开发架构设计

## 1. 前端分层架构

```
┌─────────────────────────────────────────┐
│         uni-app 应用入口 (main.ts)      │
│  ├─ Vue 3 应用初始化                    │
│  ├─ Pinia 状态管理初始化                │
│  └─ 全局配置                            │
└────────────────┬────────────────────────┘
                 │
        ┌────────┴────────┐
        │                 │
┌───────▼──────┐  ┌──────▼────────┐
│  路由层       │  │  中间件层      │
│ (pages/)     │  │ (utils/)       │
│              │  │                │
│ - auth/      │  │ - auth.ts      │
│ - home/      │  │ - request.ts   │
│ - collect/   │  │ - storage.ts   │
│ - generate/  │  │ - validator.ts │
│ - story/     │  │                │
│ - supplement │  │                │
│ - user/      │  │                │
└───────┬──────┘  └────────────────┘
        │
┌───────▼──────────────────────────────┐
│      组件层 (components/)            │
│                                      │
│ - common/                            │
│   ├─ Header.vue                      │
│   ├─ Footer.vue                      │
│   ├─ Loading.vue                     │
│   └─ Modal.vue                       │
│ - form/                              │
│   ├─ QuestionnaireForm.vue           │
│   ├─ TextInput.vue                   │
│   └─ RadioGroup.vue                  │
│ - story/                             │
│   ├─ StoryCard.vue                   │
│   ├─ StoryEditor.vue                 │
│   └─ StoryViewer.vue                 │
│ - supplement/                        │
│   ├─ SupplementForm.vue              │
│   └─ SupplementList.vue              │
└───────┬──────────────────────────────┘
        │
┌───────▼──────────────────────────────┐
│      状态管理层 (stores/)            │
│                                      │
│ - auth.ts (用户认证状态)             │
│ - questionnaire.ts (问卷状态)        │
│ - story.ts (故事状态)                │
│ - user.ts (用户信息状态)             │
│ - ui.ts (UI 状态)                    │
└───────┬──────────────────────────────┘
        │
┌───────▼──────────────────────────────┐
│      服务层 (services/)              │
│                                      │
│ - api.ts (API 请求)                  │
│ - auth.ts (认证逻辑)                 │
│ - storage.ts (本地存储)              │
│ - validator.ts (表单验证)            │
└───────┬──────────────────────────────┘
        │
┌───────▼──────────────────────────────┐
│      工具层 (utils/)                 │
│                                      │
│ - http.ts (HTTP 客户端)              │
│ - format.ts (数据格式化)             │
│ - constants.ts (常量)                │
│ - helpers.ts (辅助函数)              │
└───────┬──────────────────────────────┘
        │
┌───────▼──────────────────────────────┐
│      后端 API (Node.js)              │
│                                      │
│ - http://localhost:3000/api/*        │
└──────────────────────────────────────┘
```

---

## 2. 页面结构设计

### 2.1 页面路由

```
/
├── /auth
│   ├── /login          # 登录页
│   └── /register       # 注册页
├── /home               # 首页
├── /collect
│   ├── /questionnaire  # 问卷填写
│   └── /review         # 回答审核
├── /generate
│   ├── /generating     # 生成中
│   └── /result         # 生成结果
├── /story
│   ├── /:id            # 故事详情
│   ├── /:id/edit       # 故事编辑
│   └── /:id/share      # 分享页面
├── /supplement
│   ├── /add            # 添加补充
│   └── /list           # 补充列表
├── /share/:token       # 分享链接（无需认证）
└── /user
    ├── /profile        # 个人信息
    └── /settings       # 设置
```

### 2.2 页面职责

| 页面 | 职责 | 状态 | 存储 |
|------|------|------|------|
| login | 用户登录 | auth | localStorage |
| register | 用户注册 | auth | localStorage |
| home | 首页导航 | ui | - |
| questionnaire | 问卷填写 | questionnaire | localStorage |
| review | 回答审核 | questionnaire | - |
| generating | 生成进度 | story | - |
| result | 生成结果 | story | localStorage |
| story/:id | 故事详情 | story | - |
| story/:id/edit | 故事编辑 | story | localStorage |
| story/:id/share | 分享设置 | story | - |
| supplement/add | 添加补充 | story | localStorage |
| supplement/list | 补充列表 | story | - |
| share/:token | 分享查看 | - | - |
| user/profile | 个人信息 | user | - |
| user/settings | 设置 | ui | localStorage |

---

## 3. 状态管理设计（Pinia）

### 3.1 auth.ts - 认证状态

```typescript
interface AuthState {
  token: string | null
  userId: number | null
  user: User | null
  isLoading: boolean
  error: string | null
}

// Actions
- login(phone, password)
- register(phone, password, name)
- logout()
- refreshToken()
- checkAuth()

// Getters
- isAuthenticated
- currentUser
- hasToken
```

### 3.2 questionnaire.ts - 问卷状态

```typescript
interface QuestionnaireState {
  current: Questionnaire | null
  answers: Record<string, any>
  status: 'draft' | 'submitted'
  isLoading: boolean
  error: string | null
}

// Actions
- fetchQuestionnaire()
- saveAnswers(answers)
- submitAnswers()
- loadDraft()
- clearDraft()

// Getters
- currentAnswers
- isDraft
- isComplete
```

### 3.3 story.ts - 故事状态

```typescript
interface StoryState {
  current: Story | null
  list: Story[]
  isLoading: boolean
  error: string | null
  generatingProgress: number
}

// Actions
- fetchStory(id)
- fetchStories()
- generateStory(answerId)
- updateStory(id, data)
- publishStory(id)
- deleteStory(id)
- polishStory(id, style)

// Getters
- currentStory
- allStories
- isGenerating
```

### 3.4 user.ts - 用户状态

```typescript
interface UserState {
  profile: User | null
  isLoading: boolean
  error: string | null
}

// Actions
- fetchProfile()
- updateProfile(data)
- changePassword(oldPassword, newPassword)

// Getters
- userInfo
- userName
```

### 3.5 ui.ts - UI 状态

```typescript
interface UIState {
  theme: 'light' | 'dark'
  language: 'zh' | 'en'
  showLoading: boolean
  showModal: boolean
  modalContent: any
}

// Actions
- setTheme(theme)
- setLanguage(language)
- showLoadingModal()
- hideLoadingModal()
- showConfirmModal(content)

// Getters
- isDarkMode
- currentLanguage
```

---

## 4. 组件架构

### 4.1 通用组件

**Header.vue** - 页面头部
- 显示标题
- 返回按钮
- 菜单按钮

**Footer.vue** - 页面底部
- 导航栏
- 快捷操作

**Loading.vue** - 加载动画
- 全屏加载
- 局部加载

**Modal.vue** - 模态框
- 确认对话框
- 提示对话框

### 4.2 表单组件

**QuestionnaireForm.vue** - 问卷表单
- 动态问题渲染
- 实时保存
- 进度显示

**TextInput.vue** - 文本输入
- 单行/多行
- 字数限制
- 验证提示

**RadioGroup.vue** - 单选组
- 选项列表
- 选中状态

### 4.3 故事组件

**StoryCard.vue** - 故事卡片
- 故事摘要
- 操作按钮
- 状态标签

**StoryEditor.vue** - 故事编辑器
- 富文本编辑
- 自动保存
- 版本管理

**StoryViewer.vue** - 故事查看器
- 格式化显示
- 分享按钮
- 补充列表

### 4.4 补充组件

**SupplementForm.vue** - 补充表单
- 贡献者信息
- 内容输入
- 提交按钮

**SupplementList.vue** - 补充列表
- 补充项目
- 审核状态
- 操作按钮

---

## 5. 服务层设计

### 5.1 api.ts - API 请求

```typescript
// 认证
- POST /api/auth/register
- POST /api/auth/login

// 问卷
- GET /api/questionnaires/current
- GET /api/answers/current
- POST /api/answers/save
- POST /api/answers/submit

// 故事
- POST /api/stories/generate
- GET /api/stories/:id
- PUT /api/stories/:id
- POST /api/stories/:id/publish
- DELETE /api/stories/:id
- POST /api/stories/:id/polish

// 补充
- POST /api/supplements
- GET /api/stories/:id/supplements
- PUT /api/supplements/:id/approve
- PUT /api/supplements/:id/reject

// 分享
- POST /api/shares
- GET /api/shares/:token
- DELETE /api/shares/:id

// 用户
- GET /api/users/profile
- PUT /api/users/profile
- POST /api/users/change-password
```

### 5.2 auth.ts - 认证逻辑

```typescript
- login(phone, password): Promise<{ token, user }>
- register(phone, password, name): Promise<{ token, user }>
- logout(): void
- getToken(): string | null
- setToken(token): void
- clearToken(): void
- isTokenValid(): boolean
```

### 5.3 storage.ts - 本地存储

```typescript
// 草稿保存
- saveDraft(key, data): void
- loadDraft(key): any
- clearDraft(key): void

// Token 管理
- saveToken(token): void
- getToken(): string | null
- clearToken(): void

// 用户信息
- saveUser(user): void
- getUser(): User | null
- clearUser(): void
```

### 5.4 validator.ts - 表单验证

```typescript
- validatePhone(phone): boolean
- validatePassword(password): boolean
- validateEmail(email): boolean
- validateRequired(data, fields): string[]
- validateForm(data, rules): ValidationError[]
```

---

## 6. 工具层设计

### 6.1 http.ts - HTTP 客户端

```typescript
class HttpClient {
  - get(url, config)
  - post(url, data, config)
  - put(url, data, config)
  - delete(url, config)
  - setAuthToken(token)
  - removeAuthToken()
}
```

**特性**：
- 自动添加 Authorization 头
- 统一错误处理
- 请求/响应拦截
- 超时控制

### 6.2 format.ts - 数据格式化

```typescript
- formatDate(date): string
- formatTime(time): string
- formatPhone(phone): string
- truncateText(text, length): string
- highlightText(text, keyword): string
```

### 6.3 constants.ts - 常量

```typescript
- API_BASE_URL
- REQUEST_TIMEOUT
- TOKEN_KEY
- USER_KEY
- DRAFT_KEY
- STORY_STATUS
- SUPPLEMENT_STATUS
```

### 6.4 helpers.ts - 辅助函数

```typescript
- debounce(fn, delay)
- throttle(fn, delay)
- deepClone(obj)
- mergeObjects(obj1, obj2)
- getQueryParam(key)
```

---

## 7. 数据流向

### 7.1 登录流程

```
Login Page
    ↓
Input: phone, password
    ↓
auth.login() → API POST /api/auth/login
    ↓
Response: { token, user }
    ↓
Store token in localStorage
Store user in Pinia (auth store)
    ↓
Redirect to /home
```

### 7.2 问卷填写流程

```
Questionnaire Page
    ↓
Load current questionnaire
    ↓
User fills answers
    ↓
Auto-save to localStorage (every 30s)
    ↓
User submits
    ↓
API POST /api/answers/submit
    ↓
Clear draft
Redirect to /generate/generating
```

### 7.3 故事生成流程

```
Generate Page
    ↓
API POST /api/stories/generate
    ↓
Poll progress (every 2s)
    ↓
Show progress bar
    ↓
Generation complete
    ↓
Redirect to /generate/result
Display story
```

### 7.4 故事编辑流程

```
Story Edit Page
    ↓
Load story from API
    ↓
User edits content
    ↓
Auto-save to localStorage
    ↓
User publishes
    ↓
API PUT /api/stories/:id
    ↓
Update Pinia store
Show success message
```

---

## 8. 本地存储策略

### 8.1 存储项

| Key | 内容 | 过期时间 | 用途 |
|-----|------|---------|------|
| `token` | JWT token | 24h | 认证 |
| `user` | 用户信息 | 24h | 用户状态 |
| `draft_answers` | 问卷草稿 | 7d | 问卷保存 |
| `draft_story` | 故事草稿 | 7d | 故事编辑 |
| `draft_supplement` | 补充草稿 | 7d | 补充编辑 |
| `theme` | 主题设置 | 永久 | UI 状态 |
| `language` | 语言设置 | 永久 | UI 状态 |

### 8.2 存储管理

```typescript
// 自动清理过期数据
- 应用启动时检查过期时间
- 清理超过过期时间的数据
- 保留用户设置（主题、语言）

// 防止数据丢失
- 关键操作前保存到 localStorage
- 页面卸载前保存状态
- 网络错误时恢复本地数据
```

---

## 9. 错误处理

### 9.1 错误类型

```typescript
// 网络错误
- NetworkError: 网络连接失败
- TimeoutError: 请求超时
- ServerError: 服务器错误

// 业务错误
- ValidationError: 参数验证失败
- AuthError: 认证失败
- PermissionError: 权限不足
- NotFoundError: 资源不存在

// 本地错误
- StorageError: 存储操作失败
- ValidationError: 表单验证失败
```

### 9.2 错误处理流程

```
API Request
    ↓
Error occurs
    ↓
Catch error
    ↓
Transform to standard error type
    ↓
Show error message to user
    ↓
Log error
    ↓
Retry or fallback
```

### 9.3 用户提示

- 网络错误：显示重试按钮
- 参数错误：显示字段提示
- 服务器错误：显示通用错误信息
- 认证失败：跳转到登录页

---

## 10. 性能优化

### 10.1 代码分割

```typescript
// 路由级别代码分割
const Login = () => import('@/pages/auth/login.vue')
const Home = () => import('@/pages/home/index.vue')
const Story = () => import('@/pages/story/detail.vue')
```

### 10.2 组件优化

- 使用 `<script setup>` 简化组件
- 使用 `v-show` 替代 `v-if`（频繁切换）
- 使用 `computed` 缓存计算结果
- 使用 `watch` 监听状态变化

### 10.3 列表优化

- 虚拟滚动（长列表）
- 分页加载
- 图片懒加载
- 防抖搜索

### 10.4 网络优化

- 请求合并
- 响应缓存
- 离线支持
- 增量更新

---

## 11. 测试策略

### 11.1 单元测试

**测试文件**：
- `tests/unit/stores/*.spec.ts` - Pinia store 测试
- `tests/unit/services/*.spec.ts` - 服务层测试
- `tests/unit/utils/*.spec.ts` - 工具函数测试

**覆盖率目标**：>80%

### 11.2 组件测试

**测试文件**：
- `tests/components/*.spec.ts` - 组件测试

**测试场景**：
- 组件渲染
- 用户交互
- 状态更新
- 事件触发

### 11.3 集成测试

**测试场景**：
1. 用户登录 → 首页 → 问卷填写 → 生成故事
2. 查看故事 → 编辑 → 发布 → 分享
3. 分享链接 → 查看故事 → 添加补充

---

## 12. 安全设计

### 12.1 认证安全

- JWT token 存储在 localStorage
- 自动刷新 token（过期前）
- 登出时清除 token
- 敏感操作需要重新认证

### 12.2 数据安全

- 敏感数据不存储在 localStorage
- 使用 HTTPS 传输
- 请求参数验证
- 响应数据验证

### 12.3 XSS 防护

- Vue 3 自动转义
- 使用 `v-text` 替代 `{{ }}`（用户输入）
- 使用 `innerText` 替代 `innerHTML`
- 内容安全策略（CSP）

---

## 13. 适配性设计

### 13.1 响应式布局

```css
/* 移动端 */
@media (max-width: 768px) {
  - 单列布局
  - 大字体（≥18px）
  - 大触控区域（≥48px）
}

/* 平板 */
@media (768px < width < 1024px) {
  - 两列布局
  - 适中字体
}

/* 桌面 */
@media (min-width: 1024px) {
  - 多列布局
  - 标准字体
}
```

### 13.2 小程序适配

- 使用 uni-app 条件编译
- 小程序特定 API（分享、支付等）
- 小程序权限申请
- 小程序性能优化

---

## 14. 部署配置

### 14.1 环境变量

```
VITE_API_BASE_URL=http://localhost:3000
VITE_REQUEST_TIMEOUT=30000
VITE_APP_NAME=time_value
VITE_APP_VERSION=1.0.0
```

### 14.2 构建配置

```typescript
// vite.config.ts
- 代码分割
- 资源优化
- 源映射
- 环境变量
```

### 14.3 部署目标

- 网页版：静态托管（CDN）
- 小程序版：微信小程序平台
- 移动版：App Store / Google Play

---

## 15. 交付清单

✅ 页面结构设计  
✅ 状态管理设计  
✅ 组件架构设计  
✅ 服务层设计  
✅ 工具层设计  
✅ 数据流向设计  
✅ 本地存储策略  
✅ 错误处理规范  
✅ 性能优化方案  
✅ 测试策略  
✅ 安全设计  
✅ 适配性设计  
✅ 部署配置  

---

## 16. 下一步

完成前端架构设计后，进入**前端实现阶段**：
- 创建前端实现任务清单
- 创建前端 Kimi 提示词
- 按阶段实现前端代码
