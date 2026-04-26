<template>
  <PageContainer title="我的订单">
    <van-tabs v-model:active="activeTab" sticky>
      <van-tab title="商品订单">
        <van-pull-refresh v-model="productRefreshing" @refresh="fetchProductOrders">
          <div class="order-list" v-if="productOrders.length > 0">
            <van-card
              v-for="item in productOrders"
              :key="item.id"
              class="order-card"
              @click="goToDetail(item.id)"
            >
              <template #title>
                <div class="order-header">
                  <span class="order-no">订单号: {{ item.orderNo }}</span>
                  <van-tag :type="getProductStatusType(item.status)">
                    {{ getProductStatusText(item.status) }}
                  </van-tag>
                </div>
              </template>
              <template #desc>
                <div class="order-info">
                  <div class="info-row">
                    <van-image
                      v-if="item.productImage"
                      width="60"
                      height="60"
                      :src="item.productImage"
                      fit="cover"
                      class="product-image"
                    />
                    <div class="product-details">
                      <div class="product-name">{{ item.productName }}</div>
                      <div class="merchant-name" v-if="item.merchantName">
                        <van-icon name="shop-o" />{{ item.merchantName }}
                      </div>
                    </div>
                  </div>
                  <div class="info-row bottom-row">
                    <span class="order-time">{{ formatDateTime(item.orderTime) }}</span>
                    <span class="total-price">¥{{ item.totalPrice?.toFixed(2) }}</span>
                  </div>
                </div>
              </template>
            </van-card>
          </div>
          <van-empty v-else description="暂无商品订单" />
        </van-pull-refresh>
      </van-tab>

      <van-tab title="服务订单">
        <van-pull-refresh v-model="serviceRefreshing" @refresh="fetchServiceOrders">
          <div class="order-list" v-if="serviceOrders.length > 0">
            <van-card
              v-for="item in serviceOrders"
              :key="item.id"
              class="order-card"
              @click="goToAppointmentDetail(item.id)"
            >
              <template #title>
                <div class="order-header">
                  <span class="order-no">预约号: {{ item.id }}</span>
                  <van-tag :type="getServiceStatusType(item.status)">
                    {{ getServiceStatusText(item.status) }}
                  </van-tag>
                </div>
              </template>
              <template #desc>
                <div class="order-info">
                  <div class="info-row">
                    <div class="service-details">
                      <div class="service-name">{{ item.serviceName }}</div>
                      <div class="merchant-name">
                        <van-icon name="shop-o" />{{ item.merchantName }}
                      </div>
                    </div>
                  </div>
                  <div class="info-row bottom-row">
                    <span class="order-time">
                      <van-icon name="clock-o" />
                      {{ formatDateTime(item.appointmentTime) }}
                    </span>
                    <span class="total-price">¥{{ item.totalPrice?.toFixed(2) }}</span>
                  </div>
                </div>
              </template>
            </van-card>
          </div>
          <van-empty v-else description="暂无服务订单" />
        </van-pull-refresh>
      </van-tab>
    </van-tabs>
  </PageContainer>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import PageContainer from '@/components/PageContainer.vue'
import { getProductOrders, getUserAppointments } from '@/api/user'
import type { ProductOrder, Appointment } from '@/types'

const router = useRouter()

const activeTab = ref(0)
const productRefreshing = ref(false)
const serviceRefreshing = ref(false)

const productOrders = ref<ProductOrder[]>([])
const serviceOrders = ref<Appointment[]>([])

const fetchProductOrders = async () => {
  try {
    const result = await getProductOrders({ pageSize: 100 })
    productOrders.value = result.data || []
  } catch (error: any) {
    showToast(error.message || '获取订单列表失败')
  } finally {
    productRefreshing.value = false
  }
}

const fetchServiceOrders = async () => {
  try {
    const result = await getUserAppointments({ pageSize: 100 })
    serviceOrders.value = result.data || []
  } catch (error: any) {
    showToast(error.message || '获取预约列表失败')
  } finally {
    serviceRefreshing.value = false
  }
}

const getProductStatusType = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: 'warning',
    paid: 'primary',
    shipped: 'warning',
    completed: 'success',
    cancelled: 'default'
  }
  return statusMap[status] || 'default'
}

const getProductStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    pending: '待支付',
    paid: '已支付',
    shipped: '已发货',
    completed: '已完成',
    cancelled: '已取消'
  }
  return textMap[status] || status
}

const getServiceStatusType = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: 'warning',
    confirmed: 'primary',
    completed: 'success',
    cancelled: 'default'
  }
  return statusMap[status] || 'default'
}

const getServiceStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    pending: '待确认',
    confirmed: '已确认',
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

const goToDetail = (id: number) => {
  router.push(`/order/detail/${id}`)
}

const goToAppointmentDetail = (id: number) => {
  router.push(`/appointment/detail/${id}`)
}

onMounted(() => {
  fetchProductOrders()
  fetchServiceOrders()
})
</script>

<style scoped>
.order-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px;
}

.order-card {
  background: white;
  border-radius: 8px;
}

.order-card :deep(.van-card__title) {
  font-size: 14px;
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.order-no {
  font-size: 12px;
  color: #666;
}

.order-info {
  margin-top: 8px;
}

.info-row {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #666;
  font-size: 14px;
}

.product-details {
  flex: 1;
}

.product-name {
  font-size: 14px;
  font-weight: bold;
  color: #333;
  margin-bottom: 4px;
}

.service-details {
  flex: 1;
}

.service-name {
  font-size: 14px;
  font-weight: bold;
  color: #333;
  margin-bottom: 4px;
}

.merchant-name {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #999;
}

.product-image {
  border-radius: 4px;
}

.bottom-row {
  justify-content: space-between;
  margin-top: 8px;
}

.order-time {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #999;
}

.total-price {
  font-size: 16px;
  font-weight: bold;
  color: #ee0a24;
}
</style>
