# time_value 前端页面规范

## 1. 页面结构

所有页面遵循统一的结构：

```vue
<template>
  <div class="page-wrapper">
    <!-- Header -->
    <Header 
      title="页面标题" 
      :showBack="true" 
      @back="handleBack"
    />

    <!-- Loading -->
    <Loading :visible="isLoading" message="加载中..." />

    <!-- Main Content -->
    <main class="page-content">
      <!-- 页面内容 -->
    </main>

    <!-- Modal -->
    <Modal 
      :visible="showModal" 
      title="标题"
      content="内容"
      @confirm="handleConfirm"
      @update:visible="showModal = $event"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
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
  // 初始化页面
});

function handleBack() {
  router.back();
}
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

## 2. Store 使用规范

### 认证 Store
```typescript
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();

// 登录
await authStore.login(phone, password);

// 注册
await authStore.register(phone, password, name);

// 登出
await authStore.logout();

// 访问状态
authStore.isAuthenticated  // boolean
authStore.currentUser      // User | null
authStore.isLoading        // boolean
authStore.error            // string | null
```

### 问卷 Store
```typescript
import { useQuestionnaireStore } from '@/stores/questionnaire';

const questionnaireStore = useQuestionnaireStore();

// 获取问卷
await questionnaireStore.fetchQuestionnaire();

// 保存答案
questionnaireStore.saveAnswer(questionId, answer);

// 提交
await questionnaireStore.submitAnswers();

// 访问状态
questionnaireStore.currentQuestion  // Question | null
questionnaireStore.progress         // number (0-100)
questionnaireStore.isCompleted      // boolean
```

### 故事 Store
```typescript
import { useStoryStore } from '@/stores/story';

const storyStore = useStoryStore();

// 获取故事列表
await storyStore.fetchStories();

// 获取单个故事
await storyStore.fetchStory(id);

// 生成故事
await storyStore.generateStory(answerId);

// 更新故事
await storyStore.updateStory(id, data);

// 发布故事
await storyStore.publishStory(id);

// 删除故事
await storyStore.deleteStory(id);

// 润色故事
await storyStore.polishStory(id, style);

// 访问状态
storyStore.currentStory      // Story | null
storyStore.isGenerating      // boolean
storyStore.generatingProgress // number (0-100)
```

### 用户 Store
```typescript
import { useUserStore } from '@/stores/user';

const userStore = useUserStore();

// 获取资料
await userStore.fetchProfile();

// 更新资料
await userStore.updateProfile(data);

// 修改密码
await userStore.changePassword(oldPassword, newPassword);

// 访问状态
userStore.profile   // UserProfile | null
userStore.isLoading // boolean
userStore.error     // string | null
```

## 3. 组件使用规范

### Header
```vue
<Header 
  title="页面标题"
  :showBack="true"
  :showMenu="false"
  @back="handleBack"
  @menu="handleMenu"
/>
```

### Loading
```vue
<Loading 
  :visible="isLoading" 
  :fullscreen="true"
  message="加载中..."
/>
```

### Modal
```vue
<Modal 
  :visible="showModal"
  title="确认"
  content="确定要删除吗？"
  confirmText="删除"
  cancelText="取消"
  :showCancel="true"
  @confirm="handleConfirm"
  @cancel="handleCancel"
  @update:visible="showModal = $event"
/>
```

### TextInput
```vue
<TextInput 
  v-model="phone"
  label="手机号"
  type="tel"
  placeholder="请输入手机号"
  :maxLength="11"
  :required="true"
  :error="errors.phone"
  @blur="validatePhone"
/>
```

### RadioGroup
```vue
<RadioGroup 
  v-model="selectedOption"
  label="选择选项"
  :options="[
    { label: '选项1', value: 'opt1' },
    { label: '选项2', value: 'opt2' }
  ]"
  :required="true"
  :error="errors.option"
/>
```

## 4. 代码风格规范

### 命名规范
- 文件名：kebab-case (login-page.vue)
- 组件名：PascalCase (LoginPage)
- 变量/函数：camelCase (handleLogin, isLoading)
- 常量：UPPER_SNAKE_CASE (MAX_RETRIES)

### 导入顺序
```typescript
// 1. Vue 核心
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';

// 2. 组件
import Header from '@/components/common/Header.vue';
import TextInput from '@/components/form/TextInput.vue';

// 3. Store
import { useAuthStore } from '@/stores/auth';

// 4. 工具/服务
import * as api from '@/services/api';
import { validatePhone } from '@/utils/validator';
```

### 错误处理
```typescript
try {
  await authStore.login(phone, password);
  // 成功处理
} catch (error) {
  const message = error instanceof Error ? error.message : '操作失败';
  showError(message);
}
```

### 类型定义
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

## 5. 页面清单

| 页面 | 文件 | 核心 Store | 核心组件 | 开发者 |
|------|------|-----------|---------|--------|
| 登录 | login.vue | auth | Header, TextInput | Kiro |
| 注册 | register.vue | auth | Header, TextInput | Kimi |
| 首页 | home.vue | auth, story | Header, Loading | Kimi |
| 问卷 | questionnaire.vue | questionnaire | Header, RadioGroup | Kiro |
| 生成中 | generating.vue | story | Loading | Kimi |
| 生成结果 | result.vue | story | Header, Modal | Kiro |
| 故事详情 | detail.vue | story | Header, Modal | Kimi |
| 故事编辑 | edit.vue | story | Header, TextInput | Kiro |
| 分享 | share.vue | story | Header, TextInput | Kimi |
| 补充添加 | supplement-add.vue | story | Header, TextInput | Kimi |
| 补充列表 | supplement-list.vue | story | Header | Kimi |
| 分享查看 | share-view.vue | story | Header | Kimi |
| 个人信息 | profile.vue | user | Header, TextInput | Kiro |

## 6. 路由规范

```typescript
// src/router/index.ts
const routes = [
  {
    path: '/login',
    component: () => import('@/pages/auth/login.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/questionnaire',
    component: () => import('@/pages/collect/questionnaire.vue'),
    meta: { requiresAuth: true }
  },
  // ...
];
```

## 7. 响应式设计

所有页面必须支持：
- 移动端（320px - 480px）
- 平板（481px - 768px）
- 桌面（769px+）

使用 CSS 变量和 Flexbox/Grid 实现响应式。

## 8. 性能要求

- 页面加载时间 < 2s
- 首屏渲染 < 1s
- 使用路由懒加载
- 使用 v-show 而非 v-if 频繁切换的元素

## 9. 无障碍要求

- 所有交互元素 min-height: 48px
- 使用语义化 HTML
- 添加 aria-* 属性
- 支持键盘导航
- 支持屏幕阅读器

## 10. 测试要求

- 单元测试覆盖率 > 80%
- 测试文件放在 tests/ 目录
- 使用 Vitest 框架
