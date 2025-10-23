import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue')
  },
  {
    path: '/dispatch',
    name: 'DispatchManagement',
    component: () => import('@/views/dispatch/index.vue')
  },
  {
    path: '/reports',
    name: 'Reports',
    component: () => import('@/views/Reports.vue')
  },
  {
    path: '/equipment-ledger-sync',
    name: 'EquipmentLedgerSync',
    component: () => import('@/components/equipmentLedger/EquipmentLedgerSync.vue'),
    meta: {
      title: '设备台账同步'
    }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')

  // 设置页面标题
  if (to.path === '/dispatch') {
    document.title = '调度管理 - 施工设备管理系统'
  } else if (to.path === '/reports') {
    document.title = '报表管理 - 施工设备管理系统'
  } else if (to.path === '/login') {
    document.title = '登录 - 施工设备管理系统'
  } else if (to.path === '/equipment-ledger-sync') {
    document.title = '设备台账同步 - 施工设备管理系统'
  }

  if (to.path === '/login' && token) {
    next('/dispatch')
  } else if (to.path !== '/login' && !token) {
    next('/login')
  } else {
    next()
  }
})

export default router
