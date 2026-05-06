<template>
  <view class="medicine-stock">
    <!-- 药品信息 -->
    <view class="medicine-info-card">
      <view class="info-header">
        <text class="medicine-name">{{ medicineInfo.name }}</text>
        <van-tag :type="currentStock <= minStock ? 'danger' : 'success'" size="large">
          {{ currentStock <= minStock ? '库存不足' : '库存充足' }}
        </van-tag>
      </view>
      <view class="info-body">
        <view class="info-row">
          <text class="info-label">规格</text>
          <text class="info-value">{{ medicineInfo.specification }}</text>
        </view>
        <view class="info-row">
          <text class="info-label">单位</text>
          <text class="info-value">{{ medicineInfo.unit }}</text>
        </view>
        <view class="info-row">
          <text class="info-label">当前库存</text>
          <text class="info-value stock-value" :class="{ 'stock-warning': currentStock <= minStock }">
            {{ currentStock }}
          </text>
        </view>
        <view class="info-row">
          <text class="info-label">最低库存</text>
          <text class="info-value">{{ minStock }}</text>
        </view>
        <view class="info-row">
          <text class="info-label">最高库存</text>
          <text class="info-value">{{ maxStock }}</text>
        </view>
      </view>
    </view>

    <!-- 库存操作 -->
    <view class="stock-actions">
      <view class="action-card" @click="showInStock = true">
        <van-icon name="plus" size="48rpx" color="#07c160" />
        <text class="action-label">入库</text>
      </view>
      <view class="action-card" @click="showOutStock = true">
        <van-icon name="minus" size="48rpx" color="#ee0a24" />
        <text class="action-label">出库</text>
      </view>
      <view class="action-card" @click="showAdjustment = true">
        <van-icon name="edit" size="48rpx" color="#1989fa" />
        <text class="action-label">调整</text>
      </view>
    </view>

    <!-- 库存预警 -->
    <view class="warning-card" v-if="currentStock <= minStock">
      <view class="warning-header">
        <van-icon name="warning-o" size="40rpx" color="#ee0a24" />
        <text class="warning-title">库存预警</text>
      </view>
      <text class="warning-text">
        当前库存 {{ currentStock }} {{ medicineInfo.unit }}，已低于最低库存 {{ minStock }} {{ medicineInfo.unit }}，请及时补货！
      </text>
    </view>

    <!-- 库存统计 -->
    <view class="stats-card">
      <view class="stats-header">
        <text class="stats-title">库存统计</text>
      </view>
      <view class="stats-body">
        <view class="stat-item">
          <text class="stat-label">本月入库</text>
          <text class="stat-value in">{{ stats.monthIn }}</text>
        </view>
        <view class="stat-item">
          <text class="stat-label">本月出库</text>
          <text class="stat-value out">{{ stats.monthOut }}</text>
        </view>
        <view class="stat-item">
          <text class="stat-label">本月调整</text>
          <text class="stat-value adjust">{{ stats.monthAdjust }}</text>
        </view>
      </view>
    </view>

    <!-- 库存变动记录 -->
    <view class="records-card">
      <view class="records-header">
        <text class="records-title">库存变动记录</text>
      </view>
      <view v-if="recordsLoading" class="loading-container">
        <van-loading size="48rpx" />
      </view>
      <view v-else-if="records.length === 0" class="empty-state">
        <van-empty description="暂无变动记录" />
      </view>
      <view v-else class="records-list">
        <view v-for="item in records" :key="item.id" class="record-item">
          <view class="record-header">
            <view class="record-type">
              <van-tag :type="getRecordTypeColor(item.changeType)">
                {{ getRecordTypeText(item.changeType) }}
              </van-tag>
            </view>
            <text class="record-quantity" :class="item.changeType === 'in' ? 'quantity-in' : 'quantity-out'">
              {{ item.changeType === 'in' ? '+' : '-' }}{{ item.quantity }}
            </text>
          </view>
          <view class="record-body">
            <text class="record-reason">{{ item.reason }}</text>
          </view>
          <view class="record-footer">
            <text class="record-stock">变动后库存：{{ item.afterStock }}</text>
            <text class="record-time">{{ formatTime(item.createTime) }}</text>
          </view>
        </view>
      </view>
    </view>

    <!-- 入库弹窗 -->
    <van-popup v-model:show="showInStock" position="bottom" round>
      <view class="action-popup">
        <view class="popup-header">
          <text class="popup-title">入库操作</text>
          <van-icon name="cross" @click="showInStock = false" />
        </view>
        <view class="popup-body">
          <van-field
            v-model="inStockForm.quantity"
            label="入库数量"
            type="number"
            placeholder="请输入入库数量"
          />
          <van-field
            v-model="inStockForm.reason"
            label="入库原因"
            type="textarea"
            rows="2"
            placeholder="例如：采购入库"
          />
        </view>
        <view class="popup-footer">
          <van-button size="large" plain @click="showInStock = false">取消</van-button>
          <van-button size="large" type="primary" @click="handleInStock">确认入库</van-button>
        </view>
      </view>
    </van-popup>

    <!-- 出库弹窗 -->
    <van-popup v-model:show="showOutStock" position="bottom" round>
      <view class="action-popup">
        <view class="popup-header">
          <text class="popup-title">出库操作</text>
          <van-icon name="cross" @click="showOutStock = false" />
        </view>
        <view class="popup-body">
          <van-field
            v-model="outStockForm.quantity"
            label="出库数量"
            type="number"
            placeholder="请输入出库数量"
          />
          <van-field
            v-model="outStockForm.reason"
            label="出库原因"
            type="textarea"
            rows="2"
            placeholder="例如：处方使用"
          />
        </view>
        <view class="popup-footer">
          <van-button size="large" plain @click="showOutStock = false">取消</van-button>
          <van-button size="large" type="primary" @click="handleOutStock">确认出库</van-button>
        </view>
      </view>
    </van-popup>

    <!-- 调整弹窗 -->
    <van-popup v-model:show="showAdjustment" position="bottom" round>
      <view class="action-popup">
        <view class="popup-header">
          <text class="popup-title">库存调整</text>
          <van-icon name="cross" @click="showAdjustment = false" />
        </view>
        <view class="popup-body">
          <van-field
            v-model="adjustmentForm.quantity"
            label="调整数量"
            type="number"
            placeholder="正数增加，负数减少"
          />
          <van-field
            v-model="adjustmentForm.reason"
            label="调整原因"
            type="textarea"
            rows="2"
            placeholder="请输入调整原因"
          />
        </view>
        <view class="popup-footer">
          <van-button size="large" plain @click="showAdjustment = false">取消</van-button>
          <van-button size="large" type="primary" @click="handleAdjustment">确认调整</van-button>
        </view>
      </view>
    </van-popup>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import type { Stock, StockRecord } from '@/api/merchant-medicine'
import {
  getMerchantMedicineById,
  getMerchantStockList,
  updateMerchantStock,
  getStockRecords
} from '@/api/merchant-medicine'

interface MedicineInfo {
  id: number
  name: string
  specification: string
  unit: string
}

interface Stats {
  monthIn: number
  monthOut: number
  monthAdjust: number
}

const medicineId = ref<number>(0)
const medicineInfo = ref<MedicineInfo>({
  id: 0,
  name: '',
  specification: '',
  unit: ''
})
const currentStock = ref<number>(0)
const minStock = ref<number>(10)
const maxStock = ref<number>(500)

const stats = ref<Stats>({
  monthIn: 0,
  monthOut: 0,
  monthAdjust: 0
})

const recordsLoading = ref(false)
const records = ref<StockRecord[]>([])

const showInStock = ref(false)
const showOutStock = ref(false)
const showAdjustment = ref(false)

const inStockForm = reactive({
  quantity: '',
  reason: ''
})

const outStockForm = reactive({
  quantity: '',
  reason: ''
})

const adjustmentForm = reactive({
  quantity: '',
  reason: ''
})

const getRecordTypeColor = (type: string) => {
  const map: Record<string, string> = {
    in: 'success',
    out: 'danger',
    adjustment: 'primary'
  }
  return map[type] || 'default'
}

const getRecordTypeText = (type: string) => {
  const map: Record<string, string> = {
    in: '入库',
    out: '出库',
    adjustment: '调整'
  }
  return map[type] || type
}

const formatTime = (time?: string) => {
  if (!time) return '-'
  return new Date(time).toLocaleString('zh-CN')
}

const fetchStockInfo = async () => {
  try {
    const medicineRes = await getMerchantMedicineById(medicineId.value)
    medicineInfo.value = {
      id: medicineRes.id!,
      name: medicineRes.name,
      specification: medicineRes.specification,
      unit: medicineRes.unit
    }
    currentStock.value = medicineRes.stock || 0
    minStock.value = medicineRes.minStock || 10
    maxStock.value = medicineRes.maxStock || 500
  } catch (error) {
    console.error('获取库存信息失败:', error)
    uni.showToast({ title: '获取库存信息失败', icon: 'none' })
  }
}

const fetchRecords = async () => {
  recordsLoading.value = true
  try {
    const res = await getStockRecords(medicineId.value, {
      page: 1,
      pageSize: 20
    })
    records.value = res || []
    
    // 计算统计数据
    const now = new Date()
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
    
    const monthRecords = records.value.filter(r => {
      if (!r.createTime) return false
      return new Date(r.createTime) >= firstDayOfMonth
    })
    
    stats.value = {
      monthIn: monthRecords.filter(r => r.changeType === 'in').reduce((sum, r) => sum + r.quantity, 0),
      monthOut: monthRecords.filter(r => r.changeType === 'out').reduce((sum, r) => sum + r.quantity, 0),
      monthAdjust: monthRecords.filter(r => r.changeType === 'adjustment').reduce((sum, r) => sum + r.quantity, 0)
    }
  } catch (error) {
    console.error('获取库存记录失败:', error)
  } finally {
    recordsLoading.value = false
  }
}

const handleInStock = async () => {
  if (!inStockForm.quantity || Number(inStockForm.quantity) <= 0) {
    uni.showToast({ title: '请输入有效的入库数量', icon: 'none' })
    return
  }
  
  try {
    await updateMerchantStock(medicineId.value, {
      changeType: 'in',
      quantity: Number(inStockForm.quantity),
      reason: inStockForm.reason || '采购入库'
    })
    uni.showToast({ title: '入库成功', icon: 'success' })
    showInStock.value = false
    inStockForm.quantity = ''
    inStockForm.reason = ''
    fetchStockInfo()
    fetchRecords()
  } catch (error) {
    console.error('入库失败:', error)
    uni.showToast({ title: '入库失败', icon: 'none' })
  }
}

const handleOutStock = async () => {
  if (!outStockForm.quantity || Number(outStockForm.quantity) <= 0) {
    uni.showToast({ title: '请输入有效的出库数量', icon: 'none' })
    return
  }
  
  if (Number(outStockForm.quantity) > currentStock.value) {
    uni.showToast({ title: '出库数量不能超过当前库存', icon: 'none' })
    return
  }
  
  try {
    await updateMerchantStock(medicineId.value, {
      changeType: 'out',
      quantity: Number(outStockForm.quantity),
      reason: outStockForm.reason || '处方使用'
    })
    uni.showToast({ title: '出库成功', icon: 'success' })
    showOutStock.value = false
    outStockForm.quantity = ''
    outStockForm.reason = ''
    fetchStockInfo()
    fetchRecords()
  } catch (error) {
    console.error('出库失败:', error)
    uni.showToast({ title: '出库失败', icon: 'none' })
  }
}

const handleAdjustment = async () => {
  if (!adjustmentForm.quantity || Number(adjustmentForm.quantity) === 0) {
    uni.showToast({ title: '请输入调整数量', icon: 'none' })
    return
  }
  
  const newStock = currentStock.value + Number(adjustmentForm.quantity)
  if (newStock < 0) {
    uni.showToast({ title: '调整后库存不能为负数', icon: 'none' })
    return
  }
  
  try {
    await updateMerchantStock(medicineId.value, {
      changeType: 'adjustment',
      quantity: Math.abs(Number(adjustmentForm.quantity)),
      reason: adjustmentForm.reason || '库存调整'
    })
    uni.showToast({ title: '调整成功', icon: 'success' })
    showAdjustment.value = false
    adjustmentForm.quantity = ''
    adjustmentForm.reason = ''
    fetchStockInfo()
    fetchRecords()
  } catch (error) {
    console.error('调整失败:', error)
    uni.showToast({ title: '调整失败', icon: 'none' })
  }
}

onMounted(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1] as any
  medicineId.value = Number(currentPage.options?.id || 0)
  if (medicineId.value) {
    fetchStockInfo()
    fetchRecords()
  }
})
</script>

<style scoped lang="scss">
.medicine-stock {
  min-height: 100vh;
  background: #f7f8fa;
  padding: 20rpx;
}

.medicine-info-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
}

.info-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24rpx;
}

.medicine-name {
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
}

.info-body {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12rpx 0;
  border-bottom: 1rpx solid #f7f8fa;
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  font-size: 28rpx;
  color: #999;
}

.info-value {
  font-size: 28rpx;
  color: #333;
  
  &.stock-value {
    font-size: 40rpx;
    font-weight: 600;
    
    &.stock-warning {
      color: #ee0a24;
    }
  }
}

.stock-actions {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20rpx;
  margin-bottom: 20rpx;
}

.action-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12rpx;
}

.action-label {
  font-size: 28rpx;
  color: #333;
}

.warning-card {
  background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
}

.warning-header {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 16rpx;
}

.warning-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #dc2626;
}

.warning-text {
  font-size: 28rpx;
  color: #991b1b;
  line-height: 1.6;
}

.stats-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
  margin-bottom: 20rpx;
}

.stats-header {
  margin-bottom: 24rpx;
}

.stats-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
}

.stats-body {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20rpx;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20rpx;
  background: #f7f8fa;
  border-radius: 12rpx;
}

.stat-label {
  font-size: 26rpx;
  color: #999;
  margin-bottom: 12rpx;
}

.stat-value {
  font-size: 36rpx;
  font-weight: 600;
  
  &.in { color: #07c160; }
  &.out { color: #ee0a24; }
  &.adjust { color: #1989fa; }
}

.records-card {
  background: #fff;
  border-radius: 16rpx;
  padding: 30rpx;
}

.records-header {
  margin-bottom: 24rpx;
}

.records-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
}

.loading-container {
  display: flex;
  justify-content: center;
  padding: 60rpx 0;
}

.empty-state {
  padding: 60rpx 0;
}

.records-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.record-item {
  padding: 20rpx;
  background: #f7f8fa;
  border-radius: 12rpx;
}

.record-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12rpx;
}

.record-quantity {
  font-size: 32rpx;
  font-weight: 600;
  
  &.quantity-in { color: #07c160; }
  &.quantity-out { color: #ee0a24; }
}

.record-body {
  margin-bottom: 12rpx;
}

.record-reason {
  font-size: 28rpx;
  color: #666;
  line-height: 1.6;
}

.record-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.record-stock {
  font-size: 26rpx;
  color: #999;
}

.record-time {
  font-size: 24rpx;
  color: #999;
}

.action-popup {
  background: #fff;
  border-radius: 32rpx 32rpx 0 0;
  overflow: hidden;
}

.popup-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.popup-title {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
}

.popup-body {
  padding: 30rpx;
}

.popup-footer {
  display: flex;
  gap: 1rpx;
  padding: 20rpx 30rpx 40rpx;
  border-top: 1rpx solid #f0f0f0;
}

.popup-footer .van-button {
  flex: 1;
}
</style>
