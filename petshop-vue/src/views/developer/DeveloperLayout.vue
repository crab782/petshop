<template>
  <div class="layout-wrapper">
    <el-container>
      <el-header class="layout-header">
        <div class="header-content">
          <div class="logo" @click="router.push('/developer')">
            <el-icon :size="24"><Monitor /></el-icon>
            <span class="logo-text">开发者中心</span>
          </div>
          <div class="header-actions">
            <el-button link @click="router.push('/user/home')">返回用户端</el-button>
            <el-dropdown @command="handleCommand">
              <span class="user-info">
                <el-avatar :size="32" :icon="User" />
                <span class="username">{{ currentUsername }}</span>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="profile">个人中心</el-dropdown-item>
                  <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </div>
      </el-header>
      <el-container>
        <el-aside :width="isCollapse ? '64px' : '220px'" class="layout-aside">
          <el-menu
            :default-active="activeMenu"
            :collapse="isCollapse"
            :collapse-transition="false"
            router
            class="side-menu"
          >
            <el-menu-item index="/developer/applications">
              <el-icon><Box /></el-icon>
              <template #title>我的应用</template>
            </el-menu-item>
            <el-menu-item index="/developer/api-keys">
              <el-icon><Key /></el-icon>
              <template #title>密钥管理</template>
            </el-menu-item>
            <el-menu-item index="/developer/webhook-subscriptions">
              <el-icon><Bell /></el-icon>
              <template #title>Webhook 订阅</template>
            </el-menu-item>
            <el-menu-item index="/developer/api-stats">
              <el-icon><BarChart3 /></el-icon>
              <template #title>调用统计</template>
            </el-menu-item>
            <el-menu-item index="/developer/sdks">
              <el-icon><Download /></el-icon>
              <template #title>SDK 下载</template>
            </el-menu-item>
          </el-menu>
        </el-aside>
        <el-main class="layout-main">
          <router-view />
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { toast } from 'sonner'
import {
  Monitor,
  User,
  Box,
  Key,
  Bell,
  BarChart3,
  Download
} from 'lucide-vue-next'

const router = useRouter()
const route = useRoute()

const isCollapse = ref(false)

const activeMenu = computed(() => {
  return route.path
})

const currentUsername = computed(() => {
  return localStorage.getItem('username') || '开发者'
})

const handleCommand = async (command: string) => {
  if (command === 'logout') {
    try {
      await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
      localStorage.removeItem('user_token')
      sessionStorage.removeItem('user_token')
      router.push('/user/home')
      ElMessage.success('已退出登录')
    } catch {
    }
  } else if (command === 'profile') {
    router.push('/user/profile')
  }
}
</script>

<style scoped>
.layout-wrapper {
  min-height: 100vh;
  background: #f5f7fa;
}

.layout-header {
  background: #fff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 0;
  display: flex;
  align-items: center;
}

.header-content {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
}

.logo {
  display: flex;
  align-items: center;
  cursor: pointer;
  color: #409eff;
}

.logo-text {
  font-size: 18px;
  font-weight: 600;
  margin-left: 10px;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 20px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.username {
  font-size: 14px;
}

.layout-aside {
  background: #fff;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);
  transition: width 0.3s;
}

.side-menu {
  border-right: none;
  height: 100%;
}

.layout-main {
  padding: 20px;
}
</style>
