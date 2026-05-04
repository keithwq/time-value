<template>
  <div class="page-wrapper">
    <!-- Header -->
    <Header
      title="添加补充"
      :showBack="true"
      @back="handleBack"
    />

    <!-- Loading -->
    <Loading :visible="isLoading" message="保存中..." />

    <!-- Main Content -->
    <main class="page-content">
      <div class="form-container">
        <!-- Type Selection -->
        <div class="form-group">
          <label class="form-label">
            补充类型
            <span class="required">*</span>
          </label>
          <RadioGroup
            v-model="formData.type"
            :options="typeOptions"
            :required="true"
            :error="errors.type"
          />
        </div>

        <!-- Title Input -->
        <TextInput
          v-model="formData.title"
          label="标题"
          type="text"
          placeholder="请输入补充标题"
          :required="true"
          :error="errors.title"
          @blur="validateTitle"
        />

        <!-- Content Textarea -->
        <div class="form-group">
          <label class="form-label">
            内容
            <span class="required">*</span>
          </label>
          <textarea
            v-model="formData.content"
            class="textarea"
            :class="{ 'textarea-error': !!errors.content }"
            placeholder="请输入补充内容"
            rows="6"
            @blur="validateContent"
          ></textarea>
          <p v-if="errors.content" class="error-message">{{ errors.content }}</p>
          <p class="char-count">{{ formData.content.length }} / 2000</p>
        </div>

        <!-- Image Upload -->
        <div class="form-group">
          <label class="form-label">图片</label>
          <div class="image-upload">
            <div
              v-for="(image, index) in formData.images"
              :key="index"
              class="image-preview"
            >
              <img :src="image" alt="预览" />
              <button type="button" class="remove-image" @click="removeImage(index)">
                ×
              </button>
            </div>
            <button
              v-if="formData.images.length < 9"
              type="button"
              class="upload-button"
              @click="handleUploadImage"
            >
              <span class="upload-icon">+</span>
              <span class="upload-text">添加图片</span>
            </button>
          </div>
          <p class="upload-hint">最多可上传9张图片</p>
        </div>

        <!-- Video Upload -->
        <div class="form-group">
          <label class="form-label">视频</label>
          <div class="video-upload">
            <div v-if="formData.video" class="video-preview">
              <div class="video-placeholder">
                <span class="video-icon">🎬</span>
                <span class="video-name">{{ formData.videoName }}</span>
              </div>
              <button type="button" class="remove-video" @click="removeVideo">
                ×
              </button>
            </div>
            <button
              v-else
              type="button"
              class="upload-button video"
              @click="handleUploadVideo"
            >
              <span class="upload-icon">🎬</span>
              <span class="upload-text">添加视频</span>
            </button>
          </div>
          <p class="upload-hint">支持 MP4 格式，最大 100MB</p>
        </div>

        <!-- Error Message -->
        <p v-if="formError" class="form-error-message">{{ formError }}</p>

        <!-- Action Buttons -->
        <div class="button-group">
          <button class="button button-secondary" @click="handleCancel">
            取消
          </button>
          <button
            class="button button-primary"
            :disabled="isLoading || !isFormValid"
            @click="handleSave"
          >
            保存
          </button>
        </div>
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
import RadioGroup from '@/components/form/RadioGroup.vue';
import { useAuthStore } from '@/stores/auth';
import { useSupplementStore } from '@/stores/supplement';

interface SupplementForm {
  type: string;
  title: string;
  content: string;
  images: string[];
  video: string | null;
  videoName: string;
}

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const supplementStore = useSupplementStore();

const storyId = ref<number | null>(null);

const typeOptions = [
  { label: '文字补充', value: 'text' },
  { label: '图片补充', value: 'image' },
  { label: '视频补充', value: 'video' },
  { label: '其他', value: 'other' },
];

const formData = ref<SupplementForm>({
  type: 'text',
  title: '',
  content: '',
  images: [],
  video: null,
  videoName: '',
});

const errors = ref({
  type: '',
  title: '',
  content: '',
});

const isLoading = ref(false);
const formError = ref('');
const showModal = ref(false);
const modalContent = ref('');

const isFormValid = computed(() => {
  return formData.value.type &&
    formData.value.title &&
    formData.value.content &&
    !errors.value.type &&
    !errors.value.title &&
    !errors.value.content;
});

onMounted(() => {
  if (!authStore.isAuthenticated) {
    router.push('/login');
    return;
  }

  const id = route.query.storyId as string;
  if (!id) {
    formError.value = '缺少故事ID';
    return;
  }
  storyId.value = parseInt(id);
});

function validateTitle() {
  errors.value.title = '';
  if (!formData.value.title) {
    errors.value.title = '请输入标题';
  } else if (formData.value.title.length > 100) {
    errors.value.title = '标题不能超过100个字符';
  }
}

function validateContent() {
  errors.value.content = '';
  if (!formData.value.content) {
    errors.value.content = '请输入内容';
  } else if (formData.value.content.length > 2000) {
    errors.value.content = '内容不能超过2000个字符';
  }
}

function handleUploadImage() {
  // TODO: 替换为真实的图片上传逻辑
  // 模拟上传
  const mockImage = 'https://via.placeholder.com/150';
  formData.value.images.push(mockImage);
}

function removeImage(index: number) {
  formData.value.images.splice(index, 1);
}

function handleUploadVideo() {
  // TODO: 替换为真实的视频上传逻辑
  // 模拟上传
  formData.value.video = 'mock-video-url';
  formData.value.videoName = '示例视频.mp4';
}

function removeVideo() {
  formData.value.video = null;
  formData.value.videoName = '';
}

async function handleSave() {
  validateTitle();
  validateContent();

  if (!isFormValid.value) return;
  if (!storyId.value) {
    formError.value = '缺少故事ID';
    return;
  }

  isLoading.value = true;
  formError.value = '';

  try {
    await supplementStore.createSupplement({
      story_id: storyId.value,
      contributor_name: formData.value.title,
      content: formData.value.content,
      type: formData.value.type,
    });

    modalContent.value = '补充信息已保存';
    showModal.value = true;
  } catch (error) {
    const message = error instanceof Error ? error.message : '保存失败';
    formError.value = message;
  } finally {
    isLoading.value = false;
  }
}

function handleCancel() {
  router.back();
}

function handleBack() {
  router.back();
}

function handleModalConfirm() {
  showModal.value = false;
  router.push(`/supplement-list?storyId=${storyId.value}`);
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

.form-container {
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
  padding: 12px;
  border: 1px solid var(--border-light, #E8E0D5);
  border-radius: 2px;
  background: #FFFFFF;
  font-size: 16px;
  color: var(--text-primary, #3D3D3D);
  font-family: var(--sans, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif);
  outline: none;
  transition: border-color 0.3s ease;
  resize: vertical;
  min-height: 120px;
}

.textarea::placeholder {
  color: var(--text-secondary, #888888);
  opacity: 0.5;
}

.textarea:focus {
  border-color: var(--color-primary, #D4663D);
}

.textarea.textarea-error {
  border-color: #E74C3C;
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

.image-upload {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.image-preview {
  position: relative;
  width: 100px;
  height: 100px;
  border-radius: 4px;
  overflow: hidden;
}

.image-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.remove-image {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 20px;
  height: 20px;
  background: rgba(0, 0, 0, 0.5);
  border: none;
  border-radius: 50%;
  color: #FFFFFF;
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}

.upload-button {
  width: 100px;
  height: 100px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: transparent;
  border: 1px dashed var(--border-light, #E8E0D5);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.upload-button:hover {
  border-color: var(--color-primary, #D4663D);
  background: rgba(212, 102, 61, 0.05);
}

.upload-icon {
  font-size: 24px;
  color: var(--color-primary, #D4663D);
}

.upload-text {
  font-size: 12px;
  color: var(--text-secondary, #888888);
}

.upload-hint {
  font-size: 12px;
  color: var(--text-secondary, #888888);
  margin: 0;
}

.video-upload {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.video-preview {
  position: relative;
  width: 200px;
  height: 120px;
}

.video-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: rgba(212, 102, 61, 0.05);
  border-radius: 4px;
}

.video-icon {
  font-size: 32px;
}

.video-name {
  font-size: 12px;
  color: var(--text-secondary, #888888);
  max-width: 160px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.remove-video {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 20px;
  height: 20px;
  background: rgba(0, 0, 0, 0.5);
  border: none;
  border-radius: 50%;
  color: #FFFFFF;
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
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

@media (max-width: 480px) {
  .page-content {
    padding: 16px 16px;
  }

  .form-container {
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
