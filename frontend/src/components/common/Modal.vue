<template>
  <Teleport to="body">
    <div v-if="visible" class="modal-overlay" @click="handleOverlayClick">
      <div class="modal-content" @click.stop>
        <div v-if="title" class="modal-header">
          <h2 class="modal-title">{{ title }}</h2>
        </div>

        <div class="modal-body">
          <p class="modal-message">{{ content }}</p>
        </div>

        <div class="modal-footer">
          <button v-if="showCancel" class="modal-btn modal-btn-cancel" @click="handleCancel">
            {{ cancelText }}
          </button>
          <button class="modal-btn modal-btn-confirm" @click="handleConfirm">
            {{ confirmText }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
interface Props {
  visible: boolean;
  title?: string;
  content: string;
  confirmText?: string;
  cancelText?: string;
  showCancel?: boolean;
  closeOnOverlay?: boolean;
}

interface Emits {
  (e: 'confirm'): void;
  (e: 'cancel'): void;
  (e: 'update:visible', value: boolean): void;
}

const props = withDefaults(defineProps<Props>(), {
  title: '',
  confirmText: '确定',
  cancelText: '取消',
  showCancel: true,
  closeOnOverlay: true,
});

const emit = defineEmits<Emits>();

function handleConfirm() {
  emit('confirm');
  emit('update:visible', false);
}

function handleCancel() {
  emit('cancel');
  emit('update:visible', false);
}

function handleOverlayClick() {
  if (props.closeOnOverlay) {
    emit('update:visible', false);
  }
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 20px;
}

.modal-content {
  background: var(--bg-main, #FEF9F3);
  border-radius: 4px;
  max-width: 400px;
  width: 100%;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  overflow: hidden;
}

.modal-header {
  padding: 20px;
  border-bottom: 1px solid var(--border-light, #E8E0D5);
}

.modal-title {
  font-family: var(--serif, 'Noto Serif SC', serif);
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary, #3D3D3D);
  margin: 0;
  letter-spacing: 0.02em;
}

.modal-body {
  padding: 20px;
}

.modal-message {
  font-size: 14px;
  color: var(--text-secondary, #888888);
  line-height: 1.6;
  margin: 0;
  letter-spacing: 0.02em;
}

.modal-footer {
  display: flex;
  gap: 12px;
  padding: 16px 20px;
  border-top: 1px solid var(--border-light, #E8E0D5);
}

.modal-btn {
  flex: 1;
  padding: 12px 16px;
  border: 1px solid var(--color-primary, #D4663D);
  background: transparent;
  color: var(--color-primary, #D4663D);
  font-size: 14px;
  font-weight: 600;
  font-family: var(--sans, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif);
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 2px;
  min-height: 44px;
}

.modal-btn:hover {
  background: var(--color-primary, #D4663D);
  color: var(--bg-main, #FEF9F3);
}

.modal-btn-cancel {
  border-color: var(--text-secondary, #888888);
  color: var(--text-secondary, #888888);
}

.modal-btn-cancel:hover {
  background: var(--text-secondary, #888888);
  color: var(--bg-main, #FEF9F3);
}

.modal-btn-confirm {
  background: var(--color-primary, #D4663D);
  color: var(--bg-main, #FEF9F3);
  border-color: var(--color-primary, #D4663D);
}

.modal-btn-confirm:hover {
  background: transparent;
  color: var(--color-primary, #D4663D);
}
</style>
