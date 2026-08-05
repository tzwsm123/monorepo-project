import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior() {
    return { top: 0 }
  },
  routes: [
    {
      path: '/',
      component: () => import('../layouts/AppLayout.vue'),
      children: [
        {
          path: '',
          name: 'home',
          component: () => import('../views/HomeView.vue'),
        },
        {
          path: 'guide/big-picture',
          name: 'big-picture',
          component: () => import('../views/guide/BigPictureView.vue'),
        },
        {
          path: 'guide/frontend',
          name: 'frontend-guide',
          component: () => import('../views/guide/FrontendGuideView.vue'),
        },
        {
          path: 'guide/backend-gate',
          name: 'backend-gate',
          component: () => import('../views/guide/BackendGateView.vue'),
        },
        {
          path: 'guide/write-api',
          name: 'write-api',
          component: () => import('../views/guide/WriteApiView.vue'),
        },
        {
          path: 'guide/mysql',
          name: 'mysql-guide',
          component: () => import('../views/guide/MysqlGuideView.vue'),
        },
        {
          path: 'guide/end-to-end',
          name: 'end-to-end',
          component: () => import('../views/guide/EndToEndView.vue'),
        },
        {
          path: 'guide/senior-scenarios',
          name: 'senior-scenarios',
          component: () => import('../views/guide/SeniorScenariosView.vue'),
        },
        {
          path: 'lab/auth',
          name: 'lab-auth',
          component: () => import('../views/AuthView.vue'),
        },
        {
          path: 'lab/articles',
          name: 'lab-articles',
          component: () => import('../views/ArticlesView.vue'),
        },
        {
          path: 'lab/transaction',
          name: 'lab-transaction',
          component: () => import('../views/TransactionView.vue'),
        },
        {
          path: 'lab/upload',
          name: 'lab-upload',
          component: () => import('../views/UploadView.vue'),
        },
        // 旧路径兼容
        { path: 'architecture', redirect: '/guide/big-picture' },
        { path: 'auth', redirect: '/lab/auth' },
        { path: 'articles', redirect: '/lab/articles' },
        { path: 'transaction', redirect: '/lab/transaction' },
        { path: 'upload', redirect: '/lab/upload' },
      ],
    },
  ],
})

export default router
