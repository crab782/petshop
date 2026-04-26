<template>
  <PageContainer title="订单详情">
    <div class="detail-container" v-if="orderDetail">
      <van-cell-group inset class="info-section">
        <van-cell title="订单编号" :value="orderDetail.orderNo" />
        <van-cell title="下单时间" :value="formatDateTime(orderDetail.createTime)" />
        <van-cell title="订单状态">
          <template #value>
            <van-tag :type="getStatusType(orderDetail.status)">
              {{ getStatusText(orderDetail.status) }}
            </van-tag>
          </template>
        </van-cell>
        <van-cell title="订单总额" value-class="price-value">
          ¥{{ orderDetail.totalPrice?.toFixed(2) }}
        </van-cell>
      </van-cell-group>

      <van-cell-group inset class="info-section" v-if="orderDetail.address">
        <van-cell title="收货信息">
          <template #label>
            <div class="address-info">
              <div class="address-name">{{ orderDetail.address.name }}</div>
              <div class="address-phone">{{ orderDetail.address.phone }}</div>
              <div class="address-detail">{{ orderDetail.address.address }}</div>
            </div>
          </template>
        </van-cell>
      </van-cell-group>

      <van-cell-group inset class="info-section">
        <div class="section-title">商品信息</div>
        <van-cell
          v-for="item in orderDetail.items"
          :key="item.id"
          class="product-cell"
        >
          <template #title>
            <div class="product-item">
              <van-image
                v-if="item.productImage"
                width="50"
                height="50"
                :src="item.productImage"
                fit="cover"
                class="product-image"
              />
              <div class="product-info">
                <div class="product-name">{{ item.productName }}</div>
                <div class="product-price">¥{{ item.price?.toFixed(2) }} x {{ item.quantity }}</div>
              </div>
            </div>
          </template>
          <template #value>
            <div class="subtotal">¥{{ item.subtotal?.toFixed(2) }}</div>
          </template>
        </van-cell>
      </van-cell-group>

      <van-cell-group inset class="info-section" v-if="orderDetail.timeline && orderDetail.timeline.length > 0">
        <div class="section-title">订单跟踪</div>
        <van-timeline class="order-timeline">
          <van-timeline-item
            v-for="(step, index) in orderDetail.timeline"
            :key="index"
            :color="index === 0 ? '#1989fa' : '#999'"
          >
            <div class="timeline-content">
              <div class="timeline-desc">{{ step.description }}</div>
              <div class="timeline-time">{{ formatDateTime(step.time) }}</div>
            </div>
          </van-timeline-item>
        </van-timeline>
      </van-cell-group>

      <div class="action-bar" v-if="orderDetail.status">
        <van-button
          v-if="orderDetail.status === 'pending'"
          type="default"
          round
          @click="handleCancel"
        >
          取消订单
        </van-button>
        <van-button
          v-if="orderDetail.status === 'paid'"
          type="warning"
          round
          @click="handleRefund"
        >
          退款
        </van-button>
        <van-button
          v-if="orderDetail.status === 'shipped'"
          type="primary"
          round
          @click="handleConfirmReceive"
        >
          确认收货
        </van-button>
        <van-button
          v-if="orderDetail.status === 'completed'"
          type="danger"
          round
          @click="handleDelete"
        >
          删除订单
        </van-button>
      </div>
    </div>

    <van-empty v-else description="加载中..." />

    <van-dialog
      v-model:show="showCancelDialog"
      title="取消订单"
      show-cancel-button
      confirm-button-color="#ee0a24"
      @confirm="confirmCancel"
    >
      <div class="dialog-content">
        <van-field
          v-model="cancelReason"
          type="textarea"
          placeholder="请输入取消原因"
          rows="3"
        />
      </div>
    </van-dialog>

    <van-dialog
      v-model:show="showRefundDialog"
      title="申请退款"
      show-cancel-button
      confirm-button-color="#1989fa"
      @confirm="confirmRefund"
    >
      <div class="dialog-content">
        <van-field
          v-model="refundReason"
          type="textarea"
          placeholder="请输入退款原因"
          rows="3"
        />
      </div>
    </van-dialog>
  </PageContainer>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { showToast, showConfirmDialog } from 'vant'
import PageContainer from '@/components/PageContainer.vue'
import { getOrderById, cancelOrder, refundOrder, confirmReceiveOrder, deleteOrder } from '@/api/user'
import type { OrderDetail } from '@/types'

const router = useRouter()
const route = useRoute()

const orderId = computed(() => Number(route.params.id))

const orderDetail = ref<OrderDetail | null>(null)
const showCancelDialog = ref(false)
const showRefundDialog = ref(false)
const cancelReason = ref('')
const refundReason = ref('')

const fetchOrderDetail = async () => {
  try {
    const data = await getOrderById(orderId.value)
    orderDetail.value = data
  } catch (error: any) {
    showToast(error.message || '获取订单详情失败')
  }
}

const getStatusType = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: 'warning',
    paid: 'primary',
    shipped: 'warning',
    completed: 'success',
    cancelled: 'default'
  }
  return statusMap[status] || 'default'
}

const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    pending: '待支付',
    paid: '已支付',
    shipped: '已发货',
    completed: '已完成',
    cancelled: '已取消'
  }
  return textMap[status] || status
}

const formatDateTime = (dateStr: string) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${year}-${month}-${day} ${hours}:${minutes}`
}

const handleCancel = () => {
  showCancelDialog.value = true
}

const confirmCancel = async () => {
  try {
    await cancelOrder(orderId.value)
    showToast('订单已取消')
    fetchOrderDetail()
  } catch (error: any) {
    showToast(error.message || '取消失败')
  }
}

const handleRefund = () => {
  showRefundDialog.value = true
}

const confirmRefund = async () => {
  try {
    await refundOrder(orderId.value, refundReason.value || '用户申请退款')
    showToast('退款申请已提交')
    fetchOrderDetail()
  } catch (error: any) {
    showToast(error.message || '退款申请失败')
  }
}

const handleConfirmReceive = () => {
  showConfirmDialog({
    title: '确认收货',
    message: '确定已收到商品吗？',
    confirmButtonColor: '#1989fa'
  }).then(async () => {
    try {
      await confirmReceiveOrder(orderId.value)
      showToast('已确认收货')
      fetchOrderDetail()
    } catch (error: any) {
      showToast(error.message || '确认收货失败')
    }
  }).catch(() => {})
}

const handleDelete = () => {
  showConfirmDialog({
    title: '删除订单',
    message: '确定要删除这个订单吗？',
    confirmButtonColor: '#ee0a24'
  }).then(async () => {
    try {
      await deleteOrder(orderId.value)
      showToast('订单已删除')
      router.back()
    } catch (error: any) {
      showToast(error.message || '删除失败')
    }
  }).catch(() => {})
}

onMounted(() => {
  fetchOrderDetail()
})
</script>

<style scoped>
.detail-container {
  padding: 12px;
  padding-bottom: 100px;
}

.info-section {
  margin-bottom: 12px;
  border-radius: 8px;
  overflow: hidden;
}

.section-title {
  font-size: 14px;
  font-weight: bold;
  color: #333;
  padding: 12px 16px 8px;
}

.address-info {
  margin-top: 4px;
}

.address-name {
  font-size: 14px;
  font-weight: bold;
  color: #333;
}

.address-phone {
  font-size: 14px;
  color: #666;
  margin-top: 4px;
}

.address-detail {
  font-size: 14px;
  color: #999;
  margin-top: 4px;
}

.price-value {
  color: #ee0a24;
  font-weight: bold;
}

.product-cell {
  padding: 12px 16px;
}

.product-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.product-image {
  border-radius: 4px;
}

.product-info {
  flex: 1;
}

.product-name {
  font-size: 14px;
  color: #333;
  margin-bottom: 4px;
}

.product-price {
  font-size: 12px;
  color: #999;
}

.subtotal {
  font-size: 14px;
  font-weight: bold;
  color: #ee0a24;
}

.order-timeline {
  padding: 16px;
}

.timeline-content {
  text-align: left;
}

.timeline-desc {
  font-size: 14px;
  color: #333;
}

.timeline-time {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}

.action-bar {
  position: fixed;
  bottom: 60px;
  left: 16px;
  right: 16px;
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  background: white;
  padding: 12px 0;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
  border-radius: 8px;
}

.dialog-content {
  padding: 16px;
}
</style>
