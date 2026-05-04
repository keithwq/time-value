<template>
  <div v-if="fragment" class="story-fragment-card" :key="fragment.id">
    <div class="fragment-header">
      <span class="fragment-icon">📖</span>
      <h4 class="fragment-title">您的故事片段</h4>
    </div>

    <div class="fragment-content">
      {{ fragment.content }}
    </div>

    <div class="fragment-footer">
      <p class="fragment-phase">{{ getPhaseLabel(fragment.phase) }}</p>
      <p class="fragment-time">刚刚生成</p>
    </div>
  </div>
</template>

<script setup lang="ts">
interface StoryFragment {
  id: number;
  themeId: string;
  phase: 'opening' | 'journey' | 'present' | 'blessing';
  content: string;
}

interface Props {
  fragment: StoryFragment | null;
}

defineProps<Props>();

const phaseLabels: Record<string, string> = {
  'opening': '开篇',
  'journey': '来时路',
  'present': '当下',
  'blessing': '寄语',
};

function getPhaseLabel(phase: string): string {
  return phaseLabels[phase] || phase;
}
</script>

<style scoped>
.story-fragment-card {
  padding: 24px;
  background: linear-gradient(135deg, rgba(212, 102, 61, 0.05) 0%, rgba(212, 102, 61, 0.02) 100%);
  border: 1px solid rgba(212, 102, 61, 0.1);
  border-radius: 8px;
  margin: 24px 0;
  animation: slideIn 0.5s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.fragment-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;
}

.fragment-icon {
  font-size: 24px;
}

.fragment-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-primary, #D4663D);
  margin: 0;
}

.fragment-content {
  font-size: 18px;
  line-height: 1.8;
  color: var(--text-primary, #3D3D3D);
  margin: 16px 0;
  letter-spacing: 0.02em;
}

.fragment-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 12px;
  border-top: 1px solid rgba(212, 102, 61, 0.1);
}

.fragment-phase {
  font-size: 12px;
  color: var(--color-primary, #D4663D);
  font-weight: 500;
  margin: 0;
}

.fragment-time {
  font-size: 12px;
  color: var(--text-secondary, #888888);
  margin: 0;
}
</style>
