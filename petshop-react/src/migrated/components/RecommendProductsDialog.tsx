// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/RecommendProductsDialog.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed, watch } from '@/migration/compat'
import { toast } from 'sonner'
import { ShoppingCart, X, PawPrint, Package } from '@/migration/compat/icons'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { defineProps, defineEmits } from '@/migration/compat'
const title: any = undefined
const recommendProducts: any = undefined



export const RecommendProductsDialog = RecommendProductsDialogPage
export default function RecommendProductsDialogPage() {
  const __vm = useCompatSetup(() => {
interface Product {
  id: number
  name: string
  price: number
  image?: string
  productType?: 'live_pet' | 'pet_supplies'
  category?: string
  sales?: number
}

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  recommendProducts: {
    type: Array as () => Product[],
    default: () => []
  },
  title: {
    type: String,
    default: '为您推荐'
  },
  autoClose: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  'add-to-cart': [productId: number]
  'close': []
}>()

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const selectedProducts = ref<number[]>([])

const toggleSelection = (productId: number) => {
  const idx = selectedProducts.value.indexOf(productId)
  if (idx > -1) {
    selectedProducts.value.splice(idx, 1)
  } else {
    selectedProducts.value.push(productId)
  }
}

const handleAddToCart = async () => {
  if (selectedProducts.value.length === 0) {
    toast.warning('请选择要添加的商品')
    return
  }
  
  for (const productId of selectedProducts.value) {
    emit('add-to-cart', productId)
  }
  
  toast.success(`已添加 ${selectedProducts.value.length} 件商品到购物车`)
  visible.value = false
  selectedProducts.value = []
}

const handleClose = () => {
  emit('close')
  if (!props.autoClose) {
    visible.value = false
  }
}

const remindLater = () => {
  toast.info('稍后提醒')
  visible.value = false
}

const handleImageError = (event: Event) => {
  const target = event.target as HTMLImageElement
  target.style.display = 'none'
  const placeholder = target.nextElementSibling as HTMLElement
  if (placeholder) {
    placeholder.style.display = 'flex'
  }
}

watch(() => props.modelValue, (val) => {
  if (val) {
    selectedProducts.value = []
  }
})

    return { __jsx: () => (
<Dialog className={"vs-52edn6"} open={visible.value} onOpenChange={(val) => { visible.value = val }}><DialogContent className={"sm:max-w-[600px]"} onInteractOutside={(e) => { e.preventDefault() }}><DialogHeader ><div className={"flex items-center justify-between w-full"}><DialogTitle className={"flex items-center gap-2 text-base font-bold text-gray-800"}><ShoppingCart className={"w-5 h-5"} />
 
{title}</DialogTitle>
<button className={"rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"} type={"button"} onClick={handleClose}><X className={"w-4 h-4"} />
<span className={"sr-only"}>Close</span></button></div></DialogHeader>
<div className={"min-h-[200px]"}>{!recommendProducts || recommendProducts.length === 0 ? (<div className={"flex flex-col items-center justify-center py-12 text-gray-400"}><PawPrint className={"w-16 h-16 mb-4 text-gray-300"} />
<p className={"text-sm"}>暂无推荐商品</p></div>) : (<div className={"flex flex-col gap-3 max-h-[400px] overflow-y-auto pr-1"}>{(recommendProducts)?.map((product) => (<div key={product.id} onClick={(e) => { toggleSelection(product.id) }} className={cn("", [
              'flex items-center p-3 border-2 rounded-lg cursor-pointer transition-all duration-200',
              selectedProducts.value?.includes(product.id)
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-blue-400 hover:bg-gray-50'
            ])}><button type={"button"} role={"checkbox"} ariaChecked={selectedProducts.value?.includes(product.id)} onClick={(e) => { e.stopPropagation(); toggleSelection(product.id) }} className={cn("", [
                'w-5 h-5 rounded border-2 flex items-center justify-center transition-colors shrink-0',
                selectedProducts.value?.includes(product.id)
                  ? 'bg-blue-500 border-blue-500'
                  : 'border-gray-300 bg-white'
              ])}>{selectedProducts.value?.includes(product.id) ? (<svg className={"w-3 h-3 text-white"} fill={"none"} stroke={"currentColor"} viewBox={"0 0 24 24"}><path strokeLinecap={"round"} strokeLinejoin={"round"} strokeWidth={"3"} d={"M5 13l4 4L19 7"} /></svg>) : null}</button>
<div className={"relative w-20 h-20 rounded-lg overflow-hidden mx-3 shrink-0 bg-gray-100"}><img className={"w-full h-full object-cover"} src={product.image || 'https://placeholder.com/80x80'} alt={product.name} onError={handleImageError} />
<div className={"absolute inset-0 hidden items-center justify-center bg-gray-100 text-3xl"}><span >🐾</span></div></div>
<div className={"flex-1 flex flex-col gap-1 min-w-0"}><div className={"flex items-center gap-2 min-w-0"}><span className={"text-sm font-medium text-gray-800 truncate flex-1"}>{product.name}</span>
{product.productType ? (<span className={cn("", [
                    'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium',
                    product.productType === 'live_pet'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-green-100 text-green-700'
                  ])}>{product.productType === 'live_pet' ? (<PawPrint className={"w-3 h-3"} />) : (<Package className={"w-3 h-3"} />)}
null
 
{product.productType === 'live_pet' ? '活体宠物' : '宠物周边'}</span>) : null}</div>
<div className={"flex gap-3 text-xs text-gray-500"}>{product.category ? (<span className={"inline-flex items-center px-2 py-0.5 bg-blue-50 rounded"}>{product.category}</span>) : null}
{product.sales ? (<span className={"inline-flex items-center px-2 py-0.5 bg-blue-50 rounded"}> 销量：
{product.sales}</span>) : null}</div></div>
<div className={"text-right shrink-0 ml-2"}><span className={"text-lg font-bold text-red-500"}> ¥
{product.price.toFixed(2)}</span></div></div>))}</div>)}
null</div>
<DialogFooter className={"flex-row justify-between gap-3 sm:justify-between"}><Button variant={"outline"} onClick={remindLater}> 稍后提醒 </Button>
<Button disabled={selectedProducts.value?.length === 0} onClick={handleAddToCart}> 一键加购 (
{selectedProducts.value?.length}
) </Button></DialogFooter></DialogContent></Dialog>
    ) }
  })
  return __vm.__jsx()
}
