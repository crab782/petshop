<template>
  <PageContainer title="确认订单">
    <div class="confirm-container" v-if="orderItems.length > 0">
      <div class="address-section" @click="showAddressPicker = true">
        <div v-if="selectedAddress" class="address-info">
          <div class="address-header">
            <span class="address-name">{{ selectedAddress.contactName }}</span>
            <span class="address-phone">{{ selectedAddress.phone }}</span>
          </div>
          <div class="address-detail">
            {{ selectedAddress.province }} {{ selectedAddress.city }} {{ selectedAddress.district }} {{ selectedAddress.detailAddress }}
          </div>
        </div>
        <div v-else class="no-address">
          <van-icon name="plus" />
          <span>添加收货地址</span>
        </div>
        <van-icon name="arrow" class="arrow-icon" />
      </div>

      <van-cell-group inset class="info-section">
        <div class="section-title">商品信息</div>
        <van-card
          v-for="item in orderItems"
          :key="item.productId"
          class="order-card"
          :price="item.price.toFixed(2)"
          :title="item.productName"
          :thumb="item.productImage || 'https://via.placeholder.com/100'"
        >
          <template #num>
            <span class="quantity">x {{ item.quantity }}</span>
          </template>
          <template #footer>
            <div class="item-subtotal">
              小计: ¥{{ (item.price * item.quantity).toFixed(2) }}
            </div>
          </template>
        </van-card>
      </van-cell-group>

      <van-cell-group inset class="info-section">
        <van-field
          v-model="remark"
          rows="2"
          autosize
          label="订单备注"
          type="textarea"
          maxlength="200"
          placeholder="如有特殊要求请备注"
          show-word-limit
        />
      </van-cell-group>

      <van-cell-group inset class="info-section">
        <van-cell title="商品总额" :value="'¥' + productTotal.toFixed(2)" />
        <van-cell title="运费" :value="freight > 0 ? '¥' + freight.toFixed(2) : '免运费'" />
        <van-cell title="订单总额" value-class="total-price">
          ¥{{ totalPrice.toFixed(2) }}
        </van-cell>
      </van-cell-group>

      <div class="submit-bar">
        <div class="submit-info">
          <span class="submit-label">合计:</span>
          <span class="submit-price">¥{{ totalPrice.toFixed(2) }}</span>
        </div>
        <van-button
          type="primary"
          round
          :loading="loading"
          :disabled="!selectedAddress"
          @click="handleSubmit"
        >
          提交订单
        </van-button>
      </div>

      <van-popup
        v-model:show="showAddressPicker"
        position="bottom"
        round
        :style="{ height: '60%' }"
      >
        <van-nav-bar
          title="选择收货地址"
          left-text="返回"
          right-text="新增"
          @click-left="showAddressPicker = false"
          @click-right="goToAddAddress"
        />
        <van-address-list
          :model-value="selectedAddressId"
          :list="addressList"
          default-tag-text="默认"
          @select="handleAddressSelect"
        />
      </van-popup>
    </div>

    <van-empty v-else description="订单信息不存在" />

    <van-dialog
      v-model:show="showPayDialog"
      title="选择支付方式"
      show-cancel-button
      @confirm="goToPay"
      @cancel="goToOrderList"
    >
      <van-radio-group v-model="payMethod">
        <van-cell-group inset>
          <van-cell clickable @click="payMethod = 'wechat'">
            <template #title>
              <div class="pay-option">
                <van-icon name="wechat" size="24" color="#07c160" />
                <span>微信支付</span>
              </div>
            </template>
            <template #right-icon>
              <van-radio name="wechat" />
            </template>
          </van-cell>
          <van-cell clickable @click="payMethod = 'alipay'">
            <template #title>
              <div class="pay-option">
                <van-icon name="alipay" size="24" color="#1677ff" />
                <span>支付宝</span>
              </div>
            </template>
            <template #right-icon>
              <van-radio name="alipay" />
            </template>
          </van-cell>
        </van-cell-group>
      </van-radio-group>
    </van-dialog>
  </PageContainer>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { showToast } from 'vant'
import PageContainer from '@/components/PageContainer.vue'
import { getAddresses, createOrder, previewOrder, payOrder } from '@/api/user'
import type { Address, CartItem, OrderPreview } from '@/types'

const router = useRouter()
const route = useRoute()

const orderItems = ref<CartItem[]>([])
const addressList = ref<Address[]>([])
const selectedAddressId = ref<number | null>(null)
const selectedAddress = ref<Address | null>(null)
const remark = ref('')
const loading = ref(false)
const showAddressPicker = ref(false)
const showPayDialog = ref(false)
const payMethod = ref('wechat')

interface OrderItemInput {
  productId: number
  productName: string
  productImage?: string
  price: number
  quantity: number
  merchantId: number
  merchantName: string
}

const productTotal = computed(() => {
  return orderItems.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
})

const freight = computed(() => {
  return productTotal.value >= 99 ? 0 : 10
})

const totalPrice = computed(() => {
  return productTotal.value + freight.value
})

const fetchAddresses = async () => {
  try {
    const data = await getAddresses()
    addressList.value = data || []
    const defaultAddr = addressList.value.find((addr) => addr.isDefault)
    if (defaultAddr) {
      selectedAddress.value = defaultAddr
      selectedAddressId.value = defaultAddr.id || null
    } else if (addressList.value.length > 0) {
      selectedAddress.value = addressList.value[0]
      selectedAddressId.value = addressList.value[0].id || null
    }
  } catch (error: any) {
    showToast(error.message || '获取地址失败')
  }
}

const fetchOrderItems = async () => {
  const itemsParam = route.query.items as string
  if (itemsParam) {
    try {
      orderItems.value = JSON.parse(itemsParam)
    } catch {
      showToast('订单信息解析失败')
    }
  }
}

const handleAddressSelect = (address: Address) => {
  selectedAddress.value = address
  selectedAddressId.value = address.id || null
  showAddressPicker.value = false
}

const handleSubmit = async () => {
  if (!selectedAddress.value) {
    showToast('请选择收货地址')
    return
  }

  if (orderItems.value.length === 0) {
    showToast('订单信息不存在')
    return
  }

  loading.value = true
  try {
    const item = orderItems.value[0]
    await createOrder({
      productId: item.productId,
      addressId: selectedAddress.value.id!,
      quantity: item.quantity
    })
    showToast('订单创建成功')
    showPayDialog.value = true
  } catch (error: any) {
    showToast(error.message || '创建订单失败')
  } finally {
    loading.value = false
  }
}

const goToPay = async () => {
  showToast('支付功能开发中')
  router.replace('/order/list')
}

const goToOrderList = () => {
  router.replace('/order/list')
}

const goToAddAddress = () => {
  showAddressPicker.value = false
  router.push('/profile/addresses')
}

onMounted(() => {
  fetchOrderItems()
  fetchAddresses()
})
</script>

<style scoped>
.confirm-container {
  padding: 12px;
  padding-bottom: 100px;
}

.address-section {
  display: flex;
  align-items: center;
  background: white;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 12px;
}

.address-info {
  flex: 1;
}

.address-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.address-name {
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

.address-phone {
  font-size: 14px;
  color: #666;
}

.address-detail {
  font-size: 14px;
  color: #999;
  line-height: 1.4;
}

.no-address {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  color: #999;
  font-size: 14px;
}

.arrow-icon {
  color: #999;
  font-size: 16px;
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

.order-card {
  background: white;
  margin-bottom: 8px;
}

.order-card :deep(.van-card__title) {
  font-size: 14px;
  font-weight: bold;
  color: #333;
}

.order-card :deep(.van-card__price) {
  color: #ee0a24;
  font-weight: bold;
}

.quantity {
  font-size: 14px;
  color: #666;
}

.item-subtotal {
  text-align: right;
  font-size: 14px;
  color: #ee0a24;
  font-weight: bold;
  margin-top: 8px;
}

.total-price {
  color: #ee0a24;
  font-weight: bold;
  font-size: 16px;
}

.submit-bar {
  position: fixed;
  bottom: 60px;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: white;
  padding: 12px 16px;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
}

.submit-info {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.submit-label {
  font-size: 14px;
  color: #666;
}

.submit-price {
  font-size: 20px;
  font-weight: bold;
  color: #ee0a24;
}

.pay-option {
  display: flex;
  align-items: center;
  gap: 12px;
}
</style>
