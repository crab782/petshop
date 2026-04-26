<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Clock, Star, Upload, User, Phone, Location, Money } from '@element-plus/icons-vue'

interface AuctionItem {
  id: number
  name: string
  description: string
  image: string
  images?: string[]
  currentPrice: number
  startingPrice: number
  minimumBid: number
  bidCount: number
  endTime: string
  merchantId: number
  merchantName: string
  status: 'pending' | 'active' | 'ended'
  reservePrice: number
  depositAmount: number
  winnerId?: number
  winnerName?: string
}

interface BidRecord {
  id: number
  auctionId: number
  userId: number
  userName: string
  userAvatar?: string
  bidPrice: number
  bidTime: string
}

interface Merchant {
  id: number
  name: string
  phone?: string
  address?: string
  rating?: number
}

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const auction = ref<AuctionItem | null>(null)
const merchant = ref<Merchant | null>(null)
const bidRecords = ref<BidRecord[]>([])
const bidAmount = ref<number>(0)
const bidLoading = ref(false)
const depositPaid = ref(false)
const depositLoading = ref(false)
const timeLeft = ref('')
const countdownTimer = ref<number | null>(null)
const activeTab = ref('details')

const bidDialogVisible = ref(false)
const depositDialogVisible = ref(false)

const minimumBidAmount = computed(() => {
  if (!auction.value) return 0
  return auction.value.currentPrice + auction.value.minimumBid
})

const canBid = computed(() => {
  if (!auction.value || auction.value.status !== 'active') return false
  return depositPaid.value && bidAmount.value >= minimumBidAmount.value
})

const isWinner = computed(() => {
  if (!auction.value || auction.value.status !== 'ended') return false
  return auction.value.winnerId === 1
})

const fetchAuction = async () => {
  const id = Number(route.params.id)
  if (isNaN(id)) {
    ElMessage.error('无效拍卖 ID')
    return
  }

  loading.value = true
  try {
    const res = await fetch(`/api/auctions/${id}`)
    const data = await res.json()
    auction.value = data.data || data
    
    if (auction.value.merchantId) {
      fetchMerchant(auction.value.merchantId)
    }
    
    fetchBidRecords(id)
    startCountdown()
  } catch {
    ElMessage.error('获取拍卖详情失败')
  } finally {
    loading.value = false
  }
}

const fetchMerchant = async (merchantId: number) => {
  try {
    const res = await fetch(`/api/merchants/${merchantId}`)
    const data = await res.json()
    merchant.value = data.data || data
  } catch {
    merchant.value = null
  }
}

const fetchBidRecords = async (auctionId: number) => {
  try {
    const res = await fetch(`/api/auctions/${auctionId}/bids`)
    const data = await res.json()
    bidRecords.value = data.data || data || []
    if (auction.value && bidRecords.value.length > 0) {
      bidAmount.value = bidRecords.value[0].bidPrice + auction.value.minimumBid
    }
  } catch {
    bidRecords.value = []
  }
}

const startCountdown = () => {
  if (!auction.value) return
  
  const updateCountdown = () => {
    if (!auction.value) return
    
    const end = new Date(auction.value.endTime).getTime()
    const now = new Date().getTime()
    const diff = end - now
    
    if (diff <= 0) {
      timeLeft.value = '已结束'
      if (countdownTimer.value) {
        clearInterval(countdownTimer.value)
        countdownTimer.value = null
      }
      if (auction.value.status === 'active') {
        auction.value.status = 'ended'
        ElMessage.info('拍卖已结束')
      }
      return
    }
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    const seconds = Math.floor((diff % (1000 * 60)) / 1000)
    
    if (days > 0) {
      timeLeft.value = `${days}天${hours}时${minutes}分${seconds}秒`
    } else if (hours > 0) {
      timeLeft.value = `${hours}时${minutes}分${seconds}秒`
    } else if (minutes > 0) {
      timeLeft.value = `${minutes}分${seconds}秒`
    } else {
      timeLeft.value = `${seconds}秒`
    }
    
    if (diff < 1000 * 60 * 60) {
      timeLeft.value = `<span class="urgent">${timeLeft.value}</span>`
    }
  }
  
  updateCountdown()
  countdownTimer.value = window.setInterval(updateCountdown, 1000)
}

const handlePayDeposit = async () => {
  if (!auction.value) return
  
  depositLoading.value = true
  try {
    await fetch(`/api/auctions/${auction.value.id}/deposit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    })
    depositPaid.value = true
    ElMessage.success('保证金支付成功')
    depositDialogVisible.value = false
  } catch {
    ElMessage.error('保证金支付失败')
  } finally {
    depositLoading.value = false
  }
}

const handlePlaceBid = async () => {
  if (!auction.value || !canBid.value) return
  
  bidLoading.value = true
  try {
    await fetch(`/api/auctions/${auction.value.id}/bids`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ price: bidAmount.value })
    })
    ElMessage.success('出价成功')
    bidDialogVisible.value = false
    fetchAuction()
    fetchBidRecords(auction.value.id)
  } catch {
    ElMessage.error('出价失败')
  } finally {
    bidLoading.value = false
  }
}

const openBidDialog = () => {
  if (!auction.value) return
  if (!depositPaid.value) {
    ElMessageBox.confirm(
      '参与拍卖需要先支付保证金，是否立即支付？',
      '支付保证金',
      {
        confirmButtonText: '立即支付',
        cancelButtonText: '取消',
        type: 'warning'
      }
    ).then(() => {
      depositDialogVisible.value = true
    })
    return
  }
  bidDialogVisible.value = true
}

const formatCurrency = (value: number) => {
  return `¥${value.toFixed(2)}`
}

const formatTime = (time: string) => {
  return new Date(time).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchAuction()
})

onUnmounted(() => {
  if (countdownTimer.value) {
    clearInterval(countdownTimer.value)
    countdownTimer.value = null
  }
})
</script>

<template>
  <div class="auction-detail-page">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/user/auctions' }">拍卖专场</el-breadcrumb-item>
      <el-breadcrumb-item>拍卖详情</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card v-loading="loading" class="auction-card">
      <div v-if="auction" class="auction-content">
        <el-row :gutter="40">
          <el-col :xs="24" :sm="24" :md="12">
            <el-image
              :src="auction.image || 'https://placeholder.com/400x400'"
              fit="cover"
              class="auction-image"
              :preview-src-list="[auction.image || 'https://placeholder.com/400x400']"
            />
          </el-col>
          <el-col :xs="24" :sm="24" :md="12">
            <div class="auction-info">
              <h2 class="auction-name">{{ auction.name }}</h2>
              
              <div class="auction-status">
                <el-tag
                  :type="auction.status === 'active' ? 'success' : auction.status === 'pending' ? 'info' : 'danger'"
                  size="large"
                >
                  {{ auction.status === 'active' ? '拍卖中' : auction.status === 'pending' ? '即将开始' : '已结束' }}
                </el-tag>
              </div>

              <div class="price-section">
                <div class="current-price-row">
                  <span class="price-label">当前价格</span>
                  <span class="current-price">{{ formatCurrency(auction.currentPrice) }}</span>
                </div>
                <div class="price-details">
                  <div class="price-item">
                    <span class="price-item-label">起拍价</span>
                    <span class="price-item-value">{{ formatCurrency(auction.startingPrice) }}</span>
                  </div>
                  <div class="price-item">
                    <span class="price-item-label">加价幅度</span>
                    <span class="price-item-value">{{ formatCurrency(auction.minimumBid) }}</span>
                  </div>
                  <div class="price-item">
                    <span class="price-item-label">保证金</span>
                    <span class="price-item-value">{{ formatCurrency(auction.depositAmount) }}</span>
                  </div>
                </div>
              </div>

              <div class="countdown-section">
                <div class="countdown-label">
                  <el-icon><Clock /></el-icon>
                  <span>剩余时间</span>
                </div>
                <div class="countdown-time" v-html="timeLeft"></div>
              </div>

              <div class="bid-stats">
                <div class="stat-item">
                  <span class="stat-label">出价次数</span>
                  <span class="stat-value">{{ auction.bidCount }}</span>
                </div>
                <div class="stat-item">
                  <span class="stat-label">围观人数</span>
                  <span class="stat-value">{{ Math.floor(Math.random() * 1000) + 100 }}</span>
                </div>
              </div>

              <div class="action-buttons">
                <el-button
                  v-if="auction.status === 'active'"
                  type="primary"
                  size="large"
                  :disabled="!canBid && !depositPaid"
                  @click="openBidDialog"
                >
                  {{ depositPaid ? '立即出价' : '支付保证金' }}
                </el-button>
                <el-button
                  v-else-if="auction.status === 'pending'"
                  type="info"
                  size="large"
                  disabled
                >
                  拍卖未开始
                </el-button>
                <el-button
                  v-else
                  type="success"
                  size="large"
                  disabled
                >
                  拍卖已结束
                </el-button>
              </div>

              <div v-if="isWinner" class="winner-notice">
                <el-alert
                  title="恭喜您赢得拍卖"
                  description="请尽快完成支付，联系商家安排发货"
                  type="success"
                  :closable="false"
                  show-icon
                />
              </div>
            </div>
          </el-col>
        </el-row>
      </div>

      <el-empty v-else description="拍卖不存在" />
    </el-card>

    <el-card class="detail-tabs">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="拍卖详情" name="details">
          <div class="detail-section">
            <h3>拍品介绍</h3>
            <p>{{ auction?.description || '暂无介绍' }}</p>
          </div>

          <div v-if="merchant" class="merchant-section">
            <h3>商家信息</h3>
            <div class="merchant-info">
              <div class="merchant-item">
                <el-icon><User /></el-icon>
                <span>{{ merchant.name }}</span>
              </div>
              <div v-if="merchant.phone" class="merchant-item">
                <el-icon><Phone /></el-icon>
                <span>{{ merchant.phone }}</span>
              </div>
              <div v-if="merchant.address" class="merchant-item">
                <el-icon><Location /></el-icon>
                <span>{{ merchant.address }}</span>
              </div>
            </div>
          </div>
        </el-tab-pane>

        <el-tab-pane label="出价记录" name="bids">
          <div v-if="bidRecords.length > 0" class="bid-records">
            <el-table :data="bidRecords" style="width: 100%">
              <el-table-column prop="userName" label="出价人" width="150" />
              <el-table-column label="出价金额" width="150">
                <template #default="{ row }">
                  <span class="bid-price">{{ formatCurrency(row.bidPrice) }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="bidTime" label="出价时间" />
            </el-table>
          </div>
          <el-empty v-else description="暂无出价记录" />
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <el-dialog v-model="depositDialogVisible" title="支付保证金" width="500px">
      <div class="deposit-info">
        <el-alert
          title="保证金说明"
          description="参与拍卖需要支付保证金，拍卖结束后保证金将原路退回。如成功竞拍后违约，保证金将不予退还。"
          type="info"
          :closable="false"
          show-icon
        />
        <div class="deposit-amount">
          <span>保证金金额：</span>
          <span class="amount">{{ formatCurrency(auction?.depositAmount || 0) }}</span>
        </div>
      </div>
      <template #footer>
        <el-button @click="depositDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="depositLoading" @click="handlePayDeposit">
          立即支付
        </el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="bidDialogVisible" title="确认出价" width="500px">
      <el-form label-width="100px">
        <el-form-item label="当前价格">
          <span class="current-price">{{ formatCurrency(auction?.currentPrice || 0) }}</span>
        </el-form-item>
        <el-form-item label="最小加价">
          <span>{{ formatCurrency(auction?.minimumBid || 0) }}</span>
        </el-form-item>
        <el-form-item label="您的出价" required>
          <el-input-number
            v-model="bidAmount"
            :min="minimumBidAmount"
            :step="auction?.minimumBid || 1"
            :precision="2"
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="保证金">
          <span>已支付</span>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="bidDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="bidLoading" :disabled="!canBid" @click="handlePlaceBid">
          确认出价
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.auction-detail-page {
  max-width: 1200px;
  margin: 0 auto;
}

.auction-card {
  margin-top: 20px;
}

.auction-content {
  padding: 20px;
}

.auction-image {
  width: 100%;
  height: 400px;
  border-radius: 8px;
}

.auction-info {
  padding: 10px 0;
}

.auction-name {
  margin: 0 0 16px 0;
  font-size: 24px;
  font-weight: bold;
  color: #303133;
}

.auction-status {
  margin-bottom: 20px;
}

.price-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
  border-radius: 8px;
  color: white;
  margin-bottom: 20px;
}

.current-price-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.price-label {
  font-size: 16px;
  opacity: 0.9;
}

.current-price {
  font-size: 36px;
  font-weight: bold;
}

.price-details {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.price-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.price-item-label {
  font-size: 12px;
  opacity: 0.8;
}

.price-item-value {
  font-size: 16px;
  font-weight: bold;
}

.countdown-section {
  background: #fef0f0;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 20px;
  text-align: center;
}

.countdown-label {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 14px;
  color: #606266;
  margin-bottom: 8px;
}

.countdown-time {
  font-size: 28px;
  font-weight: bold;
  color: #f56c6c;
}

.countdown-time .urgent {
  animation: pulse 1s infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

.bid-stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 20px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
}

.action-buttons {
  display: flex;
  gap: 12px;
}

.action-buttons .el-button {
  flex: 1;
}

.winner-notice {
  margin-top: 20px;
}

.detail-tabs {
  margin-top: 20px;
}

.detail-section {
  padding: 20px;
}

.detail-section h3 {
  margin: 0 0 16px 0;
  color: #303133;
}

.detail-section p {
  color: #606266;
  line-height: 1.8;
  white-space: pre-wrap;
}

.merchant-section {
  padding: 20px;
  border-top: 1px solid #ebeef5;
}

.merchant-section h3 {
  margin: 0 0 16px 0;
  color: #303133;
}

.merchant-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.merchant-item {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #606266;
}

.bid-records {
  padding: 20px;
}

.bid-price {
  color: #f56c6c;
  font-weight: bold;
}

.deposit-info {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.deposit-amount {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
  font-size: 16px;
}

.amount {
  font-size: 24px;
  font-weight: bold;
  color: #f56c6c;
}

.current-price {
  color: #f56c6c;
  font-size: 20px;
  font-weight: bold;
}

@media (max-width: 768px) {
  .price-details {
    grid-template-columns: 1fr;
  }
  
  .action-buttons {
    flex-direction: column;
  }
}
</style>
