<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { CircleCheck, Clock, Close, InfoFilled, Van, Location, Phone, User, Female, Male, Calendar, ScaleToOriginal, Ticket, CopyDocument, View, RefreshRight } from '@element-plus/icons-vue'
import QRCode from 'qrcode.vue'
import ProductTypeTag from '@/components/ProductTypeTag.vue'
import ImageGallery from '@/components/ImageGallery.vue'
import VideoPlayer from '@/components/VideoPlayer.vue'
import {
  getOrderById,
  cancelOrder,
  refundOrder,
  confirmReceiveOrder,
  type OrderDetail
} from '@/api/user'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const orderDetail = ref<OrderDetail | null>(null)
const cancelDialogVisible = ref(false)
const refundDialogVisible = ref(false)
const confirmDialogVisible = ref(false)
const refundReason = ref('')
const qrCodeDialogVisible = ref(false)
const prescriptionImageVisible = ref(false)
const currentPrescriptionImage = ref('')
const countdownTimer = ref<number | null>(null)
const auctionCountdown = ref('')

const isLivePetOrder = computed(() => {
  return orderDetail.value?.orderType === 'live_pet'
})

const isRegularOrder = computed(() => {
  return orderDetail.value?.orderType === 'regular' || !orderDetail.value?.orderType
})

const deliveryMethodText = computed(() => {
  const map: Record<string, string> = {
    'logistics': '专用物流',
    'pickup': '门店自提',
    'express': '快递配送'
  }
  return map[orderDetail.value?.deliveryMethod || ''] || orderDetail.value?.deliveryMethod || '-'
})

const petGenderIcon = computed(() => {
  return orderDetail.value?.petGender === 'female' ? Female : Male
})

const petGenderColor = computed(() => {
  return orderDetail.value?.petGender === 'female' ? '#f56c6c' : '#409eff'
})

const petGenderText = computed(() => {
  return orderDetail.value?.petGender === 'female' ? '母' : orderDetail.value?.petGender === 'male' ? '公' : '-'
})

const categoryText = computed(() => {
  const map: Record<string, string> = {
    'food': '宠物食品',
    'supplies': '宠物用品',
    'medical': '宠物医疗',
    'service': '宠物服务',
    'toy': '宠物玩具',
    'clothing': '宠物服饰',
    'cleaning': '宠物清洁'
  }
  return map[orderDetail.value?.category || ''] || orderDetail.value?.category || '未分类'
})

const tradeModeText = computed(() => {
  const map: Record<string, string> = {
    'retail': '零售',
    'wholesale': '批发',
    'auction': '拍卖',
    'crowdfunding': '众筹'
  }
  return map[orderDetail.value?.tradeMode || 'retail'] || '零售'
})

const prescriptionStatusText = computed(() => {
  const map: Record<string, string> = {
    'pending': '待审核',
    'approved': '已通过',
    'rejected': '已拒绝'
  }
  return map[orderDetail.value?.prescriptionStatus || ''] || '-'
})

const prescriptionStatusTagType = computed(() => {
  const map: Record<string, string> = {
    'pending': 'warning',
    'approved': 'success',
    'rejected': 'danger'
  }
  return map[orderDetail.value?.prescriptionStatus || ''] || 'info'
})

const isAuctionOrder = computed(() => {
  return orderDetail.value?.tradeMode === 'auction'
})

const isCrowdfundingOrder = computed(() => {
  return orderDetail.value?.tradeMode === 'crowdfunding'
})

const crowdfundingProgress = computed(() => {
  if (!orderDetail.value?.crowdfundingConfig) return 0
  try {
    const config = JSON.parse(orderDetail.value.crowdfundingConfig)
    return Math.min(100, Math.round((config.currentAmount / config.targetAmount) * 100))
  } catch {
    return 0
  }
})

const crowdfundingEndTime = computed(() => {
  if (!orderDetail.value?.crowdfundingConfig) return null
  try {
    const config = JSON.parse(orderDetail.value.crowdfundingConfig)
    return config.endTime
  } catch {
    return null
  }
})

const orderId = computed(() => Number(route.params.id))

const getStatusType = (status: string) => {
  const map: Record<string, string> = {
    'pending': 'warning',
    'paid': 'primary',
    'shipped': 'info',
    'completed': 'success',
    'cancelled': 'danger',
    'refunding': 'warning',
    'refunded': 'info'
  }
  return map[status] || 'info'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    'pending': '待支付',
    'paid': '已支付',
    'shipped': '已发货',
    'completed': '已完成',
    'cancelled': '已取消',
    'refunding': '退款中',
    'refunded': '已退款'
  }
  return map[status] || status
}

const getStatusColor = (status: string) => {
  const map: Record<string, string> = {
    'pending': '#E6A23C',
    'paid': '#409EFF',
    'shipped': '#909399',
    'completed': '#67C23A',
    'cancelled': '#F56C6C',
    'refunding': '#E6A23C',
    'refunded': '#909399'
  }
  return map[status] || '#909399'
}

const canCancel = computed(() => {
  return orderDetail.value?.status === 'pending'
})

const canRefund = computed(() => {
  return orderDetail.value?.status === 'paid' || orderDetail.value?.status === 'shipped'
})

const canConfirm = computed(() => {
  return orderDetail.value?.status === 'shipped'
})

const canPay = computed(() => {
  return orderDetail.value?.status === 'pending'
})

const fetchOrderDetail = async () => {
  loading.value = true
  try {
    if (!orderId.value) {
      ElMessage.error('订单ID不存在')
      loading.value = false
      return
    }
    
    const res = await getOrderById(orderId.value)
    // request.ts拦截器已解包，res直接是数据对象
    orderDetail.value = res
  } catch (error) {
    console.error('Error fetching order detail:', error)
    ElMessage.error('获取订单详情失败')
  } finally {
    loading.value = false
  }
}

const handleCancel = () => {
  cancelDialogVisible.value = true
}

const confirmCancel = async () => {
  try {
    await cancelOrder(orderId.value)
    ElMessage.success('订单已取消')
    cancelDialogVisible.value = false
    fetchOrderDetail()
  } catch {
    ElMessage.error('取消订单失败')
  }
}

const handleRefund = () => {
  refundDialogVisible.value = true
}

const confirmRefund = async () => {
  if (!refundReason.value.trim()) {
    ElMessage.warning('请输入退款原因')
    return
  }
  try {
    await refundOrder(orderId.value, refundReason.value)
    ElMessage.success('退款申请已提交')
    refundDialogVisible.value = false
    refundReason.value = ''
    fetchOrderDetail()
  } catch {
    ElMessage.error('退款申请失败')
  }
}

const handleConfirm = () => {
  confirmDialogVisible.value = true
}

const confirmReceive = async () => {
  try {
    await confirmReceiveOrder(orderId.value)
    ElMessage.success('已确认收货')
    confirmDialogVisible.value = false
    fetchOrderDetail()
  } catch {
    ElMessage.error('确认收货失败')
  }
}

const handlePay = () => {
  router.push({ path: '/user/pay', query: { orderId: orderId.value } })
}

const handleViewQrCode = () => {
  qrCodeDialogVisible.value = true
}

const handleViewPrescription = (imageUrl: string) => {
  currentPrescriptionImage.value = imageUrl
  prescriptionImageVisible.value = true
}

const startAuctionCountdown = () => {
  if (!orderDetail.value?.auctionConfig) return
  
  try {
    const config = JSON.parse(orderDetail.value.auctionConfig)
    const endTime = new Date(config.endTime).getTime()
    
    if (countdownTimer.value) {
      clearInterval(countdownTimer.value)
    }
    
    countdownTimer.value = window.setInterval(() => {
      const now = new Date().getTime()
      const diff = endTime - now
      
      if (diff <= 0) {
        auctionCountdown.value = '已结束'
        if (countdownTimer.value) {
          clearInterval(countdownTimer.value)
        }
        return
      }
      
      const hours = Math.floor(diff / (1000 * 60 * 60))
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((diff % (1000 * 60)) / 1000)
      
      auctionCountdown.value = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
    }, 1000)
  } catch (error) {
    console.error('解析拍卖配置失败:', error)
  }
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  fetchOrderDetail()
  // 如果是拍卖订单，启动倒计时
  if (isAuctionOrder.value) {
    startAuctionCountdown()
  }
})
</script>

<template>
  <div class="order-detail">
    <el-card v-loading="loading">
      <template #header>
        <div class="card-header">
          <span class="title">订单详情</span>
          <el-button @click="router.back()">返回</el-button>
        </div>
      </template>

      <div v-if="orderDetail">
        <el-card class="status-card" :style="{ borderColor: getStatusColor(orderDetail.status) }">
          <div class="status-content">
            <div class="status-icon" :style="{ backgroundColor: getStatusColor(orderDetail.status) }">
              <el-icon v-if="orderDetail.status === 'completed'" :size="32"><CircleCheck /></el-icon>
              <el-icon v-else-if="orderDetail.status === 'pending'" :size="32"><Clock /></el-icon>
              <el-icon v-else-if="orderDetail.status === 'cancelled'" :size="32"><Close /></el-icon>
              <el-icon v-else-if="orderDetail.status === 'shipped'" :size="32"><Van /></el-icon>
              <el-icon v-else :size="32"><InfoFilled /></el-icon>
            </div>
            <div class="status-info">
              <div class="order-type-header">
                <ProductTypeTag :type="orderDetail.orderType || 'regular'" />
              </div>
              <div class="status-text">{{ getStatusText(orderDetail.status) }}</div>
              <div class="status-desc">
                <span v-if="orderDetail.status === 'pending'">请尽快完成支付</span>
                <span v-else-if="orderDetail.status === 'paid'">商家将尽快发货</span>
                <span v-else-if="orderDetail.status === 'shipped'">商品正在配送中</span>
                <span v-else-if="orderDetail.status === 'completed'">感谢您的购买</span>
                <span v-else-if="orderDetail.status === 'cancelled'">订单已取消</span>
                <span v-else-if="orderDetail.status === 'refunding'">退款申请处理中</span>
                <span v-else-if="orderDetail.status === 'refunded'">退款已完成</span>
              </div>
            </div>
          </div>
        </el-card>

        <el-card class="info-card">
          <template #header>
            <span class="section-title">订单信息</span>
          </template>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="订单编号">{{ orderDetail.orderNo }}</el-descriptions-item>
            <el-descriptions-item label="下单时间">{{ formatDate(orderDetail.createTime) }}</el-descriptions-item>
            <el-descriptions-item label="订单类型">
              <ProductTypeTag :type="orderDetail.orderType || 'regular'" />
            </el-descriptions-item>
            <el-descriptions-item label="商品分类">
              <el-tag size="small" effect="plain">{{ categoryText }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="交易模式">
              <el-tag :type="tradeModeText === '拍卖' ? 'warning' : 'primary'" size="small" effect="plain">
                {{ tradeModeText }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="配送方式">{{ deliveryMethodText }}</el-descriptions-item>
            <el-descriptions-item label="支付方式">{{ orderDetail.payMethod || '-' }}</el-descriptions-item>
            <el-descriptions-item label="订单备注">{{ orderDetail.remark || '-' }}</el-descriptions-item>
            
            <!-- 处方审核状态 -->
            <el-descriptions-item label="处方审核" v-if="orderDetail.prescriptionRequired">
              <el-tag :type="prescriptionStatusTagType" size="small">
                {{ prescriptionStatusText }}
              </el-tag>
            </el-descriptions-item>
            
            <!-- 处方图片 -->
            <el-descriptions-item label="处方图片" v-if="orderDetail.prescriptionImage">
              <el-button type="primary" size="small" plain @click="handleViewPrescription(orderDetail.prescriptionImage)">
                <el-icon><View /></el-icon>
                查看处方
              </el-button>
            </el-descriptions-item>
            
            <el-descriptions-item label="支付时间" v-if="orderDetail.payTime">{{ formatDate(orderDetail.payTime) }}</el-descriptions-item>
            <el-descriptions-item label="发货时间" v-if="orderDetail.shipTime">{{ formatDate(orderDetail.shipTime) }}</el-descriptions-item>
            <el-descriptions-item label="完成时间" v-if="orderDetail.completeTime">{{ formatDate(orderDetail.completeTime) }}</el-descriptions-item>
            <el-descriptions-item label="取消时间" v-if="orderDetail.cancelTime">{{ formatDate(orderDetail.cancelTime) }}</el-descriptions-item>
          </el-descriptions>
        </el-card>

        <!-- 拍卖订单信息 -->
        <el-card v-if="isAuctionOrder" class="info-card auction-card">
          <template #header>
            <span class="section-title">拍卖信息</span>
          </template>
          <div class="auction-info">
            <div class="auction-countdown">
              <el-icon><Clock /></el-icon>
              <span class="countdown-label">距离结束:</span>
              <span class="countdown-value">{{ auctionCountdown }}</span>
            </div>
            <el-divider />
            <div class="auction-details">
              <div class="auction-item">
                <span class="label">当前出价:</span>
                <span class="value price">¥{{ orderDetail.auctionCurrentPrice?.toFixed(2) || '0.00' }}</span>
              </div>
              <div class="auction-item">
                <span class="label">出价次数:</span>
                <span class="value">{{ orderDetail.auctionBidCount || 0 }}</span>
              </div>
              <div class="auction-item">
                <span class="label">起拍价:</span>
                <span class="value">¥{{ orderDetail.auctionStartPrice?.toFixed(2) || '0.00' }}</span>
              </div>
              <div class="auction-item">
                <span class="label">保证金:</span>
                <span class="value">¥{{ orderDetail.auctionDeposit?.toFixed(2) || '0.00' }}</span>
              </div>
            </div>
          </div>
        </el-card>

        <!-- 众筹订单信息 -->
        <el-card v-if="isCrowdfundingOrder" class="info-card crowdfunding-card">
          <template #header>
            <span class="section-title">众筹信息</span>
          </template>
          <div class="crowdfunding-info">
            <div class="crowdfunding-progress">
              <el-progress :percentage="crowdfundingProgress" :stroke-width="20" :text-inside="true" />
            </div>
            <el-divider />
            <div class="crowdfunding-details">
              <div class="crowdfunding-item">
                <span class="label">已筹金额:</span>
                <span class="value price">¥{{ orderDetail.crowdfundingCurrentAmount?.toFixed(2) || '0.00' }}</span>
              </div>
              <div class="crowdfunding-item">
                <span class="label">目标金额:</span>
                <span class="value">¥{{ orderDetail.crowdfundingTargetAmount?.toFixed(2) || '0.00' }}</span>
              </div>
              <div class="crowdfunding-item">
                <span class="label">支持人数:</span>
                <span class="value">{{ orderDetail.crowdfundingBackerCount || 0 }}</span>
              </div>
              <div class="crowdfunding-item">
                <span class="label">剩余时间:</span>
                <span class="value">{{ crowdfundingEndTime ? formatDate(crowdfundingEndTime) : '-' }}</span>
              </div>
            </div>
          </div>
        </el-card>

        <el-card v-if="isLivePetOrder" class="info-card pet-info-card">
          <template #header>
            <span class="section-title">活体宠物信息</span>
          </template>
          <el-descriptions :column="2" border class="pet-descriptions">
            <el-descriptions-item label="品种名称">{{ orderDetail.breedName || '-' }}</el-descriptions-item>
            <el-descriptions-item label="宠物性别">
              <el-icon :color="petGenderColor"><petGenderIcon /></el-icon>
              {{ petGenderText }}
            </el-descriptions-item>
            <el-descriptions-item label="出生日期">{{ orderDetail.petBirthDate ? formatDate(orderDetail.petBirthDate) : '-' }}</el-descriptions-item>
            <el-descriptions-item label="体重">{{ orderDetail.petWeight ? orderDetail.petWeight + 'kg' : '-' }}</el-descriptions-item>
          </el-descriptions>

          <el-divider content-position="left">宠物照片</el-divider>
          <ImageGallery :images="orderDetail.actualPhotos || []" />

          <el-divider content-position="left">宠物视频</el-divider>
          <VideoPlayer :video-url="orderDetail.petVideo || ''" />

          <el-divider content-position="left" v-if="orderDetail.healthRecords && orderDetail.healthRecords.length > 0">健康档案</el-divider>
          <div v-if="orderDetail.healthRecords && orderDetail.healthRecords.length > 0" class="health-records">
            <el-alert
              v-for="(record, index) in orderDetail.healthRecords"
              :key="index"
              :title="record.title || '健康记录'"
              :description="record.content"
              type="success"
              show-icon
              :closable="false"
              class="health-record-item"
            />
          </div>

          <el-divider content-position="left" v-if="orderDetail.specialNotes">特殊说明</el-divider>
          <el-alert
            v-if="orderDetail.specialNotes"
            title="活体宠物配送注意事项"
            :description="orderDetail.specialNotes"
            type="warning"
            show-icon
            :closable="false"
          />
        </el-card>

        <el-card v-if="isRegularOrder" class="info-card">
          <template #header>
            <span class="section-title">商品信息</span>
          </template>
          <div class="product-list">
            <div v-for="item in orderDetail.items" :key="item.id" class="product-item">
              <el-image
                :src="item.productImage || 'https://via.placeholder.com/80x80'"
                fit="cover"
                class="product-image"
              >
                <template #error>
                  <div class="image-placeholder">
                    <el-icon :size="32"><InfoFilled /></el-icon>
                  </div>
                </template>
              </el-image>
              <div class="product-info">
                <div class="product-name">{{ item.productName }}</div>
                <div class="product-price">¥{{ item.price.toFixed(2) }} x {{ item.quantity }}</div>
              </div>
              <div class="product-subtotal">¥{{ item.subtotal.toFixed(2) }}</div>
            </div>
          </div>
          <div class="total-section">
            <div class="total-row">
              <span>商品总价</span>
              <span>¥{{ (orderDetail.totalPrice - orderDetail.freight).toFixed(2) }}</span>
            </div>
            <div class="total-row">
              <span>运费</span>
              <span>¥{{ orderDetail.freight.toFixed(2) }}</span>
            </div>
            <el-divider />
            <div class="total-row final-total">
              <span>实付金额</span>
              <span class="price">¥{{ orderDetail.totalPrice.toFixed(2) }}</span>
            </div>
          </div>
        </el-card>

        <el-card v-if="isLivePetOrder" class="info-card">
          <template #header>
            <span class="section-title">费用明细</span>
          </template>
          <div class="total-section">
            <div class="total-row">
              <span>宠物价格</span>
              <span>¥{{ (orderDetail.totalPrice - orderDetail.freight).toFixed(2) }}</span>
            </div>
            <div class="total-row">
              <span>物流费用</span>
              <span>¥{{ orderDetail.freight.toFixed(2) }}</span>
            </div>
            <el-divider />
            <div class="total-row final-total">
              <span>实付金额</span>
              <span class="price">¥{{ orderDetail.totalPrice.toFixed(2) }}</span>
            </div>
          </div>
        </el-card>

        <el-card class="info-card">
          <template #header>
            <span class="section-title">配送信息</span>
          </template>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="配送方式">{{ deliveryMethodText }}</el-descriptions-item>
            <el-descriptions-item v-if="orderDetail.deliveryMethod === 'logistics' || orderDetail.deliveryMethod === 'express'" label="物流公司">
              {{ orderDetail.logisticsCompany || '-' }}
            </el-descriptions-item>
            <el-descriptions-item v-if="orderDetail.deliveryMethod === 'logistics' || orderDetail.deliveryMethod === 'express'" label="物流单号">
              {{ orderDetail.trackingNumber || '-' }}
            </el-descriptions-item>
            <el-descriptions-item v-if="orderDetail.deliveryMethod === 'pickup'" label="自提门店">
              {{ orderDetail.merchantName || '-' }}
            </el-descriptions-item>
            <el-descriptions-item v-if="orderDetail.deliveryMethod === 'pickup'" label="门店地址">
              {{ orderDetail.merchantAddress || '-' }}
            </el-descriptions-item>
            <el-descriptions-item v-if="orderDetail.address && (orderDetail.deliveryMethod === 'logistics' || orderDetail.deliveryMethod === 'express')" label="收货地址">
              <div class="address-info">
                <div class="address-contact">
                  <el-icon><User /></el-icon>
                  <span class="name">{{ orderDetail.address.name }}</span>
                  <el-icon style="margin-left: 16px;"><Phone /></el-icon>
                  <span class="phone">{{ orderDetail.address.phone }}</span>
                </div>
                <div class="address-detail">
                  <el-icon><Location /></el-icon>
                  <span>{{ orderDetail.address.address }}</span>
                </div>
              </div>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>

        <el-card class="info-card" v-if="orderDetail.timeline && orderDetail.timeline.length > 0">
          <template #header>
            <span class="section-title">物流跟踪</span>
          </template>
          <el-timeline>
            <el-timeline-item
              v-for="(item, index) in orderDetail.timeline"
              :key="index"
              :timestamp="item.time"
              :color="index === 0 ? getStatusColor(orderDetail.status) : '#909399'"
              :hollow="index !== 0"
            >
              <div class="timeline-content">
                <div class="timeline-status">{{ item.status }}</div>
                <div class="timeline-desc">{{ item.description }}</div>
              </div>
            </el-timeline-item>
          </el-timeline>
        </el-card>

        <div class="action-section">
          <el-button v-if="canPay" type="primary" size="large" @click="handlePay">去支付</el-button>
          <el-button v-if="canConfirm" type="success" size="large" @click="handleConfirm">确认收货</el-button>
          <el-button v-if="canCancel" type="danger" size="large" plain @click="handleCancel">取消订单</el-button>
          <el-button v-if="canRefund" type="warning" size="large" plain @click="handleRefund">申请退款</el-button>
        </div>
      </div>

      <el-empty v-else description="订单不存在" />
    </el-card>

    <el-dialog v-model="cancelDialogVisible" title="确认取消订单" width="400px">
      <span>确定要取消该订单吗？此操作不可恢复。</span>
      <template #footer>
        <el-button @click="cancelDialogVisible = false">取消</el-button>
        <el-button type="danger" @click="confirmCancel">确认取消</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="refundDialogVisible" title="申请退款" width="500px">
      <el-form label-width="80px">
        <el-form-item label="退款原因" required>
          <el-input
            v-model="refundReason"
            type="textarea"
            :rows="4"
            placeholder="请输入退款原因"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="refundDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmRefund">提交申请</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="confirmDialogVisible" title="确认收货" width="400px">
      <span>确认已收到商品吗？确认后订单将完成。</span>
      <template #footer>
        <el-button @click="confirmDialogVisible = false">取消</el-button>
        <el-button type="success" @click="confirmReceive">确认收货</el-button>
      </template>
    </el-dialog>

    <!-- 核销码对话框 -->
    <el-dialog v-model="qrCodeDialogVisible" title="核销码" width="400px">
      <div class="qr-code-dialog">
        <div class="qr-code-container">
          <qrcode
            :value="JSON.stringify({ orderId: orderDetail?.id, type: 'verification' })"
            :size="260"
            level="H"
            :options="{ margin: 1 }"
          />
        </div>
        <el-alert
          title="使用说明"
          type="info"
          :closable="false"
          class="qr-instruction"
        >
          <p>请向商家出示此二维码，商家扫码后即可完成核销。</p>
          <p>核销地点：{{ orderDetail?.merchantName || '门店' }}</p>
          <p v-if="orderDetail?.merchantAddress">地址：{{ orderDetail.merchantAddress }}</p>
        </el-alert>
        <div class="verification-code">
          <el-divider content-position="center">核销码</el-divider>
          <div class="code-display">
            <el-tag type="primary" size="large" effect="dark">
              {{ orderDetail?.verificationCode || 'NO-' + orderDetail?.id }}
            </el-tag>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="qrCodeDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 处方图片查看对话框 -->
    <el-dialog v-model="prescriptionImageVisible" title="处方图片" width="600px" :close-on-click-modal="false">
      <div class="prescription-image-container">
        <el-image
          :src="currentPrescriptionImage"
          fit="contain"
          class="prescription-image"
          :preview-src-list="[currentPrescriptionImage]"
        />
      </div>
      <template #footer>
        <el-button @click="prescriptionImageVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.order-detail {
  max-width: 900px;
  margin: 0 auto;
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 18px;
  font-weight: bold;
}

.status-card {
  margin-bottom: 20px;
  border-left: 4px solid;
}

.status-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.status-icon {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.status-info {
  flex: 1;
}

.order-type-header {
  margin-bottom: 8px;
}

.status-text {
  font-size: 20px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
}

.status-desc {
  font-size: 14px;
  color: #909399;
}

.info-card {
  margin-bottom: 20px;
}

.section-title {
  font-weight: bold;
  font-size: 16px;
}

.product-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.product-item {
  display: flex;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #ebeef5;
}

.product-item:last-child {
  border-bottom: none;
}

.product-image {
  width: 80px;
  height: 80px;
  border-radius: 4px;
  flex-shrink: 0;
}

.image-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f5f7fa;
  color: #909399;
}

.product-info {
  flex: 1;
  margin-left: 16px;
}

.product-name {
  font-size: 14px;
  font-weight: bold;
  margin-bottom: 4px;
  color: #303133;
}

.product-price {
  font-size: 14px;
  color: #909399;
}

.product-subtotal {
  font-size: 16px;
  font-weight: bold;
  color: #f56c6c;
}

.total-section {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}

.total-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  font-size: 14px;
  color: #606266;
}

.final-total {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.price {
  font-size: 20px;
  color: #f56c6c;
}

.pet-info-card :deep(.el-divider__text) {
  font-weight: 600;
  color: #409eff;
}

.health-records {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.health-record-item:last-child {
  margin-bottom: 0;
}

.pet-descriptions {
  margin-bottom: 16px;
}

.address-info {
  padding: 8px 0;
}

.address-contact {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
  color: #606266;
}

.address-contact .el-icon {
  margin-right: 4px;
  color: #909399;
}

.address-contact .name {
  font-weight: bold;
  color: #303133;
}

.address-detail {
  display: flex;
  align-items: flex-start;
  color: #606266;
  font-size: 14px;
}

.address-detail .el-icon {
  margin-right: 4px;
  color: #909399;
  margin-top: 2px;
}

.timeline-content {
  padding: 4px 0;
}

.timeline-status {
  font-weight: bold;
  margin-bottom: 4px;
  color: #303133;
}

.timeline-desc {
  font-size: 14px;
  color: #909399;
}

.action-section {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px 0;
}

.qr-code-dialog {
  text-align: center;
}

.qr-code-container {
  display: flex;
  justify-content: center;
  margin: 20px 0;
  padding: 16px;
  background-color: #f5f7fa;
  border-radius: 8px;
}

.qr-instruction {
  margin-top: 16px;
  text-align: left;
}

.qr-instruction p {
  margin: 8px 0;
  font-size: 14px;
  line-height: 1.6;
}

.verification-code {
  margin-top: 20px;
}

.code-display {
  display: flex;
  justify-content: center;
  margin-top: 12px;
}

.code-display .el-tag {
  font-size: 18px;
  padding: 12px 24px;
  letter-spacing: 2px;
}

.prescription-image-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
  background-color: #f5f7fa;
  border-radius: 8px;
}

.prescription-image {
  max-width: 100%;
  max-height: 500px;
}

.auction-card,
.crowdfunding-card {
  border-left: 4px solid;
}

.auction-card {
  border-left-color: #e6a23c;
}

.crowdfunding-card {
  border-left-color: #409eff;
}

.auction-countdown {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 18px;
  font-weight: bold;
  color: #f56c6c;
  padding: 16px 0;
}

.countdown-label {
  color: #606266;
  font-size: 16px;
}

.countdown-value {
  font-family: 'Courier New', monospace;
  color: #f56c6c;
}

.auction-details,
.crowdfunding-details {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  padding: 16px 0;
}

.auction-item,
.crowdfunding-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.auction-item .label,
.crowdfunding-item .label {
  font-size: 14px;
  color: #909399;
}

.auction-item .value,
.crowdfunding-item .value {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.crowdfunding-progress {
  padding: 20px 0;
}

@media (max-width: 768px) {
  .order-detail {
    padding: 10px;
  }

  .action-section {
    flex-wrap: wrap;
  }

  .action-section .el-button {
    flex: 1;
    min-width: 120px;
  }
}
</style>
