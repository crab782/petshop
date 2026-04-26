<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { ShoppingCart, Close, InfoFilled } from '@element-plus/icons-vue'
import { Product, addToCart } from '@/api/user'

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
</script>

<template>
  <el-dialog
    v-model="dialogVisible"
    :title="getTitle"
    width="900px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div class="recommend-dialog">
      <div class="recommend-header">
        <div class="header-content">
          <h3 class="header-title">{{ getTitle }}</h3>
          <p class="header-subtitle">{{ getSubtitle }}</p>
        </div>
        <el-button
          type="info"
          size="small"
          plain
          @click="handleLater"
        >
          稍后再说
        </el-button>
      </div>

      <el-divider />

      <div class="recommend-content">
        <div v-if="displayProducts.length === 0" class="empty-state">
          <el-empty description="暂无推荐商品" />
        </div>

        <el-row v-else :gutter="16" class="product-list">
          <el-col
            v-for="product in displayProducts"
            :key="product.id"
            :xs="24"
            :sm="12"
            :md="8"
            :lg="6"
          >
            <el-card
              :class="['product-card', { selected: selectedProductIds.includes(product.id) }]"
              shadow="hover"
              @click="!getStockStatus(product).disabled && handleSelectProduct(product.id)"
            >
              <div class="product-card-content">
                <div class="product-image-wrapper">
                  <el-image
                    :src="product.image || 'https://via.placeholder.com/200x200'"
                    fit="cover"
                    class="product-image"
                  >
                    <template #error>
                      <div class="image-placeholder">
                        <el-icon :size="40"><InfoFilled /></el-icon>
                      </div>
                    </template>
                  </el-image>
                  <div class="product-overlay" v-if="selectedProductIds.includes(product.id)">
                    <el-icon :size="32" color="#fff"><ShoppingCart /></el-icon>
                  </div>
                </div>

                <div class="product-info">
                  <h4 class="product-name" :title="product.name">{{ product.name }}</h4>
                  <p class="product-desc" :title="product.description">{{ product.description || '暂无描述' }}</p>
                  <div class="product-meta">
                    <span class="product-price">{{ formatPrice(product.price) }}</span>
                    <el-tag
                      :type="getStockStatus(product).type"
                      size="small"
                    >
                      {{ getStockStatus(product).text }}
                    </el-tag>
                  </div>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <el-divider />

      <div class="recommend-footer">
        <div class="selected-info">
          <span>已选择 {{ selectedProductIds.length }} 件商品</span>
        </div>
        <div class="action-buttons">
          <el-button @click="handleClose">取消</el-button>
          <el-button
            type="primary"
            :loading="addingToCart"
            :disabled="selectedProductIds.length === 0"
            @click="handleAddToCart"
          >
            <el-icon><ShoppingCart /></el-icon>
            一键加购
          </el-button>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<style scoped>
.recommend-dialog {
  padding: 8px 0;
}

.recommend-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.header-content {
  flex: 1;
}

.header-title {
  font-size: 20px;
  font-weight: bold;
  color: #303133;
  margin: 0 0 8px 0;
}

.header-subtitle {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

.recommend-content {
  min-height: 400px;
  padding: 16px 0;
}

.empty-state {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}

.product-list {
  margin: 0;
}

.product-card {
  cursor: pointer;
  transition: all 0.3s;
  margin-bottom: 16px;
  border: 2px solid transparent;
}

.product-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
}

.product-card.selected {
  border-color: #409eff;
  background-color: #ecf5ff;
}

.product-card-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.product-image-wrapper {
  position: relative;
  width: 100%;
  height: 200px;
  overflow: hidden;
  border-radius: 8px;
  background-color: #f5f7fa;
}

.product-image {
  width: 100%;
  height: 100%;
}

.image-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f5f7fa;
  color: #909399;
}

.product-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(64, 158, 255, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
}

.product-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.product-name {
  font-size: 14px;
  font-weight: bold;
  color: #303133;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  line-height: 1.4;
}

.product-desc {
  font-size: 12px;
  color: #909399;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  line-height: 1.4;
  height: 34px;
}

.product-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: auto;
}

.product-price {
  font-size: 18px;
  font-weight: bold;
  color: #f56c6c;
}

.recommend-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16px;
}

.selected-info {
  font-size: 14px;
  color: #606266;
}

.action-buttons {
  display: flex;
  gap: 12px;
}

@media (max-width: 768px) {
  .recommend-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .header-title {
    font-size: 18px;
  }

  .recommend-footer {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }

  .action-buttons {
    justify-content: stretch;
  }

  .action-buttons .el-button {
    flex: 1;
  }
}
</style>
