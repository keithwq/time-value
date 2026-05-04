<template>
  <div class="phase-card" :class="{ active: isActive, completed: isCompleted }">
    <div class="phase-header">
      <span class="phase-icon">{{ statusIcon }}</span>
      <h3 class="phase-title">{{ phase.name }}</h3>
    </div>

    <div class="phase-progress">
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
      </div>
      <p class="progress-text">{{ completed }}/{{ total }} 题</p>
    </div>

    <p class="phase-description">{{ phase.description }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Phase {
  id: string;
  name: string;
  description: string;
  themeIds: string[];
}

interface Props {
  phase: Phase;
  completed: number;
  total: number;
  isActive?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  isActive: false,
});

const isCompleted = computed(() => props.completed >= props.total);

const statusIcon = computed(() => {
  if (isCompleted.value) return '✓';
  if (props.isActive) return '◐';
  return '○';
});

const progressPercent = computed(() => {
  return props.total === 0 ? 0 : Math.round((props.completed / props.total) * 100);
});
</script>

<style scoped>
.phase-card {
  padding: 16px;
  border: 1px solid var(--border-light, #E8E0D5);
  border-radius: 8px;
  background: #FFFFFF;
  margin-bottom: 12px;
  transition: all 0.3s ease;
  cursor: pointer;
}

.phase-card:hover {
  border-color: var(--color-primary, #D4663D);
  box-shadow: 0 2px 8px rgba(212, 102, 61, 0.1);
}

.phase-card.active {
  border-color: var(--color-primary, #D4663D);
  background: rgba(212, 102, 61, 0.05);
}

.phase-card.completed {
  border-color: #27AE60;
  background: rgba(39, 174, 96, 0.05);
}

.phase-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.phase-icon {
  font-size: 20px;
  font-weight: bold;
  min-width: 24px;
  text-align: center;
}

.phase-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary, #3D3D3D);
  margin: 0;
}

.phase-progress {
  margin-bottom: 8px;
}

.progress-bar {
  width: 100%;
  height: 4px;
  background: var(--border-light, #E8E0D5);
  border-radius: 2px;
  overflow: hidden;
  margin-bottom: 4px;
}

.progress-fill {
  height: 100%;
  background: var(--color-primary, #D4663D);
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 12px;
  color: var(--text-secondary, #888888);
  margin: 0;
}

.phase-description {
  font-size: 12px;
  color: var(--text-secondary, #888888);
  margin: 0;
  line-height: 1.4;
}
</style>
