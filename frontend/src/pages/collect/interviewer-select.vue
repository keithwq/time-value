<template>
  <div class="interviewer-select-page">
    <header class="page-header">
      <button class="back-btn" @click="handleBack">← 返回</button>
      <h1 class="page-title">选择采访人</h1>
    </header>

    <main class="page-content">
      <div class="intro-section">
        <p class="intro-text">同一套问题，不同的人会问出完全不同的感觉。</p>
        <p class="intro-sub">您可以挑一位最愿意继续聊下去的采访人。</p>
      </div>

      <div class="interviewer-grid">
        <div
          v-for="interviewer in interviewers"
          :key="interviewer.id"
          class="interviewer-card"
          @click="selectInterviewer(interviewer.id)"
        >
          <div class="card-avatar">
            <span class="avatar-icon">{{ interviewer.icon }}</span>
          </div>
          <div class="card-content">
            <h3 class="card-name">{{ interviewer.name }}</h3>
            <p class="card-description">{{ interviewer.description }}</p>
            <p class="card-style">{{ interviewer.style }}</p>
            <p class="card-intro">{{ interviewer.intro }}</p>
          </div>
          <div class="card-action">
            <span class="action-text">选这位</span>
            <span class="action-arrow">→</span>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { interviewerProfiles } from '@/config/interviewers';

const router = useRouter();
const interviewers = interviewerProfiles;

function selectInterviewer(id: string) {
  router.push(`/questionnaire?interviewerId=${id}`);
}

function handleBack() {
  router.push('/login');
}
</script>

<style scoped>
.interviewer-select-page {
  min-height: 100vh;
  background: #fef9f3;
  display: flex;
  flex-direction: column;
}

.page-header {
  background: #ffffff;
  padding: 16px 20px;
  border-bottom: 1px solid #e8e0d5;
  display: flex;
  align-items: center;
  gap: 16px;
}

.back-btn {
  background: none;
  border: none;
  color: #d4663d;
  font-size: 16px;
  cursor: pointer;
  padding: 8px;
  transition: all 0.3s ease;
}

.back-btn:hover {
  color: #c55a35;
}

.page-title {
  font-family: 'Noto Serif SC', serif;
  font-size: 20px;
  font-weight: 600;
  color: #3d3d3d;
  margin: 0;
}

.page-content {
  flex: 1;
  padding: 24px 20px;
  max-width: 960px;
  margin: 0 auto;
  width: 100%;
}

.intro-section {
  text-align: center;
  margin-bottom: 32px;
}

.intro-text {
  font-size: 18px;
  font-weight: 600;
  color: #3d3d3d;
  margin: 0 0 8px 0;
}

.intro-sub {
  font-size: 14px;
  color: #888888;
  margin: 0;
}

.interviewer-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
}

.interviewer-card {
  background: #ffffff;
  border: 1px solid #e8e0d5;
  border-radius: 12px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.interviewer-card:hover {
  border-color: #d4663d;
  box-shadow: 0 4px 12px rgba(212, 102, 61, 0.2);
  transform: translateY(-4px);
}

.card-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 80px;
  height: 80px;
  background: rgba(212, 102, 61, 0.1);
  border-radius: 50%;
  margin: 0 auto;
}

.avatar-icon {
  font-size: 34px;
  font-weight: 700;
  color: #9c5736;
}

.card-content {
  text-align: center;
}

.card-name {
  font-family: 'Noto Serif SC', serif;
  font-size: 20px;
  font-weight: 600;
  color: #3d3d3d;
  margin: 0 0 8px 0;
}

.card-description {
  font-size: 14px;
  color: #888888;
  margin: 0 0 8px 0;
}

.card-style {
  font-size: 13px;
  color: #d4663d;
  margin: 0 0 10px 0;
}

.card-intro {
  font-size: 14px;
  color: #5f554d;
  line-height: 1.7;
  margin: 0;
}

.card-action {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid #e8e0d5;
}

.action-text {
  font-size: 14px;
  font-weight: 600;
  color: #d4663d;
}

.action-arrow {
  font-size: 16px;
  color: #d4663d;
  transition: transform 0.3s ease;
}

.interviewer-card:hover .action-arrow {
  transform: translateX(4px);
}

@media (max-width: 768px) {
  .interviewer-grid {
    grid-template-columns: 1fr;
  }
}
</style>
