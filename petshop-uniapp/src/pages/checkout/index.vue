<template>
  <view class="page">
    <van-cell-group inset title="收货地址">
      <van-cell
        v-if="selectedAddress"
        :title="selectedAddress.contactName"
        :label="`${selectedAddress.phone}\n${selectedAddress.province}${selectedAddress.city}${selectedAddress.district}${selectedAddress.detailAddress}`"
        is-link
        @click="goToAddressList"
      />
      <van-cell v-else title="选择收货地址" is-link @click="goToAddressList" />
    </van-cell-group>

    <van-cell-group inset title="商品清单">
      <view class="product-list">
        <view v-for="item in cartItems" :key="item.productId" class="product-item">
          <image class="product-image" :src="item.productImage || defaultImage" mode="aspectFill" />
          <view class="product-info">
            <text class="product-name">{{ item.productName }}</text>
            <view class="product-meta">
              <text class="product-price">¥{{ item.price }}</text>
              <text class="product-quantity">x{{ item.quantity }}</text>
            </view>
          </view>
        </view>
      </view>
    </van-cell-group>

    <van-cell-group inset>
      <van-field v-model="remark" label="备注" placeholder="选填，请输入备注" />
    </van-cell-group>

    <van-cell-group inset title="金额信息">
      <van-cell title="商品总额" :value="`¥${totalAmount}`" />
      <van-cell title="运费" value="¥0.00" />
      <van-cell title="应付金额" :value="`¥${totalAmount}`" value-class="total-price" />
    </van-cell-group>

    <view class="bottom-bar">
      <van-submit-bar :price="totalAmount * 100" button-text="提交订单" @submit="handleSubmit" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { getAddresses, createOrder } from '@/api/user'
import type { CartItem, Address } from '@/types'

const defaultImage = 'https://fastly.jsdelivr.net/npm/@vant/assets/apple-1.jpeg'

const cartItems = ref<CartItem[]>([])
const selectedAddress = ref<Address | null>(null)
const remark = ref('')

const totalAmount = computed(() => {
  return cartItems.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
})

const fetchDefaultAddress = async () => {
  try {
    const res = await getAddresses()
    selectedAddress.value = res?.find(a => a.isDefault) || res?.[0] || null
  } catch (error) {
    console.error('获取地址失败:', error)
  }
}

const goToAddressList = () => {
  uni.navigateTo({
    url: '/pages/address/list',
    events: {
      selectAddress: (address: Address) => {
        selectedAddress.value = address
      }
    }
  })
}

const handleSubmit = async () => {
  if (!selectedAddress.value?.id) {
    uni.showToast({ title: '请选择收货地址', icon: 'none' })
    return
  }

  try {
    const res = await createOrder({
      items: cartItems.value.map(item => ({
        productId: item.productId,
        quantity: item.quantity
      })),
      addressId: selectedAddress.value.id,
      remark: remark.value
    })

    uni.showToast({ title: '订单创建成功', icon: 'success' })
    setTimeout(() => {
      uni.redirectTo({ url: `/pages/pay/index?orderId=${res.orderId}` })
    }, 1000)
  } catch (error) {
    console.error('创建订单失败:', error)
    uni.showToast({ title: '创建订单失败', icon: 'none' })
  }
}

onMounted(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const itemsStr = (currentPage as any).options?.items

  if (itemsStr) {
    try {
      cartItems.value = JSON.parse(decodeURIComponent(itemsStr))
    } catch (e) {
      console.error('解析商品信息失败:', e)
    }
  }

  fetchDefaultAddress()
})
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  background-color: #f7f8fa;
  padding-bottom: 60px;
}

.product-list {
  padding: 10px 15px;
}

.product-item {
  display: flex;
  margin-bottom: 10px;
}

.product-image {
  width: 60px;
  height: 60px;
  border-radius: 4px;
  margin-right: 10px;
}

.product-info {
  flex: 1;
}

.product-name {
  font-size: 14px;
  color: #333;
}

.product-meta {
  display: flex;
  justify-content: space-between;
  margin-top: 8px;
}

.product-price {
  font-size: 14px;
  color: #ee0a24;
}

.product-quantity {
  font-size: 12px;
  color: #969799;
}

.total-price {
  color: #ee0a24;
  font-weight: 500;
}

.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
}
</style>
