<template>
  <div class="page-wrapper">
    <!-- Header -->
    <Header
      title="编辑故事"
      :showBack="true"
      @back="handleBack"
    />

    <!-- Loading -->
    <Loading :visible="isLoading" message="加载中..." />

    <!-- Main Content -->
    <main class="page-content">
      <div v-if="currentStory" class="edit-container">
        <!-- Title Input -->
        <TextInput
          v-model="formData.title"
          label="故事标题"
          type="text"
          placeholder="请输入故事标题"
          :required="true"
          :error="errors.title"
          @blur="validateTitle"
        />

        <!-- Content Textarea -->
        <div class="form-group">
          <label class="form-label">
            故事内容
            <span class="required">*</span>
          </label>
          <textarea
            v-model="formData.content"
            class="textarea"
            :class="{ 'textarea-error': !!errors.content }"
            placeholder="请输入故事内容"
            rows="12"
            @blur="validateContent"
          ></textarea>
          <p v-if="errors.content" class="error-message">{{ errors.content }}</p>
          <p class="char-count">{{ formData.content.length }} / 5000</p>
        </div>

        <!-- Tags Input -->
        <div class="form-group">
          <label class="form-label">标签</label>
          <div class="tags-input">
            <div v-for="(tag, index) in formData.tags" :key="index" class="tag">
              <span>{{ tag }}</span>
              <button type="button" class="tag-remove" @click="removeTag(index)">×</button>
            </div>
            <input
              v-model="tagInput"
              type="text"
              class="tag-input-field"
              placeholder="输入标签后按Enter"
              @keydown.enter="addTag"
            />
          </div>
        </div>

        <!-- Error Message -->
        <p v-if="formError" class="form-error-message">{{ formError }}</p>

        <!-- Action Buttons -->
        <div class="button-group">
          <button
            class="button button-secondary"
            @click="handleSaveDraft"
          >
            保存草稿
          </button>
          <button
            class="button button-primary"
            :disabled="isLoading || !isFormValid"
            @click="handleSave"
          >
            保存
          </button>
        </div>

        <!-- Auto-save Indicator -->
        <p v-if="lastSavedTime" class="auto-save-indicator">
          最后保存于 {{ formatTime(lastSavedTime) }}
        </p>
      </div>

      <!-- Empty State -->
      <div v-else class="empty-state">
        <p>故事不存在</p>
        <button class="button button-primary" @click="handleBack">
          返回
        </button>
      </div>
    </main>

    <!-- Modal -->
    <Modal
      :visible="showModal"
      title="提示"
      :content="modalContent"
      confirmText="确定"
      :showCancel="false"
      @confirm="handleModalConfirm"
      @update:visible="showModal = $event"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import Header from '@/components/common/Header.vue';
import Loading from '@/components/common/Loading.vue';
import Modal from '@/components/common/Modal.vue';
import TextInput from '@/components/form/TextInput.vue';
import { useStoryStore } from '@/stores/story';
import { useAuthStore } from '@/stores/auth';
import { formatTime } from '@/utils/format';

interface Story {
  id: number;
  title: string;
  content: string;
  tags?: string[];
  status: string;
  createdAt: string;
  updatedAt: string;
}

const router = useRouter();
const route = useRoute();
const storyStore = useStoryStore();
const authStore = useAuthStore();

const isLoading = ref(false);
const formData = ref({
  title: '',
  content: '',
  tags: [] as string[],
});

const errors = ref({
  title: '',
  content: '',
});

const formError = ref('');
const showModal = ref(false);
const modalContent = ref('');
const tagInput = ref('');
const lastSavedTime = ref<string | null>(null);

const currentStory = computed(() => storyStore.currentStory as Story | null);

const isFormValid = computed(() => {
  return formData.value.title && formData.value.content && !errors.value.title && !errors.value.content;
});

onMounted(async () => {
  if (!authStore.isAuthenticated) {
    router.push('/login');
    return;
  }

  const storyId = route.params.id as string;
  if (!storyId) {
    formError.value = '故事ID不存在';
    return;
  }

  isLoading.value = true;
  try {
    await storyStore.fetchStory(parseInt(storyId, 10));
    if (currentStory.value) {
      formData.value.title = currentStory.value.title;
      formData.value.content = currentStory.value.content;
      formData.value.tags = currentStory.value.tags || [];
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : '加载故事失败';
    formError.value = message;
  } finally {
    isLoading.value = false;
  }
});

function validateTitle() {
  errors.value.title = '';
  if (!formData.value.title) {
    errors.value.title = '请输入故事标题';
  } else if (formData.value.title.length > 100) {
    errors.value.title = '标题不能超过100个字符';
  }
}

function validateContent() {
  errors.value.content = '';
  if (!formData.value.content) {
    errors.value.content = '请输入故事内容';
  } else if (formData.value.content.length > 5000) {
    errors.value.content = '内容不能超过5000个字符';
  }
}

function addTag() {
  if (tagInput.value.trim()) {
    if (!formData.value.tags.includes(tagInput.value.trim())) {
      formData.value.tags.push(tagInput.value.trim());
    }
    tagInput.value = '';
  }
}

function removeTag(index: number) {
  formData.value.tags.splice(index, 1);
}

async function handleSaveDraft() {
  validateTitle();
  validateContent();

  if (!isFormValid.value) return;

  isLoading.value = true;
  try {
    await storyStore.updateStory(currentStory.value!.id, {
      title: formData.value.title,
      content: formData.value.content,
      tags: formData.value.tags,
      status: 'draft',
    });
    lastSavedTime.value = new Date().toISOString();
    modalContent.value = '草稿已保存';
    showModal.value = true;
  } catch (error) {
    const message = error instanceof Error ? error.message : '保存失败';
    formError.value = message;
  } finally {
    isLoading.value = false;
  }
}

async function handleSave() {
  validateTitle();
  validateContent();

  if (!isFormValid.value) return;

  isLoading.value = true;
  try {
    await storyStore.updateStory(currentStory.value!.id, {
      title: formData.value.title,
      content: formData.value.content,
      tags: formData.value.tags,
    });
    // 保存后返回结果页
    router.push(`/result/${currentStory.value!.id}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : '保存失败';
    formError.value = message;
  } finally {
    isLoading.value = false;
  }
}

function handleBack() {
  router.back();
}

function handleModalConfirm() {
  showModal.value = false;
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

.edit-container {
  max-width: 600px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary, #888888);
  font-family: var(--sans, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif);
  letter-spacing: 0.06em;
}

.required {
  color: var(--color-primary, #D4663D);
  margin-left: 2px;
}

.textarea {
  width: 100%;
  padding: 12px 0;
  border: none;
  border-bottom: 1px solid var(--border-light, #E8E0D5);
  background: transparent;
  font-size: 16px;
  color: var(--text-primary, #3D3D3D);
  font-family: var(--sans, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif);
  outline: none;
  transition: border-color 0.3s ease;
  resize: vertical;
  min-height: 200px;
}

.textarea::placeholder {
  color: var(--text-secondary, #888888);
  opacity: 0.5;
}

.textarea:focus {
  border-bottom-color: var(--color-primary, #D4663D);
}

.textarea.textarea-error {
  border-bottom-color: #E74C3C;
}

.error-message {
  font-size: 12px;
  color: #E74C3C;
  margin: 0;
  letter-spacing: 0.02em;
}

.char-count {
  font-size: 12px;
  color: var(--text-secondary, #888888);
  margin: 0;
  text-align: right;
}

.tags-input {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 12px;
  border: 1px solid var(--border-light, #E8E0D5);
  border-radius: 2px;
  background: transparent;
  min-height: 44px;
  align-items: center;
}

.tag {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  background: var(--color-primary, #D4663D);
  color: var(--bg-main, #FEF9F3);
  border-radius: 2px;
  font-size: 12px;
}

.tag-remove {
  background: none;
  border: none;
  color: var(--bg-main, #FEF9F3);
  cursor: pointer;
  font-size: 16px;
  padding: 0;
  line-height: 1;
}

.tag-input-field {
  flex: 1;
  border: none;
  background: transparent;
  font-size: 14px;
  color: var(--text-primary, #3D3D3D);
  outline: none;
  min-width: 100px;
}

.tag-input-field::placeholder {
  color: var(--text-secondary, #888888);
  opacity: 0.5;
}

.form-error-message {
  font-size: 12px;
  color: #E74C3C;
  margin: 0;
  letter-spacing: 0.02em;
  text-align: center;
}

.button-group {
  display: flex;
  gap: 12px;
  margin-top: 24px;
}

.button {
  flex: 1;
  padding: 12px 16px;
  border: 1px solid var(--color-primary, #D4663D);
  font-size: 16px;
  font-weight: 600;
  font-family: var(--sans, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif);
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 2px;
  min-height: 48px;
}

.button-primary {
  background: var(--color-primary, #D4663D);
  color: var(--bg-main, #FEF9F3);
}

.button-primary:hover:not(:disabled) {
  background: transparent;
  color: var(--color-primary, #D4663D);
}

.button-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.button-secondary {
  background: transparent;
  color: var(--color-primary, #D4663D);
}

.button-secondary:hover {
  background: var(--color-primary, #D4663D);
  color: var(--bg-main, #FEF9F3);
}

.auto-save-indicator {
  font-size: 12px;
  color: var(--text-secondary, #888888);
  margin: 0;
  text-align: center;
}

.empty-state {
  text-align: center;
  padding: 48px 20px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  align-items: center;
}

.empty-state p {
  font-size: 16px;
  color: var(--text-secondary, #888888);
  margin: 0;
}

@media (max-width: 480px) {
  .page-content {
    padding: 16px 16px;
  }

  .edit-container {
    gap: 20px;
  }

  .button-group {
    flex-direction: column;
  }

  .button {
    width: 100%;
  }
}
</style>
