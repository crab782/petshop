// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/user-cart/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Trash2, ShoppingCart, AlertTriangle, Clock, Truck, Plus, FileText, Minus } from '@/migration/compat/icons'
import { getCart, updateCartItem, removeFromCart, type CartItem } from '@/api/user'
import { ProductTypeTag } from '@/components/business/ProductTypeTag'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const $router = getRouter()
const router = getRouter()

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

    return { __jsx: () => (
<div className={"vs-4mhdof max-w-[1200px] mx-auto"}><Card ><CardHeader className={"border-b"}><div className={"flex justify-between items-center"}><h2 className={"m-0 text-lg font-bold flex items-center gap-2"}><ShoppingCart className={"w-5 h-5"} />
 购物车 
<span className={"text-sm font-normal text-gray-400"}> (
{cartItems.value?.length}
) </span></h2>
<Button variant={"destructive"} onClick={handleBatchRemove}> 删除选中 (
{selectedItems.value?.length}
) </Button></div></CardHeader>
<CardContent className={"p-0"}><div className={"flex items-center justify-center py-20"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
<><div className={"flex flex-col items-center justify-center py-20 text-gray-400"}><ShoppingCart className={"w-16 h-16 mb-4 text-gray-300"} />
<p className={"text-sm mb-4"}>购物车是空的</p>
<Button onClick={(e) => { $router.push('/user/shop') }}>去逛逛</Button></div>
null</></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
