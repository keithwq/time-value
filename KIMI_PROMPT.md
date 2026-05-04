# time_value 前端页面实现 - Kimi 2.5 任务指南

## 项目背景
time_value 是非遗文化传承 AI 采集生成平台。前端使用 uni-app + Vue 3 + TypeScript + Pinia。

## 你的任务
实现以下 8 个标准页面，与 Kiro 并行开发：

1. **register.vue** — 注册页（手机号 + 密码 + 确认密码）
2. **home.vue** — 首页（故事列表、新建故事按钮）
3. **generating.vue** — 生成中页面（进度条、加载动画）
4. **detail.vue** — 故事详情页（只读展示）
5. **share.vue** — 分享页（生成分享链接、二维码）
6. **supplement-add.vue** — 补充添加页（添加补充信息）
7. **supplement-list.vue** — 补充列表页（补充信息列表）
8. **share-view.vue** — 分享查看页（他人查看分享的故事）

## 核心规范（必须遵守）

### 1. 参考实现
Kiro 已创建 5 个核心页面作为模板：
- `src/pages/auth/login.vue` — 登录页（参考表单验证、错误处理）
- `src/pages/collect/questionnaire.vue` — 问卷页（参考复杂交互、状态管理）
- `src/pages/story/result.vue` — 结果页（参考内容展示、操作按钮）
- `src/pages/story/edit.vue` — 编辑页（参考表单编辑、自动保存）
- `src/pages/user/profile.vue` — 个人信息页（参考视图/编辑切换）

**必须阅读这些文件，理解代码结构和模式。**

### 2. 页面结构模板（来自 PAGE_SPECIFICATION.md）

所有页面遵循统一结构：

```vue
<template>
  <div class="page-wrapper">
    <Header title="页面标题" :showBack="true" @back="handleBack" />
    <Loading :visible="isLoading" message="加载中..." />
    <main class="page-content">
      <!-- 页面内容 -->
    </main>
    <Modal :visible="showModal" title="标题" :content="content" @confirm="handleConfirm" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import Header from '@/components/common/Header.vue';
import Loading from '@/components/common/Loading.vue';
import Modal from '@/components/common/Modal.vue';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const authStore = useAuthStore();

const isLoading = ref(false);
const showModal = ref(false);

onMounted(() => {
  if (!authStore.isAuthenticated) {
    router.push('/login');
  }
});
</script>

<style scoped>
.page-wrapper {
  min-height: 100vh;
  background: var(--bg-main, #FEF9F3);
  display: flex;
  flex-direction: column;
}

.page-content {
  flex: 1;
  padding: 24px 20px;
  max-width: 100%;
}
</style>
```

### 3. 代码规范

**导入顺序（必须）**：
1. Vue 核心
2. 组件
3. Store
4. 工具/服务

```typescript
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import Header from '@/components/common/Header.vue';
import { useAuthStore } from '@/stores/auth';
import { formatDate } from '@/utils/format';
```

**命名规范**：
- 文件名：kebab-case（register.vue）
- 组件名：PascalCase（RegisterPage）
- 变量/函数：camelCase（handleLogin, isLoading）
- 常量：UPPER_SNAKE_CASE（MAX_RETRIES）

**类型定义**：
```typescript
interface FormData {
  phone: string;
  password: string;
}

interface PageState {
  isLoading: boolean;
  error: string | null;
}
```

### 4. 必须使用的组件

- **Header** — 页面顶部（title, showBack, showMenu）
- **Loading** — 加载动画（visible, fullscreen, message）
- **Modal** — 对话框（visible, title, content, confirmText, cancelText）
- **TextInput** — 文本输入（v-model, label, type, error, required）
- **RadioGroup** — 单选组（v-model, options, label, error）

### 5. Store 使用规范

**认证 Store**：
```typescript
import { useAuthStore } from '@/stores/auth';
const authStore = useAuthStore();
await authStore.login(phone, password);
await authStore.register(phone, password, name);
await authStore.logout();
```

**故事 Store**：
```typescript
import { useStoryStore } from '@/stores/story';
const storyStore = useStoryStore();
await storyStore.fetchStories();
await storyStore.fetchStory(id);
await storyStore.generateStory(answerId);
```

**用户 Store**：
```typescript
import { useUserStore } from '@/stores/user';
const userStore = useUserStore();
await userStore.fetchProfile();
await userStore.updateProfile(data);
```

### 6. 样式规范

**使用 CSS 变量（不要硬编码颜色）**：
```css
background: var(--bg-main, #FEF9F3);
color: var(--text-primary, #3D3D3D);
border-color: var(--border-light, #E8E0D5);
```

**设计系统色值**：
- 背景：#FEF9F3（温暖米色）
- 主文本：#3D3D3D（深棕）
- 次文本：#888888（灰色）
- Primary：#D4663D（朱砂红）
- Secondary：#2C5F4F（靛蓝绿）
- 分割线：#E8E0D5

**响应式设计**：
```css
@media (max-width: 480px) {
  .page-content {
    padding: 16px 16px;
  }
}
```

### 7. 每个页面的具体要求

#### register.vue（注册页）
- 输入：手机号、密码、确认密码
- 验证：手机号格式、密码强度、两次密码一致
- 操作：注册按钮、登录链接
- 流程：注册成功 → 跳转到基础信息页或登录页

#### home.vue（首页）
- 显示：故事列表（卡片形式，包含标题、摘要、日期、状态）
- 操作：新建故事按钮、故事卡片点击进入详情
- 状态：空状态提示、加载状态、错误状态
- 分页：支持下拉加载更多

#### generating.vue（生成中页面）
- 显示：进度条（0-100%）、加载动画、提示文案
- 状态：实时更新进度（从 store 获取 generatingProgress）
- 完成：自动跳转到 result 页面

#### detail.vue（故事详情页）
- 显示：故事标题、内容、元数据（日期、作者、字数）
- 操作：编辑、删除、分享按钮
- 权限：只有作者可以编辑/删除

#### share.vue（分享页）
- 生成：分享链接、二维码
- 操作：复制链接、分享到微信/QQ/微博
- 显示：分享统计（浏览次数、分享次数）

#### supplement-add.vue（补充添加页）
- 输入：补充信息表单（文本、图片、视频）
- 操作：保存、取消
- 流程：保存成功 → 返回列表

#### supplement-list.vue（补充列表页）
- 显示：补充信息列表（时间线形式）
- 操作：编辑、删除、查看详情
- 状态：空状态提示

#### share-view.vue（分享查看页）
- 显示：故事内容（只读）
- 操作：分享按钮、返回按钮
- 权限：任何人都可以查看

### 8. 错误处理规范

```typescript
try {
  await someAction();
} catch (error) {
  const message = error instanceof Error ? error.message : '操作失败';
  formError.value = message;
}
```

### 9. 验证规范

使用 `src/utils/validator.ts` 中的函数：
```typescript
import { validatePhone, validatePassword, validateEmail, validateForm } from '@/utils/validator';

validatePhone(phone);
validatePassword(password);
validateEmail(email);
validateForm(data, rules);
```

### 10. 格式化规范

使用 `src/utils/format.ts` 中的函数：
```typescript
import { formatDate, formatTime, formatPhone, truncateText } from '@/utils/format';

formatDate(timestamp);
formatTime(timestamp);
formatPhone(phone);
```

## 工作流程

1. 阅读参考实现 — 仔细研究 Kiro 创建的 5 个页面
2. 理解规范 — 完整阅读 PAGE_SPECIFICATION.md
3. 逐页实现 — 按照 8 个页面顺序实现
4. 测试验证 — 确保页面能正常加载、交互正常、样式正确
5. 提交代码 — 创建 git commit，遵循 Conventional Commits 规范

## 提交规范

```bash
git add src/pages/auth/register.vue
git commit -m "feat: implement register page with phone and password validation"
```

## 常见问题

**Q: 页面需要从后端获取数据吗？**
A: 是的。使用对应的 Store 调用 API。如果 API 还未实现，使用 mock 数据并添加注释 `// TODO: 替换为真实 API`。

**Q: 如何处理认证？**
A: 在 onMounted 中检查 `authStore.isAuthenticated`，如果未认证则跳转到登录页。

**Q: 样式如何保持一致？**
A: 使用 CSS 变量，参考已有页面的样式。不要创建新的颜色或字号。

**Q: 如何处理响应式设计？**
A: 使用 Flexbox/Grid + @media 查询。参考已有页面的响应式实现。

## 参考文档

- PAGE_SPECIFICATION.md — 完整规范
- 已实现的 5 个页面 — 代码示例
- CLAUDE.md — 项目契约
