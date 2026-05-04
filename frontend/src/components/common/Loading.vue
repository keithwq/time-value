<template>
  <div v-if="visible" class="loading-wrapper" :class="{ fullscreen }">
    <div class="loading-container">
      <div class="loading-spinner"></div>
      <p v-if="message" class="loading-message">{{ message }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  visible?: boolean;
  fullscreen?: boolean;
  message?: string;
}

withDefaults(defineProps<Props>(), {
  visible: false,
  fullscreen: true,
  message: '',
});
</script>

<style scoped>
.loading-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.3);
  z-index: 1000;
}

.loading-wrapper.fullscreen {
  position: fixed;
  inset: 0;
}

.loading-wrapper:not(.fullscreen) {
  position: absolute;
  inset: 0;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid var(--border-light, #E8E0D5);
  border-top-color: var(--color-primary, #D4663D);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.loading-message {
  font-size: 14px;
  color: var(--text-primary, #3D3D3D);
  margin: 0;
  letter-spacing: 0.02em;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .loading-spinner {
    animation: none;
    border-top-color: var(--text-secondary, #888888);
  }
}
</style>
