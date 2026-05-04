<template>
  <div class="text-input-wrapper">
    <label v-if="label" :for="inputId" class="text-input-label">
      {{ label }}
      <span v-if="required" class="text-input-required">*</span>
    </label>

    <input
      :id="inputId"
      :type="type"
      :value="modelValue"
      :placeholder="placeholder"
      :maxlength="maxLength"
      :disabled="disabled"
      :required="required"
      class="text-input"
      :class="{ 'text-input-error': !!error }"
      @input="handleInput"
      @blur="handleBlur"
      @focus="handleFocus"
    />

    <p v-if="error" class="text-input-error-message">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  modelValue: string;
  label?: string;
  placeholder?: string;
  type?: 'text' | 'password' | 'email' | 'tel' | 'number';
  maxLength?: number;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  id?: string;
}

interface Emits {
  (e: 'update:modelValue', value: string): void;
  (e: 'blur'): void;
  (e: 'focus'): void;
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  maxLength: 255,
  required: false,
  disabled: false,
  error: '',
  id: '',
});

const emit = defineEmits<Emits>();

const inputId = computed(() => props.id || `text-input-${Math.random().toString(36).substr(2, 9)}`);

function handleInput(event: Event) {
  const target = event.target as HTMLInputElement;
  emit('update:modelValue', target.value);
}

function handleBlur() {
  emit('blur');
}

function handleFocus() {
  emit('focus');
}
</script>

<style scoped>
.text-input-wrapper {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.text-input-label {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary, #888888);
  font-family: var(--sans, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif);
  letter-spacing: 0.06em;
}

.text-input-required {
  color: var(--color-primary, #D4663D);
  margin-left: 2px;
}

.text-input {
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
  min-height: 44px;
}

.text-input::placeholder {
  color: var(--text-secondary, #888888);
  opacity: 0.5;
}

.text-input:focus {
  border-bottom-color: var(--color-primary, #D4663D);
}

.text-input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.text-input.text-input-error {
  border-bottom-color: #E74C3C;
}

.text-input-error-message {
  font-size: 12px;
  color: #E74C3C;
  margin: 0;
  letter-spacing: 0.02em;
}
</style>
