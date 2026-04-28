<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Trash2, ShoppingCart, AlertTriangle, Clock, Truck, Plus, FileText, Minus } from 'lucide-vue-next'
import { getCart, updateCartItem, removeFromCart, type CartItem } from '@/api/user'
import ProductTypeTag from '@/components/ProductTypeTag.vue'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import Button from '@/components/ui/button/Button.vue'

const router = useRouter()

const loading = ref(false)
const cartItems = ref<CartItem[]>([])
const selectedItems = ref<number[]>([])

interface GroupedCartItems {
  live_pet: CartItem[]
  pet_supplies: CartItem[]
}

const hasLivePets = computed(() => {
  return cartItems.value.some(item => item.productType === 'live_pet')
})

const hasMixedCart = computed(() => {
  const hasPets = cartItems.value.some(item => item.productType === 'live_pet')
  const hasSupplies = cartItems.value.some(item => item.productType === 'pet_supplies')
  return hasPets && hasSupplies
})

const groupedItems = computed<GroupedCartItems>(() => {
  const groups: GroupedCartItems = { live_pet: [], pet_supplies: [] }
  cartItems.value.forEach(item => {
    if (item.productType === 'live_pet') {
      groups.live_pet.push(item)
    } else {
      groups.pet_supplies.push(item)
    }
  })
  return groups
})

const livePetTotal = computed(() => {
  return groupedItems.value.live_pet
    .filter(item => selectedItems.value.includes(item.id))
    .reduce((sum, item) => sum + item.price * item.quantity, 0)
})

const petSuppliesTotal = computed(() => {
  return groupedItems.value.pet_supplies
    .filter(item => selectedItems.value.includes(item.id))
    .reduce((sum, item) => sum + item.price * item.quantity, 0)
})

const allSelected = computed({
  get: () => cartItems.value.length > 0 && selectedItems.value.length === cartItems.value.length,
  set: (val: boolean) => {
    selectedItems.value = val ? cartItems.value.map((item) => item.id) : []
  }
})

const isIndeterminate = computed(() => {
  const len = selectedItems.value.length
  return len > 0 && len < cartItems.value.length
})

const totalQuantity = computed(() => {
  return cartItems.value
    .filter((item) => selectedItems.value.includes(item.id))
    .reduce((sum, item) => sum + item.quantity, 0)
})

const totalAmount = computed(() => {
  return cartItems.value
    .filter((item) => selectedItems.value.includes(item.id))
    .reduce((sum, item) => sum + item.price * item.quantity, 0)
})

const subtotal = (item: CartItem) => {
  return item.price * item.quantity
}

const groupSubtotal = (items: CartItem[]) => {
  return items
    .filter(item => selectedItems.value.includes(item.id))
    .reduce((sum, item) => sum + item.price * item.quantity, 0)
}

const fetchCart = async () => {
  loading.value = true
  try {
    const res = await getCart()
    cartItems.value = (res || []).map((item: any) => ({
      ...item,
      category: item.category || '通用',
      expiryDate: item.expiryDate,
      isNearExpiry: item.isNearExpiry || false,
      prescriptionRequired: item.prescriptionRequired || false,
      prescriptionUploaded: item.prescriptionUploaded || false,
      purchaseLimit: item.purchaseLimit,
      restrictedRegions: item.restrictedRegions,
      customFields: item.customFields,
      customInfoFilled: item.customInfoFilled || false,
      coldChain: item.coldChain || false,
      largeSize: item.largeSize || false,
      userRegion: item.userRegion || ''
    }))
    selectedItems.value = []
  } catch (error) {
    console.error('获取购物车失败:', error)
    toast.error('获取购物车失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

const getCategoryTagType = (category?: string) => {
  const typeMap: Record<string, 'info' | 'success' | 'warning' | 'danger'> = {
    '食品': 'success',
    '用品': 'info',
    '药品': 'warning',
    '通用': 'info'
  }
  return typeMap[category || '通用'] || 'info'
}

const canCheckout = computed(() => {
  const selectedCartItems = cartItems.value.filter(item =>
    selectedItems.value.includes(item.id)
  )
  
  for (const item of selectedCartItems) {
    if (item.prescriptionRequired && !item.prescriptionUploaded) {
      return false
    }
    if (item.customFields && !item.customInfoFilled) {
      return false
    }
  }
  
  return true
})

const getCannotCheckoutReason = (item: CartItem) => {
  if (item.prescriptionRequired && !item.prescriptionUploaded) {
    return '需上传处方'
  }
  if (item.customFields && !item.customInfoFilled) {
    return '需填写定制信息'
  }
  return ''
}

const handleQuantityChange = async (item: CartItem, quantity: number) => {
  if (quantity < 1) return
  if (item.productType === 'live_pet' && quantity > 1) {
    quantity = 1
    toast.warning('活体宠物商品限购1件')
    return
  }
  try {
    await updateCartItem(item.id, quantity)
    item.quantity = quantity
  } catch (error) {
    console.error('更新数量失败:', error)
    toast.error('更新数量失败，请稍后重试')
    fetchCart()
  }
}

const handleRemove = async (item: CartItem) => {
  if (!confirm('确定要从购物车中移除该商品吗？')) return
  
  try {
    await removeFromCart(item.id)
    toast.success('已移除')
    fetchCart()
  } catch (error) {
    console.error('移除商品失败:', error)
    toast.error('移除商品失败，请稍后重试')
  }
}

const handleBatchRemove = async () => {
  if (selectedItems.value.length === 0) {
    toast.warning('请选择要删除的商品')
    return
  }
  if (!confirm(`确定要删除选中的 ${selectedItems.value.length} 件商品吗？`)) return
  
  try {
    for (const id of selectedItems.value) {
      const item = cartItems.value.find((i) => i.id === id)
      if (item) {
        await removeFromCart(item.id)
      }
    }
    toast.success('已删除选中商品')
    fetchCart()
  } catch (error) {
    console.error('批量删除商品失败:', error)
    toast.error('批量删除商品失败，请稍后重试')
  }
}

const handleSelectAll = (val: boolean) => {
  selectedItems.value = val ? cartItems.value.map((item) => item.id) : []
}

const toggleItemSelection = (itemId: number) => {
  const idx = selectedItems.value.indexOf(itemId)
  if (idx > -1) {
    selectedItems.value.splice(idx, 1)
  } else {
    selectedItems.value.push(itemId)
  }
}

const toggleGroupSelection = (items: CartItem[], select: boolean) => {
  items.forEach(item => {
    const idx = selectedItems.value.indexOf(item.id)
    if (select && idx === -1) {
      selectedItems.value.push(item.id)
    } else if (!select && idx > -1) {
      selectedItems.value.splice(idx, 1)
    }
  })
}

const handleSettle = () => {
  if (selectedItems.value.length === 0) {
    toast.warning('请选择要结算的商品')
    return
  }
  
  const selectedCartItems = cartItems.value.filter((item) =>
    selectedItems.value.includes(item.id)
  )
  
  for (const item of selectedCartItems) {
    if (item.prescriptionRequired && !item.prescriptionUploaded) {
      toast.warning(`商品"${item.productName}"需要上传处方才能结算`)
      return
    }
    if (item.customFields && !item.customInfoFilled) {
      toast.warning(`商品"${item.productName}"需要填写定制信息才能结算`)
      return
    }
  }
  
  router.push({
    path: '/user/checkout',
    query: {
      items: JSON.stringify(
        selectedCartItems.map((item) => ({
          productId: item.productId,
          productName: item.productName,
          productImage: item.productImage,
          price: item.price,
          quantity: item.quantity,
          merchantId: item.merchantId,
          merchantName: item.merchantName,
          productType: item.productType,
          petBreed: item.petBreed,
          petGender: item.petGender,
          category: item.category,
          expiryDate: item.expiryDate,
          isNearExpiry: item.isNearExpiry,
          prescriptionRequired: item.prescriptionRequired,
          prescriptionUploaded: item.prescriptionUploaded,
          purchaseLimit: item.purchaseLimit,
          restrictedRegions: item.restrictedRegions,
          customFields: item.customFields,
          customInfoFilled: item.customInfoFilled,
          coldChain: item.coldChain,
          largeSize: item.largeSize
        }))
      )
    }
  })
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
  fetchCart()
})
</script>

<template>
  <div class="max-w-[1200px] mx-auto">
    <Card>
      <CardHeader class="border-b">
        <div class="flex justify-between items-center">
          <h2 class="m-0 text-lg font-bold flex items-center gap-2">
            <ShoppingCart class="w-5 h-5" />
            购物车
            <span v-if="cartItems.length > 0" class="text-sm font-normal text-gray-400">
              ({{ cartItems.length }})
            </span>
          </h2>
          <Button
            v-if="selectedItems.length > 0"
            variant="destructive"
            @click="handleBatchRemove"
          >
            删除选中 ({{ selectedItems.length }})
          </Button>
        </div>
      </CardHeader>

      <CardContent class="p-0">
        <div v-if="loading" class="flex items-center justify-center py-20">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <template v-else>
          <div v-if="cartItems.length === 0" class="flex flex-col items-center justify-center py-20 text-gray-400">
            <ShoppingCart class="w-16 h-16 mb-4 text-gray-300" />
            <p class="text-sm mb-4">购物车是空的</p>
            <Button @click="$router.push('/user/shop')">去逛逛</Button>
          </div>

          <div v-else class="flex gap-5">
            <div class="flex-1 min-w-0">
              <div v-if="hasLivePets" class="flex items-center gap-2 p-4 mb-4 bg-amber-50 border border-amber-200 rounded-lg text-amber-700">
                <AlertTriangle class="w-5 h-5 flex-shrink-0" />
                <span class="text-sm">注意：活体宠物商品仅支持专用物流配送或线下自提</span>
              </div>

              <template v-if="hasMixedCart">
                <div v-if="groupedItems.live_pet.length > 0" class="mb-6">
                  <div class="flex items-center gap-2 px-4 py-3 bg-gray-50 rounded-t-lg border border-b-0 border-gray-200">
                    <ProductTypeTag type="live_pet" />
                    <span class="text-sm font-bold text-gray-800">活体宠物</span>
                    <span class="text-xs text-gray-400">({{ groupedItems.live_pet.length }}件)</span>
                    <span class="ml-auto text-sm font-bold text-red-500">
                      小计: ¥{{ groupSubtotal(groupedItems.live_pet).toFixed(2) }}
                    </span>
                  </div>
                  <div class="border border-gray-200 rounded-b-lg overflow-hidden">
                    <table class="w-full">
                      <thead class="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th class="w-[60px] py-3 text-center">
                            <button
                              type="button"
                              role="checkbox"
                              :aria-checked="groupedItems.live_pet.every(item => selectedItems.includes(item.id))"
                              :class="[
                                'w-4 h-4 rounded border-2 flex items-center justify-center transition-colors mx-auto',
                                groupedItems.live_pet.every(item => selectedItems.includes(item.id))
                                  ? 'bg-primary border-primary'
                                  : 'border-gray-300 bg-white'
                              ]"
                              @click="toggleGroupSelection(groupedItems.live_pet, !groupedItems.live_pet.every(item => selectedItems.includes(item.id)))"
                            >
                              <svg v-if="groupedItems.live_pet.every(item => selectedItems.includes(item.id))" class="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
                              </svg>
                            </button>
                          </th>
                          <th class="text-left py-3 px-4 text-sm font-medium text-gray-600">商品</th>
                          <th class="w-[120px] py-3 text-center text-sm font-medium text-gray-600">单价</th>
                          <th class="w-[180px] py-3 text-center text-sm font-medium text-gray-600">数量</th>
                          <th class="w-[120px] py-3 text-center text-sm font-medium text-gray-600">小计</th>
                          <th class="w-[100px] py-3 text-center text-sm font-medium text-gray-600">操作</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-for="row in groupedItems.live_pet" :key="row.id" class="border-b border-gray-100 last:border-b-0 hover:bg-gray-50">
                          <td class="py-4 text-center">
                            <button
                              type="button"
                              role="checkbox"
                              :aria-checked="selectedItems.includes(row.id)"
                              :class="[
                                'w-4 h-4 rounded border-2 flex items-center justify-center transition-colors mx-auto',
                                selectedItems.includes(row.id)
                                  ? 'bg-primary border-primary'
                                  : 'border-gray-300 bg-white'
                              ]"
                              @click="toggleItemSelection(row.id)"
                            >
                              <svg v-if="selectedItems.includes(row.id)" class="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
                              </svg>
                            </button>
                          </td>
                          <td class="py-4 px-4">
                            <div class="flex items-center gap-3">
                              <div class="relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                                <img
                                  :src="row.productImage || 'https://placeholder.com/80x80'"
                                  :alt="row.productName"
                                  class="w-full h-full object-cover"
                                  @error="handleImageError"
                                />
                                <div class="absolute inset-0 hidden items-center justify-center bg-gray-100 text-3xl">
                                  <span>🐾</span>
                                </div>
                              </div>
                              <div class="flex flex-col gap-1 min-w-0">
                                <div class="flex items-center gap-2 min-w-0">
                                  <span class="text-sm font-medium text-gray-800 truncate">{{ row.productName }}</span>
                                  <ProductTypeTag :type="row.productType || 'pet_supplies'" />
                                </div>
                                <span class="text-xs text-gray-400">{{ row.merchantName }}</span>
                                <div v-if="row.productType === 'live_pet'" class="flex gap-3 text-xs text-gray-600">
                                  <span v-if="row.petBreed" class="inline-flex items-center px-2 py-0.5 bg-blue-50 rounded">品种: {{ row.petBreed }}</span>
                                  <span v-if="row.petGender" class="inline-flex items-center px-2 py-0.5 bg-blue-50 rounded">
                                    性别: {{ row.petGender === 'male' ? '公' : '母' }}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </td>
                          <td class="py-4 text-center text-gray-600 font-medium">
                            ¥{{ row.price.toFixed(2) }}
                          </td>
                          <td class="py-4 text-center">
                            <div class="flex items-center justify-center gap-2">
                              <button
                                type="button"
                                class="w-7 h-7 rounded border border-gray-300 flex items-center justify-center hover:bg-gray-100 disabled:opacity-50"
                                :disabled="row.quantity <= 1"
                                @click="handleQuantityChange(row, row.quantity - 1)"
                              >
                                <Minus class="w-3 h-3" />
                              </button>
                              <span class="w-10 text-center text-sm">{{ row.quantity }}</span>
                              <button
                                type="button"
                                class="w-7 h-7 rounded border border-gray-300 flex items-center justify-center hover:bg-gray-100 disabled:opacity-50"
                                :disabled="row.productType === 'live_pet' || row.quantity >= 99"
                                @click="handleQuantityChange(row, row.quantity + 1)"
                              >
                                <Plus class="w-3 h-3" />
                              </button>
                            </div>
                            <span v-if="row.productType === 'live_pet'" class="text-xs text-amber-500 mt-1 block">限购1件</span>
                          </td>
                          <td class="py-4 text-center text-red-500 font-bold text-sm">
                            ¥{{ subtotal(row).toFixed(2) }}
                          </td>
                          <td class="py-4 text-center">
                            <Button variant="ghost" size="sm" class="text-red-500 hover:text-red-600 hover:bg-red-50" @click="handleRemove(row)">
                              <Trash2 class="w-4 h-4 mr-1" />
                              删除
                            </Button>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <div v-if="groupedItems.pet_supplies.length > 0" class="mb-6">
                  <div class="flex items-center gap-2 px-4 py-3 bg-gray-50 rounded-t-lg border border-b-0 border-gray-200">
                    <ProductTypeTag type="pet_supplies" />
                    <span class="text-sm font-bold text-gray-800">宠物周边</span>
                    <span class="text-xs text-gray-400">({{ groupedItems.pet_supplies.length }}件)</span>
                    <span class="ml-auto text-sm font-bold text-red-500">
                      小计: ¥{{ groupSubtotal(groupedItems.pet_supplies).toFixed(2) }}
                    </span>
                  </div>
                  <div class="border border-gray-200 rounded-b-lg overflow-hidden">
                    <table class="w-full">
                      <thead class="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th class="w-[60px] py-3 text-center">
                            <button
                              type="button"
                              role="checkbox"
                              :aria-checked="groupedItems.pet_supplies.every(item => selectedItems.includes(item.id))"
                              :class="[
                                'w-4 h-4 rounded border-2 flex items-center justify-center transition-colors mx-auto',
                                groupedItems.pet_supplies.every(item => selectedItems.includes(item.id))
                                  ? 'bg-primary border-primary'
                                  : 'border-gray-300 bg-white'
                              ]"
                              @click="toggleGroupSelection(groupedItems.pet_supplies, !groupedItems.pet_supplies.every(item => selectedItems.includes(item.id)))"
                            >
                              <svg v-if="groupedItems.pet_supplies.every(item => selectedItems.includes(item.id))" class="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
                              </svg>
                            </button>
                          </th>
                          <th class="text-left py-3 px-4 text-sm font-medium text-gray-600">商品</th>
                          <th class="w-[120px] py-3 text-center text-sm font-medium text-gray-600">单价</th>
                          <th class="w-[180px] py-3 text-center text-sm font-medium text-gray-600">数量</th>
                          <th class="w-[120px] py-3 text-center text-sm font-medium text-gray-600">小计</th>
                          <th class="w-[100px] py-3 text-center text-sm font-medium text-gray-600">操作</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-for="row in groupedItems.pet_supplies" :key="row.id" class="border-b border-gray-100 last:border-b-0 hover:bg-gray-50">
                          <td class="py-4 text-center">
                            <button
                              type="button"
                              role="checkbox"
                              :aria-checked="selectedItems.includes(row.id)"
                              :class="[
                                'w-4 h-4 rounded border-2 flex items-center justify-center transition-colors mx-auto',
                                selectedItems.includes(row.id)
                                  ? 'bg-primary border-primary'
                                  : 'border-gray-300 bg-white'
                              ]"
                              @click="toggleItemSelection(row.id)"
                            >
                              <svg v-if="selectedItems.includes(row.id)" class="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
                              </svg>
                            </button>
                          </td>
                          <td class="py-4 px-4">
                            <div class="flex items-center gap-3">
                              <div class="relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                                <img
                                  :src="row.productImage || 'https://placeholder.com/80x80'"
                                  :alt="row.productName"
                                  class="w-full h-full object-cover"
                                  @error="handleImageError"
                                />
                                <div class="absolute inset-0 hidden items-center justify-center bg-gray-100 text-3xl">
                                  <span>🐾</span>
                                </div>
                              </div>
                              <div class="flex flex-col gap-1 min-w-0">
                                <div class="flex items-center gap-2 min-w-0">
                                  <span class="text-sm font-medium text-gray-800 truncate">{{ row.productName }}</span>
                                  <ProductTypeTag :type="row.productType || 'pet_supplies'" />
                                </div>
                                <span class="text-xs text-gray-400">{{ row.merchantName }}</span>
                              </div>
                            </div>
                          </td>
                          <td class="py-4 text-center text-gray-600 font-medium">
                            ¥{{ row.price.toFixed(2) }}
                          </td>
                          <td class="py-4 text-center">
                            <div class="flex items-center justify-center gap-2">
                              <button
                                type="button"
                                class="w-7 h-7 rounded border border-gray-300 flex items-center justify-center hover:bg-gray-100 disabled:opacity-50"
                                :disabled="row.quantity <= 1"
                                @click="handleQuantityChange(row, row.quantity - 1)"
                              >
                                <Minus class="w-3 h-3" />
                              </button>
                              <span class="w-10 text-center text-sm">{{ row.quantity }}</span>
                              <button
                                type="button"
                                class="w-7 h-7 rounded border border-gray-300 flex items-center justify-center hover:bg-gray-100 disabled:opacity-50"
                                :disabled="row.quantity >= 99"
                                @click="handleQuantityChange(row, row.quantity + 1)"
                              >
                                <Plus class="w-3 h-3" />
                              </button>
                            </div>
                          </td>
                          <td class="py-4 text-center text-red-500 font-bold text-sm">
                            ¥{{ subtotal(row).toFixed(2) }}
                          </td>
                          <td class="py-4 text-center">
                            <Button variant="ghost" size="sm" class="text-red-500 hover:text-red-600 hover:bg-red-50" @click="handleRemove(row)">
                              <Trash2 class="w-4 h-4 mr-1" />
                              删除
                            </Button>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </template>

              <template v-else>
                <div class="border border-gray-200 rounded-lg overflow-hidden">
                  <table class="w-full">
                    <thead class="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th class="w-[60px] py-3 text-center">
                          <button
                            type="button"
                            role="checkbox"
                            :aria-checked="allSelected"
                            :class="[
                              'w-4 h-4 rounded border-2 flex items-center justify-center transition-colors mx-auto',
                              allSelected
                                ? 'bg-primary border-primary'
                                : isIndeterminate
                                  ? 'bg-primary border-primary'
                                  : 'border-gray-300 bg-white'
                            ]"
                            @click="handleSelectAll(!allSelected)"
                          >
                            <svg v-if="allSelected || isIndeterminate" class="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
                            </svg>
                          </button>
                        </th>
                        <th class="text-left py-3 px-4 text-sm font-medium text-gray-600">商品</th>
                        <th class="w-[120px] py-3 text-center text-sm font-medium text-gray-600">单价</th>
                        <th class="w-[180px] py-3 text-center text-sm font-medium text-gray-600">数量</th>
                        <th class="w-[120px] py-3 text-center text-sm font-medium text-gray-600">小计</th>
                        <th class="w-[100px] py-3 text-center text-sm font-medium text-gray-600">操作</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="row in cartItems" :key="row.id" class="border-b border-gray-100 last:border-b-0 hover:bg-gray-50">
                        <td class="py-4 text-center">
                          <button
                            type="button"
                            role="checkbox"
                            :aria-checked="selectedItems.includes(row.id)"
                            :class="[
                              'w-4 h-4 rounded border-2 flex items-center justify-center transition-colors mx-auto',
                              selectedItems.includes(row.id)
                                ? 'bg-primary border-primary'
                                : 'border-gray-300 bg-white'
                            ]"
                            @click="toggleItemSelection(row.id)"
                          >
                            <svg v-if="selectedItems.includes(row.id)" class="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
                            </svg>
                          </button>
                        </td>
                        <td class="py-4 px-4">
                          <div class="flex items-center gap-3">
                            <div class="relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                              <img
                                :src="row.productImage || 'https://placeholder.com/80x80'"
                                :alt="row.productName"
                                class="w-full h-full object-cover"
                                @error="handleImageError"
                              />
                              <div class="absolute inset-0 hidden items-center justify-center bg-gray-100 text-3xl">
                                <span>🐾</span>
                              </div>
                            </div>
                            <div class="flex flex-col gap-1 min-w-0">
                              <div class="flex items-center gap-2 min-w-0">
                                <span class="text-sm font-medium text-gray-800 truncate">{{ row.productName }}</span>
                                <ProductTypeTag :type="row.productType || 'pet_supplies'" />
                              </div>
                              <span class="text-xs text-gray-400">{{ row.merchantName }}</span>
                              <div v-if="row.productType === 'live_pet'" class="flex gap-3 text-xs text-gray-600">
                                <span v-if="row.petBreed" class="inline-flex items-center px-2 py-0.5 bg-blue-50 rounded">品种: {{ row.petBreed }}</span>
                                <span v-if="row.petGender" class="inline-flex items-center px-2 py-0.5 bg-blue-50 rounded">
                                  性别: {{ row.petGender === 'male' ? '公' : '母' }}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td class="py-4 text-center text-gray-600 font-medium">
                          ¥{{ row.price.toFixed(2) }}
                        </td>
                        <td class="py-4 text-center">
                          <div class="flex items-center justify-center gap-2">
                            <button
                              type="button"
                              class="w-7 h-7 rounded border border-gray-300 flex items-center justify-center hover:bg-gray-100 disabled:opacity-50"
                              :disabled="row.quantity <= 1"
                              @click="handleQuantityChange(row, row.quantity - 1)"
                            >
                              <Minus class="w-3 h-3" />
                            </button>
                            <span class="w-10 text-center text-sm">{{ row.quantity }}</span>
                            <button
                              type="button"
                              class="w-7 h-7 rounded border border-gray-300 flex items-center justify-center hover:bg-gray-100 disabled:opacity-50"
                              :disabled="row.productType === 'live_pet' || row.quantity >= 99"
                              @click="handleQuantityChange(row, row.quantity + 1)"
                            >
                              <Plus class="w-3 h-3" />
                            </button>
                          </div>
                          <span v-if="row.productType === 'live_pet'" class="text-xs text-amber-500 mt-1 block">限购1件</span>
                        </td>
                        <td class="py-4 text-center text-red-500 font-bold text-sm">
                          ¥{{ subtotal(row).toFixed(2) }}
                        </td>
                        <td class="py-4 text-center">
                          <Button variant="ghost" size="sm" class="text-red-500 hover:text-red-600 hover:bg-red-50" @click="handleRemove(row)">
                            <Trash2 class="w-4 h-4 mr-1" />
                            删除
                          </Button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </template>
            </div>

            <div class="w-[280px] flex-shrink-0">
              <Card class="sticky top-5">
                <CardContent class="p-5">
                  <h3 class="m-0 mb-4 text-base font-bold text-gray-800">结算信息</h3>

                  <div class="flex justify-between items-center mb-3">
                    <span class="text-gray-600 text-sm">已选商品</span>
                    <span class="text-gray-800 text-sm">{{ selectedItems.length }} 种</span>
                  </div>

                  <div class="flex justify-between items-center mb-3">
                    <span class="text-gray-600 text-sm">商品总数</span>
                    <span class="text-gray-800 text-sm">{{ totalQuantity }} 件</span>
                  </div>

                  <template v-if="hasMixedCart">
                    <hr class="my-3 border-gray-200" />
                    <div class="flex justify-between items-center mb-3">
                      <div class="flex items-center gap-2 text-sm text-gray-600">
                        <ProductTypeTag type="live_pet" />
                        <span>活体宠物</span>
                      </div>
                      <span class="text-gray-800 text-sm">¥{{ livePetTotal.toFixed(2) }}</span>
                    </div>
                    <div class="flex justify-between items-center mb-3">
                      <div class="flex items-center gap-2 text-sm text-gray-600">
                        <ProductTypeTag type="pet_supplies" />
                        <span>宠物周边</span>
                      </div>
                      <span class="text-gray-800 text-sm">¥{{ petSuppliesTotal.toFixed(2) }}</span>
                    </div>
                  </template>

                  <hr class="my-4 border-gray-200" />

                  <div class="flex justify-between items-center">
                    <span class="text-gray-600 text-sm">应付金额</span>
                    <span class="text-red-500 text-2xl font-bold">¥{{ totalAmount.toFixed(2) }}</span>
                  </div>

                  <Button
                    class="w-full mt-5 h-11 text-base"
                    :disabled="selectedItems.length === 0 || !canCheckout"
                    @click="handleSettle"
                  >
                    去结算 ({{ selectedItems.length }})
                  </Button>
                  
                  <div v-if="selectedItems.length > 0 && !canCheckout" class="mt-3">
                    <div class="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-700 text-xs">
                      <AlertTriangle class="w-4 h-4 flex-shrink-0" />
                      <span>部分商品不满足结算条件</span>
                    </div>
                  </div>

                  <div class="mt-4 pt-4 border-t border-gray-200 text-center">
                    <button
                      type="button"
                      role="checkbox"
                      :aria-checked="allSelected"
                      :class="[
                        'w-4 h-4 rounded border-2 inline-flex items-center justify-center transition-colors mr-2 align-middle',
                        allSelected
                          ? 'bg-primary border-primary'
                          : isIndeterminate
                            ? 'bg-primary border-primary'
                            : 'border-gray-300 bg-white'
                      ]"
                      @click="handleSelectAll(!allSelected)"
                    >
                      <svg v-if="allSelected || isIndeterminate" class="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
                      </svg>
                    </button>
                    <span class="text-sm text-gray-600 align-middle">全选</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </template>
      </CardContent>
    </Card>
  </div>
</template>

<style scoped>
@media (max-width: 768px) {
  :deep(.flex.gap-5) {
    flex-direction: column;
  }
  
  :deep(.w-\\[280px\\]) {
    width: 100%;
  }
}
</style>
