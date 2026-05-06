<template>
  <div v-if="visible && milestone" class="milestone-overlay">
    <div class="milestone-content">
      <div class="milestone-icon">{{ milestone.icon }}</div>

      <h2 class="milestone-title">{{ milestone.title }}</h2>

      <p class="milestone-description">{{ milestone.description }}</p>

      <div class="milestone-stats">
        <div class="stat">
          <p class="stat-label">已完成</p>
          <p class="stat-value">{{ completedCount }}/{{ totalCount }}</p>
        </div>
        <div class="stat">
          <p class="stat-label">故事片段</p>
          <p class="stat-value">{{ fragmentCount }}</p>
        </div>
      </div>

      <button class="milestone-button" @click="handleClose">
        继续
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Milestone {
  id: string;
  title: string;
  description: string;
  icon: string;
}

interface Props {
  visible: boolean;
  milestone: Milestone | null;
  completedCount: number;
  totalCount: number;
  fragmentCount: number;
}

interface Emits {
  (e: 'close'): void;
}

defineProps<Props>();
const emit = defineEmits<Emits>();

function handleClose() {
  emit('close');
}
</script>

<style scoped>
.milestone-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.3s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.milestone-content {
  background: #FFFFFF;
  border-radius: 12px;
  padding: 40px 32px;
  max-width: 400px;
  text-align: center;
  animation: scaleIn 0.4s ease-out;
}

@keyframes scaleIn {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.milestone-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.milestone-title {
  font-family: var(--serif, 'Noto Serif SC', serif);
  font-size: 28px;
  font-weight: 600;
  color: var(--text-primary, #3D3D3D);
  margin: 0 0 12px 0;
}

.milestone-description {
  font-size: 16px;
  color: var(--text-secondary, #888888);
  margin: 0 0 24px 0;
  line-height: 1.6;
}

.milestone-stats {
  display: flex;
  gap: 24px;
  margin: 24px 0;
  padding: 16px 0;
  border-top: 1px solid var(--border-light, #E8E0D5);
  border-bottom: 1px solid var(--border-light, #E8E0D5);
}

.stat {
  flex: 1;
}

.stat-label {
  font-size: 12px;
  color: var(--text-secondary, #888888);
  margin: 0 0 4px 0;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: var(--color-primary, #D4663D);
  margin: 0;
}

.milestone-button {
  margin-top: 24px;
  padding: 14px 32px;
  background: var(--color-primary, #D4663D);
  color: #FFFFFF;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.milestone-button:hover {
  background: #C25530;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(212, 102, 61, 0.3);
}

.milestone-button:active {
  transform: translateY(0);
}
</style>
