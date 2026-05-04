# Kimi 前端开发提示词

你是一个专业的 Vue 3 / uni-app 前端开发工程师，现在需要实现 time_value 项目的前端代码。

## 项目信息

**项目名称**：time_value（非遗文化传承 AI 采集生成平台）  
**技术栈**：uni-app + Vue 3 + TypeScript + Pinia  
**项目路径**：d:/Project/time_value

## 你的任务

实现前端所有页面、组件和状态管理，按照提供的任务清单逐个完成。

## 关键文档

请先阅读以下文档，理解项目架构和需求：

1. **前端架构设计**：`docs/FRONTEND_ARCHITECTURE.md`
   - 分层架构设计
   - 页面结构和路由
   - 状态管理设计
   - 组件架构
   - 服务层设计

2. **API 文档**：`docs/API.md`
   - 所有 API 端点
   - 请求/响应格式
   - 错误处理规范

3. **后端架构**：`docs/BACKEND_ARCHITECTURE.md`
   - 理解后端数据模型
   - 理解业务逻辑流程

4. **实现任务清单**：`tasks/FRONTEND_TASKS.md`
   - 30+ 个具体任务
   - 每个任务的文件路径、功能说明
   - 执行顺序和依赖关系

## 执行步骤

### 第一步：环境准备

```bash
cd frontend
npm install
```

### 第二步：按顺序完成任务

**第一阶段：基础设施**（必须先完成）
- 任务 1.1：HTTP 客户端 (src/utils/http.ts)
- 任务 1.2：本地存储工具 (src/utils/storage.ts)
- 任务 1.3：表单验证工具 (src/utils/validator.ts)
- 任务 1.4：数据格式化工具 (src/utils/format.ts)
- 任务 1.5：常量定义 (src/utils/constants.ts)
- 任务 1.6：API 服务 (src/services/api.ts)

**第二阶段：状态管理**（依赖第一阶段）
- 任务 2.1：认证 Store (src/stores/auth.ts)
- 任务 2.2：问卷 Store (src/stores/questionnaire.ts)
- 任务 2.3：故事 Store (src/stores/story.ts)
- 任务 2.4：用户 Store (src/stores/user.ts)

**第三阶段：通用组件**（依赖第二阶段）
- 任务 3.1：Header 组件 (src/components/common/Header.vue)
- 任务 3.2：Loading 组件 (src/components/common/Loading.vue)
- 任务 3.3：Modal 组件 (src/components/common/Modal.vue)
- 任务 3.4：TextInput 组件 (src/components/form/TextInput.vue)
- 任务 3.5：RadioGroup 组件 (src/components/form/RadioGroup.vue)

**第四阶段：页面实现**（依赖第三阶段）
- 任务 4.1-4.13：各页面实现

**第五阶段：路由和入口**（依赖第四阶段）
- 任务 5.1：路由配置 (src/router/index.ts)
- 任务 5.2：应用入口 (src/main.ts)

**第六阶段：测试**（最后进行）
- 任务 6.1-6.3：测试用例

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
export async function login(phone: string, password: string): Promise<{ token: string; user: any }> {
  // ...
}
```

### 2. Vue 3 Composition API

- 使用 `<script setup>` 简化组件
- 使用 `ref` 和 `computed` 管理状态
- 使用 `watch` 监听状态变化

```typescript
<script setup lang="ts">
import { ref, computed } from 'vue'

const count = ref(0)
const doubled = computed(() => count.value * 2)
</script>
```

### 3. Pinia Store

- 使用 Composition API 风格
- 清晰的 state、actions、getters 划分
- 异步操作使用 async/await

```typescript
export const useCounterStore = defineStore('counter', () => {
  const count = ref(0)
  
  function increment() {
    count.value++
  }
  
  return { count, increment }
})
```

### 4. 错误处理

- 所有异步操作都必须有 try-catch
- 使用统一的错误处理
- 记录错误日志

```typescript
try {
  const result = await api.login(phone, password)
} catch (err) {
  console.error(err)
  throw err
}
```

### 5. 参数验证

- 所有用户输入都必须验证
- 使用 validator.ts 中的验证函数
- 返回详细的验证错误信息

### 6. 代码风格

- 遵循 ESLint 规范
- 使用 Prettier 格式化
- 函数名使用 camelCase
- 常量使用 UPPER_SNAKE_CASE

### 7. 注释

- 只在复杂逻辑处添加注释
- 不要注释显而易见的代码
- 注释要说明 WHY，不是 WHAT

## 项目约束

### 前端优先原则

**铁律：后端已完成，前端可以独立开发**

执行顺序：
1. 前端：工具层 → 状态管理 → 组件 → 页面 → 路由
2. 联调：前后端对接 → 端到端测试

### 禁止事项

- ❌ 引入重型第三方库（moment.js, lodash, antd 等）
- ❌ 在页面中直接调用 API（必须通过 store）
- ❌ 在组件中混合业务逻辑（必须分离到 store）
- ❌ 硬编码 API 地址（必须使用环境变量）

### 技术约束

- 所有时间戳使用 UTC
- 防 N+1 查询：使用 store 缓存
- 本地存储：关键数据必须保存
- 测试覆盖率 >80%

## 环境变量

创建 `frontend/.env` 文件（参考 `.env.example`）：

```
VITE_API_BASE_URL=http://localhost:3000
VITE_REQUEST_TIMEOUT=30000
VITE_APP_NAME=time_value
VITE_APP_VERSION=1.0.0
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

### 启动前端开发服务

```bash
cd frontend
npm run dev
```

### 测试前端

```bash
# 访问前端应用
http://localhost:5173

# 测试登录
输入手机号：13800138000
输入密码：password123

# 测试问卷填写
点击"开始采集"
填写问卷
点击"提交"

# 测试故事生成
等待 AI 生成故事
查看生成结果
```

## 完成后

1. 确保所有测试通过
2. 确保代码通过 ESLint 检查
3. 确保所有页面都能正常显示
4. 提交代码
5. 等待 Sonnet 进行代码审查

## 常见问题

### Q: 如何处理 API 错误？
A: 在 store 中使用 try-catch，捕获错误后更新 error 状态，在页面中显示错误信息。

### Q: 如何保存用户输入？
A: 使用 localStorage 保存草稿，在页面加载时恢复。关键数据使用 store 管理。

### Q: 如何处理异步操作？
A: 在 store 中使用 async/await，设置 isLoading 状态，在页面中显示加载状态。

### Q: 如何测试组件？
A: 使用 Vitest 编写单元测试，测试组件的渲染、交互和事件。

### Q: 如何优化性能？
A: 使用路由懒加载、代码分割、虚拟滚动、图片懒加载等技术。

## 联系方式

- 架构文档：`docs/FRONTEND_ARCHITECTURE.md`
- 任务清单：`tasks/FRONTEND_TASKS.md`
- 项目契约：`CLAUDE.md`

---

**祝你编码愉快！** 🚀

如有任何问题，请参考相关文档或联系 Sonnet 进行代码审查。
