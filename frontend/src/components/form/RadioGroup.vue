<template>
  <div class="radio-group-wrapper">
    <label v-if="label" class="radio-group-label">
      {{ label }}
      <span v-if="required" class="radio-group-required">*</span>
    </label>

    <div class="radio-group">
      <button
        v-for="option in options"
        :key="option.value"
        type="button"
        class="radio-option"
        :class="{ 'radio-option-selected': modelValue === option.value }"
        :aria-pressed="modelValue === option.value"
        @click="handleSelect(option.value)"
      >
        <span class="radio-option-radio"></span>
        <span class="radio-option-label">{{ option.label }}</span>
      </button>
    </div>

    <p v-if="error" class="radio-group-error-message">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
interface Option {
  label: string;
  value: string | number;
}

interface Props {
  modelValue: string | number;
  options: Option[];
  label?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
}

interface Emits {
  (e: 'update:modelValue', value: string | number): void;
}

withDefaults(defineProps<Props>(), {
  label: '',
  required: false,
  disabled: false,
  error: '',
});

const emit = defineEmits<Emits>();

function handleSelect(value: string | number) {
  emit('update:modelValue', value);
}
</script>

<style scoped>
.radio-group-wrapper {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.radio-group-label {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary, #888888);
  font-family: var(--sans, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif);
  letter-spacing: 0.06em;
}

.radio-group-required {
  color: var(--color-primary, #D4663D);
  margin-left: 2px;
}

.radio-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.radio-option {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 12px 16px;
  border: 1px solid var(--border-light, #E8E0D5);
  background: transparent;
  color: var(--text-primary, #3D3D3D);
  font-size: 14px;
  font-family: var(--sans, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif);
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 2px;
  text-align: left;
  min-height: 48px;
}

.radio-option:hover {
  border-color: var(--color-primary, #D4663D);
  background: #F9F6F0;
}

.radio-option-radio {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border: 2px solid var(--border-light, #E8E0D5);
  border-radius: 50%;
  flex-shrink: 0;
  transition: all 0.3s ease;
}

.radio-option-selected .radio-option-radio {
  border-color: var(--color-primary, #D4663D);
  background: var(--color-primary, #D4663D);
}

.radio-option-selected .radio-option-radio::after {
  content: '';
  width: 6px;
  height: 6px;
  background: var(--bg-main, #FEF9F3);
  border-radius: 50%;
}

.radio-option-label {
  flex: 1;
  letter-spacing: 0.02em;
}

.radio-option-selected {
  border-color: var(--color-primary, #D4663D);
  background: #F9F6F0;
}

.radio-group-error-message {
  font-size: 12px;
  color: #E74C3C;
  margin: 0;
  letter-spacing: 0.02em;
}
</style>
