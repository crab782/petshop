<script setup lang="ts">
/**
 * 平台风险列表页面
 * @description 显示风险列表，支持筛选和处理风险
 */

import { ref, onMounted, computed } from 'vue'
import { getRiskList, handleRisk, getRiskStats, type RiskInfo, type RiskStatsData } from '@/api/admin-risk'
import type { RiskType, RiskLevel } from '@/api/admin-risk'
import Card from '@/components/Card.vue'
import Button from '@/components/Button.vue'
import Badge from '@/components/Badge.vue'
import Tabs from '@/components/Tabs.vue'

const loading = ref(false)
const riskList = ref<RiskInfo[]>([])
const statsData = ref<RiskStatsData | null>(null)

const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

/**
 * 风险类型选项
 */
const riskTypeOptions = [
  { label: '全部类型', value: '' },
  { label: '内容风险', value: 'content' },
  { label: '交易风险', value: 'transaction' },
  { label: '数据风险', value: 'data' },
  { label: '资质风险', value: 'qualification' },
  { label: '安全风险', value: 'security' }
]

/**
 * 风险等级选项
 */
const riskLevelOptions = [
  { label: '全部等级', value: '' },
  { label: '低风险', value: 'low' },
  { label: '中风险', value: 'medium' },
  { label: '高风险', value: 'high' },
  { label: '严重', value: 'critical' }
]

const selectedType = ref('')
const selectedLevel = ref('')
const searchKeyword = ref('')

/**
 * Tab 选项
 */
const tabOptions = [
  { label: '全部', value: '' },
  { label: '待处理', value: 'pending' },
  { label: '已处理', value: 'handled' },
  { label: '已忽略', value: 'ignored' }
]

const selectedStatus = ref('')

/**
 * 获取风险类型标签样式
 */
const getTypeBadgeType = (type: RiskType): 'default' | 'primary' | 'success' | 'warning' | 'danger' => {
  const typeMap: Record<RiskType, 'default' | 'primary' | 'success' | 'warning' | 'danger'> = {
    content: 'primary',
    transaction: 'warning',
    data: 'danger',
    qualification: 'success',
    security: 'default'
  }
  return typeMap[type] || 'default'
}

/**
 * 获取风险等级标签样式
 */
const getLevelBadgeType = (level: RiskLevel): 'default' | 'primary' | 'success' | 'warning' | 'danger' => {
  const levelMap: Record<RiskLevel, 'default' | 'primary' | 'success' | 'warning' | 'danger'> = {
    low: 'default',
    medium: 'warning',
    high: 'danger',
    critical: 'danger'
  }
  return levelMap[level] || 'default'
}

/**
 * 获取风险等级文本
 */
const getLevelText = (level: RiskLevel): string => {
  const textMap: Record<RiskLevel, string> = {
    low: '低',
    medium: '中',
    high: '高',
    critical: '严重'
  }
  return textMap[level] || level
}

/**
 * 获取状态标签样式
 */
const getStatusBadgeType = (status: string): 'default' | 'primary' | 'success' | 'warning' | 'danger' => {
  const statusMap: Record<string, 'default' | 'primary' | 'success' | 'warning' | 'danger'> = {
    pending: 'warning',
    handled: 'success',
    ignored: 'default'
  }
  return statusMap[status] || 'default'
}

/**
 * 加载风险列表
 */
const loadRiskList = async () => {
  try {
    loading.value = true
    
    const params: any = {
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value
    }
    
    if (selectedType.value) {
      params.type = selectedType.value
    }
    
    if (selectedLevel.value) {
      params.level = selectedLevel.value
    }
    
    if (selectedStatus.value) {
      params.status = selectedStatus.value
    }
    
    const res = await getRiskList(params)
    riskList.value = res.data?.list || []
    total.value = res.data?.total || 0
  } catch (error) {
    console.error('加载风险列表失败:', error)
    uni.showToast({
      title: '加载失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

/**
 * 加载风险统计
 */
const loadRiskStats = async () => {
  try {
    const res = await getRiskStats({ dimension: 'week' })
    statsData.value = res.data
  } catch (error) {
    console.error('加载风险统计失败:', error)
  }
}

/**
 * 处理搜索
 */
const handleSearch = () => {
  currentPage.value = 1
  loadRiskList()
}

/**
 * 重置筛选
 */
const handleReset = () => {
  selectedType.value = ''
  selectedLevel.value = ''
  searchKeyword.value = ''
  selectedStatus.value = ''
  currentPage.value = 1
  loadRiskList()
}

/**
 * 处理风险（通过）
 */
const handlePassRisk = async (risk: RiskInfo) => {
  try {
    await uni.showModal({
      title: '处理风险',
      content: `确认通过风险「${risk.title}」？`,
      success: async (res) => {
        if (res.confirm) {
          await handleRisk({
            riskId: risk.id,
            action: 'handle',
            remark: '已处理'
          })
          uni.showToast({
            title: '处理成功',
            icon: 'success'
          })
          loadRiskList()
          loadRiskStats()
        }
      }
    })
  } catch (error) {
    console.error('处理风险失败:', error)
    uni.showToast({
      title: '操作失败',
      icon: 'none'
    })
  }
}

/**
 * 忽略风险
 */
const handleIgnoreRisk = async (risk: RiskInfo) => {
  try {
    await uni.showModal({
      title: '忽略风险',
      content: `确认忽略风险「${risk.title}」？`,
      success: async (res) => {
        if (res.confirm) {
          await handleRisk({
            riskId: risk.id,
            action: 'ignore',
            remark: '已忽略'
          })
          uni.showToast({
            title: '操作成功',
            icon: 'success'
          })
          loadRiskList()
          loadRiskStats()
        }
      }
    })
  } catch (error) {
    console.error('忽略风险失败:', error)
    uni.showToast({
      title: '操作失败',
      icon: 'none'
    })
  }
}

/**
 * 查看风险详情
 */
const handleViewDetail = (risk: RiskInfo) => {
  uni.navigateTo({
    url: `/pages/admin/risk/detail?id=${risk.id}`
  })
}

/**
 * Tab 切换
 */
const handleTabChange = (status: string) => {
  selectedStatus.value = status
  currentPage.value = 1
  loadRiskList()
}

/**
 * 加载更多
 */
const loadMore = () => {
  if (currentPage.value * pageSize.value < total.value) {
    currentPage.value++
    loadRiskList()
  }
}

/**
 * 下拉刷新
 */
const onRefresh = () => {
  loadRiskList()
  loadRiskStats()
}

onMounted(() => {
  loadRiskList()
  loadRiskStats()
})
</script>

<template>
  <view class="risk-list-page">
    <!-- 风险统计 -->
    <view class="stats-section">
      <view class="stats-card">
        <view class="stats-item">
          <view class="stats-value">{{ statsData?.pendingRisks || 0 }}</view>
          <view class="stats-label">待处理</view>
        </view>
        <view class="stats-divider"></view>
        <view class="stats-item">
          <view class="stats-value">{{ statsData?.handledRisks || 0 }}</view>
          <view class="stats-label">已处理</view>
        </view>
        <view class="stats-divider"></view>
        <view class="stats-item">
          <view class="stats-value">{{ statsData?.totalRisks || 0 }}</view>
          <view class="stats-label">总风险</view>
        </view>
        <view class="stats-divider"></view>
        <view class="stats-item">
          <view class="stats-value">{{ ((statsData?.handleRate || 0) * 100).toFixed(0) }}%</view>
          <view class="stats-label">处理率</view>
        </view>
      </view>
    </view>

    <!-- Tab 切换 -->
    <view class="tab-section">
      <Tabs :tabs="tabOptions" :active="selectedStatus" @change="handleTabChange" />
    </view>

    <!-- 筛选条件 -->
    <view class="filter-section">
      <view class="filter-row">
        <view class="filter-item">
          <picker
            :value="riskTypeOptions.findIndex(o => o.value === selectedType)"
            :range="riskTypeOptions"
            range-key="label"
            @change="(e: any) => { selectedType = riskTypeOptions[e.detail.value]?.value || ''; handleSearch() }"
          >
            <view class="filter-picker">
              <text>{{ riskTypeOptions.find(o => o.value === selectedType)?.label || '风险类型' }}</text>
              <text class="arrow">▼</text>
            </view>
          </picker>
        </view>
        <view class="filter-item">
          <picker
            :value="riskLevelOptions.findIndex(o => o.value === selectedLevel)"
            :range="riskLevelOptions"
            range-key="label"
            @change="(e: any) => { selectedLevel = riskLevelOptions[e.detail.value]?.value || ''; handleSearch() }"
          >
            <view class="filter-picker">
              <text>{{ riskLevelOptions.find(o => o.value === selectedLevel)?.label || '风险等级' }}</text>
              <text class="arrow">▼</text>
            </view>
          </picker>
        </view>
        <Button type="default" size="small" @click="handleReset">重置</Button>
      </view>
    </view>

    <!-- 风险列表 -->
    <view class="risk-list">
      <view
        v-for="risk in riskList"
        :key="risk.id"
        class="risk-item"
        @click="handleViewDetail(risk)"
      >
        <view class="risk-header">
          <view class="risk-tags">
            <Badge :type="getTypeBadgeType(risk.type)">{{ risk.typeName }}</Badge>
            <Badge :type="getLevelBadgeType(risk.level)">{{ getLevelText(risk.level) }}</Badge>
            <Badge :type="getStatusBadgeType(risk.status)">{{ risk.statusName }}</Badge>
          </view>
          <view class="risk-score">风险分数: {{ risk.score }}</view>
        </view>
        
        <view class="risk-content">
          <view class="risk-title">{{ risk.title }}</view>
          <view class="risk-description">{{ risk.description }}</view>
          <view class="risk-object">
            <text class="object-type">{{ risk.objectType }}</text>
            <text class="object-name">{{ risk.objectName }}</text>
          </view>
        </view>
        
        <view class="risk-footer">
          <view class="risk-time">{{ risk.createTime }}</view>
          <view v-if="risk.status === 'pending'" class="risk-actions">
            <Button type="success" size="small" @click.stop="handlePassRisk(risk)">通过</Button>
            <Button type="default" size="small" @click.stop="handleIgnoreRisk(risk)">忽略</Button>
          </view>
        </view>
      </view>
      
      <!-- 空状态 -->
      <view v-if="!riskList.length && !loading" class="empty-state">
        <text class="empty-text">暂无风险记录</text>
      </view>
      
      <!-- 加载更多 -->
      <view v-if="riskList.length > 0 && currentPage * pageSize < total" class="load-more" @click="loadMore">
        <text>点击加载更多</text>
      </view>
      
      <!-- 加载中 -->
      <view v-if="loading" class="loading-state">
        <view class="loading-spinner"></view>
        <text class="loading-text">加载中...</text>
      </view>
    </view>
  </view>
</template>

<style scoped>
.risk-list-page {
  padding: 24rpx;
  background-color: #f7f8fa;
  min-height: 100vh;
}

/* 统计区域 */
.stats-section {
  margin-bottom: 24rpx;
}

.stats-card {
  display: flex;
  align-items: center;
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 32rpx 24rpx;
}

.stats-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}

.stats-value {
  font-size: 40rpx;
  font-weight: 600;
  color: #333333;
}

.stats-label {
  font-size: 24rpx;
  color: #999999;
}

.stats-divider {
  width: 1rpx;
  height: 60rpx;
  background-color: #e0e0e0;
}

/* Tab 区域 */
.tab-section {
  margin-bottom: 24rpx;
}

/* 筛选区域 */
.filter-section {
  margin-bottom: 24rpx;
}

.filter-row {
  display: flex;
  gap: 16rpx;
  align-items: center;
}

.filter-item {
  flex: 1;
}

.filter-picker {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16rpx 20rpx;
  background-color: #ffffff;
  border-radius: 8rpx;
  border: 1rpx solid #e0e0e0;
  font-size: 28rpx;
  color: #333333;
}

.filter-picker .arrow {
  font-size: 20rpx;
  color: #999999;
}

/* 风险列表 */
.risk-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.risk-item {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 24rpx;
}

.risk-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}

.risk-tags {
  display: flex;
  gap: 12rpx;
}

.risk-score {
  font-size: 24rpx;
  color: #999999;
}

.risk-content {
  margin-bottom: 16rpx;
}

.risk-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333333;
  margin-bottom: 12rpx;
}

.risk-description {
  font-size: 28rpx;
  color: #666666;
  line-height: 1.5;
  margin-bottom: 16rpx;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.risk-object {
  display: flex;
  align-items: center;
  gap: 12rpx;
  font-size: 24rpx;
}

.object-type {
  padding: 4rpx 12rpx;
  background-color: #f0f0f0;
  border-radius: 4rpx;
  color: #666666;
}

.object-name {
  color: #1989fa;
}

.risk-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16rpx;
  border-top: 1rpx solid #f0f0f0;
}

.risk-time {
  font-size: 24rpx;
  color: #999999;
}

.risk-actions {
  display: flex;
  gap: 12rpx;
}

/* 空状态 */
.empty-state {
  padding: 96rpx 0;
  text-align: center;
}

.empty-text {
  font-size: 28rpx;
  color: #999999;
}

/* 加载更多 */
.load-more {
  padding: 32rpx;
  text-align: center;
  font-size: 28rpx;
  color: #1989fa;
}

/* 加载状态 */
.loading-state {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16rpx;
  padding: 32rpx;
}

.loading-spinner {
  width: 32rpx;
  height: 32rpx;
  border: 4rpx solid #f0f0f0;
  border-top-color: #1989fa;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.loading-text {
  font-size: 28rpx;
  color: #999999;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
</style>
