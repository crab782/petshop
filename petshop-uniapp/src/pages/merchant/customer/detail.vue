<template>
  <view class="customer-detail-page">
    <view v-if="loading" class="loading-container">
      <van-loading size="48rpx" />
    </view>

    <view v-else-if="!customer" class="empty-state">
      <van-empty description="客户不存在" />
    </view>

    <view v-else>
      <view class="customer-card">
        <view class="customer-header">
          <view class="customer-avatar">
            <van-image
              v-if="customer.avatar"
              :src="customer.avatar"
              width="120rpx"
              height="120rpx"
              round
            />
            <van-icon v-else name="user-o" size="120rpx" color="#ccc" />
          </view>
          <view class="customer-info">
            <text class="customer-nickname">{{ customer.nickname }}</text>
            <view class="customer-level">
              <van-tag :type="getLevelType(customer.level)" size="large">
                {{ customer.levelName }}
              </van-tag>
            </view>
          </view>
        </view>

        <view class="customer-stats-row">
          <view class="stat-item">
            <text class="stat-value">¥{{ customer.totalConsumption.toFixed(2) }}</text>
            <text class="stat-label">总消费</text>
          </view>
          <view class="stat-divider" />
          <view class="stat-item">
            <text class="stat-value">{{ customer.consumptionCount }}</text>
            <text class="stat-label">消费次数</text>
          </view>
          <view class="stat-divider" />
          <view class="stat-item">
            <text class="stat-value">{{ customer.pets?.length || 0 }}</text>
            <text class="stat-label">宠物数</text>
          </view>
        </view>
      </view>

      <view class="section-card">
        <view class="section-header">
          <text class="section-title">基本信息</text>
        </view>
        <view class="info-list">
          <view class="info-item">
            <text class="info-label">手机号</text>
            <text class="info-value">{{ customer.phone || '-' }}</text>
          </view>
          <view class="info-item">
            <text class="info-label">客户等级</text>
            <text class="info-value">{{ customer.levelName }}</text>
          </view>
          <view class="info-item">
            <text class="info-label">注册时间</text>
            <text class="info-value">{{ formatDate(customer.createdAt) }}</text>
          </view>
          <view class="info-item" v-if="customer.lastConsumptionDate">
            <text class="info-label">最近消费</text>
            <text class="info-value">{{ formatDate(customer.lastConsumptionDate) }}</text>
          </view>
        </view>
      </view>

      <view class="section-card">
        <view class="section-header">
          <text class="section-title">等级管理</text>
        </view>
        <view class="level-actions">
          <view
            v-for="level in levelOptions"
            :key="level.value"
            class="level-option"
            :class="{ active: customer.level === level.value }"
            @click="handleLevelChange(level.value)"
          >
            <view class="level-radio">
              <van-icon
                v-if="customer.level === level.value"
                name="checked"
                size="36rpx"
                color="#1989fa"
              />
              <view v-else class="radio-circle" />
            </view>
            <text class="level-label">{{ level.label }}</text>
          </view>
        </view>
      </view>

      <view class="section-card" v-if="customer.pets && customer.pets.length > 0">
        <view class="section-header">
          <text class="section-title">宠物信息</text>
        </view>
        <view class="pet-list">
          <view
            v-for="pet in customer.pets"
            :key="pet.id"
            class="pet-item"
          >
            <view class="pet-avatar">
              <van-image
                v-if="pet.avatar"
                :src="pet.avatar"
                width="80rpx"
                height="80rpx"
                round
              />
              <van-icon v-else name="pet-o" size="80rpx" color="#ccc" />
            </view>
            <view class="pet-info">
              <text class="pet-name">{{ pet.name }}</text>
              <text class="pet-detail">{{ pet.species }} · {{ pet.breed }}</text>
            </view>
            <view class="pet-extra">
              <text class="pet-gender">{{ pet.gender === 'male' ? '公' : '母' }}</text>
              <text class="pet-age" v-if="pet.age">{{ pet.age }}岁</text>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { Customer } from '@/api/merchant-crm'
import { getCustomerDetail, updateCustomerLevel } from '@/api/merchant-crm'

const loading = ref(false)
const customer = ref<Customer | null>(null)

const levelOptions = [
  { label: '普通客户', value: 'normal' },
  { label: 'VIP 客户', value: 'vip' },
  { label: 'SVIP 客户', value: 'svip' }
]

const getLevelType = (level: string): 'default' | 'primary' | 'warning' => {
  const typeMap: Record<string, 'default' | 'primary' | 'warning'> = {
    normal: 'default',
    vip: 'primary',
    svip: 'warning'
  }
  return typeMap[level] || 'default'
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('zh-CN')
}

const fetchCustomerDetail = async () => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1] as any
  const customerId = currentPage.options?.id

  if (!customerId) {
    uni.showToast({ title: '客户 ID 不存在', icon: 'none' })
    return
  }

  loading.value = true
  try {
    const res = await getCustomerDetail(parseInt(customerId))
    customer.value = res
  } catch (error) {
    console.error('获取客户详情失败:', error)
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handleLevelChange = async (level: string) => {
  if (!customer.value || customer.value.level === level) return

  try {
    await updateCustomerLevel(customer.value.id, { level })
    customer.value.level = level
    uni.showToast({ title: '等级更新成功', icon: 'success' })
  } catch (error) {
    console.error('更新等级失败:', error)
    uni.showToast({ title: '更新失败', icon: 'none' })
  }
}

onMounted(() => {
  fetchCustomerDetail()
})
</script>

<style scoped lang="scss">
.customer-detail-page {
  min-height: 100vh;
  background: #f7f8fa;
  padding: 20rpx;
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: 100rpx 0;
}

.empty-state {
  padding: 100rpx 0;
}

.customer-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
}

.customer-header {
  display: flex;
  align-items: center;
  gap: 24rpx;
  margin-bottom: 30rpx;
}

.customer-avatar {
  flex-shrink: 0;
}

.customer-info {
  flex: 1;
}

.customer-nickname {
  display: block;
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 12rpx;
}

.customer-level {
  display: flex;
  align-items: center;
}

.customer-stats-row {
  display: flex;
  align-items: center;
  justify-content: space-around;
  padding: 20rpx 0;
  border-top: 1rpx solid #f0f0f0;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
}

.stat-value {
  font-size: 32rpx;
  font-weight: 600;
  color: #1989fa;
}

.stat-label {
  font-size: 22rpx;
  color: #999;
}

.stat-divider {
  width: 1rpx;
  height: 60rpx;
  background: #f0f0f0;
}

.section-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
}

.section-header {
  margin-bottom: 20rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
}

.info-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.info-label {
  font-size: 26rpx;
  color: #666;
}

.info-value {
  font-size: 26rpx;
  color: #333;
}

.level-actions {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.level-option {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 20rpx;
  border-radius: 12rpx;
  background: #f7f8fa;
}

.level-option.active {
  background: rgba(25, 137, 250, 0.1);
}

.level-radio {
  display: flex;
  align-items: center;
  justify-content: center;
}

.radio-circle {
  width: 32rpx;
  height: 32rpx;
  border-radius: 50%;
  border: 2rpx solid #ccc;
}

.level-label {
  font-size: 28rpx;
  color: #333;
}

.pet-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.pet-item {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 16rpx;
  background: #f7f8fa;
  border-radius: 12rpx;
}

.pet-avatar {
  flex-shrink: 0;
}

.pet-info {
  flex: 1;
}

.pet-name {
  display: block;
  font-size: 28rpx;
  font-weight: 500;
  color: #333;
}

.pet-detail {
  display: block;
  font-size: 24rpx;
  color: #999;
  margin-top: 4rpx;
}

.pet-extra {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4rpx;
}

.pet-gender, .pet-age {
  font-size: 24rpx;
  color: #666;
}
</style>
