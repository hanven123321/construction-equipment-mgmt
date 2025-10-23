import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      redirect: '/login'
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/Login.vue')
    },
{
  path: '/admin',
  name: 'admin',
  component: () => import('../views/admin/AdminDashboard.vue'),
  meta: { requiresAuth: true, role: 'admin' }
},
{
  path: '/admin/equipment',
  name: 'equipment',
  component: () => import('../views/admin/EquipmentList.vue'),
  meta: { requiresAuth: true, role: 'admin' }
}
// 其他路由暂时注释掉，等创建文件后再取消注释    // 其他路由暂时注释掉，等创建文件后再取消注释
  ]
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  
  // 检查路由是否需要认证
  if (to.meta.requiresAuth) {
    if (!userStore.isLoggedIn) {
      // 未登录，重定向到登录页
      next('/login')
    } else if (to.meta.role && userStore.userRole !== to.meta.role) {
      // 角色不匹配，重定向到登录页
      next('/login')
    } else {
      next()
    }
  } else {
    next()
  }
})

export default router
