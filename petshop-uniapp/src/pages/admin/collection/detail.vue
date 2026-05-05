<template>
  <view class="collection-detail-page">
    <view v-if="loading" class="loading-container">
      <van-loading size="24px">加载中...</van-loading>
    </view>

    <template v-else-if="record">
      <view class="status-section">
        <view class="status-item">
          <text class="status-label">催收状态</text>
          <van-tag :color="getStatusColor(record.collectionStatus)" size="large">
            {{ getStatusLabel(record.collectionStatus) }}
          </van-tag>
        </view>
        <view class="status-item">
          <text class="status-label">逾期金额</text>
          <text class="amount-value">¥{{ formatAmount(record.overdueAmount) }}</text>
        </view>
        <view class="status-item">
          <text class="status-label">逾期天数</text>
          <van-tag :type="getOverdueDaysType(record.overdueDays)" size="large">
            {{ record.overdueDays }} 天
          </van-tag>
        </view>
      </view>

      <view class="info-section">
        <view class="section-title">基本信息</view>
        <van-cell-group inset>
          <van-cell title="记录ID" :value="record.id" />
          <van-cell title="贷款类型" :value="getLoanTypeLabel(record.loanType)" />
          <van-cell title="贷款ID" :value="record.loanId" />
          <van-cell title="用户ID" :value="record.userId" />
          <van-cell title="商家ID" :value="record.merchantId" />
          <van-cell title="催收员ID" :value="record.collectorId || '-'" />
          <van-cell title="催收方式" :value="getMethodLabel(record.collectionMethod)" />
          <van-cell title="承诺还款日" :value="formatDate(record.promisedPaymentDate) || '-'" />
          <van-cell title="创建时间" :value="formatDateTime(record.createdAt)" />
          <van-cell title="更新时间" :value="formatDateTime(record.updatedAt)" />
        </van-cell-group>
      </view>

      <view class="note-section">
        <view class="section-title">催收备注</view>
        <view class="note-content">
          {{ record.collectionNote || '暂无备注' }}
        </view>
      </view>

      <view class="timeline-section">
        <view class="section-title">催收进度</view>
        <van-steps direction="vertical" :active="getActiveStep" active-color="#1989fa">
          <van-step>
            <view class="step-content">
              <text class="step-title">创建记录</text>
              <text class="step-time">{{ formatDateTime(record.createdAt) }}</text>
            </view>
          </van-step>
          <van-step>
            <view class="step-content">
              <text class="step-title">催收中</text>
              <text class="step-time">{{ record.collectionStatus === 'pending' ? '待处理' : '进行中' }}</text>
            </view>
          </van-step>
          <van-step>
            <view class="step-content">
              <text class="step-title">催收完成</text>
              <text class="step-time">{{ record.collectionStatus === 'completed' ? '已完成' : '待完成' }}</text>
            </view>
          </van-step>
        </van-steps>
      </view>

      <view class="action-section">
        <view class="section-title">操作</view>
        <view class="action-buttons">
          <van-button type="primary" block @click="handleUpdateStatus">
            更新状态
          </van-button>
          <van-button type="default" block @click="handleSetPromisedDate">
            设置承诺还款日
          </van-button>
          <van-button type="default" block @click="handleAssignCollector">
            分配催收员
          </van-button>
          <van-button type="success" block @click="handleSendReminder">
            发送提醒
          </van-button>
        </view>
      </view>
    </template>

    <van-empty v-else description="催收记录不存在" />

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

    <van-popup v-model:show="promisedDateDialogVisible" position="bottom" round>
      <view class="status-dialog">
        <view class="dialog-header">
          <text class="dialog-title">设置承诺还款日</text>
          <van-icon name="cross" @click="promisedDateDialogVisible = false" />
        </view>
        <van-form @submit="handleSubmitPromisedDate">
          <van-cell-group inset>
            <van-field
              v-model="promisedDateForm.promisedDate"
              name="promisedDate"
              label="承诺还款日期"
              placeholder="请选择日期"
              readonly
              clickable
              @click="showDatePicker = true"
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

    <van-popup v-model:show="collectorDialogVisible" position="bottom" round>
      <view class="status-dialog">
        <view class="dialog-header">
          <text class="dialog-title">分配催收员</text>
          <van-icon name="cross" @click="collectorDialogVisible = false" />
        </view>
        <van-form @submit="handleSubmitCollector">
          <van-cell-group inset>
            <van-field
              v-model="collectorForm.collectorId"
              name="collectorId"
              label="催收员ID"
              type="number"
              placeholder="请输入催收员ID"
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

    <van-popup v-model:show="showDatePicker" position="bottom" round>
      <van-date-picker
        v-model="selectedDate"
        title="选择日期"
        @confirm="onDateConfirm"
        @cancel="showDatePicker = false"
      />
    </van-popup>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import {
  getRecordById,
  updateStatus,
  setPromisedPaymentDate,
  assignCollector,
  sendReminder,
  getStatusLabel,
  getStatusColor,
  getMethodLabel,
  getLoanTypeLabel,
  COLLECTION_STATUS,
  type CollectionRecord
} from '@/api/collection'

const loading = ref(false)
const submitting = ref(false)
const record = ref<CollectionRecord | null>(null)
const recordId = ref(0)

const statusDialogVisible = ref(false)
const promisedDateDialogVisible = ref(false)
const collectorDialogVisible = ref(false)
const showDatePicker = ref(false)

const statusForm = reactive({
  status: '',
  note: ''
})

const promisedDateForm = reactive({
  promisedDate: ''
})

const collectorForm = reactive({
  collectorId: ''
})

const selectedDate = ref([
  new Date().getFullYear().toString(),
  (new Date().getMonth() + 1).toString().padStart(2, '0'),
  new Date().getDate().toString().padStart(2, '0')
])

const getActiveStep = computed(() => {
  if (!record.value) return 0
  switch (record.value.collectionStatus) {
    case 'pending': return 0
    case 'in_progress': return 1
    case 'completed': return 2
    case 'failed': return 1
    default: return 0
  }
})

const loadRecord = async () => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const id = (currentPage as any).options?.id
  
  if (!id) {
    uni.showToast({ title: '记录ID不存在', icon: 'none' })
    return
  }

  recordId.value = parseInt(id)
  loading.value = true
  
  try {
    record.value = await getRecordById(recordId.value)
  } catch (error) {
    console.error('加载催收记录失败:', error)
  } finally {
    loading.value = false
  }
}

const handleUpdateStatus = () => {
  if (!record.value) return
  statusForm.status = record.value.collectionStatus
  statusForm.note = ''
  statusDialogVisible.value = true
}

const handleSubmitStatus = async () => {
  if (!record.value) return
  
  submitting.value = true
  try {
    await updateStatus(record.value.id, statusForm.status, statusForm.note)
    uni.showToast({ title: '状态更新成功', icon: 'success' })
    statusDialogVisible.value = false
    await loadRecord()
  } catch (error) {
    console.error('更新状态失败:', error)
  } finally {
    submitting.value = false
  }
}

const handleSetPromisedDate = () => {
  if (!record.value) return
  promisedDateForm.promisedDate = record.value.promisedPaymentDate || ''
  promisedDateDialogVisible.value = true
}

const onDateConfirm = ({ selectedValues }: any) => {
  promisedDateForm.promisedDate = selectedValues.join('-')
  showDatePicker.value = false
}

const handleSubmitPromisedDate = async () => {
  if (!record.value) return
  
  submitting.value = true
  try {
    await setPromisedPaymentDate(record.value.id, promisedDateForm.promisedDate)
    uni.showToast({ title: '承诺还款日设置成功', icon: 'success' })
    promisedDateDialogVisible.value = false
    await loadRecord()
  } catch (error) {
    console.error('设置承诺还款日失败:', error)
  } finally {
    submitting.value = false
  }
}

const handleAssignCollector = () => {
  if (!record.value) return
  collectorForm.collectorId = record.value.collectorId?.toString() || ''
  collectorDialogVisible.value = true
}

const handleSubmitCollector = async () => {
  if (!record.value) return
  
  submitting.value = true
  try {
    await assignCollector(record.value.id, parseInt(collectorForm.collectorId))
    uni.showToast({ title: '催收员分配成功', icon: 'success' })
    collectorDialogVisible.value = false
    await loadRecord()
  } catch (error) {
    console.error('分配催收员失败:', error)
  } finally {
    submitting.value = false
  }
}

const handleSendReminder = async () => {
  if (!record.value) return
  
  try {
    const success = await sendReminder(record.value.id)
    if (success) {
      uni.showToast({ title: '提醒发送成功', icon: 'success' })
    } else {
      uni.showToast({ title: '提醒发送失败', icon: 'none' })
    }
  } catch (error) {
    console.error('发送提醒失败:', error)
    uni.showToast({ title: '发送提醒失败', icon: 'none' })
  }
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
  loadRecord()
})
</script>

<style lang="scss" scoped>
.collection-detail-page {
  min-height: 100vh;
  background: #f7f8fa;
  padding-bottom: 40rpx;
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
}

.status-section {
  display: flex;
  justify-content: space-around;
  padding: 40rpx 20rpx;
  background: #fff;
  margin-bottom: 20rpx;

  .status-item {
    text-align: center;

    .status-label {
      display: block;
      font-size: 24rpx;
      color: #666;
      margin-bottom: 16rpx;
    }

    .amount-value {
      font-size: 36rpx;
      font-weight: bold;
      color: #ff4d4f;
    }
  }
}

.info-section {
  margin-bottom: 20rpx;

  :deep(.van-cell-group) {
    margin: 0;
  }
}

.note-section {
  background: #fff;
  margin-bottom: 20rpx;
  padding: 24rpx;

  .note-content {
    background: #f7f8fa;
    padding: 24rpx;
    border-radius: 12rpx;
    min-height: 120rpx;
    font-size: 28rpx;
    color: #333;
    line-height: 1.6;
  }
}

.timeline-section {
  background: #fff;
  margin-bottom: 20rpx;
  padding: 24rpx;

  .step-content {
    .step-title {
      display: block;
      font-size: 28rpx;
      color: #333;
      margin-bottom: 8rpx;
    }

    .step-time {
      display: block;
      font-size: 24rpx;
      color: #999;
    }
  }
}

.action-section {
  background: #fff;
  padding: 24rpx;

  .action-buttons {
    display: flex;
    flex-direction: column;
    gap: 20rpx;
  }
}

.section-title {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 20rpx;
  padding-left: 12rpx;
  border-left: 4rpx solid #1989fa;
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
</style>
