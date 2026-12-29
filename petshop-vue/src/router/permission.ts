import type { NavigationGuardNext, RouteLocationNormalized } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useMerchantStore } from '@/stores/merchant'
import { useAdminStore } from '@/stores/admin'
import router from './index'

/**
 * 全局路由守卫
 * 负责验证用户登录状态和权限
 */
router.beforeEach((to: RouteLocationNormalized, from: RouteLocationNormalized, next: NavigationGuardNext) => {
  // 临时关闭登录验证（本地无后端环境，仅用于前端页面预览）
  next()
  return

  const userStore = useUserStore()
  const merchantStore = useMerchantStore()
  const adminStore = useAdminStore()
  const requiresAuth = to.meta.requiresAuth as boolean
  const requiredRole = to.meta.role as string | undefined

  // 根据目标角色选择对应的登录状态
  const authStore =
    requiredRole === 'admin' ? adminStore :
    requiredRole === 'merchant' ? merchantStore :
    userStore

  // 检查是否需要登录
  if (requiresAuth) {
    if (!authStore.isLoggedIn) {
      if (requiredRole === 'admin') {
        next({ name: 'admin-login', query: { redirect: to.fullPath } })
      } else if (requiredRole === 'merchant') {
        next({ name: 'merchant-login', query: { redirect: to.fullPath } })
      } else {
        next({ name: 'login', query: { redirect: to.fullPath } })
      }
      return
    }
  }

  // 已登录用户访问对应登录页，重定向到对应首页
  if (userStore.isLoggedIn && to.name === 'login') {
    next({ name: 'user-home' })
    return
  }
  if (merchantStore.isLoggedIn && to.name === 'merchant-login') {
    next({ name: 'merchant-home' })
    return
  }
  if (adminStore.isLoggedIn && to.name === 'admin-login') {
    next({ name: 'admin-dashboard' })
    return
  }

  next()
})

router.afterEach((to: RouteLocationNormalized, from: RouteLocationNormalized) => {
  // 路由切换后清理页面状态
  window.scrollTo(0, 0)
})
