<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Warning, Van, Shop, Location, File, Picture } from '@element-plus/icons-vue'
import { getAddresses, createOrder, type Address } from '@/api/user'
import ProductTypeTag from '@/components/ProductTypeTag.vue'
import DeliveryMethodSelector from '@/components/DeliveryMethodSelector.vue'
import RecommendProductsDialog from '@/components/RecommendProductsDialog.vue'

interface CartItem {
  productId: number
  productName: string
  productImage?: string
  price: number
  quantity: number
  merchantId: number
  merchantName: string
  productType?: 'live_pet' | 'pet_supplies'
  petBreed?: string
  petGender?: 'male' | 'female'
  category?: string
  expiryDate?: string
  isNearExpiry?: boolean
  prescriptionRequired?: boolean
  prescriptionUploaded?: boolean
  prescriptionImage?: string
  purchaseLimit?: number
  restrictedRegions?: string
  customFields?: string
  customInfo?: string
  customInfoFilled?: boolean
  coldChain?: boolean
  largeSize?: boolean
}

interface RecommendProduct {
  id: number
  name: string
  price: number
  image?: string
  productType?: 'live_pet' | 'pet_supplies'
  category?: string
  sales?: number
}

interface DeliveryGroup {
  method: string
  items: CartItem[]
  subtotal: number
  deliveryFee: number
}

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const submitting = ref(false)
const addresses = ref<Address[]>([])
const selectedAddressId = ref<number | null>(null)
const remark = ref('')
const selectedPaymentMethod = ref('wechat')

const cartItems = ref<CartItem[]>([])

const pickupLocation = ref({
  name: '宠物乐园旗舰店',
  address: '北京市朝阳区宠物街 123 号',
  phone: '010-12345678',
  workingHours: '周一至周日 9:00-21:00'
})

const paymentMethods = [
  { value: 'wechat', label: '微信支付', icon: '💳' },
  { value: 'alipay', label: '支付宝', icon: '💵' },
  { value: 'bank', label: '银行卡', icon: '🏦' }
]

const showRecommendDialog = ref(false)
const recommendProducts = ref<RecommendProduct[]>([])
const hasShownRecommend = ref(false)

const hasLivePetInCart = computed(() => {
  return cartItems.value.some(item => item.productType === 'live_pet')
})

const hasLivePets = computed(() => {
  return cartItems.value.some(item => item.productType === 'live_pet')
})

const hasMixedCart = computed(() => {
  const hasPets = cartItems.value.some(item => item.productType === 'live_pet')
  const hasSupplies = cartItems.value.some(item => item.productType === 'pet_supplies')
  return hasPets && hasSupplies
})

const deliveryGroups = computed<DeliveryGroup[]>(() => {
  if (!hasMixedCart.value) {
    const method = hasLivePets.value ? 'pet_specific_logistics' : 'logistics'
    return [{
      method,
      items: cartItems.value,
      subtotal: productTotal.value,
      deliveryFee: shippingFee.value
    }]
  }

  const livePetItems = cartItems.value.filter(item => item.productType === 'live_pet')
  const petSuppliesItems = cartItems.value.filter(item => item.productType === 'pet_supplies')
  const groups: DeliveryGroup[] = []

  if (livePetItems.length > 0) {
    const livePetSubtotal = livePetItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
    groups.push({
      method: 'pet_specific_logistics',
      items: livePetItems,
      subtotal: livePetSubtotal,
      deliveryFee: livePetSubtotal > 0 ? 15 : 0
    })
  }

  if (petSuppliesItems.length > 0) {
    const petSuppliesSubtotal = petSuppliesItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
    groups.push({
      method: 'logistics',
      items: petSuppliesItems,
      subtotal: petSuppliesSubtotal,
      deliveryFee: petSuppliesSubtotal > 0 ? 10 : 0
    })
  }

  return groups
})

const productTotal = computed(() => {
  return cartItems.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
})

const shippingFee = computed(() => {
  if (hasMixedCart.value) {
    return deliveryGroups.value.reduce((sum, group) => sum + group.deliveryFee, 0)
  }
  return hasLivePets.value ? 15 : (productTotal.value > 0 ? 10 : 0)
})

const orderTotal = computed(() => {
  return productTotal.value + shippingFee.value
})

const selectedDeliveryMethod = ref('')

const initDeliveryMethod = () => {
  if (hasLivePets.value && !hasMixedCart.value) {
    selectedDeliveryMethod.value = 'pet_specific_logistics'
  } else if (!hasLivePets.value) {
    selectedDeliveryMethod.value = 'logistics'
  } else {
    selectedDeliveryMethod.value = ''
  }
}

const checkAndShowRecommend = () => {
  if (hasShownRecommend.value) return
  
  if (hasLivePetInCart.value) {
    recommendProducts.value = [
      {
        id: 1,
        name: '接猫必备包 - 基础款',
        price: 199.00,
        image: 'https://placeholder.com/80x80',
        productType: 'pet_supplies',
        category: '用品',
        sales: 1200
      },
      {
        id: 2,
        name: '宠物航空箱',
        price: 158.00,
        image: 'https://placeholder.com/80x80',
        productType: 'pet_supplies',
        category: '用品',
        sales: 856
      },
      {
        id: 3,
        name: '宠物专用消毒液',
        price: 45.00,
        image: 'https://placeholder.com/80x80',
        productType: 'pet_supplies',
        category: '用品',
        sales: 2300
      }
    ]
    showRecommendDialog.value = true
    hasShownRecommend.value = true
  }
}

const handleRecommendAddToCart = (productId: number) => {
  console.log('添加推荐商品到购物车:', productId)
}

const handleRecommendClose = () => {
  showRecommendDialog.value = false
}

const getDeliveryMethodName = (method: string) => {
  const map: Record<string, string> = {
    logistics: '标准快递配送',
    pet_specific_logistics: '专用物流配送',
    pickup: '线下自提'
  }
  return map[method] || method
}

const checkRegionRestriction = (item: CartItem, address?: Address): boolean => {
  if (!item.restrictedRegions || !address) return false
  
  const regionStr = `${address.province}${address.city}${address.district}`
  return item.restrictedRegions.split(',').some(region => regionStr.includes(region.trim()))
}

const fetchAddresses = async () => {
  loading.value = true
  try {
    const data = await getAddresses()
    addresses.value = data || []
    if (addresses.value.length > 0 && !selectedAddressId.value) {
      const defaultAddr = addresses.value.find(a => a.isDefault)
      selectedAddressId.value = defaultAddr ? defaultAddr.id! : addresses.value[0].id!
    }
  } catch {
    ElMessage.error('获取收货地址失败')
  } finally {
    loading.value = false
  }
}

const formatAddress = (addr: Address) => {
  return `${addr.province}${addr.city}${addr.district}${addr.detailAddress}`
}

const handleAddAddress = () => {
  router.push('/user/addresses')
}

const getDeliveryMethodName = (method: string) => {
  const map: Record<string, string> = {
    logistics: '标准快递配送',
    pet_specific_logistics: '专用物流配送',
    pickup: '线下自提'
  }
  return map[method] || method
}

const handleSubmitOrder = async () => {
  if (!selectedAddressId.value && !deliveryGroups.value.some(g => g.method === 'pickup')) {
    ElMessage.warning('请选择收货地址')
    return
  }
  if (cartItems.value.length === 0) {
    ElMessage.warning('购物车为空')
    return
  }
  submitting.value = true
  try {
    let firstOrderId: number | null = null
    for (const item of cartItems.value) {
      const result = await createOrder({
        productId: item.productId,
        addressId: selectedAddressId.value!,
        quantity: item.quantity
      })
      if (!firstOrderId) {
        firstOrderId = result?.id ?? result
      }
    }
    if (firstOrderId) {
      router.push({
        path: '/user/pay',
        query: {
          orderId: firstOrderId.toString(),
          paymentMethod: selectedPaymentMethod.value
        }
      })
    } else {
      ElMessage.error('订单提交失败')
    }
  } catch {
    ElMessage.error('订单提交失败')
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  fetchAddresses()
  const itemsData = route.query.items
  if (itemsData) {
    try {
      cartItems.value = JSON.parse(itemsData as string)
    } catch {
      cartItems.value = []
    }
  } else {
    const productData = route.query.product
    const quantity = parseInt(route.query.quantity as string) || 1
    if (productData) {
      try {
        const product = JSON.parse(productData as string)
        cartItems.value = [{
          productId: product.productId || product.id,
          productName: product.productName || product.name,
          productImage: product.productImage || product.image,
          price: product.price,
          quantity,
          merchantId: product.merchantId,
          merchantName: product.merchantName,
          productType: product.productType,
          petBreed: product.petBreed,
          petGender: product.petGender,
          category: product.category,
          expiryDate: product.expiryDate,
          isNearExpiry: product.isNearExpiry,
          prescriptionRequired: product.prescriptionRequired,
          prescriptionUploaded: product.prescriptionUploaded,
          prescriptionImage: product.prescriptionImage,
          purchaseLimit: product.purchaseLimit,
          restrictedRegions: product.restrictedRegions,
          customFields: product.customFields,
          customInfo: product.customInfo,
          customInfoFilled: product.customInfoFilled,
          coldChain: product.coldChain,
          largeSize: product.largeSize
        }]
      } catch {
        cartItems.value = []
      }
    }
  }
  initDeliveryMethod()
  
  setTimeout(() => {
    checkAndShowRecommend()
  }, 1000)
})
</script>

<template>
  <div class="checkout-page">
    <el-card>
      <template #header>
        <h2>确认订单</h2>
      </template>

      <div v-loading="loading">
        <!-- 活体宠物警告 -->
        <el-alert
          v-if="hasLivePets"
          title="注意：活体宠物商品仅支持专用物流配送或线下自提"
          type="warning"
          :closable="false"
          show-icon
          class="live-pet-warning"
        />

        <!-- 配送方式选择 -->
        <el-card shadow="never" class="delivery-section">
          <template #header>
            <span class="section-title">配送方式</span>
          </template>

          <!-- 混合购物车：按配送方式分组显示 -->
          <template v-if="hasMixedCart">
            <div v-for="group in deliveryGroups" :key="group.method" class="delivery-group">
              <div class="group-header">
                <span class="group-title">{{ getDeliveryMethodName(group.method) }}</span>
                <span class="group-items-count">({{ group.items.length }}件商品)</span>
              </div>
              <div v-for="item in group.items" :key="item.productId" class="group-item">
                <el-image
                  :src="item.productImage || 'https://placeholder.com/60x60'"
                  fit="cover"
                  class="small-product-image"
                />
                <div class="group-item-info">
                  <div class="product-name-row">
                    <span class="product-name-small">{{ item.productName }}</span>
                    <ProductTypeTag :type="item.productType || 'pet_supplies'" />
                  </div>
                  <span class="product-quantity-small">x{{ item.quantity }}</span>
                </div>
              </div>
              <div class="group-subtotal">
                <span>小计: ¥{{ group.subtotal.toFixed(2) }}</span>
                <span v-if="group.deliveryFee > 0" class="delivery-fee">
                  运费: ¥{{ group.deliveryFee.toFixed(2) }}
                </span>
              </div>
            </div>
          </template>

          <!-- 非混合购物车：统一选择配送方式 -->
          <template v-else>
            <DeliveryMethodSelector
              v-if="hasLivePets"
              v-model="selectedDeliveryMethod"
              product-type="live_pet"
            />
            <DeliveryMethodSelector
              v-else
              v-model="selectedDeliveryMethod"
              product-type="pet_supplies"
            />
          </template>
        </el-card>

        <!-- 收货地址 -->
        <el-card v-if="selectedDeliveryMethod !== 'pickup'" shadow="never" class="address-section">
          <template #header>
            <div class="section-title">
              <span>收货地址</span>
              <el-button type="primary" link @click="handleAddAddress">添加新地址</el-button>
            </div>
          </template>
          <el-radio-group v-model="selectedAddressId" class="address-list">
            <el-radio
              v-for="addr in addresses"
              :key="addr.id"
              :value="addr.id"
              class="address-item"
            >
              <div class="address-info">
                <span class="address-name">{{ addr.contactName }}</span>
                <span class="address-phone">{{ addr.phone }}</span>
                <span class="address-detail">{{ formatAddress(addr) }}</span>
              </div>
            </el-radio>
          </el-radio-group>
          <el-empty v-if="addresses.length === 0" description="暂无收货地址，请添加" />
        </el-card>

        <!-- 自提点信息 -->
        <el-card v-if="selectedDeliveryMethod === 'pickup' || (hasMixedCart && deliveryGroups.some(g => g.method === 'pickup'))" shadow="never" class="pickup-section">
          <template #header>
            <div class="section-title">
              <el-icon><Location /></el-icon>
              <span>自提点信息</span>
            </div>
          </template>
          <div class="pickup-info">
            <div class="pickup-name">{{ pickupLocation.name }}</div>
            <div class="pickup-detail">
              <el-icon><Location /></el-icon>
              <span>{{ pickupLocation.address }}</span>
            </div>
            <div class="pickup-contact">
              <span>联系电话: {{ pickupLocation.phone }}</span>
              <span>营业时间: {{ pickupLocation.workingHours }}</span>
            </div>
          </div>
        </el-card>

        <!-- 支付方式 -->
        <el-card shadow="never" class="payment-section">
          <template #header>
            <span class="section-title">支付方式</span>
          </template>
          <el-radio-group v-model="selectedPaymentMethod" class="payment-list">
            <el-radio
              v-for="method in paymentMethods"
              :key="method.value"
              :value="method.value"
              class="payment-item"
            >
              <div class="payment-info">
                <span class="payment-icon">{{ method.icon }}</span>
                <span class="payment-label">{{ method.label }}</span>
              </div>
            </el-radio>
          </el-radio-group>
        </el-card>

        <!-- 商品清单 -->
        <el-card shadow="never" class="product-section">
          <template #header>
            <span class="section-title">商品清单</span>
          </template>
          <div v-for="item in cartItems" :key="item.productId" class="product-item">
            <el-image
              :src="item.productImage || 'https://placeholder.com/80x80'"
              fit="cover"
              class="product-image"
            />
            <div class="product-detail">
              <div class="product-name-row">
                <h4 class="product-name">{{ item.productName }}</h4>
                <ProductTypeTag :type="item.productType || 'pet_supplies'" />
              </div>
              <p class="product-desc">{{ item.merchantName }}</p>
              <div v-if="item.productType === 'live_pet'" class="pet-info">
                <span v-if="item.petBreed" class="pet-breed">品种: {{ item.petBreed }}</span>
                <span v-if="item.petGender" class="pet-gender">
                  性别: {{ item.petGender === 'male' ? '公' : '母' }}
                </span>
              </div>
            </div>
            <div class="product-quantity">x{{ item.quantity }}</div>
            <div class="product-price">
              <span class="unit-price">¥{{ item.price }}</span>
              <span class="subtotal">小计: ¥{{ (item.price * item.quantity).toFixed(2) }}</span>
            </div>
          </div>
          <el-empty v-if="cartItems.length === 0" description="购物车为空" />
        </el-card>

        <!-- 费用明细 -->
        <el-card shadow="never" class="fee-section">
          <template #header>
            <span class="section-title">费用明细</span>
          </template>
          <div class="fee-detail">
            <div class="fee-row">
              <span>商品总价</span>
              <span>¥{{ productTotal.toFixed(2) }}</span>
            </div>

            <!-- 混合购物车显示分组运费 -->
            <template v-if="hasMixedCart">
              <div v-for="group in deliveryGroups" :key="group.method" class="delivery-fee-row">
                <span>{{ getDeliveryMethodName(group.method) }}运费</span>
                <span>¥{{ group.deliveryFee.toFixed(2) }}</span>
              </div>
            </template>

            <!-- 非混合购物车显示统一运费 -->
            <div v-else class="fee-row">
              <span>运费</span>
              <span>¥{{ shippingFee.toFixed(2) }}</span>
            </div>

            <el-divider />
            <div class="fee-row total-row">
              <span>总计</span>
              <span class="total-price">¥{{ orderTotal.toFixed(2) }}</span>
            </div>
          </div>

          <!-- 商品类型明细 -->
          <div v-if="hasMixedCart" class="type-breakdown">
            <el-divider content-position="left">商品类型明细</el-divider>
            <div class="type-row">
              <div class="type-label">
                <ProductTypeTag type="live_pet" />
                <span>活体宠物</span>
              </div>
              <span class="type-amount">
                ¥{{ deliveryGroups.find(g => g.method === 'pet_specific_logistics')?.subtotal.toFixed(2) || '0.00' }}
              </span>
            </div>
            <div class="type-row">
              <div class="type-label">
                <ProductTypeTag type="pet_supplies" />
                <span>宠物周边</span>
              </div>
              <span class="type-amount">
                ¥{{ deliveryGroups.find(g => g.method === 'logistics')?.subtotal.toFixed(2) || '0.00' }}
              </span>
            </div>
          </div>
        </el-card>

        <!-- 备注 -->
        <el-card shadow="never" class="remark-section">
          <template #header>
            <span class="section-title">备注</span>
          </template>
          <el-input
            v-model="remark"
            type="textarea"
            :rows="3"
            placeholder="请输入订单备注（可选）"
            maxlength="200"
            show-word-limit
          />
        </el-card>

        <!-- 提交区域 -->
        <div class="submit-section">
          <div class="submit-info">
            <span>共 {{ cartItems.length }} 件商品，合计：</span>
            <span class="submit-total">¥{{ orderTotal.toFixed(2) }}</span>
          </div>
          <el-button
            type="primary"
            size="large"
            :loading="submitting"
            :disabled="!selectedAddressId && selectedDeliveryMethod !== 'pickup' || cartItems.length === 0"
            @click="handleSubmitOrder"
          >
            提交订单
          </el-button>
        </div>
      </div>
    </el-card>
    
    <RecommendProductsDialog
      v-model="showRecommendDialog"
      :recommend-products="recommendProducts"
      title="接猫必备推荐"
      @add-to-cart="handleRecommendAddToCart"
      @close="handleRecommendClose"
    />
  </div>
</template>

<style scoped>
.checkout-page {
  max-width: 900px;
  margin: 0 auto;
  padding: 20px;
}

.checkout-page h2 {
  margin: 0;
  font-size: 18px;
  font-weight: bold;
}

.live-pet-warning {
  margin-bottom: 20px;
}

.delivery-section,
.address-section,
.product-section,
.fee-section,
.remark-section,
.payment-section,
.pickup-section {
  margin-bottom: 20px;
}

.delivery-group {
  margin-bottom: 20px;
  padding: 16px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  background-color: #fafafa;
}

.group-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px dashed #dcdfe6;
}

.group-title {
  font-size: 14px;
  font-weight: bold;
  color: #303133;
}

.group-items-count {
  font-size: 12px;
  color: #909399;
}

.group-item {
  display: flex;
  align-items: center;
  padding: 8px 0;
  gap: 12px;
}

.small-product-image {
  width: 60px;
  height: 60px;
  border-radius: 4px;
  flex-shrink: 0;
}

.group-item-info {
  flex: 1;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.product-name-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 0;
}

.product-name-small {
  font-size: 13px;
  font-weight: 500;
  color: #303133;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.product-quantity-small {
  font-size: 12px;
  color: #909399;
}

.group-subtotal {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed #dcdfe6;
  font-size: 14px;
  color: #606266;
}

.delivery-fee {
  color: #e6a23c;
  font-size: 13px;
}

.pickup-section {
  background-color: #f0f9ff;
}

.pickup-info {
  padding: 12px 0;
}

.pickup-name {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 12px;
}

.pickup-detail {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #606266;
  margin-bottom: 8px;
}

.pickup-contact {
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: #909399;
}

.payment-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.payment-item {
  padding: 12px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  transition: all 0.3s ease;
}

.payment-item:hover {
  border-color: #4CAF50;
  box-shadow: 0 2px 4px rgba(76, 175, 80, 0.1);
}

.payment-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.payment-icon {
  font-size: 24px;
}

.payment-label {
  font-size: 14px;
  color: #303133;
}

.section-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: bold;
}

.address-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.address-item {
  padding: 12px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
}

.address-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.address-name {
  font-weight: bold;
}

.address-phone {
  color: #909399;
  font-size: 14px;
}

.address-detail {
  color: #606266;
  font-size: 14px;
}

.product-item {
  display: flex;
  align-items: center;
  padding: 16px 0;
  border-bottom: 1px solid #ebeef5;
}

.product-item:last-child {
  border-bottom: none;
}

.product-image {
  width: 80px;
  height: 80px;
  border-radius: 4px;
}

.product-detail {
  flex: 1;
  margin-left: 16px;
}

.product-name {
  margin: 0;
  font-size: 14px;
  font-weight: bold;
}

.product-desc {
  margin: 4px 0 0;
  font-size: 12px;
  color: #909399;
}

.pet-info {
  display: flex;
  gap: 12px;
  margin-top: 4px;
  font-size: 12px;
  color: #606266;
}

.pet-breed,
.pet-gender {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  background-color: #f0f9ff;
  border-radius: 4px;
}

.category-tag {
  margin: 6px 0;
}

.special-attributes {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 6px 0;
}

.attr-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  padding: 2px 8px;
}

.attr-tag .el-icon {
  width: 12px;
  height: 12px;
}

.prescription-display,
.custom-info-display {
  margin: 8px 0;
  padding: 8px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.prescription-title,
.custom-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 500;
  color: #606266;
  margin-bottom: 6px;
}

.prescription-image {
  width: 120px;
  height: 120px;
  border-radius: 4px;
  cursor: pointer;
}

.custom-content {
  font-size: 13px;
  color: #303133;
  line-height: 1.5;
}

.region-restriction {
  margin-top: 6px;
}

.region-warning {
  padding: 6px 10px;
  font-size: 12px;
}

.product-quantity {
  margin: 0 24px;
  color: #909399;
  font-size: 14px;
}

.product-price {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.unit-price {
  color: #606266;
  font-size: 14px;
}

.subtotal {
  color: #f56c6c;
  font-weight: bold;
  font-size: 14px;
}

.fee-detail {
  padding: 0 8px;
}

.fee-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  font-size: 14px;
  color: #606266;
}

.delivery-fee-row {
  display: flex;
  justify-content: space-between;
  padding: 6px 0;
  font-size: 13px;
  color: #909399;
}

.total-row {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.total-price {
  color: #f56c6c;
  font-size: 20px;
}

.type-breakdown {
  margin-top: 16px;
}

.type-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
}

.type-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #606266;
}

.type-amount {
  font-size: 14px;
  font-weight: bold;
  color: #303133;
}

.submit-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: #f5f7fa;
  border-radius: 8px;
  margin-top: 20px;
}

.submit-info {
  font-size: 14px;
  color: #606266;
}

.submit-total {
  color: #f56c6c;
  font-size: 20px;
  font-weight: bold;
  margin-left: 8px;
}

@media (max-width: 768px) {
  .checkout-page {
    padding: 10px;
  }

  .product-item {
    flex-wrap: wrap;
    gap: 12px;
  }

  .product-detail {
    margin-left: 0;
  }

  .product-quantity {
    margin: 0;
  }

  .product-price {
    align-items: flex-end;
  }

  .submit-section {
    flex-direction: column;
    gap: 12px;
  }

  .submit-info {
    width: 100%;
    text-align: center;
  }

  .submit-total {
    margin-left: 0;
  }
}
</style>
