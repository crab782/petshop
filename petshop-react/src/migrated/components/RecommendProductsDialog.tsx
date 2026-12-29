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
<div className={"min-h-[200px]"}><div className={"flex flex-col items-center justify-center py-12 text-gray-400"}><PawPrint className={"w-16 h-16 mb-4 text-gray-300"} />
<p className={"text-sm"}>暂无推荐商品</p></div>
null</div>
<DialogFooter className={"flex-row justify-between gap-3 sm:justify-between"}><Button variant={"outline"} onClick={remindLater}> 稍后提醒 </Button>
<Button disabled={selectedProducts.value?.length === 0} onClick={handleAddToCart}> 一键加购 (
{selectedProducts.value?.length}
) </Button></DialogFooter></DialogContent></Dialog>
    ) }
  })
  return __vm.__jsx()
}
