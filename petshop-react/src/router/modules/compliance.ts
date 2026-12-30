import type { VueRouteRecord } from '../types'
/**
 * 合规管理模块路由配置
 */


const complianceRoutes: VueRouteRecord[] = [
  {
    path: '/admin/compliance',
    name: 'Compliance',
    redirect: '/admin/compliance/pet-identity',
    meta: {
      title: '合规管理',
      icon: 'Document',
      requiresAuth: true,
      role: 'admin'
    },
    children: [
      {
        path: 'pet-identity',
        name: 'PetIdentity',
        component: "@/views/compliance/pet-identity/index.vue",
        meta: {
          title: '宠物身份备案',
          icon: 'Postcard'
        }
      },
      {
        path: 'pet-identity/create',
        name: 'PetIdentityCreate',
        component: "@/views/compliance/pet-identity/create.vue",
        meta: {
          title: '录入/编辑宠物身份',
          hidden: true,
          activeMenu: '/admin/compliance/pet-identity'
        }
      },
      {
        path: 'pet-identity/detail',
        name: 'PetIdentityDetail',
        component: "@/views/compliance/pet-identity/detail.vue",
        meta: {
          title: '宠物身份详情',
          hidden: true,
          activeMenu: '/admin/compliance/pet-identity'
        }
      },
      {
        path: 'pet-identity/chip',
        name: 'PetIdentityChip',
        component: "@/views/compliance/pet-identity/chip.vue",
        meta: {
          title: '芯片信息录入',
          hidden: true,
          activeMenu: '/admin/compliance/pet-identity'
        }
      },
      {
        path: 'pet-identity/archive',
        name: 'PetIdentityArchive',
        component: "@/views/compliance/pet-identity/archive.vue",
        meta: {
          title: '电子档案',
          hidden: true,
          activeMenu: '/admin/compliance/pet-identity'
        }
      }
    ]
  }
]

export default complianceRoutes
