import type { RouteRecordRaw } from 'vue-router'

export const routes: RouteRecordRaw[] = [
  {
    path: '/activate',
    name: 'activation',
    component: () => import('../views/Activation.vue'),
    meta: { title: '软件激活' },
  },
  {
    path: '/',
    component: () => import('../components/layout/AppLayout.vue'),
    children: [
      {
        path: '',
        name: 'dashboard',
        component: () => import('../views/Dashboard.vue'),
        meta: { title: '资产统计看板' },
      },
      {
        path: 'projects',
        name: 'project-list',
        component: () => import('../views/ProjectList.vue'),
        meta: { title: '项目列表' },
      },
      {
        path: 'projects/:id',
        name: 'project-detail',
        component: () => import('../views/ProjectDetail.vue'),
        meta: { title: '项目详情' },
      },
      {
        path: 'prompts/:id',
        name: 'prompt-detail',
        component: () => import('../views/PromptDetail.vue'),
        meta: { title: '提示词详情' },
      },
      {
        path: 'templates',
        name: 'template-list',
        component: () => import('../views/TemplateList.vue'),
        meta: { title: '公共模板' },
      },
      {
        path: 'creation-station',
        name: 'creation-station',
        component: () => import('../views/CreationStation.vue'),
        meta: { title: 'AI创作台' },
      },
      {
        path: 'settings',
        name: 'settings',
        component: () => import('../views/Settings.vue'),
        meta: { title: '系统设置' },
      },
      {
        path: 'recycle-bin',
        name: 'recycle-bin',
        component: () => import('../views/RecycleBin.vue'),
        meta: { title: '回收站' },
      },
      {
        path: 'about',
        name: 'about',
        component: () => import('../views/About.vue'),
        meta: { title: '关于我们' },
      },
    ],
  },
]
