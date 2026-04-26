<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { ShoppingTrolley, Close } from '@element-plus/icons-vue'
import ProductTypeTag from './ProductTypeTag.vue'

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
    ElMessage.warning('请选择要添加的商品')
    return
  }
  
  for (const productId of selectedProducts.value) {
    emit('add-to-cart', productId)
  }
  
  ElMessage.success(`已添加 ${selectedProducts.value.length} 件商品到购物车`)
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
  ElMessage.info('稍后提醒')
  visible.value = false
}

watch(() => props.modelValue, (val) => {
  if (val) {
    selectedProducts.value = []
  }
})
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="title"
    width="600px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <template #header>
      <div class="dialog-header">
        <span class="dialog-title">
          <el-icon><ShoppingTrolley /></el-icon>
          {{ title }}
        </span>
        <el-button text :icon="Close" @click="handleClose" />
      </div>
    </template>

    <div v-loading="!recommendProducts || recommendProducts.length === 0">
      <el-empty v-if="!recommendProducts || recommendProducts.length === 0" description="暂无推荐商品" />
      
      <div v-else class="product-list">
        <div
          v-for="product in recommendProducts"
          :key="product.id"
          :class="['product-item', { selected: selectedProducts.includes(product.id) }]"
          @click="toggleSelection(product.id)"
        >
          <el-checkbox
            :model-value="selectedProducts.includes(product.id)"
            @click.stop="toggleSelection(product.id)"
          />
          
          <el-image
            :src="product.image || 'https://placeholder.com/80x80'"
            fit="cover"
            class="product-image"
          >
            <template #error>
              <div class="image-placeholder">
                <span>🐾</span>
              </div>
            </template>
          </el-image>
          
          <div class="product-info">
            <div class="product-name-row">
              <span class="product-name">{{ product.name }}</span>
              <ProductTypeTag v-if="product.productType" :type="product.productType" />
            </div>
            <div class="product-meta">
              <span v-if="product.category" class="category">{{ product.category }}</span>
              <span v-if="product.sales" class="sales">销量：{{ product.sales }}</span>
            </div>
          </div>
          
          <div class="product-price">
            <span class="price">¥{{ product.price.toFixed(2) }}</span>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="remindLater">稍后提醒</el-button>
        <el-button
          type="primary"
          :disabled="selectedProducts.length === 0"
          @click="handleAddToCart"
        >
          一键加购 ({{ selectedProducts.length }})
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped>
.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.dialog-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.product-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 400px;
  overflow-y: auto;
}

.product-item {
  display: flex;
  align-items: center;
  padding: 12px;
  border: 2px solid #e4e7ed;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.product-item:hover {
  border-color: #409eff;
  background-color: #f5f7fa;
}

.product-item.selected {
  border-color: #409eff;
  background-color: #ecf5ff;
}

.product-image {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  margin: 0 12px;
  flex-shrink: 0;
}

.image-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f5f7fa;
  font-size: 32px;
}

.product-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.product-name-row {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.product-name {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
}

.product-meta {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #909399;
}

.category,
.sales {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  background-color: #f0f9ff;
  border-radius: 4px;
}

.product-price {
  text-align: right;
  flex-shrink: 0;
}

.price {
  font-size: 18px;
  font-weight: bold;
  color: #f56c6c;
}

.dialog-footer {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}
</style>
