<script setup lang="ts">
/**
 * 医疗记录列表页面
 * 显示宠物医疗记录列表，支持按宠物筛选
 */
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getMedicalRecords, getUserPets, type MedicalRecord, type Pet } from '@/api/medical-record'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

const loading = ref(false)
const records = ref<MedicalRecord[]>([])
const pets = ref<Pet[]>([])
const activeTab = ref('all')
const selectedPetId = ref<string>('')

const recordCount = computed(() => ({
  all: records.value.length,
  prescription: records.value.filter(r => r.type === 'prescription').length,
  vaccine: records.value.filter(r => r.type === 'vaccine').length,
  checkup: records.value.filter(r => r.type === 'checkup').length
}))

const filteredRecords = computed(() => {
  if (activeTab.value === 'all') {
    return records.value
  }
  return records.value.filter(r => r.type === activeTab.value)
})

const tabs = computed(() => [
  { key: 'all', title: '全部', count: recordCount.value.all },
  { key: 'prescription', title: '处方', count: recordCount.value.prescription },
  { key: 'vaccine', title: '疫苗', count: recordCount.value.vaccine },
  { key: 'checkup', title: '体检', count: recordCount.value.checkup }
])

const statusTagType = (status: string) => {
  const map: Record<string, 'success' | 'warning' | 'default'> = {
    completed: 'success',
    pending: 'warning',
    cancelled: 'default'
  }
  return map[status] || 'default'
}

const statusLabel = (status: string) => {
  const map: Record<string, string> = {
    completed: '已完成',
    pending: '进行中',
    cancelled: '已取消'
  }
  return map[status] || status
}

const typeLabel = (type: string) => {
  const map: Record<string, string> = {
    prescription: '处方',
    vaccine: '疫苗',
    checkup: '体检',
    other: '其他'
  }
  return map[type] || type
}

const fetchRecords = async () => {
  loading.value = true
  try {
    const petId = selectedPetId.value ? Number(selectedPetId.value) : undefined
    if (petId) {
      const res = await getMedicalRecords(petId)
      records.value = res?.data || res || []
    } else {
      records.value = []
    }
  } catch (error) {
    console.error('获取病历记录失败', error)
    uni.showToast({
      title: '获取病历记录失败',
      icon: 'none'
    })
  } finally {
    loading.value = false
  }
}

const fetchPets = async () => {
  try {
    const res = await getUserPets()
    pets.value = res || []
    if (pets.value.length > 0 && !selectedPetId.value) {
      selectedPetId.value = String(pets.value[0].id)
      fetchRecords()
    }
  } catch (error) {
    console.error('获取宠物列表失败', error)
  }
}

const handleTabChange = (tab: any) => {
  activeTab.value = tab.detail.value
}

const handlePetChange = (event: any) => {
  selectedPetId.value = event.detail.value
  fetchRecords()
}

const handleViewDetail = (record: MedicalRecord) => {
  if (record.id) {
    uni.navigateTo({
      url: `/pages/medical-record/detail?id=${record.id}`
    })
  }
}

onLoad(() => {
  fetchPets()
})

onMounted(() => {
})
</script>

<template>
  <view class="medical-record-page">
    <view class="page-header">
      <text class="page-title">医疗记录</text>
      <text class="page-desc">查看宠物的就诊记录和病历</text>
    </view>

    <view class="filter-section" v-if="pets.length > 0">
      <picker :value="selectedPetId" :range="pets" range-key="name" @change="handlePetChange">
        <view class="pet-picker">
          <text class="pet-name">{{ pets.find(p => String(p.id) === selectedPetId)?.name || '选择宠物' }}</text>
          <text class="iconfont icon-arrow-down"></text>
        </view>
      </picker>
    </view>

    <view class="tabs-section">
      <scroll-view scroll-x class="tabs-scroll">
        <view class="tabs">
          <view
            v-for="tab in tabs"
            :key="tab.key"
            :class="['tab-item', activeTab === tab.key ? 'active' : '']"
            @click="activeTab = tab.key"
          >
            <text class="tab-text">{{ tab.title }}</text>
            <text class="tab-count">{{ tab.count }}</text>
          </view>
        </view>
      </scroll-view>
    </view>

    <view class="records-content">
      <view v-if="loading" class="loading-container">
        <text class="loading-text">加载中...</text>
      </view>

      <view v-else-if="filteredRecords.length === 0" class="empty-container">
        <text class="empty-text">暂无医疗记录</text>
      </view>

      <view v-else class="records-list">
        <view
          v-for="record in filteredRecords"
          :key="record.id"
          class="record-card"
          @click="handleViewDetail(record)"
        >
          <view class="record-header">
            <text class="record-title">{{ record.title }}</text>
            <uni-tag :type="statusTagType(record.status)" :text="statusLabel(record.status)" size="small" />
          </view>

          <view class="record-info">
            <view class="info-item">
              <text class="info-label">类型:</text>
              <text class="info-value">{{ typeLabel(record.type) }}</text>
            </view>
            <view class="info-item">
              <text class="info-label">就诊日期:</text>
              <text class="info-value">{{ record.visitDate }}</text>
            </view>
          </view>

          <view class="record-footer" v-if="record.doctorName || record.departmentName">
            <view class="info-item">
              <text class="info-label">科室:</text>
              <text class="info-value">{{ record.departmentName || '-' }}</text>
            </view>
            <view class="info-item">
              <text class="info-label">医生:</text>
              <text class="info-value">{{ record.doctorName || '-' }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped>
.medical-record-page {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding-bottom: 20rpx;
}

.page-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 40rpx 30rpx;
  color: #ffffff;
}

.page-title {
  display: block;
  font-size: 40rpx;
  font-weight: bold;
  margin-bottom: 16rpx;
}

.page-desc {
  display: block;
  font-size: 26rpx;
  opacity: 0.9;
}

.filter-section {
  background-color: #ffffff;
  padding: 24rpx 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.pet-picker {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 24rpx;
  background-color: #f7f8fa;
  border-radius: 12rpx;
}

.pet-name {
  font-size: 28rpx;
  color: #333333;
}

.tabs-section {
  background-color: #ffffff;
  padding: 0 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.tabs-scroll {
  white-space: nowrap;
}

.tabs {
  display: inline-flex;
  align-items: center;
}

.tab-item {
  display: inline-flex;
  align-items: center;
  padding: 24rpx 32rpx;
  margin-right: 16rpx;
  border-bottom: 4rpx solid transparent;
  transition: all 0.3s;
}

.tab-item.active {
  border-bottom-color: #667eea;
}

.tab-text {
  font-size: 28rpx;
  color: #666666;
  margin-right: 12rpx;
}

.tab-item.active .tab-text {
  color: #667eea;
  font-weight: 600;
}

.tab-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 32rpx;
  height: 32rpx;
  padding: 0 8rpx;
  font-size: 22rpx;
  color: #999999;
  background-color: #f5f5f5;
  border-radius: 16rpx;
}

.tab-item.active .tab-count {
  color: #ffffff;
  background-color: #667eea;
}

.records-content {
  padding: 24rpx 30rpx;
}

.loading-container,
.empty-container {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 120rpx 0;
}

.loading-text,
.empty-text {
  font-size: 28rpx;
  color: #999999;
}

.records-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.record-card {
  background-color: #ffffff;
  border-radius: 16rpx;
  padding: 32rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.05);
}

.record-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24rpx;
}

.record-title {
  font-size: 30rpx;
  font-weight: 600;
  color: #333333;
  flex: 1;
}

.record-info,
.record-footer {
  display: flex;
  flex-wrap: wrap;
  gap: 24rpx;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.info-label {
  font-size: 24rpx;
  color: #999999;
}

.info-value {
  font-size: 26rpx;
  color: #666666;
}
</style>
