<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  DataBoard,
  Collection,
  DataAnalysis,
  Files,
  Notebook,
  Bell,
  Setting,
  List,
  SwitchButton,
  Fold,
  Expand,
  TrendCharts as TrendChartsIcon
} from "@element-plus/icons-vue"
import { useAdminStore } from '@/stores/admin'

const router = useRouter()
const route = useRoute()
const adminStore = useAdminStore()

const isCollapse = ref(false)
const routePath = ref(route.path)

const menuItems = [
  { key: '/admin/bi/dashboard', icon: DataBoard, label: 'BI 首页' },
  { key: '/admin/bi/collection', icon: Collection, label: '数据采集' },
  { key: '/admin/bi/analysis', icon: DataAnalysis, label: '数据分析' },
  { key: '/admin/bi/reports', icon: Files, label: '报表中心' },
  { key: '/admin/bi/recommendations', icon: Notebook, label: '决策支持' },
  { key: '/admin/bi/predictions', icon: TrendChartsIcon, label: '预测分析' },
  { key: '/admin/bi/alerts', icon: Bell, label: '预警中心' }
]

watch(() => route.path, (newPath) => {
  routePath.value = newPath
}, { deep: false })

const handleMenuSelect = (path: string) => {
  router.push(path)
}

const handleLogout = () => {
  adminStore.logout()
  router.push('/admin/login')
}

onUnmounted(() => {
  // 清理逻辑
})
</script>

<template>
  <el-container class="bi-layout">
    <el-aside :width="isCollapse ? '64px' : '200px'" class="aside">
      <div class="logo-area">
        <i class="fa fa-bar-chart text-primary text-2xl mr-2"></i>
        <span v-if="!isCollapse" class="logo-text">商业智能</span>
      </div>
      <el-menu
        :default-active="routePath"
        :collapse="isCollapse"
        :collapse-transition="false"
        class="menu"
        router
      >
        <template v-for="item in menuItems" :key="item.key">
          <el-menu-item :index="item.key">
            <el-icon><component :is="item.icon" /></el-icon>
            <template #title>{{ item.label }}</template>
          </el-menu-item>
        </template>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="header">
        <div class="header-left">
          <el-button text @click="isCollapse = !isCollapse" class="menu-toggle">
            <el-icon :size="20"><component :is="isCollapse ? Expand : Fold" /></el-icon>
          </el-button>
          <el-breadcrumb separator="/" class="breadcrumb">
            <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">后台首页</el-breadcrumb-item>
            <el-breadcrumb-item>商业智能</el-breadcrumb-item>
            <el-breadcrumb-item v-if="route.meta.title">{{ route.meta.title }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="header-right">
          <div class="relative mr-4">
            <el-button text class="notification-btn">
              <el-icon><Bell /></el-icon>
              <span class="notification-badge">3</span>
            </el-button>
          </div>
          <el-dropdown trigger="click">
            <span class="user-info">
              <img 
                :src="adminStore.adminInfo?.avatar || 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20admin%20avatar%2C%20business%20professional&image_size=square'" 
                alt="管理员头像" 
                class="user-avatar"
              >
              <span>{{ adminStore.adminInfo?.username || '管理员' }}</span>
              <i class="fa fa-caret-down text-white ml-1"></i>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="router.push('/admin/system')">
                  <el-icon><Setting /></el-icon>
                  系统设置
                </el-dropdown-item>
                <el-dropdown-item @click="handleLogout">
                  <el-icon><List /></el-icon>
                  退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <el-main class="main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
.bi-layout {
  height: 100vh;
  font-family: var(--font-family-base);
}

.aside {
  background-color: white;
  border-right: 1px solid #e0e0e0;
  transition: width 0.3s;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.logo-area {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #4CAF50;
  font-size: 18px;
  font-weight: bold;
  border-bottom: 1px solid #e0e0e0;
  background-color: white;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.logo-text {
  white-space: nowrap;
}

.menu {
  border-right: none;
  background-color: white;
  height: calc(100vh - 60px);
}

:deep(.el-menu) {
  background-color: white;
  border-right: none;
}

:deep(.el-menu-item) {
  color: #333333;
  margin: 8px 12px;
  border-radius: 8px;
  height: 48px;
  line-height: 48px;
  transition: all 0.3s ease;
}

:deep(.el-menu-item:hover),
:deep(.el-menu-item.is-active) {
  background-color: #4CAF50;
  color: white;
  transform: translateX(4px);
}

.header {
  background-color: #4CAF50;
  color: white;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 60px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.menu-toggle {
  color: white;
}

.breadcrumb {
  color: white;
}

:deep(.el-breadcrumb__item) {
  color: white;
}

:deep(.el-breadcrumb__item a) {
  color: white;
}

:deep(.el-breadcrumb__item:last-child) {
  color: rgba(255, 255, 255, 0.8);
}

:deep(.el-breadcrumb__separator) {
  color: rgba(255, 255, 255, 0.8);
}

.header-right {
  display: flex;
  align-items: center;
}

.notification-btn {
  color: white;
  position: relative;
}

.notification-badge {
  position: absolute;
  top: -1px;
  right: -1px;
  width: 16px;
  height: 16px;
  background-color: #f56c6c;
  border-radius: 50%;
  color: white;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  color: white;
  padding: 8px 12px;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.user-info:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-1px);
}

.user-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  transition: all 0.3s ease;
}

.user-info:hover .user-avatar {
  transform: scale(1.05);
}

.main {
  background-color: #f5f5f5;
  padding: 24px;
  overflow-y: auto;
  min-height: calc(100vh - 60px);
}

:deep(.el-dropdown-menu) {
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  border: none;
}

:deep(.el-dropdown-item) {
  padding: 8px 16px;
  transition: all 0.3s ease;
}

:deep(.el-dropdown-item:hover) {
  background-color: #f5f5f5;
  transform: translateX(4px);
}

@media (max-width: 768px) {
  .aside {
    position: fixed;
    left: 0;
    top: 0;
    z-index: 1000;
    height: 100vh;
  }

  .main {
    padding: 16px;
  }

  .header-right {
    gap: 12px;
  }

  .user-info span:not(.user-avatar) {
    display: none;
  }

  .breadcrumb {
    display: none;
  }
}
</style>
