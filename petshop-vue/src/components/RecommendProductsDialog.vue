<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { toast } from 'sonner'
import { ShoppingCart, X, PawPrint, Package } from 'lucide-vue-next'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog'
import Button from '@/components/ui/button/Button.vue'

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
</script>

<template>
  <Dialog :open="visible" @update:open="(val) => visible = val">
    <DialogContent class="sm:max-w-[600px]" @interact-outside="(e) => e.preventDefault()">
      <DialogHeader>
        <div class="flex items-center justify-between w-full">
          <DialogTitle class="flex items-center gap-2 text-base font-bold text-gray-800">
            <ShoppingCart class="w-5 h-5" />
            {{ title }}
          </DialogTitle>
          <button
            type="button"
            class="rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
            @click="handleClose"
          >
            <X class="w-4 h-4" />
            <span class="sr-only">Close</span>
          </button>
        </div>
      </DialogHeader>

      <div class="min-h-[200px]">
        <div
          v-if="!recommendProducts || recommendProducts.length === 0"
          class="flex flex-col items-center justify-center py-12 text-gray-400"
        >
          <PawPrint class="w-16 h-16 mb-4 text-gray-300" />
          <p class="text-sm">暂无推荐商品</p>
        </div>

        <div v-else class="flex flex-col gap-3 max-h-[400px] overflow-y-auto pr-1">
          <div
            v-for="product in recommendProducts"
            :key="product.id"
            :class="[
              'flex items-center p-3 border-2 rounded-lg cursor-pointer transition-all duration-200',
              selectedProducts.includes(product.id)
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-blue-400 hover:bg-gray-50'
            ]"
            @click="toggleSelection(product.id)"
          >
            <button
              type="button"
              role="checkbox"
              :aria-checked="selectedProducts.includes(product.id)"
              :class="[
                'w-5 h-5 rounded border-2 flex items-center justify-center transition-colors shrink-0',
                selectedProducts.includes(product.id)
                  ? 'bg-blue-500 border-blue-500'
                  : 'border-gray-300 bg-white'
              ]"
              @click.stop="toggleSelection(product.id)"
            >
              <svg
                v-if="selectedProducts.includes(product.id)"
                class="w-3 h-3 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
              </svg>
            </button>

            <div class="relative w-20 h-20 rounded-lg overflow-hidden mx-3 shrink-0 bg-gray-100">
              <img
                :src="product.image || 'https://placeholder.com/80x80'"
                :alt="product.name"
                class="w-full h-full object-cover"
                @error="handleImageError"
              />
              <div
                class="absolute inset-0 hidden items-center justify-center bg-gray-100 text-3xl"
              >
                <span>🐾</span>
              </div>
            </div>

            <div class="flex-1 flex flex-col gap-1 min-w-0">
              <div class="flex items-center gap-2 min-w-0">
                <span class="text-sm font-medium text-gray-800 truncate flex-1">
                  {{ product.name }}
                </span>
                <span
                  v-if="product.productType"
                  :class="[
                    'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium',
                    product.productType === 'live_pet'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-green-100 text-green-700'
                  ]"
                >
                  <PawPrint v-if="product.productType === 'live_pet'" class="w-3 h-3" />
                  <Package v-else class="w-3 h-3" />
                  {{ product.productType === 'live_pet' ? '活体宠物' : '宠物周边' }}
                </span>
              </div>
              <div class="flex gap-3 text-xs text-gray-500">
                <span
                  v-if="product.category"
                  class="inline-flex items-center px-2 py-0.5 bg-blue-50 rounded"
                >
                  {{ product.category }}
                </span>
                <span
                  v-if="product.sales"
                  class="inline-flex items-center px-2 py-0.5 bg-blue-50 rounded"
                >
                  销量：{{ product.sales }}
                </span>
              </div>
            </div>

            <div class="text-right shrink-0 ml-2">
              <span class="text-lg font-bold text-red-500">
                ¥{{ product.price.toFixed(2) }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <DialogFooter class="flex-row justify-between gap-3 sm:justify-between">
        <Button variant="outline" @click="remindLater">
          稍后提醒
        </Button>
        <Button
          :disabled="selectedProducts.length === 0"
          @click="handleAddToCart"
        >
          一键加购 ({{ selectedProducts.length }})
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
