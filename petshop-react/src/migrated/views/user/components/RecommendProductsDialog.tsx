// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/user/components/RecommendProductsDialog.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElButton, ElCard, ElCol, ElCompat, ElDialog, ElDivider, ElEmpty, ElIcon, ElImage, ElRow, ElTag } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, computed, watch } from '@/migration/compat'
import { toast } from 'sonner'
import { ShoppingCart, X, Info } from '@/migration/compat/icons'
import { type Product, addToCart } from "@/api/user"
import './RecommendProductsDialog.migrated.css'
import { withDefaults, defineProps, defineEmits } from '@/migration/compat'
import { ElMessage } from '@/migration/compat/element'


export const RecommendProductsDialog = RecommendProductsDialogPage
export default function RecommendProductsDialogPage() {
  const __vm = useCompatSetup(() => {
interface RecommendProductsDialogProps {
  modelValue: boolean
  title?: string
  products?: Product[]
  triggerType?: 'live_pet' | 'payment_success' | 'order_detail'
  orderId?: number
}

const props = withDefaults(defineProps<RecommendProductsDialogProps>(), {
  title: '为您推荐',
  products: () => [],
  triggerType: 'live_pet',
  orderId: undefined
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'add-to-cart': [productIds: number[]]
  'close': []
}>()

const dialogVisible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const selectedProductIds = ref<number[]>([])
const addingToCart = ref(false)

const displayProducts = computed(() => {
  if (props.products && props.products.length > 0) {
    return props.products
  }
  return defaultRecommendProducts.value
})

const defaultRecommendProducts = ref<Product[]>([])

const getTitle = computed(() => {
  if (props.title) {
    return props.title
  }
  
  const titleMap: Record<string, string> = {
    'live_pet': '🐾 接猫必备包',
    'payment_success': '🎉 支付成功！为您推荐',
    'order_detail': '💝 搭配购买更优惠'
  }
  
  return titleMap[props.triggerType] || '为您推荐'
})

const getSubtitle = computed(() => {
  const subtitleMap: Record<string, string> = {
    'live_pet': '新手养宠必备，让爱宠健康成长',
    'payment_success': '感谢您的购买，这些商品可能对您有用',
    'order_detail': '根据您的订单，为您推荐相关商品'
  }
  
  return subtitleMap[props.triggerType] || '精心挑选，只为给您更好的体验'
})

watch(() => props.modelValue, (newVal) => {
  if (newVal) {
    loadRecommendProducts()
  }
})

const loadRecommendProducts = async () => {
  if (props.products && props.products.length > 0) {
    return
  }
  
  try {
    const { getProducts } = await import('@/api/user')
    const params = {
      page: 1,
      pageSize: 6
    }
    
    if (props.triggerType === 'live_pet') {
      params.pageSize = 8
    }
    
    const result = await getProducts(params)
    if (result && Array.isArray(result)) {
      defaultRecommendProducts.value = result.slice(0, params.pageSize)
    }
  } catch (error) {
    console.error('加载推荐商品失败:', error)
  }
}

const handleSelectProduct = (productId: number) => {
  const index = selectedProductIds.value.indexOf(productId)
  if (index > -1) {
    selectedProductIds.value.splice(index, 1)
  } else {
    selectedProductIds.value.push(productId)
  }
}

const handleAddToCart = async () => {
  if (selectedProductIds.value.length === 0) {
    ElMessage.warning('请选择要添加的商品')
    return
  }
  
  addingToCart.value = true
  
  try {
    const { getProductById } = await import('@/api/user')
    
    for (const productId of selectedProductIds.value) {
      const product = await getProductById(productId)
      if (product) {
        await addToCart({ productId, quantity: 1 })
      }
    }
    
    ElMessage.success(`已成功添加 ${selectedProductIds.value.length} 件商品到购物车`)
    emit('add-to-cart', selectedProductIds.value)
    dialogVisible.value = false
    selectedProductIds.value = []
  } catch (error) {
    console.error('添加到购物车失败:', error)
    ElMessage.error('添加到购物车失败，请重试')
  } finally {
    addingToCart.value = false
  }
}

const handleClose = () => {
  emit('close')
  dialogVisible.value = false
  selectedProductIds.value = []
}

const handleLater = () => {
  dialogVisible.value = false
  selectedProductIds.value = []
  ElMessage.info('已为您保存推荐，可在购物车查看')
}

const formatPrice = (price: number) => {
  return '¥' + price.toFixed(2)
}

const getStockStatus = (product: Product) => {
  if (!product.stock) {
    return { text: '售罄', type: 'danger', disabled: true }
  }
  if (product.stock < 10) {
    return { text: '紧张', type: 'warning', disabled: false }
  }
  return { text: '有货', type: 'success', disabled: false }
}

    return { __jsx: () => (
<ElDialog className={"vs-r3gau5"} modelValue={dialogVisible.value} onUpdate={(v) => { dialogVisible.value = v }} title={getTitle.value} width={"900px"} closeOnClickModal={false} onClose={handleClose}><div className={"recommend-dialog"}><div className={"recommend-header"}><div className={"header-content"}><h3 className={"header-title"}>{getTitle.value}</h3>
<p className={"header-subtitle"}>{getSubtitle.value}</p></div>
<ElButton type={"info"} size={"small"} plain={true} onClick={handleLater}> 稍后再说 </ElButton></div>
<ElDivider  />
<div className={"recommend-content"}>{displayProducts.value?.length === 0 ? (<div className={"empty-state"}><ElEmpty description={"暂无推荐商品"} /></div>) : (<ElRow className={"product-list"} gutter={16}>{(displayProducts.value)?.map((product) => (<ElCol key={product.id} xs={24} sm={12} md={8} lg={6}><ElCard shadow={"hover"} onClick={(e) => { !getStockStatus(product).disabled && handleSelectProduct(product.id) }} className={cn("", ['product-card', { selected: selectedProductIds.value?.includes(product.id) }])}><div className={"product-card-content"}><div className={"product-image-wrapper"}><ElImage className={"product-image"} src={product.image || 'https://via.placeholder.com/200x200'} fit={"cover"} vSlotError={() => (<><div className={"image-placeholder"}><ElIcon size={40}><ElCompat __tag="InfoFilled"></ElCompat></ElIcon></div></>)} />
{selectedProductIds.value?.includes(product.id) ? (<div className={"product-overlay"}><ElIcon size={32} color={"#fff"}><ShoppingCart  /></ElIcon></div>) : null}</div>
<div className={"product-info"}><h4 className={"product-name"} title={product.name}>{product.name}</h4>
<p className={"product-desc"} title={product.description}>{product.description || '暂无描述'}</p>
<div className={"product-meta"}><span className={"product-price"}>{formatPrice(product.price)}</span>
<ElTag type={getStockStatus(product).type} size={"small"}>{getStockStatus(product).text}</ElTag></div></div></div></ElCard></ElCol>))}</ElRow>)}
null</div>
<ElDivider  />
<div className={"recommend-footer"}><div className={"selected-info"}><span >已选择 
{selectedProductIds.value?.length}
 件商品</span></div>
<div className={"action-buttons"}><ElButton onClick={handleClose}>取消</ElButton>
<ElButton type={"primary"} loading={addingToCart.value} disabled={selectedProductIds.value?.length === 0} onClick={handleAddToCart}><ElIcon ><ShoppingCart  /></ElIcon>
 一键加购 </ElButton></div></div></div></ElDialog>
    ) }
  })
  return __vm.__jsx()
}
