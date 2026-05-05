<template>
  <view class="collection-list-page">
    <view class="stats-cards">
      <view v-for="(card, index) in statsCards" :key="index" class="stat-card">
        <view :class="['stat-icon', card.bg]">
          <text class="icon-text">{{ card.iconText }}</text>
        </view>
        <view class="stat-info">
          <text class="stat-value">{{ card.value }}</text>
          <text class="stat-title">{{ card.title }}</text>
        </view>
      </view>
    </view>

    <view class="filter-section">
      <van-dropdown-menu>
        <van-dropdown-item v-model="queryParams.status" :options="statusOptions" @change="handleSearch" />
        <van-dropdown-item v-model="queryParams.method" :options="methodOptions" @change="handleSearch" />
      </van-dropdown-menu>
    </view>

    <view class="search-section">
      <van-search
        v-model="searchKeyword"
        placeholder="搜索用户ID/商家ID"
        show-action
        @search="handleKeywordSearch"
        @clear="handleClearSearch"
      >
        <template #action>
          <view @click="handleKeywordSearch">搜索</view>
        </template>
      </van-search>
    </view>

    <van-pull-refresh v-model="refreshing" @refresh="onRefresh">
      <van-list
        v-model:loading="loading"
        :finished="finished"
        finished-text="没有更多了"
        @load="onLoad"
      >
        <view v-for="item in recordList" :key="item.id" class="record-card" @click="goToDetail(item.id)">
          <view class="card-header">
            <view class="card-title">
              <text class="loan-type">{{ getLoanTypeLabel(item.loanType) }}</text>
              <text class="record-id">#{{ item.id }}</text>
            </view>
            <van-tag :color="getStatusColor(item.collectionStatus)" plain>
              {{ getStatusLabel(item.collectionStatus) }}
            </van-tag>
          </view>

          <van-cell-group :border="false" class="card-content">
            <van-cell title="用户ID" :value="item.userId" />
            <van-cell title="商家ID" :value="item.merchantId" />
            <van-cell title="逾期金额">
              <template #value>
                <text class="amount-text">¥{{ formatAmount(item.overdueAmount) }}</text>
              </template>
            </van-cell>
            <van-cell title="逾期天数">
              <template #value>
                <van-tag :type="getOverdueDaysType(item.overdueDays)">
                  {{ item.overdueDays }}天
                </van-tag>
              </template>
            </van-cell>
            <van-cell title="催收方式" :value="getMethodLabel(item.collectionMethod)" />
            <van-cell title="承诺还款日" :value="formatDate(item.promisedPaymentDate) || '-'" />
          </van-cell-group>

          <view class="card-footer">
            <text class="time-text">{{ formatDateTime(item.createdAt) }}</text>
            <view class="action-btns">
              <van-button size="small" type="primary" plain @click.stop="handleUpdateStatus(item)">
                更新状态
              </van-button>
            </view>
          </view>
        </view>

        <van-empty v-if="!loading && recordList.length === 0" description="暂无催收记录" />
      </van-list>
    </van-pull-refresh>

    <van-popup v-model:show="statusDialogVisible" position="bottom" round>
      <view class="status-dialog">
        <view class="dialog-header">
          <text class="dialog-title">更新催收状态</text>
          <van-icon name="cross" @click="statusDialogVisible = false" />
        </view>
        <van-form @submit="handleSubmitStatus">
          <van-cell-group inset>
            <van-field name="status" label="催收状态">
              <template #input>
                <van-radio-group v-model="statusForm.status" direction="horizontal">
                  <van-radio v-for="item in COLLECTION_STATUS" :key="item.value" :name="item.value">
                    {{ item.label }}
                  </van-radio>
                </van-radio-group>
              </template>
            </van-field>
            <van-field
              v-model="statusForm.note"
              name="note"
              label="备注"
              type="textarea"
              placeholder="请输入备注"
              rows="3"
              autosize
            />
          </van-cell-group>
          <view class="dialog-footer">
            <van-button block type="primary" native-type="submit" :loading="submitting">
              确定
            </van-button>
          </view>
        </van-form>
      </view>
    </van-popup>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import {
  getRecords,
  getStatistics,
  updateStatus,
  getStatusLabel,
  getStatusColor,
  getMethodLabel,
  getLoanTypeLabel,
  COLLECTION_STATUS,
  COLLECTION_METHODS,
  type CollectionRecord,
  type CollectionStatistics
} from '@/api/collection'

const loading = ref(false)
const refreshing = ref(false)
const submitting = ref(false)
const finished = ref(false)
const recordList = ref<CollectionRecord[]>([])
const statistics = ref<CollectionStatistics | null>(null)
const searchKeyword = ref('')
const pageNum = ref(1)
const pageSize = 10

const queryParams = reactive({
  status: '',
  method: '',
  userId: undefined as number | undefined,
  merchantId: undefined as number | undefined
})

const statusDialogVisible = ref(false)
const currentRecord = ref<CollectionRecord | null>(null)
const statusForm = reactive({
  status: '',
  note: ''
})

const statsCards = computed(() => [
  { title: '总记录数', value: statistics.value?.totalRecords || 0, iconText: '📋', bg: 'bg-blue' },
  { title: '总逾期金额', value: `¥${formatAmount(statistics.value?.totalOverdueAmount || 0)}`, iconText: '💰', bg: 'bg-orange' },
  { title: '待处理', value: statistics.value?.pendingCount || 0, iconText: '⏳', bg: 'bg-red' },
  { title: '已完成', value: statistics.value?.completedCount || 0, iconText: '✅', bg: 'bg-green' }
])

const statusOptions = computed(() => [
  { text: '全部状态', value: '' },
  ...COLLECTION_STATUS.map(item => ({ text: item.label, value: item.value }))
])

const methodOptions = computed(() => [
  { text: '全部方式', value: '' },
  ...COLLECTION_METHODS.map(item => ({ text: item.label, value: item.value }))
])

const loadStatistics = async () => {
  try {
    statistics.value = await getStatistics()
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

const loadRecords = async (isRefresh = false) => {
  if (isRefresh) {
    pageNum.value = 1
    finished.value = false
  }

  loading.value = true
  try {
    const params: any = {
      pageNum: pageNum.value,
      pageSize
    }
    if (queryParams.status) params.status = queryParams.status
    if (queryParams.method) params.method = queryParams.method
    if (queryParams.userId) params.userId = queryParams.userId
    if (queryParams.merchantId) params.merchantId = queryParams.merchantId

    const data = await getRecords(params)
    
    if (isRefresh) {
      recordList.value = data
    } else {
      recordList.value = [...recordList.value, ...data]
    }

    if (data.length < pageSize) {
      finished.value = true
    } else {
      pageNum.value++
    }
  } catch (error) {
    console.error('加载催收记录失败:', error)
    finished.value = true
  } finally {
    loading.value = false
    refreshing.value = false
  }
}

const onLoad = () => {
  loadRecords()
}

const onRefresh = () => {
  refreshing.value = true
  loadStatistics()
  loadRecords(true)
}

const handleSearch = () => {
  loadRecords(true)
}

const handleKeywordSearch = () => {
  const keyword = searchKeyword.value.trim()
  if (keyword) {
    const id = parseInt(keyword)
    if (!isNaN(id)) {
      queryParams.userId = id
      queryParams.merchantId = id
    }
  } else {
    queryParams.userId = undefined
    queryParams.merchantId = undefined
  }
  handleSearch()
}

const handleClearSearch = () => {
  searchKeyword.value = ''
  queryParams.userId = undefined
  queryParams.merchantId = undefined
  handleSearch()
}

const handleUpdateStatus = (record: CollectionRecord) => {
  currentRecord.value = record
  statusForm.status = record.collectionStatus
  statusForm.note = ''
  statusDialogVisible.value = true
}

const handleSubmitStatus = async () => {
  if (!currentRecord.value) return
  
  submitting.value = true
  try {
    await updateStatus(currentRecord.value.id, statusForm.status, statusForm.note)
    uni.showToast({ title: '状态更新成功', icon: 'success' })
    statusDialogVisible.value = false
    loadStatistics()
    loadRecords(true)
  } catch (error) {
    console.error('更新状态失败:', error)
  } finally {
    submitting.value = false
  }
}

const goToDetail = (id: number) => {
  uni.navigateTo({ url: `/pages/admin/collection/detail?id=${id}` })
}

const formatAmount = (amount: number) => {
  return (amount || 0).toFixed(2)
}

const formatDate = (date: string) => {
  if (!date) return ''
  return new Date(date).toLocaleDateString('zh-CN')
}

const formatDateTime = (dateTime: string) => {
  if (!dateTime) return ''
  return new Date(dateTime).toLocaleString('zh-CN')
}

const getOverdueDaysType = (days: number) => {
  if (days <= 30) return 'primary'
  if (days <= 60) return 'warning'
  return 'danger'
}

onMounted(() => {
  loadStatistics()
})
</script>

<style lang="scss" scoped>
.collection-list-page {
  min-height: 100vh;
  background: #f7f8fa;
  padding-bottom: 40rpx;
}

.stats-cards {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20rpx;
  padding: 20rpx;

  .stat-card {
    background: #fff;
    border-radius: 16rpx;
    padding: 24rpx;
    display: flex;
    gap: 16rpx;

    .stat-icon {
      width: 80rpx;
      height: 80rpx;
      border-radius: 16rpx;
      display: flex;
      align-items: center;
      justify-content: center;

      .icon-text {
        font-size: 36rpx;
      }
    }

    .stat-info {
      flex: 1;
      display: flex;
      flex-direction: column;

      .stat-value {
        font-size: 28rpx;
        font-weight: bold;
        color: #333;
      }

      .stat-title {
        font-size: 24rpx;
        color: #666;
        margin-top: 4rpx;
      }
    }
  }
}

.filter-section {
  margin: 0 20rpx 20rpx;
  background: #fff;
  border-radius: 16rpx;
  overflow: hidden;
}

.search-section {
  margin: 0 20rpx 20rpx;
  background: #fff;
  border-radius: 16rpx;
  overflow: hidden;
}

.record-card {
  margin: 0 20rpx 20rpx;
  background: #fff;
  border-radius: 16rpx;
  overflow: hidden;

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 24rpx;
    border-bottom: 1rpx solid #f0f0f0;

    .card-title {
      display: flex;
      align-items: center;
      gap: 16rpx;

      .loan-type {
        font-size: 28rpx;
        font-weight: bold;
        color: #333;
      }

      .record-id {
        font-size: 24rpx;
        color: #999;
      }
    }
  }

  .card-content {
    :deep(.van-cell) {
      padding: 16rpx 24rpx;
      
      &::after {
        display: none;
      }
    }
  }

  .amount-text {
    color: #ff4d4f;
    font-weight: bold;
  }

  .card-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16rpx 24rpx;
    border-top: 1rpx solid #f0f0f0;

    .time-text {
      font-size: 24rpx;
      color: #999;
    }

    .action-btns {
      display: flex;
      gap: 16rpx;
    }
  }
}

.status-dialog {
  padding: 32rpx;

  .dialog-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 32rpx;

    .dialog-title {
      font-size: 32rpx;
      font-weight: bold;
      color: #333;
    }
  }

  .dialog-footer {
    margin-top: 32rpx;
  }
}

.bg-blue { background: rgba(24, 144, 255, 0.1); }
.bg-green { background: rgba(82, 196, 26, 0.1); }
.bg-orange { background: rgba(250, 173, 20, 0.1); }
.bg-red { background: rgba(255, 77, 79, 0.1); }
</style>
