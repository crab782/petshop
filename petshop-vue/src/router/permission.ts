import type { NavigationGuardNext, RouteLocationNormalized } from 'vue-router'
import { useUserStore } from '@/stores/user'
import router from './index'

/**
 * 全局路由守卫
 * 负责验证用户登录状态和权限
 */
router.beforeEach((to: RouteLocationNormalized, from: RouteLocationNormalized, next: NavigationGuardNext) => {
  const userStore = useUserStore()
  const requiresAuth = to.meta.requiresAuth as boolean
  const requiredRole = to.meta.role as string | undefined

  // 检查是否需要登录
  if (requiresAuth) {
    // 检查用户是否已登录
    if (!userStore.isLoggedIn) {
      // 未登录，根据所需角色重定向到对应的登录页
      if (requiredRole === 'admin') {
        next({ name: 'admin-login', query: { redirect: to.fullPath } })
      } else if (requiredRole === 'merchant') {
        next({ name: 'merchant-login', query: { redirect: to.fullPath } })
      } else {
        next({ name: 'login', query: { redirect: to.fullPath } })
      }
      return
    }

    // 检查用户角色权限
    if (requiredRole) {
      const userRole = userStore.userInfo?.role
      if (userRole !== requiredRole && userRole !== 'admin') {
        // 角色不匹配，重定向到 403 页面或首页
        next({ name: 'user-home' })
        return
      }
    }
  }

  // 已登录用户访问登录页，重定向到对应首页
  if (userStore.isLoggedIn) {
    if (to.name === 'login') {
      next({ name: 'user-home' })
      return
    }
    if (to.name === 'merchant-login') {
      next({ name: 'merchant-home' })
      return
    }
    if (to.name === 'admin-login') {
      next({ name: 'admin-dashboard' })
      return
    }
  }

  next()
})

router.afterEach((to: RouteLocationNormalized, from: RouteLocationNormalized) => {
  // 路由切换后清理页面状态
  window.scrollTo(0, 0)
})
