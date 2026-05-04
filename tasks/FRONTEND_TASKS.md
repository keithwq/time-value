# time_value 前端实现任务清单

**目标**：实现完整的前端页面和组件  
**技术栈**：uni-app + Vue 3 + TypeScript + Pinia  
**架构文档**：[docs/FRONTEND_ARCHITECTURE.md](../docs/FRONTEND_ARCHITECTURE.md)

---

## 第一阶段：基础设施（优先级：最高）

### 任务 1.1：HTTP 客户端 (src/utils/http.ts)

**文件**：`frontend/src/utils/http.ts`

**导出函数**：
```typescript
export class HttpClient {
  get(url: string, config?: any): Promise<any>
  post(url: string, data?: any, config?: any): Promise<any>
  put(url: string, data?: any, config?: any): Promise<any>
  delete(url: string, config?: any): Promise<any>
  setAuthToken(token: string): void
  removeAuthToken(): void
}

export const http = new HttpClient()
```

**实现要点**：
- 基于 uni.request 封装
- 自动添加 Authorization 头
- 统一错误处理
- 请求/响应拦截
- 超时控制（30 秒）
- 环境变量配置

**依赖**：无

**测试**：HTTP 请求正常工作

---

### 任务 1.2：本地存储工具 (src/utils/storage.ts)

**文件**：`frontend/src/utils/storage.ts`

**导出函数**：
```typescript
export function setStorage(key: string, value: any): void
export function getStorage(key: string): any
export function removeStorage(key: string): void
export function clearStorage(): void
export function setToken(token: string): void
export function getToken(): string | null
export function clearToken(): void
```

**实现要点**：
- 使用 uni.setStorage / uni.getStorage
- JSON 序列化/反序列化
- 错误处理
- 过期时间管理

**依赖**：无

**测试**：存储操作正常工作

---

### 任务 1.3：表单验证工具 (src/utils/validator.ts)

**文件**：`frontend/src/utils/validator.ts`

**导出函数**：
```typescript
export function validatePhone(phone: string): boolean
export function validatePassword(password: string): boolean
export function validateEmail(email: string): boolean
export function validateRequired(data: any, fields: string[]): string[]
export function validateForm(data: any, rules: any): any[]
```

**实现要点**：
- 手机号：11 位数字
- 密码：至少 6 位
- 邮箱：标准格式
- 必填字段检查
- 自定义规则支持

**依赖**：无

**测试**：验证规则正确

---

### 任务 1.4：数据格式化工具 (src/utils/format.ts)

**文件**：`frontend/src/utils/format.ts`

**导出函数**：
```typescript
export function formatDate(date: Date | string): string
export function formatTime(time: Date | string): string
export function formatPhone(phone: string): string
export function truncateText(text: string, length: number): string
export function highlightText(text: string, keyword: string): string
```

**实现要点**：
- 日期格式化（YYYY-MM-DD）
- 时间格式化（HH:mm:ss）
- 手机号格式化（13800138000 → 138****8000）
- 文本截断
- 关键词高亮

**依赖**：无

**测试**：格式化结果正确

---

### 任务 1.5：常量定义 (src/utils/constants.ts)

**文件**：`frontend/src/utils/constants.ts`

**导出常量**：
```typescript
export const API_BASE_URL = process.env.VITE_API_BASE_URL
export const REQUEST_TIMEOUT = 30000
export const TOKEN_KEY = 'token'
export const USER_KEY = 'user'
export const DRAFT_ANSWERS_KEY = 'draft_answers'
export const DRAFT_STORY_KEY = 'draft_story'

export const STORY_STATUS = {
  DRAFT: 'draft',
  PUBLISHED: 'published'
}

export const SUPPLEMENT_STATUS = {
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected'
}
```

**依赖**：无

**测试**：常量定义正确

---

### 任务 1.6：API 服务 (src/services/api.ts)

**文件**：`frontend/src/services/api.ts`

**导出函数**：
```typescript
// 认证
export async function login(phone: string, password: string): Promise<any>
export async function register(phone: string, password: string, name: string): Promise<any>

// 问卷
export async function getQuestionnaire(): Promise<any>
export async function getAnswers(): Promise<any>
export async function saveAnswers(answers: any): Promise<any>
export async function submitAnswers(): Promise<any>

// 故事
export async function generateStory(answerId: number): Promise<any>
export async function getStory(id: number): Promise<any>
export async function updateStory(id: number, data: any): Promise<any>
export async function publishStory(id: number): Promise<any>
export async function deleteStory(id: number): Promise<any>
export async function polishStory(id: number, style: string): Promise<any>

// 补充
export async function createSupplement(data: any): Promise<any>
export async function getSupplements(storyId: number): Promise<any>

// 分享
export async function createShare(storyId: number, data: any): Promise<any>
export async function getShareContent(token: string): Promise<any>

// 用户
export async function getProfile(): Promise<any>
export async function updateProfile(data: any): Promise<any>
```

**实现要点**：
- 使用 http 客户端
- 统一错误处理
- 请求参数验证
- 响应数据转换

**依赖**：http.ts

**测试**：API 调用正常

---

## 第二阶段：状态管理（优先级：高）

### 任务 2.1：认证 Store (src/stores/auth.ts)

**文件**：`frontend/src/stores/auth.ts`

**导出 Store**：
```typescript
export const useAuthStore = defineStore('auth', () => {
  // State
  const token = ref<string | null>(null)
  const userId = ref<number | null>(null)
  const user = ref<any>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  // Actions
  async function login(phone: string, password: string)
  async function register(phone: string, password: string, name: string)
  function logout()
  function setToken(t: string)
  function clearToken()

  // Getters
  const isAuthenticated = computed(() => !!token.value)
  const currentUser = computed(() => user.value)

  return { token, userId, user, isLoading, error, login, register, logout, setToken, clearToken, isAuthenticated, currentUser }
})
```

**实现要点**：
- 使用 Pinia Composition API
- 调用 api.login / api.register
- 保存 token 到 localStorage
- 错误处理

**依赖**：api.ts, storage.ts

**测试**：认证流程正常

---

### 任务 2.2：问卷 Store (src/stores/questionnaire.ts)

**文件**：`frontend/src/stores/questionnaire.ts`

**导出 Store**：
```typescript
export const useQuestionnaireStore = defineStore('questionnaire', () => {
  // State
  const current = ref<any>(null)
  const answers = ref<Record<string, any>>({})
  const status = ref<'draft' | 'submitted'>('draft')
  const isLoading = ref(false)

  // Actions
  async function fetchQuestionnaire()
  async function saveAnswers(data: any)
  async function submitAnswers()
  function loadDraft()
  function clearDraft()

  // Getters
  const currentAnswers = computed(() => answers.value)
  const isDraft = computed(() => status.value === 'draft')

  return { current, answers, status, isLoading, fetchQuestionnaire, saveAnswers, submitAnswers, loadDraft, clearDraft, currentAnswers, isDraft }
})
```

**实现要点**：
- 获取当前问卷
- 自动保存草稿到 localStorage
- 提交回答
- 草稿恢复

**依赖**：api.ts, storage.ts

**测试**：问卷流程正常

---

### 任务 2.3：故事 Store (src/stores/story.ts)

**文件**：`frontend/src/stores/story.ts`

**导出 Store**：
```typescript
export const useStoryStore = defineStore('story', () => {
  // State
  const current = ref<any>(null)
  const list = ref<any[]>([])
  const isLoading = ref(false)
  const generatingProgress = ref(0)

  // Actions
  async function fetchStory(id: number)
  async function generateStory(answerId: number)
  async function updateStory(id: number, data: any)
  async function publishStory(id: number)
  async function deleteStory(id: number)
  async function polishStory(id: number, style: string)

  // Getters
  const currentStory = computed(() => current.value)
  const isGenerating = computed(() => generatingProgress.value > 0 && generatingProgress.value < 100)

  return { current, list, isLoading, generatingProgress, fetchStory, generateStory, updateStory, publishStory, deleteStory, polishStory, currentStory, isGenerating }
})
```

**实现要点**：
- 故事 CRUD 操作
- 生成进度跟踪
- 自动保存草稿
- 错误处理

**依赖**：api.ts, storage.ts

**测试**：故事操作正常

---

### 任务 2.4：用户 Store (src/stores/user.ts)

**文件**：`frontend/src/stores/user.ts`

**导出 Store**：
```typescript
export const useUserStore = defineStore('user', () => {
  // State
  const profile = ref<any>(null)
  const isLoading = ref(false)

  // Actions
  async function fetchProfile()
  async function updateProfile(data: any)

  // Getters
  const userInfo = computed(() => profile.value)

  return { profile, isLoading, fetchProfile, updateProfile, userInfo }
})
```

**依赖**：api.ts

**测试**：用户操作正常

---

## 第三阶段：通用组件（优先级：高）

### 任务 3.1：Header 组件 (src/components/common/Header.vue)

**文件**：`frontend/src/components/common/Header.vue`

**Props**：
```typescript
title?: string
showBack?: boolean
showMenu?: boolean
```

**Events**：
```typescript
@back: 返回事件
@menu: 菜单事件
```

**实现要点**：
- 显示标题
- 返回按钮
- 菜单按钮
- 响应式设计

---

### 任务 3.2：Loading 组件 (src/components/common/Loading.vue)

**文件**：`frontend/src/components/common/Loading.vue`

**Props**：
```typescript
fullscreen?: boolean
message?: string
```

**实现要点**：
- 加载动画
- 全屏/局部
- 加载文本

---

### 任务 3.3：Modal 组件 (src/components/common/Modal.vue)

**文件**：`frontend/src/components/common/Modal.vue`

**Props**：
```typescript
visible: boolean
title?: string
content: string
confirmText?: string
cancelText?: string
```

**Events**：
```typescript
@confirm: 确认事件
@cancel: 取消事件
```

---

### 任务 3.4：TextInput 组件 (src/components/form/TextInput.vue)

**文件**：`frontend/src/components/form/TextInput.vue`

**Props**：
```typescript
modelValue: string
placeholder?: string
type?: 'text' | 'password' | 'email'
maxLength?: number
required?: boolean
error?: string
```

**Events**：
```typescript
@update:modelValue: 值更新事件
```

---

### 任务 3.5：RadioGroup 组件 (src/components/form/RadioGroup.vue)

**文件**：`frontend/src/components/form/RadioGroup.vue`

**Props**：
```typescript
modelValue: string | number
options: Array<{ label: string; value: string | number }>
```

**Events**：
```typescript
@update:modelValue: 值更新事件
```

---

## 第四阶段：页面实现（优先级：中）

### 任务 4.1：登录页 (src/pages/auth/login.vue)

**文件**：`frontend/src/pages/auth/login.vue`

**功能**：
- 手机号输入
- 密码输入
- 登录按钮
- 注册链接
- 错误提示

**流程**：
1. 输入手机号和密码
2. 验证输入
3. 调用 api.login
4. 保存 token
5. 跳转到首页

---

### 任务 4.2：注册页 (src/pages/auth/register.vue)

**文件**：`frontend/src/pages/auth/register.vue`

**功能**：
- 手机号输入
- 密码输入
- 确认密码
- 姓名输入
- 注册按钮
- 登录链接

---

### 任务 4.3：首页 (src/pages/home/index.vue)

**文件**：`frontend/src/pages/home/index.vue`

**功能**：
- 欢迎信息
- 开始采集按钮
- 我的故事列表
- 用户菜单

---

### 任务 4.4：问卷页 (src/pages/collect/questionnaire.vue)

**文件**：`frontend/src/pages/collect/questionnaire.vue`

**功能**：
- 动态问题渲染
- 实时保存
- 进度显示
- 提交按钮

**流程**：
1. 加载问卷
2. 恢复草稿
3. 用户填写
4. 自动保存（每 30 秒）
5. 提交

---

### 任务 4.5：生成中页 (src/pages/generate/generating.vue)

**文件**：`frontend/src/pages/generate/generating.vue`

**功能**：
- 进度条
- 生成提示
- 取消按钮

---

### 任务 4.6：生成结果页 (src/pages/generate/result.vue)

**文件**：`frontend/src/pages/generate/result.vue`

**功能**：
- 显示生成的故事
- 编辑按钮
- 发布按钮
- 分享按钮

---

### 任务 4.7：故事详情页 (src/pages/story/detail.vue)

**文件**：`frontend/src/pages/story/detail.vue`

**功能**：
- 显示故事内容
- 编辑按钮
- 删除按钮
- 分享按钮
- 补充列表

---

### 任务 4.8：故事编辑页 (src/pages/story/edit.vue)

**文件**：`frontend/src/pages/story/edit.vue`

**功能**：
- 富文本编辑
- 自动保存
- 保存按钮
- 发布按钮

---

### 任务 4.9：分享页 (src/pages/story/share.vue)

**文件**：`frontend/src/pages/story/share.vue`

**功能**：
- 分享链接生成
- 分享类型选择
- 过期时间设置
- 复制链接

---

### 任务 4.10：补充添加页 (src/pages/supplement/add.vue)

**文件**：`frontend/src/pages/supplement/add.vue`

**功能**：
- 贡献者信息
- 关系选择
- 内容输入
- 提交按钮

---

### 任务 4.11：补充列表页 (src/pages/supplement/list.vue)

**文件**：`frontend/src/pages/supplement/list.vue`

**功能**：
- 补充项目列表
- 审核状态
- 操作按钮

---

### 任务 4.12：分享查看页 (src/pages/share/index.vue)

**文件**：`frontend/src/pages/share/index.vue`

**功能**：
- 显示分享的故事
- 显示补充
- 添加补充按钮

---

### 任务 4.13：个人信息页 (src/pages/user/profile.vue)

**文件**：`frontend/src/pages/user/profile.vue`

**功能**：
- 显示个人信息
- 编辑按钮
- 修改密码

---

## 第五阶段：路由和应用入口（优先级：中）

### 任务 5.1：路由配置 (src/router/index.ts)

**文件**：`frontend/src/router/index.ts`

**实现要点**：
- 定义所有路由
- 路由守卫（认证检查）
- 路由懒加载

---

### 任务 5.2：应用入口 (src/main.ts)

**文件**：`frontend/src/main.ts`

**实现要点**：
- 创建 Vue 应用
- 注册 Pinia
- 注册路由
- 全局配置

---

## 第六阶段：测试（优先级：低）

### 任务 6.1：Store 测试 (tests/unit/stores/*.spec.ts)

**测试用例**：
- 认证 store：登录、注册、登出
- 问卷 store：获取、保存、提交
- 故事 store：生成、更新、发布

---

### 任务 6.2：服务测试 (tests/unit/services/*.spec.ts)

**测试用例**：
- API 调用
- 错误处理
- 数据转换

---

### 任务 6.3：组件测试 (tests/components/*.spec.ts)

**测试用例**：
- 组件渲染
- 用户交互
- 事件触发

---

## 执行顺序

1. **第一阶段**（基础设施）- 必须先完成
2. **第二阶段**（状态管理）- 依赖第一阶段
3. **第三阶段**（通用组件）- 依赖第二阶段
4. **第四阶段**（页面实现）- 依赖第三阶段
5. **第五阶段**（路由和入口）- 依赖第四阶段
6. **第六阶段**（测试）- 最后进行

---

## 验收标准

✅ 所有页面都能正常显示  
✅ 用户流程完整（登录 → 问卷 → 生成 → 分享）  
✅ 状态管理正确  
✅ 错误处理完善  
✅ 测试覆盖率 >80%  
✅ 代码通过 ESLint 检查  
✅ 代码通过 Sonnet 审查  

---

## 注意事项

1. **响应式设计**：所有页面必须支持移动端和网页版
2. **本地存储**：关键数据必须保存到 localStorage
3. **错误处理**：所有 API 调用都必须有错误处理
4. **性能**：使用路由懒加载和代码分割
5. **类型安全**：使用 TypeScript 类型定义
6. **代码风格**：遵循 ESLint 和 Prettier 规范

---

## 联系方式

- 架构文档：[docs/FRONTEND_ARCHITECTURE.md](../docs/FRONTEND_ARCHITECTURE.md)
- 后端 API：[docs/API.md](../docs/API.md)
- 项目契约：[CLAUDE.md](../CLAUDE.md)

完成后由 Sonnet 进行代码审查。
