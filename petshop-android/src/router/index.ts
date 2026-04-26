import { createRouter, createWebHashHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/pages/auth/Login.vue')
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/pages/auth/Register.vue')
  },
  {
    path: '/home',
    name: 'Home',
    component: () => import('@/pages/home/index.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/merchant/list',
    name: 'MerchantList',
    component: () => import('@/pages/merchant/list.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/merchant/detail/:id',
    name: 'MerchantDetail',
    component: () => import('@/pages/merchant/detail.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/service/list',
    name: 'ServiceList',
    component: () => import('@/pages/service/list.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/service/detail/:id',
    name: 'ServiceDetail',
    component: () => import('@/pages/service/detail.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/pet/list',
    name: 'PetList',
    component: () => import('@/pages/pet/list.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/pet/edit',
    name: 'PetEdit',
    component: () => import('@/pages/pet/edit.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/appointment/list',
    name: 'AppointmentList',
    component: () => import('@/pages/appointment/list.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/appointment/confirm/:serviceId',
    name: 'AppointmentConfirm',
    component: () => import('@/pages/appointment/confirm.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/order/list',
    name: 'OrderList',
    component: () => import('@/pages/order/list.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/order/detail/:id',
    name: 'OrderDetail',
    component: () => import('@/pages/order/detail.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/order/confirm',
    name: 'OrderConfirm',
    component: () => import('@/pages/order/confirm.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('@/pages/profile/index.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/profile/edit',
    name: 'ProfileEdit',
    component: () => import('@/pages/profile/edit.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/profile/addresses',
    name: 'ProfileAddresses',
    component: () => import('@/pages/profile/addresses.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/profile/favorites',
    name: 'ProfileFavorites',
    component: () => import('@/pages/profile/favorites.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/profile/reviews',
    name: 'ProfileReviews',
    component: () => import('@/pages/profile/reviews.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/cart',
    name: 'Cart',
    component: () => import('@/pages/cart/index.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/search',
    name: 'Search',
    component: () => import('@/pages/search/index.vue'),
    meta: { requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

router.beforeEach((to, _from, next) => {
  const token = localStorage.getItem('user_token')
  if (to.meta.requiresAuth && !token) {
    next('/login')
  } else if ((to.path === '/login' || to.path === '/register') && token) {
    next('/home')
  } else {
    next()
  }
})

export default router
