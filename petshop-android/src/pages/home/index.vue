<template>
  <div class="home-container">
    <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
      <van-nav-bar title="宠物服务平台" />

      <div class="search-section">
        <van-search
          placeholder="搜索服务、商品、商家"
          readonly
          @click="goToSearch"
        />
      </div>

      <div class="quick-actions">
        <van-grid :column-num="4" :border="false">
          <van-grid-item @click="goToPets">
            <div class="action-item">
              <van-icon name="friends-o" size="28" color="#4CAF50" />
              <span>我的宠物</span>
            </div>
          </van-grid-item>
          <van-grid-item @click="goToAppointments">
            <div class="action-item">
              <van-icon name="calendar-o" size="28" color="#FF9800" />
              <span>我的预约</span>
            </div>
          </van-grid-item>
          <van-grid-item @click="goToSearchServices">
            <div class="action-item">
              <van-icon name="search" size="28" color="#2196F3" />
              <span>浏览服务</span>
            </div>
          </van-grid-item>
          <van-grid-item @click="goToOrders">
            <div class="action-item">
              <van-icon name="orders-o" size="28" color="#9C27B0" />
              <span>我的订单</span>
            </div>
          </van-grid-item>
        </van-grid>
      </div>

      <div class="stats-section">
        <van-row :gutter="12">
          <van-col span="8">
            <van-card>
              <template #tags>
                <div class="stat-value">{{ stats.petCount }}</div>
                <div class="stat-label">宠物数量</div>
              </template>
            </van-card>
          </van-col>
          <van-col span="8">
            <van-card>
              <template #tags>
                <div class="stat-value" style="color: #FF9800;">{{ stats.pendingAppointments }}</div>
                <div class="stat-label">待处理预约</div>
              </template>
            </van-card>
          </van-col>
          <van-col span="8">
            <van-card>
              <template #tags>
                <div class="stat-value" style="color: #2196F3;">{{ stats.reviewCount }}</div>
                <div class="stat-label">服务评价</div>
              </template>
            </van-card>
          </van-col>
        </van-row>
      </div>

      <div class="recommended-section">
        <div class="section-header">
          <span class="section-title">推荐服务</span>
        </div>
        <div class="service-list" v-if="recommendedServices.length > 0">
          <van-card
            v-for="service in recommendedServices"
            :key="service.id"
            :title="service.name"
            :desc="service.description"
            :price="service.price"
            @click="goToServiceDetail(service.id)"
          >
            <template #thumb>
              <van-image
                v-if="service.image"
                :src="service.image"
                width="80"
                height="80"
                fit="cover"
              />
              <div v-else class="no-image">暂无图片</div>
            </template>
            <template #tags>
              <van-tag type="success">{{ service.merchantName }}</van-tag>
            </template>
          </van-card>
        </div>
        <van-empty v-else description="暂无推荐服务" />
      </div>

      <div class="activities-section">
        <div class="section-header">
          <span class="section-title">最近活动</span>
        </div>
        <van-cell-group>
          <van-cell
            v-for="activity in recentActivities"
            :key="activity.id"
            :title="activity.title"
            :value="activity.time"
            :label="activity.status"
            :to="getActivityLink(activity)"
          />
        </van-cell-group>
        <van-empty v-if="recentActivities.length === 0" description="暂无最近活动" />
      </div>

      <van-tabbar v-model="activeTab" @change="onTabChange">
        <van-tabbar-item icon="home-o">首页</van-tabbar-item>
        <van-tabbar-item icon="search">搜索</van-tabbar-item>
        <van-tabbar-item icon="shopping-cart-o">购物车</van-tabbar-item>
        <van-tabbar-item icon="user-o">我的</van-tabbar-item>
      </van-tabbar>
    </van-pull-refresh>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import { getHomeStats, getRecommendedServices, getRecentActivities } from '@/api/user'
import type { HomeStats, Service, Activity } from '@/types'

const router = useRouter()
const activeTab = ref(0)
const refreshing = ref(false)

const stats = ref<HomeStats>({
  petCount: 0,
  pendingAppointments: 0,
  reviewCount: 0
})

const recommendedServices = ref<Service[]>([])
const recentActivities = ref<Activity[]>([])

const fetchData = async () => {
  try {
    const [statsData, servicesData, activitiesData] = await Promise.all([
      getHomeStats(),
      getRecommendedServices(5),
      getRecentActivities(5)
    ])
    stats.value = statsData
    recommendedServices.value = servicesData
    recentActivities.value = activitiesData
  } catch (error: any) {
    showToast(error.message || '获取数据失败')
  }
}

const onRefresh = async () => {
  await fetchData()
  refreshing.value = false
  showToast('刷新成功')
}

const goToSearch = () => {
  router.push('/search')
}

const goToPets = () => {
  router.push('/pets')
}

const goToAppointments = () => {
  router.push('/appointments')
}

const goToSearchServices = () => {
  router.push('/search?type=service')
}

const goToOrders = () => {
  router.push('/orders')
}

const goToServiceDetail = (id: number) => {
  router.push(`/service/${id}`)
}

const getActivityLink = (activity: Activity) => {
  if (activity.type === 'appointment') {
    return `/appointment/${activity.relatedId}`
  } else if (activity.type === 'order') {
    return `/order/${activity.relatedId}`
  }
  return '/home'
}

const onTabChange = (index: number) => {
  switch (index) {
    case 1:
      router.push('/search')
      break
    case 2:
      router.push('/cart')
      break
    case 3:
      router.push('/profile')
      break
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.home-container {
  min-height: 100vh;
  background-color: #F5F5F5;
  padding-bottom: 60px;
}

.search-section {
  background: white;
}

.quick-actions {
  background: white;
  padding: 16px 0;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.action-item span {
  font-size: 12px;
  color: #666;
}

.stats-section {
  padding: 12px 16px;
}

.stats-section .van-card {
  background: white;
  border-radius: 8px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #4CAF50;
}

.stat-label {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}

.recommended-section {
  background: white;
  margin-top: 12px;
  padding: 12px 16px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.section-title {
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

.service-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.service-list .van-card {
  background: white;
  border-radius: 8px;
}

.no-image {
  width: 80px;
  height: 80px;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
  font-size: 12px;
}

.activities-section {
  background: white;
  margin-top: 12px;
  padding: 12px 16px;
}
</style>