<template>
  <view class="medical-record-list">
    <!-- 搜索栏 -->
    <view class="search-section">
      <van-search
        v-model="searchForm.keyword"
        placeholder="宠物名称/主人姓名"
        @search="handleSearch"
      />
    </view>

    <!-- 筛选条件 -->
    <view class="filter-section">
      <view class="filter-item">
        <text class="filter-label">状态：</text>
        <van-dropdown-menu>
          <van-dropdown-item
            v-model="searchForm.status"
            :options="statusOptions"
            @change="handleFilterChange"
          />
        </van-dropdown-menu>
      </view>
    </view>

    <!-- 统计卡片 -->
    <view class="stats-cards">
      <view class="stat-card stat-card-blue">
        <text class="stat-value">{{ stats.initial }}</text>
        <text class="stat-label">初诊</text>
      </view>
      <view class="stat-card stat-card-yellow">
        <text class="stat-value">{{ stats.treatment }}</text>
        <text class="stat-label">治疗中</text>
      </view>
      <view class="stat-card stat-card-green">
        <text class="stat-value">{{ stats.completed }}</text>
        <text class="stat-label">已完成</text>
      </view>
      <view class="stat-card stat-card-gray">
        <text class="stat-value">{{ stats.archived }}</text>
        <text class="stat-label">已归档</text>
      </view>
    </view>

    <!-- 列表内容 -->
    <view v-if="loading" class="loading-container">
      <van-loading size="48rpx" />
    </view>

    <view v-else-if="records.length === 0" class="empty-state">
      <van-empty description="暂无病历数据" />
    </view>

    <scroll-view v-else scroll-y class="record-scroll">
      <view v-for="item in records" :key="item.id" class="record-card">
        <view class="record-header">
          <view class="record-title">
            <text class="pet-name">{{ item.petName }}</text>
            <van-tag :type="getStatusType(item.status)" size="medium">
              {{ getStatusText(item.status) }}
            </van-tag>
          </view>
          <text class="record-id">ID: {{ item.id }}</text>
        </view>

        <view class="record-body">
          <view class="info-row">
            <text class="info-label">宠物类型</text>
            <text class="info-value">{{ getPetTypeText(item.petType) }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">主人姓名</text>
            <text class="info-value">{{ item.ownerName }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">主诉</text>
            <text class="info-value text-ellipsis">{{ item.chiefComplaint }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">诊断结果</text>
            <text class="info-value text-ellipsis">{{ item.initialDiagnosis }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">创建时间</text>
            <text class="info-value">{{ formatTime(item.createTime) }}</text>
          </view>
        </view>

        <view class="record-footer">
          <van-button size="small" plain @click="handleView(item)">详情</van-button>
          <van-button size="small" type="primary" @click="handleEdit(item)">编辑</van-button>
          <van-button size="small" type="danger" plain @click="handleDelete(item)">删除</van-button>
        </view>
      </view>
    </scroll-view>

    <!-- 新建病历按钮 -->
    <view class="create-button">
      <van-button type="primary" icon="plus" size="large" round @click="handleCreate">
        新建病历
      </van-button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import type { MedicalRecord, MedicalRecordStatus, PetType } from '@/api/merchant-his'
import {
  getMerchantMedicalRecords,
  deleteMerchantMedicalRecord
} from '@/api/merchant-his'

interface SearchForm {
  keyword: string
  status: string
}

interface Stats {
  initial: number
  treatment: number
  completed: number
  archived: number
}

const loading = ref(false)
const records = ref<MedicalRecord[]>([])
const searchForm = reactive<SearchForm>({
  keyword: '',
  status: ''
})

const stats = ref<Stats>({
  initial: 0,
  treatment: 0,
  completed: 0,
  archived: 0
})

const statusOptions = [
  { text: '全部', value: '' },
  { text: '初诊', value: 'initial' },
  { text: '治疗中', value: 'treatment' },
  { text: '已完成', value: 'completed' },
  { text: '已归档', value: 'archived' }
]

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    initial: 'primary',
    treatment: 'warning',
    completed: 'success',
    archived: 'default'
  }
  return map[status] || 'default'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    initial: '初诊',
    treatment: '治疗中',
    completed: '已完成',
    archived: '已归档'
  }
  return map[status] || status
}

const getPetTypeText = (petType?: PetType) => {
  if (!petType) return '-'
  const map: Record<PetType, string> = {
    cat: '猫',
    dog: '狗',
    rabbit: '兔',
    bird: '鸟',
    other: '其他'
  }
  return map[petType] || '-'
}

const formatTime = (time?: string) => {
  if (!time) return '-'
  return new Date(time).toLocaleString('zh-CN')
}

const fetchRecords = async () => {
  loading.value = true
  try {
    const params: any = {
      page: 1,
      pageSize: 20,
      keyword: searchForm.keyword || undefined,
      status: searchForm.status || undefined
    }
    
    const res = await getMerchantMedicalRecords(params)
    records.value = res.data || []
    
    // 计算统计数据
    stats.value = {
      initial: records.value.filter(r => r.status === 'initial').length,
      treatment: records.value.filter(r => r.status === 'treatment').length,
      completed: records.value.filter(r => r.status === 'completed').length,
      archived: records.value.filter(r => r.status === 'archived').length
    }
  } catch (error) {
    console.error('获取病历列表失败:', error)
    uni.showToast({ title: '获取病历列表失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  fetchRecords()
}

const handleFilterChange = () => {
  fetchRecords()
}

const handleCreate = () => {
  uni.navigateTo({ url: '/pages/merchant/medical-record/edit' })
}

const handleView = (item: MedicalRecord) => {
  uni.navigateTo({ url: `/pages/merchant/medical-record/detail?id=${item.id}` })
}

const handleEdit = (item: MedicalRecord) => {
  uni.navigateTo({ url: `/pages/merchant/medical-record/edit?id=${item.id}` })
}

const handleDelete = (item: MedicalRecord) => {
  uni.showModal({
    title: '确认删除',
    content: '确定要删除该病历吗？',
    success: async (res) => {
      if (res.confirm) {
        try {
          await deleteMerchantMedicalRecord(item.id!)
          uni.showToast({ title: '删除成功', icon: 'success' })
          fetchRecords()
        } catch (error) {
          console.error('删除病历失败:', error)
          uni.showToast({ title: '删除失败', icon: 'none' })
        }
      }
    }
  })
}

onMounted(() => {
  fetchRecords()
})
</script>

<style scoped lang="scss">
.medical-record-list {
  min-height: 100vh;
  background: #f7f8fa;
  padding-bottom: 120rpx;
}

.search-section {
  background: #fff;
  padding: 20rpx;
}

.filter-section {
  background: #fff;
  padding: 20rpx;
  margin-top: 1rpx;
}

.filter-item {
  display: flex;
  align-items: center;
}

.filter-label {
  font-size: 28rpx;
  color: #666;
  margin-right: 16rpx;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16rpx;
  padding: 20rpx;
  background: #fff;
  margin-top: 1rpx;
}

.stat-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20rpx;
  border-radius: 12rpx;
}

.stat-card-blue { background: rgba(25, 137, 250, 0.1); }
.stat-card-yellow { background: rgba(255, 151, 106, 0.1); }
.stat-card-green { background: rgba(7, 193, 96, 0.1); }
.stat-card-gray { background: rgba(150, 150, 150, 0.1); }

.stat-value {
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 8rpx;
}

.stat-label {
  font-size: 24rpx;
  color: #999;
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: 100rpx 0;
  background: #fff;
}

.empty-state {
  padding: 100rpx 0;
  background: #fff;
}

.record-scroll {
  height: calc(100vh - 400rpx);
  padding: 20rpx;
}

.record-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 20rpx;
  margin-bottom: 20rpx;
}

.record-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
  padding-bottom: 16rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.record-title {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.pet-name {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
}

.record-id {
  font-size: 24rpx;
  color: #999;
}

.record-body {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.info-label {
  font-size: 26rpx;
  color: #999;
}

.info-value {
  font-size: 26rpx;
  color: #333;
  max-width: 400rpx;
}

.text-ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.record-footer {
  display: flex;
  justify-content: flex-end;
  gap: 16rpx;
  margin-top: 16rpx;
  padding-top: 16rpx;
  border-top: 1rpx solid #f0f0f0;
}

.create-button {
  position: fixed;
  bottom: 40rpx;
  left: 50%;
  transform: translateX(-50%);
  width: calc(100% - 40rpx);
  max-width: 600rpx;
  z-index: 100;
}
</style>
