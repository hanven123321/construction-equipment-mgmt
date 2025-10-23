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
  },
  {
    path: '/admin',
    name: 'AdminDashboard',
    component: () => import('@/views/AdminDashboard.vue'),
    meta: {
      title: '管理员控制台'
    }
  },
  {
    path: '/equipment-management',
    name: 'EquipmentManagement',
    component: () => import('@/views/EquipmentManagement.vue'),
    meta: {
      title: '设备清单管理'
    }
  },
  {
    path: '/maintenance',
    name: 'MaintenanceManagement',
    component: () => import('@/views/MaintenanceManagement.vue'),
    meta: {
      title: '维保管理系统'
    }
  },
  {
    path: '/maintenance/ledger',
    name: 'MaintenanceLedger',
    component: () => import('@/views/maintenance/components/MaintenanceLedger.vue'),
    meta: {
      title: '维保台账管理'
    }
  },
  {
    path: '/maintenance/alerts',
    name: 'MaintenanceAlerts',
    component: () => import('@/views/maintenance/components/MaintenanceAlerts.vue'),
    meta: {
      title: '维保到期提醒'
    }
  },
  {
    path: '/maintenance/parts-warehouse',
    name: 'PartsWarehouse',
    component: () => import('@/views/maintenance/components/parts/PartsWarehouse.vue'),
    meta: {
      title: '配件仓库管理'
    }
  },
  {
    path: '/maintenance/purchase',
    name: 'PurchaseManagement',
    component: () => import('@/views/maintenance/components/PurchaseManagement.vue'),
    meta: {
      title: '配件采购申请'
    }
  },
  {
    path: '/maintenance/quick-actions',
    name: 'QuickActions',
    component: () => import('@/views/maintenance/components/QuickActions.vue'),
    meta: {
      title: '快速操作面板'
    }
  },
  {
    path: '/maintenance/reports',
    name: 'ReportsSystem',
    component: () => import('@/views/maintenance/components/ReportsSystem.vue'),
    meta: {
      title: '维保报表系统'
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
  const titleMap = {
    '/dispatch': '调度管理 - 施工设备管理系统',
    '/reports': '报表管理 - 施工设备管理系统',
    '/login': '登录 - 施工设备管理系统',
    '/equipment-ledger-sync': '设备台账同步 - 施工设备管理系统',
    '/admin': '管理员控制台 - 施工设备管理系统',
    '/equipment-management': '设备清单管理 - 施工设备管理系统',
    '/maintenance': '维保管理系统 - 施工设备管理系统',
    '/maintenance/ledger': '维保台账管理 - 施工设备管理系统',
    '/maintenance/alerts': '维保到期提醒 - 施工设备管理系统',
    '/maintenance/parts-warehouse': '配件仓库管理 - 施工设备管理系统',
    '/maintenance/purchase': '配件采购申请 - 施工设备管理系统',
    '/maintenance/quick-actions': '快速操作面板 - 施工设备管理系统',
    '/maintenance/reports': '维保报表系统 - 施工设备管理系统'
  }
  
  document.title = titleMap[to.path] || '施工设备管理系统'

  if (to.path === '/login' && token) {
    // 检查用户角色，跳转到对应页面
    const userData = localStorage.getItem('user')
    if (userData) {
      try {
        const user = JSON.parse(userData)
        if (user.role === 'admin') {
          next('/admin')
        } else if (user.role === 'dispatcher') {
          next('/dispatch')
        } else if (user.role === 'fuel') {
          next('/fuel')
        } else {
          next('/dispatch')
        }
      } catch (error) {
        next('/dispatch')
      }
    } else {
      next('/dispatch')
    }
  } else if (to.path !== '/login' && !token) {
    next('/login')
  } else {
    next()
  }
})

export default router
