<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { toast } from 'sonner'
import { AlertTriangle, Truck, Store, MapPin, FileText, Image as ImageIcon } from 'lucide-vue-next'
import { getAddresses, createOrder, type Address } from '@/api/user'
import ProductTypeTag from '@/components/ProductTypeTag.vue'
import DeliveryMethodSelector from '@/components/DeliveryMethodSelector.vue'
import RecommendProductsDialog from '@/components/RecommendProductsDialog.vue'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'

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
    toast.error('获取收货地址失败')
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

const handleSubmitOrder = async () => {
  if (!selectedAddressId.value && !deliveryGroups.value.some(g => g.method === 'pickup')) {
    toast.warning('请选择收货地址')
    return
  }
  if (cartItems.value.length === 0) {
    toast.warning('购物车为空')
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
      toast.error('订单提交失败')
    }
  } catch {
    toast.error('订单提交失败')
  } finally {
    submitting.value = false
  }
}

const handleImageError = (event: Event) => {
  const target = event.target as HTMLImageElement
  target.style.display = 'none'
  const placeholder = target.nextElementSibling as HTMLElement
  if (placeholder) {
    placeholder.style.display = 'flex'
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
  <div class="max-w-[900px] mx-auto p-5">
    <Card>
      <CardHeader class="border-b">
        <h2 class="m-0 text-lg font-bold">确认订单</h2>
      </CardHeader>

      <CardContent class="p-0">
        <div v-if="loading" class="flex items-center justify-center py-20">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <template v-else>
          <div v-if="hasLivePets" class="flex items-center gap-2 p-4 m-5 mb-0 bg-amber-50 border border-amber-200 rounded-lg text-amber-700">
            <AlertTriangle class="w-5 h-5 flex-shrink-0" />
            <span class="text-sm">注意：活体宠物商品仅支持专用物流配送或线下自提</span>
          </div>

          <Card class="m-5 mb-5 border shadow-none">
            <CardHeader class="border-b py-3 px-4">
              <span class="text-sm font-bold">配送方式</span>
            </CardHeader>
            <CardContent class="p-4">
              <template v-if="hasMixedCart">
                <div v-for="group in deliveryGroups" :key="group.method" class="p-4 mb-5 last:mb-0 border border-gray-200 rounded-lg bg-gray-50">
                  <div class="flex items-center gap-2 mb-3 pb-3 border-b border-dashed border-gray-300">
                    <span class="text-sm font-bold text-gray-800">{{ getDeliveryMethodName(group.method) }}</span>
                    <span class="text-xs text-gray-400">({{ group.items.length }}件商品)</span>
                  </div>
                  <div v-for="item in group.items" :key="item.productId" class="flex items-center py-2 gap-3">
                    <div class="relative w-15 h-15 rounded overflow-hidden flex-shrink-0 bg-gray-100">
                      <img
                        :src="item.productImage || 'https://placeholder.com/60x60'"
                        :alt="item.productName"
                        class="w-full h-full object-cover"
                        @error="handleImageError"
                      />
                      <div class="absolute inset-0 hidden items-center justify-center bg-gray-100 text-xl">
                        <span>🐾</span>
                      </div>
                    </div>
                    <div class="flex-1 flex justify-between items-center">
                      <div class="flex items-center gap-2 flex-1 min-w-0">
                        <span class="text-[13px] font-medium text-gray-800 truncate">{{ item.productName }}</span>
                        <ProductTypeTag :type="item.productType || 'pet_supplies'" />
                      </div>
                      <span class="text-xs text-gray-400">x{{ item.quantity }}</span>
                    </div>
                  </div>
                  <div class="flex justify-between items-center mt-3 pt-3 border-t border-dashed border-gray-300 text-sm text-gray-600">
                    <span>小计: ¥{{ group.subtotal.toFixed(2) }}</span>
                    <span v-if="group.deliveryFee > 0" class="text-amber-500 text-[13px]">
                      运费: ¥{{ group.deliveryFee.toFixed(2) }}
                    </span>
                  </div>
                </div>
              </template>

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
            </CardContent>
          </Card>

          <Card v-if="selectedDeliveryMethod !== 'pickup'" class="mx-5 mb-5 border shadow-none">
            <CardHeader class="border-b py-3 px-4">
              <div class="flex justify-between items-center">
                <span class="text-sm font-bold">收货地址</span>
                <Button variant="link" class="p-0 h-auto" @click="handleAddAddress">添加新地址</Button>
              </div>
            </CardHeader>
            <CardContent class="p-4">
              <div class="flex flex-col gap-3">
                <label
                  v-for="addr in addresses"
                  :key="addr.id"
                  :class="[
                    'flex items-start p-3 border-2 rounded-lg cursor-pointer transition-all',
                    selectedAddressId === addr.id
                      ? 'border-primary bg-primary/5'
                      : 'border-gray-200 hover:border-gray-300'
                  ]"
                >
                  <input
                    type="radio"
                    :value="addr.id"
                    :checked="selectedAddressId === addr.id"
                    class="sr-only"
                    @change="selectedAddressId = addr.id"
                  />
                  <div :class="[
                    'w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors mt-0.5 mr-3 flex-shrink-0',
                    selectedAddressId === addr.id
                      ? 'border-primary bg-primary'
                      : 'border-gray-300 bg-white'
                  ]">
                    <div v-if="selectedAddressId === addr.id" class="w-1.5 h-1.5 rounded-full bg-white"></div>
                  </div>
                  <div class="flex flex-col gap-1">
                    <span class="font-bold text-gray-800">{{ addr.contactName }}</span>
                    <span class="text-gray-400 text-sm">{{ addr.phone }}</span>
                    <span class="text-gray-600 text-sm">{{ formatAddress(addr) }}</span>
                  </div>
                </label>
              </div>
              <div v-if="addresses.length === 0" class="flex flex-col items-center justify-center py-12 text-gray-400">
                <MapPin class="w-12 h-12 mb-3 text-gray-300" />
                <p class="text-sm">暂无收货地址，请添加</p>
              </div>
            </CardContent>
          </Card>

          <Card v-if="selectedDeliveryMethod === 'pickup' || (hasMixedCart && deliveryGroups.some(g => g.method === 'pickup'))" class="mx-5 mb-5 border shadow-none bg-blue-50">
            <CardHeader class="border-b py-3 px-4">
              <div class="flex items-center gap-2">
                <MapPin class="w-4 h-4" />
                <span class="text-sm font-bold">自提点信息</span>
              </div>
            </CardHeader>
            <CardContent class="p-4">
              <div class="py-3">
                <div class="text-base font-bold text-gray-800 mb-3">{{ pickupLocation.name }}</div>
                <div class="flex items-center gap-2 text-sm text-gray-600 mb-2">
                  <MapPin class="w-4 h-4" />
                  <span>{{ pickupLocation.address }}</span>
                </div>
                <div class="flex gap-4 text-[13px] text-gray-400">
                  <span>联系电话: {{ pickupLocation.phone }}</span>
                  <span>营业时间: {{ pickupLocation.workingHours }}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card class="mx-5 mb-5 border shadow-none">
            <CardHeader class="border-b py-3 px-4">
              <span class="text-sm font-bold">支付方式</span>
            </CardHeader>
            <CardContent class="p-4">
              <div class="flex flex-col gap-3">
                <label
                  v-for="method in paymentMethods"
                  :key="method.value"
                  :class="[
                    'flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all',
                    selectedPaymentMethod === method.value
                      ? 'border-primary bg-primary/5'
                      : 'border-gray-200 hover:border-gray-300'
                  ]"
                >
                  <input
                    type="radio"
                    :value="method.value"
                    :checked="selectedPaymentMethod === method.value"
                    class="sr-only"
                    @change="selectedPaymentMethod = method.value"
                  />
                  <div :class="[
                    'w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors mr-3 flex-shrink-0',
                    selectedPaymentMethod === method.value
                      ? 'border-primary bg-primary'
                      : 'border-gray-300 bg-white'
                  ]">
                    <div v-if="selectedPaymentMethod === method.value" class="w-1.5 h-1.5 rounded-full bg-white"></div>
                  </div>
                  <div class="flex items-center gap-3">
                    <span class="text-2xl">{{ method.icon }}</span>
                    <span class="text-sm text-gray-800">{{ method.label }}</span>
                  </div>
                </label>
              </div>
            </CardContent>
          </Card>

          <Card class="mx-5 mb-5 border shadow-none">
            <CardHeader class="border-b py-3 px-4">
              <span class="text-sm font-bold">商品清单</span>
            </CardHeader>
            <CardContent class="p-4">
              <div v-for="item in cartItems" :key="item.productId" class="flex items-center py-4 border-b border-gray-100 last:border-b-0">
                <div class="relative w-20 h-20 rounded overflow-hidden flex-shrink-0 bg-gray-100">
                  <img
                    :src="item.productImage || 'https://placeholder.com/80x80'"
                    :alt="item.productName"
                    class="w-full h-full object-cover"
                    @error="handleImageError"
                  />
                  <div class="absolute inset-0 hidden items-center justify-center bg-gray-100 text-3xl">
                    <span>🐾</span>
                  </div>
                </div>
                <div class="flex-1 ml-4">
                  <div class="flex items-center gap-2">
                    <h4 class="m-0 text-sm font-bold text-gray-800">{{ item.productName }}</h4>
                    <ProductTypeTag :type="item.productType || 'pet_supplies'" />
                  </div>
                  <p class="m-0 mt-1 text-xs text-gray-400">{{ item.merchantName }}</p>
                  <div v-if="item.productType === 'live_pet'" class="flex gap-3 mt-1 text-xs text-gray-600">
                    <span v-if="item.petBreed" class="inline-flex items-center px-2 py-0.5 bg-blue-50 rounded">品种: {{ item.petBreed }}</span>
                    <span v-if="item.petGender" class="inline-flex items-center px-2 py-0.5 bg-blue-50 rounded">
                      性别: {{ item.petGender === 'male' ? '公' : '母' }}
                    </span>
                  </div>
                </div>
                <div class="mx-6 text-gray-400 text-sm">x{{ item.quantity }}</div>
                <div class="flex flex-col items-end">
                  <span class="text-gray-600 text-sm">¥{{ item.price }}</span>
                  <span class="text-red-500 font-bold text-sm">小计: ¥{{ (item.price * item.quantity).toFixed(2) }}</span>
                </div>
              </div>
              <div v-if="cartItems.length === 0" class="flex flex-col items-center justify-center py-12 text-gray-400">
                <Store class="w-12 h-12 mb-3 text-gray-300" />
                <p class="text-sm">购物车为空</p>
              </div>
            </CardContent>
          </Card>

          <Card class="mx-5 mb-5 border shadow-none">
            <CardHeader class="border-b py-3 px-4">
              <span class="text-sm font-bold">费用明细</span>
            </CardHeader>
            <CardContent class="p-4">
              <div class="px-2">
                <div class="flex justify-between py-2 text-sm text-gray-600">
                  <span>商品总价</span>
                  <span>¥{{ productTotal.toFixed(2) }}</span>
                </div>

                <template v-if="hasMixedCart">
                  <div v-for="group in deliveryGroups" :key="group.method" class="flex justify-between py-1.5 text-[13px] text-gray-400">
                    <span>{{ getDeliveryMethodName(group.method) }}运费</span>
                    <span>¥{{ group.deliveryFee.toFixed(2) }}</span>
                  </div>
                </template>

                <div v-else class="flex justify-between py-2 text-sm text-gray-600">
                  <span>运费</span>
                  <span>¥{{ shippingFee.toFixed(2) }}</span>
                </div>

                <hr class="my-3 border-gray-200" />

                <div class="flex justify-between py-2 text-base font-bold text-gray-800">
                  <span>总计</span>
                  <span class="text-red-500 text-xl">¥{{ orderTotal.toFixed(2) }}</span>
                </div>
              </div>

              <div v-if="hasMixedCart" class="mt-4">
                <hr class="border-gray-200 mb-4" />
                <div class="text-xs text-gray-400 mb-3">商品类型明细</div>
                <div class="flex justify-between items-center py-2">
                  <div class="flex items-center gap-2 text-[13px] text-gray-600">
                    <ProductTypeTag type="live_pet" />
                    <span>活体宠物</span>
                  </div>
                  <span class="text-sm font-bold text-gray-800">
                    ¥{{ deliveryGroups.find(g => g.method === 'pet_specific_logistics')?.subtotal.toFixed(2) || '0.00' }}
                  </span>
                </div>
                <div class="flex justify-between items-center py-2">
                  <div class="flex items-center gap-2 text-[13px] text-gray-600">
                    <ProductTypeTag type="pet_supplies" />
                    <span>宠物周边</span>
                  </div>
                  <span class="text-sm font-bold text-gray-800">
                    ¥{{ deliveryGroups.find(g => g.method === 'logistics')?.subtotal.toFixed(2) || '0.00' }}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card class="mx-5 mb-5 border shadow-none">
            <CardHeader class="border-b py-3 px-4">
              <span class="text-sm font-bold">备注</span>
            </CardHeader>
            <CardContent class="p-4">
              <textarea
                v-model="remark"
                class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                rows="3"
                placeholder="请输入订单备注（可选）"
                maxlength="200"
              ></textarea>
              <div class="text-right text-xs text-gray-400 mt-1">
                {{ remark.length }}/200
              </div>
            </CardContent>
          </Card>

          <div class="flex justify-between items-center p-5 bg-gray-50 rounded-lg m-5">
            <div class="text-sm text-gray-600">
              共 {{ cartItems.length }} 件商品，合计：
              <span class="text-red-500 text-xl font-bold ml-2">¥{{ orderTotal.toFixed(2) }}</span>
            </div>
            <Button
              size="lg"
              :loading="submitting"
              :disabled="!selectedAddressId && selectedDeliveryMethod !== 'pickup' || cartItems.length === 0"
              @click="handleSubmitOrder"
            >
              提交订单
            </Button>
          </div>
        </template>
      </CardContent>
    </Card>
    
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
@media (max-width: 768px) {
  .max-w-\\[900px\\] {
    padding: 10px;
  }
}
</style>
