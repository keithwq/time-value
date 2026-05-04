<template>
  <header class="header">
    <div class="header-content">
      <button v-if="showBack" class="header-back" @click="handleBack" aria-label="返回">
        ← 返回
      </button>
      <h1 class="header-title">{{ title }}</h1>
      <button v-if="showMenu" class="header-menu" @click="handleMenu" aria-label="菜单">
        ⋮
      </button>
    </div>
  </header>
</template>

<script setup lang="ts">
interface Props {
  title?: string;
  showBack?: boolean;
  showMenu?: boolean;
}

interface Emits {
  (e: 'back'): void;
  (e: 'menu'): void;
}

withDefaults(defineProps<Props>(), {
  title: '',
  showBack: false,
  showMenu: false,
});

const emit = defineEmits<Emits>();

function handleBack() {
  emit('back');
}

function handleMenu() {
  emit('menu');
}
</script>

<style scoped>
.header {
  border-bottom: 1px solid var(--border-light, #E8E0D5);
  background: var(--bg-main, #FEF9F3);
  padding: 0;
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  max-width: 100%;
}

.header-title {
  font-family: var(--serif, 'Noto Serif SC', serif);
  font-size: 17px;
  font-weight: 600;
  color: var(--text-primary, #3D3D3D);
  letter-spacing: 0.04em;
  margin: 0;
  flex: 1;
  text-align: center;
}

.header-back,
.header-menu {
  background: none;
  border: none;
  font-size: 15px;
  color: var(--text-secondary, #888888);
  cursor: pointer;
  padding: 8px 0;
  min-height: 48px;
  min-width: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.3s ease;
  letter-spacing: 0.04em;
}

.header-back:hover,
.header-menu:hover {
  color: var(--color-primary, #D4663D);
}

.header-back {
  margin-right: 16px;
}

.header-menu {
  margin-left: 16px;
}
</style>
