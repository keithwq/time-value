import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/login',
  },
  {
    path: '/login',
    component: () => import('@/pages/auth/login.vue'),
    meta: { requiresAuth: false },
  },
  {
    path: '/quick-login',
    component: () => import('@/pages/auth/quick-login.vue'),
    meta: { requiresAuth: false },
  },
  {
    path: '/interviewer-select',
    component: () => import('@/pages/collect/interviewer-select.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/questionnaire',
    component: () => import('@/pages/collect/questionnaire.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/conversation',
    component: () => import('@/pages/collect/conversation.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/generating',
    component: () => import('@/pages/story/generating.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/result/:id',
    component: () => import('@/pages/story/result.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/detail/:id',
    component: () => import('@/pages/story/detail.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/edit/:id',
    component: () => import('@/pages/story/edit.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/share/:id',
    component: () => import('@/pages/share/share.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/share-view/:token',
    component: () => import('@/pages/share/share-view.vue'),
    meta: { requiresAuth: false },
  },
  {
    path: '/supplement-add/:storyId',
    component: () => import('@/pages/supplement/supplement-add.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/supplement-list/:storyId',
    component: () => import('@/pages/supplement/supplement-list.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/profile',
    component: () => import('@/pages/user/profile.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/login',
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();

  // 确保认证状态已初始化
  if (!authStore.token) {
    authStore.restoreAuth();
  }

  const requiresAuth = to.meta.requiresAuth as boolean;

  if (requiresAuth && !authStore.isAuthenticated) {
    next('/login');
  } else {
    next();
  }
});

export default router;
