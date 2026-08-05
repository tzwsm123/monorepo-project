import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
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
          path: 'architecture',
          name: 'architecture',
          component: () => import('../views/ArchitectureView.vue'),
        },
        {
          path: 'auth',
          name: 'auth',
          component: () => import('../views/AuthView.vue'),
        },
        {
          path: 'articles',
          name: 'articles',
          component: () => import('../views/ArticlesView.vue'),
        },
        {
          path: 'transaction',
          name: 'transaction',
          component: () => import('../views/TransactionView.vue'),
        },
        {
          path: 'upload',
          name: 'upload',
          component: () => import('../views/UploadView.vue'),
        },
      ],
    },
  ],
})

export default router
