<template>
  <div class="page-wrapper">
    <!-- Header -->
    <Header
      title="注册"
      :showBack="true"
      @back="handleBack"
    />

    <!-- Loading -->
    <Loading :visible="isLoading" message="注册中..." />

    <!-- Main Content -->
    <main class="page-content">
      <div class="register-form">
        <!-- Phone Input -->
        <TextInput
          v-model="formData.phone"
          label="手机号"
          type="tel"
          placeholder="请输入手机号"
          :maxLength="11"
          :required="true"
          :error="errors.phone"
          @blur="validatePhoneField"
        />

        <!-- Password Input -->
        <TextInput
          v-model="formData.password"
          label="密码"
          type="password"
          placeholder="请输入密码（至少6位）"
          :required="true"
          :error="errors.password"
          @blur="validatePasswordField"
        />

        <!-- Confirm Password Input -->
        <TextInput
          v-model="formData.confirmPassword"
          label="确认密码"
          type="password"
          placeholder="请再次输入密码"
          :required="true"
          :error="errors.confirmPassword"
          @blur="validateConfirmPassword"
        />

        <!-- Error Message -->
        <p v-if="formError" class="form-error-message">{{ formError }}</p>

        <!-- Register Button -->
        <button
          class="register-button"
          :disabled="isLoading || !isFormValid"
          @click="handleRegister"
        >
          注册
        </button>

        <!-- Login Link -->
        <div class="login-link">
          <span>已有账号？</span>
          <button
            type="button"
            class="link-button"
            @click="handleLogin"
          >
            立即登录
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
import { useAuthStore } from '@/stores/auth';
import { validatePhone, validatePassword } from '@/utils/validator';

const router = useRouter();
const authStore = useAuthStore();

const formData = ref({
  phone: '',
  password: '',
  confirmPassword: '',
});

const errors = ref({
  phone: '',
  password: '',
  confirmPassword: '',
});

const isLoading = ref(false);
const formError = ref('');
const showModal = ref(false);
const modalContent = ref('');

const isFormValid = computed(() => {
  return formData.value.phone &&
    formData.value.password &&
    formData.value.confirmPassword &&
    !errors.value.phone &&
    !errors.value.password &&
    !errors.value.confirmPassword;
});

onMounted(() => {
  if (authStore.isAuthenticated) {
    router.push('/interviewer-select');
  }
});

function validatePhoneField() {
  const error = validatePhone(formData.value.phone);
  errors.value.phone = error || '';
}

function validatePasswordField() {
  const error = validatePassword(formData.value.password);
  errors.value.password = error || '';
}

function validateConfirmPassword() {
  errors.value.confirmPassword = '';
  if (!formData.value.confirmPassword) {
    errors.value.confirmPassword = '请确认密码';
  } else if (formData.value.password !== formData.value.confirmPassword) {
    errors.value.confirmPassword = '两次输入的密码不一致';
  }
}

async function handleRegister() {
  validatePhoneField();
  validatePasswordField();
  validateConfirmPassword();

  if (!isFormValid.value) return;

  isLoading.value = true;
  formError.value = '';

  try {
    await authStore.register(
      formData.value.phone,
      formData.value.password,
      '用户' + formData.value.phone.slice(-4)
    );
    modalContent.value = '注册成功！';
    showModal.value = true;
  } catch (error) {
    const message = error instanceof Error ? error.message : '注册失败，请重试';
    formError.value = message;
  } finally {
    isLoading.value = false;
  }
}

function handleLogin() {
  router.push('/login');
}

function handleBack() {
  router.back();
}

function handleModalConfirm() {
  showModal.value = false;
  // 注册成功后跳转到问卷页面开始采集
  router.push('/questionnaire');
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
  display: flex;
  align-items: center;
  justify-content: center;
}

.register-form {
  width: 100%;
  max-width: 400px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.form-error-message {
  font-size: 12px;
  color: #E74C3C;
  margin: 0;
  letter-spacing: 0.02em;
  text-align: center;
}

.register-button {
  width: 100%;
  padding: 12px 16px;
  background: var(--color-primary, #D4663D);
  color: var(--bg-main, #FEF9F3);
  border: 1px solid var(--color-primary, #D4663D);
  font-size: 16px;
  font-weight: 600;
  font-family: var(--sans, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif);
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 2px;
  min-height: 48px;
}

.register-button:hover:not(:disabled) {
  background: transparent;
  color: var(--color-primary, #D4663D);
}

.register-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.login-link {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 14px;
  color: var(--text-secondary, #888888);
}

.link-button {
  background: none;
  border: none;
  color: var(--color-primary, #D4663D);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  padding: 0;
  text-decoration: underline;
  transition: opacity 0.3s ease;
}

.link-button:hover {
  opacity: 0.8;
}

@media (max-width: 480px) {
  .page-content {
    padding: 16px 16px;
  }

  .register-form {
    gap: 20px;
  }
}
</style>
