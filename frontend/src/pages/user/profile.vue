<template>
  <div class="page-wrapper">
    <!-- Header -->
    <Header
      title="个人信息"
      :showBack="true"
      @back="handleBack"
    />

    <!-- Loading -->
    <Loading :visible="isLoading" message="加载中..." />

    <!-- Main Content -->
    <main class="page-content">
      <div v-if="!isEditing" class="profile-view">
        <!-- Profile Header -->
        <div class="profile-header">
          <div class="avatar">
            <img v-if="profile.avatar" :src="profile.avatar" :alt="profile.name" />
            <div v-else class="avatar-placeholder">{{ profile.name?.charAt(0) || 'U' }}</div>
          </div>
          <div class="profile-info">
            <h2 class="profile-name">{{ profile.name || '未设置' }}</h2>
            <p class="profile-phone">{{ profile.phone || '未设置' }}</p>
          </div>
        </div>

        <!-- Profile Details -->
        <div class="profile-details">
          <div class="detail-item">
            <span class="detail-label">年龄</span>
            <span class="detail-value">{{ profile.age || '未设置' }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">性别</span>
            <span class="detail-value">{{ getGenderLabel(profile.gender) }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">邮箱</span>
            <span class="detail-value">{{ profile.email || '未设置' }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">加入时间</span>
            <span class="detail-value">{{ formatDate(profile.createdAt) }}</span>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="button-group">
          <button class="button button-secondary" @click="handleEdit">
            编辑信息
          </button>
          <button class="button button-secondary" @click="handleChangePassword">
            修改密码
          </button>
          <button class="button button-danger" @click="handleLogout">
            登出
          </button>
        </div>
      </div>

      <!-- Edit Form -->
      <div v-else class="profile-edit">
        <TextInput
          v-model="formData.name"
          label="姓名"
          type="text"
          placeholder="请输入姓名"
          :error="errors.name"
          @blur="validateName"
        />

        <TextInput
          v-model="formData.phone"
          label="手机号"
          type="tel"
          placeholder="请输入手机号"
          :maxLength="11"
          :error="errors.phone"
          @blur="validatePhoneField"
        />

        <TextInput
          v-model="formData.email"
          label="邮箱"
          type="email"
          placeholder="请输入邮箱"
          :error="errors.email"
          @blur="validateEmailField"
        />

        <TextInput
          v-model="formData.age"
          label="年龄"
          type="number"
          placeholder="请输入年龄"
          :error="errors.age"
          @blur="validateAge"
        />

        <RadioGroup
          v-model="formData.gender"
          label="性别"
          :options="[
            { label: '男', value: 'male' },
            { label: '女', value: 'female' },
            { label: '其他', value: 'other' }
          ]"
        />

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
import { useRouter } from 'vue-router';
import Header from '@/components/common/Header.vue';
import Loading from '@/components/common/Loading.vue';
import Modal from '@/components/common/Modal.vue';
import TextInput from '@/components/form/TextInput.vue';
import RadioGroup from '@/components/form/RadioGroup.vue';
import { useUserStore } from '@/stores/user';
import { useAuthStore } from '@/stores/auth';
import { validatePhone, validateEmail } from '@/utils/validator';
import { formatDate } from '@/utils/format';

interface UserProfile {
  id: number;
  name?: string;
  phone?: string;
  email?: string;
  age?: number;
  gender?: string;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

const router = useRouter();
const userStore = useUserStore();
const authStore = useAuthStore();

const isLoading = ref(false);
const isEditing = ref(false);
const formError = ref('');
const showModal = ref(false);
const modalContent = ref('');

const formData = ref({
  name: '',
  phone: '',
  email: '',
  age: '',
  gender: '',
});

const errors = ref({
  name: '',
  phone: '',
  email: '',
  age: '',
});

const profile = computed(() => (userStore.profile as UserProfile) || {});

const isFormValid = computed(() => {
  return formData.value.name && !errors.value.name && !errors.value.phone && !errors.value.email;
});

onMounted(async () => {
  if (!authStore.isAuthenticated) {
    router.push('/login');
    return;
  }

  isLoading.value = true;
  try {
    await userStore.fetchProfile();
    if (profile.value) {
      formData.value.name = profile.value.name || '';
      formData.value.phone = profile.value.phone || '';
      formData.value.email = profile.value.email || '';
      formData.value.age = profile.value.age?.toString() || '';
      formData.value.gender = profile.value.gender || '';
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : '加载个人信息失败';
    formError.value = message;
  } finally {
    isLoading.value = false;
  }
});

function getGenderLabel(gender?: string): string {
  const labels: Record<string, string> = {
    male: '男',
    female: '女',
    other: '其他',
  };
  return labels[gender || ''] || '未设置';
}

function validateName() {
  errors.value.name = '';
  if (formData.value.name && formData.value.name.length > 50) {
    errors.value.name = '姓名不能超过50个字符';
  }
}

function validatePhoneField() {
  errors.value.phone = '';
  if (formData.value.phone) {
    const error = validatePhone(formData.value.phone);
    if (error) errors.value.phone = error;
  }
}

function validateEmailField() {
  errors.value.email = '';
  if (formData.value.email) {
    if (!validateEmail(formData.value.email)) {
      errors.value.email = '邮箱格式不正确';
    }
  }
}

function validateAge() {
  errors.value.age = '';
  if (formData.value.age) {
    const age = parseInt(formData.value.age);
    if (isNaN(age) || age < 0 || age > 150) {
      errors.value.age = '请输入有效的年龄';
    }
  }
}

function handleEdit() {
  isEditing.value = true;
}

function handleCancel() {
  isEditing.value = false;
  formError.value = '';
  errors.value = { name: '', phone: '', email: '', age: '' };
}

async function handleSave() {
  validateName();
  validatePhoneField();
  validateEmailField();
  validateAge();

  if (!isFormValid.value) return;

  isLoading.value = true;
  try {
    await userStore.updateProfile({
      name: formData.value.name,
      phone: formData.value.phone,
      email: formData.value.email,
      age: formData.value.age ? parseInt(formData.value.age) : undefined,
      gender: formData.value.gender,
    });
    isEditing.value = false;
    modalContent.value = '个人信息已更新';
    showModal.value = true;
  } catch (error) {
    const message = error instanceof Error ? error.message : '更新失败';
    formError.value = message;
  } finally {
    isLoading.value = false;
  }
}

function handleChangePassword() {
  modalContent.value = '修改密码功能暂未开放。';
  showModal.value = true;
}

async function handleLogout() {
  isLoading.value = true;
  try {
    await authStore.logout();
    router.push('/login');
  } catch (error) {
    const message = error instanceof Error ? error.message : '登出失败';
    formError.value = message;
  } finally {
    isLoading.value = false;
  }
}

function handleBack() {
  if (isEditing.value) {
    handleCancel();
  } else {
    router.back();
  }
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

.profile-view {
  max-width: 600px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.profile-edit {
  max-width: 600px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.profile-header {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 24px;
  background: rgba(212, 102, 61, 0.05);
  border-radius: 4px;
}

.avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  overflow: hidden;
  background: var(--color-primary, #D4663D);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--bg-main, #FEF9F3);
  font-size: 32px;
  font-weight: 600;
}

.profile-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.profile-name {
  font-family: var(--serif, 'Noto Serif SC', serif);
  font-size: 20px;
  font-weight: 600;
  color: var(--text-primary, #3D3D3D);
  margin: 0;
}

.profile-phone {
  font-size: 14px;
  color: var(--text-secondary, #888888);
  margin: 0;
}

.profile-details {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid var(--border-light, #E8E0D5);
}

.detail-label {
  font-size: 14px;
  color: var(--text-secondary, #888888);
}

.detail-value {
  font-size: 14px;
  color: var(--text-primary, #3D3D3D);
  font-weight: 500;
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

.button-danger {
  border-color: #E74C3C;
  color: #E74C3C;
}

.button-danger:hover {
  background: #E74C3C;
  color: var(--bg-main, #FEF9F3);
}

@media (max-width: 480px) {
  .page-content {
    padding: 16px 16px;
  }

  .profile-view,
  .profile-edit {
    gap: 24px;
  }

  .profile-header {
    flex-direction: column;
    text-align: center;
  }

  .button-group {
    flex-direction: column;
  }

  .button {
    width: 100%;
  }
}
</style>
