<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  ElMenu,
  ElMenuItem,
  ElSubMenu,
  ElContainer,
  ElAside,
  ElMain,
  ElHeader,
  ElBreadcrumb,
  ElBreadcrumbItem
} from 'element-plus'
import {
  DataAnalysis,
  Promotion,
  ShoppingBag,
  TrendCharts
} from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()

const activeMenu = ref(route.path)

const menuItems = [
  {
    path: '/merchant/crm/marketing/campaigns',
    title: '营销活动',
    icon: Promotion
  },
  {
    path: '/merchant/crm/marketing/coupons',
    title: '优惠券管理',
    icon: ShoppingBag
  },
  {
    path: '/merchant/crm/marketing/stats',
    title: '营销统计',
    icon: TrendCharts
  }
]

const handleMenuSelect = (path: string) => {
  router.push(path)
}
</script>

<template>
  <el-container class="crm-container">
    <el-aside width="200px" class="crm-aside">
      <el-menu
        :default-active="activeMenu"
        class="crm-menu"
        background-color="#f5f7fa"
        text-color="#606266"
        active-text-color="#409eff"
        @select="handleMenuSelect"
      >
        <el-sub-menu index="marketing">
          <template #title>
            <el-icon><DataAnalysis /></el-icon>
            <span>营销管理</span>
          </template>
          <el-menu-item
            v-for="item in menuItems"
            :key="item.path"
            :index="item.path"
          >
            <el-icon><component :is="item.icon" /></el-icon>
            <span>{{ item.title }}</span>
          </el-menu-item>
        </el-sub-menu>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="crm-header">
        <el-breadcrumb separator="/">
          <el-breadcrumb-item :to="{ path: '/merchant/home' }">商家首页</el-breadcrumb-item>
          <el-breadcrumb-item>CRM 营销管理</el-breadcrumb-item>
          <el-breadcrumb-item v-if="route.meta.title">{{ route.meta.title }}</el-breadcrumb-item>
        </el-breadcrumb>
      </el-header>

      <el-main class="crm-main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
.crm-container {
  height: calc(100vh - 60px);
  background-color: #f0f2f5;
}

.crm-aside {
  background-color: #f5f7fa;
  border-right: 1px solid #e0e0e0;
  overflow-y: auto;
}

.crm-menu {
  border-right: none;
}

.crm-header {
  background-color: #fff;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  align-items: center;
  padding: 0 20px;
  height: 50px;
}

.crm-main {
  padding: 20px;
  overflow-y: auto;
}
</style>
