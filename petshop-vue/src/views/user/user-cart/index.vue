<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Delete, ShoppingTrolley, Warning, Clock, Van, Plus, File } from '@element-plus/icons-vue'
import { getCart, updateCartItem, removeFromCart, type CartItem } from '@/api/user'
import ProductTypeTag from '@/components/ProductTypeTag.vue'

const router = useRouter()

const loading = ref(false)
const cartItems = ref<CartItem[]>([])
const selectedItems = ref<number[]>([])

interface GroupedCartItems {
  live_pet: CartItem[]
  pet_supplies: CartItem[]
}

interface CartItemExtended extends CartItem {
  category?: string
  categoryId?: number
  expiryDate?: string
  isNearExpiry?: boolean
  prescriptionRequired?: boolean
  prescriptionUploaded?: boolean
  purchaseLimit?: number
  restrictedRegions?: string
  customFields?: string
  customInfoFilled?: boolean
  coldChain?: boolean
  largeSize?: boolean
  userRegion?: string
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
    cartItems.value = (res.data || res || []).map((item: any) => ({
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
    ElMessage.error('获取购物车失败，请稍后重试')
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

const getCannotCheckoutReason = (item: CartItemExtended) => {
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
    ElMessage.warning('活体宠物商品限购1件')
    return
  }
  try {
    await updateCartItem(item.id, quantity)
    item.quantity = quantity
  } catch (error) {
    console.error('更新数量失败:', error)
    ElMessage.error('更新数量失败，请稍后重试')
    fetchCart()
  }
}

const handleRemove = async (item: CartItem) => {
  try {
    await ElMessageBox.confirm('确定要从购物车中移除该商品吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await removeFromCart(item.id)
    ElMessage.success('已移除')
    fetchCart()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('移除商品失败:', error)
      ElMessage.error('移除商品失败，请稍后重试')
    }
  }
}

const handleBatchRemove = async () => {
  if (selectedItems.value.length === 0) {
    ElMessage.warning('请选择要删除的商品')
    return
  }
  try {
    await ElMessageBox.confirm(`确定要删除选中的 ${selectedItems.value.length} 件商品吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    for (const id of selectedItems.value) {
      const item = cartItems.value.find((i) => i.id === id)
      if (item) {
        await removeFromCart(item.id)
      }
    }
    ElMessage.success('已删除选中商品')
    fetchCart()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('批量删除商品失败:', error)
      ElMessage.error('批量删除商品失败，请稍后重试')
    }
  }
}

const handleSelectAll = (val: boolean) => {
  selectedItems.value = val ? cartItems.value.map((item) => item.id) : []
}

const handleSettle = () => {
  if (selectedItems.value.length === 0) {
    ElMessage.warning('请选择要结算的商品')
    return
  }
  
  const selectedCartItems = cartItems.value.filter((item) =>
    selectedItems.value.includes(item.id)
  )
  
  for (const item of selectedCartItems) {
    if (item.prescriptionRequired && !item.prescriptionUploaded) {
      ElMessage.warning(`商品"${item.productName}"需要上传处方才能结算`)
      return
    }
    if (item.customFields && !item.customInfoFilled) {
      ElMessage.warning(`商品"${item.productName}"需要填写定制信息才能结算`)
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

onMounted(() => {
  fetchCart()
})
</script>

<template>
  <div class="cart-page">
    <el-card>
      <template #header>
        <div class="header">
          <h2>
            <el-icon><ShoppingTrolley /></el-icon>
            购物车
            <span v-if="cartItems.length > 0" class="cart-count">({{ cartItems.length }})</span>
          </h2>
          <el-button
            v-if="selectedItems.length > 0"
            type="danger"
            plain
            @click="handleBatchRemove"
          >
            删除选中 ({{ selectedItems.length }})
          </el-button>
        </div>
      </template>

      <div v-loading="loading">
        <el-empty v-if="cartItems.length === 0" description="购物车是空的">
          <el-button type="primary" @click="$router.push('/user/shop')">去逛逛</el-button>
        </el-empty>

        <div v-else class="cart-container">
          <div class="cart-main">
            <!-- 活体宠物警告提示 -->
            <el-alert
              v-if="hasLivePets"
              title="注意：活体宠物商品仅支持专用物流配送或线下自提"
              type="warning"
              :closable="false"
              show-icon
              class="live-pet-warning"
            />

            <!-- 混合购物车分组显示 -->
            <template v-if="hasMixedCart">
              <!-- 活体宠物组 -->
              <div v-if="groupedItems.live_pet.length > 0" class="cart-group">
                <div class="group-header">
                  <ProductTypeTag type="live_pet" />
                  <span class="group-title">活体宠物</span>
                  <span class="group-count">({{ groupedItems.live_pet.length }}件)</span>
                  <span class="group-subtotal">
                    小计: ¥{{ groupSubtotal(groupedItems.live_pet).toFixed(2) }}
                  </span>
                </div>
                <el-table :data="groupedItems.live_pet" style="width: 100%" row-key="id">
                  <el-table-column width="60" align="center">
                    <template #header>
                      <el-checkbox
                        :model-value="groupedItems.live_pet.every(item => selectedItems.includes(item.id))"
                        @change="(val: boolean) => {
                          if (val) {
                            groupedItems.live_pet.forEach(item => {
                              if (!selectedItems.includes(item.id)) selectedItems.push(item.id)
                            })
                          } else {
                            groupedItems.live_pet.forEach(item => {
                              const idx = selectedItems.indexOf(item.id)
                              if (idx > -1) selectedItems.splice(idx, 1)
                            })
                          }
                        }"
                      />
                    </template>
                    <template #default="{ row }">
                      <el-checkbox
                        v-model="selectedItems"
                        :value="row.id"
                        :checked="selectedItems.includes(row.id)"
                      />
                    </template>
                  </el-table-column>

                  <el-table-column label="商品" min-width="300">
                    <template #default="{ row }">
                      <div class="product-cell">
                        <el-image
                          :src="row.productImage || 'https://placeholder.com/80x80'"
                          fit="cover"
                          class="product-image"
                        >
                          <template #error>
                            <div class="image-error">
                              <span>🐾</span>
                            </div>
                          </template>
                        </el-image>
                        <div class="product-info">
                          <div class="product-name-row">
                            <span class="product-name">{{ row.productName }}</span>
                            <ProductTypeTag :type="row.productType || 'pet_supplies'" />
                          </div>
                          <span class="product-merchant">{{ row.merchantName }}</span>
                          <div v-if="row.productType === 'live_pet'" class="pet-info">
                            <span v-if="row.petBreed" class="pet-breed">品种: {{ row.petBreed }}</span>
                            <span v-if="row.petGender" class="pet-gender">
                              性别: {{ row.petGender === 'male' ? '公' : '母' }}
                            </span>
                          </div>
                        </div>
                      </div>
                    </template>
                  </el-table-column>

                  <el-table-column prop="price" label="单价" width="120" align="center">
                    <template #default="{ row }">
                      <span class="price">¥{{ row.price.toFixed(2) }}</span>
                    </template>
                  </el-table-column>

                  <el-table-column label="数量" width="180" align="center">
                    <template #default="{ row }">
                      <el-input-number
                        :model-value="row.quantity"
                        :min="1"
                        :max="row.productType === 'live_pet' ? 1 : 99"
                        size="small"
                        @change="(val: number) => handleQuantityChange(row, val)"
                      />
                      <span v-if="row.productType === 'live_pet'" class="limit-note">限购1件</span>
                    </template>
                  </el-table-column>

                  <el-table-column label="小计" width="120" align="center">
                    <template #default="{ row }">
                      <span class="subtotal">¥{{ subtotal(row).toFixed(2) }}</span>
                    </template>
                  </el-table-column>

                  <el-table-column label="操作" width="100" align="center">
                    <template #default="{ row }">
                      <el-button
                        type="danger"
                        :icon="Delete"
                        text
                        @click="handleRemove(row)"
                      >
                        删除
                      </el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </div>

              <!-- 宠物周边组 -->
              <div v-if="groupedItems.pet_supplies.length > 0" class="cart-group">
                <div class="group-header">
                  <ProductTypeTag type="pet_supplies" />
                  <span class="group-title">宠物周边</span>
                  <span class="group-count">({{ groupedItems.pet_supplies.length }}件)</span>
                  <span class="group-subtotal">
                    小计: ¥{{ groupSubtotal(groupedItems.pet_supplies).toFixed(2) }}
                  </span>
                </div>
                <el-table :data="groupedItems.pet_supplies" style="width: 100%" row-key="id">
                  <el-table-column width="60" align="center">
                    <template #header>
                      <el-checkbox
                        :model-value="groupedItems.pet_supplies.every(item => selectedItems.includes(item.id))"
                        @change="(val: boolean) => {
                          if (val) {
                            groupedItems.pet_supplies.forEach(item => {
                              if (!selectedItems.includes(item.id)) selectedItems.push(item.id)
                            })
                          } else {
                            groupedItems.pet_supplies.forEach(item => {
                              const idx = selectedItems.indexOf(item.id)
                              if (idx > -1) selectedItems.splice(idx, 1)
                            })
                          }
                        }"
                      />
                    </template>
                    <template #default="{ row }">
                      <el-checkbox
                        v-model="selectedItems"
                        :value="row.id"
                        :checked="selectedItems.includes(row.id)"
                      />
                    </template>
                  </el-table-column>

                  <el-table-column label="商品" min-width="300">
                    <template #default="{ row }">
                      <div class="product-cell">
                        <el-image
                          :src="row.productImage || 'https://placeholder.com/80x80'"
                          fit="cover"
                          class="product-image"
                        >
                          <template #error>
                            <div class="image-error">
                              <span>🐾</span>
                            </div>
                          </template>
                        </el-image>
                        <div class="product-info">
                          <div class="product-name-row">
                            <span class="product-name">{{ row.productName }}</span>
                            <ProductTypeTag :type="row.productType || 'pet_supplies'" />
                          </div>
                          <span class="product-merchant">{{ row.merchantName }}</span>
                        </div>
                      </div>
                    </template>
                  </el-table-column>

                  <el-table-column prop="price" label="单价" width="120" align="center">
                    <template #default="{ row }">
                      <span class="price">¥{{ row.price.toFixed(2) }}</span>
                    </template>
                  </el-table-column>

                  <el-table-column label="数量" width="180" align="center">
                    <template #default="{ row }">
                      <el-input-number
                        :model-value="row.quantity"
                        :min="1"
                        :max="99"
                        size="small"
                        @change="(val: number) => handleQuantityChange(row, val)"
                      />
                    </template>
                  </el-table-column>

                  <el-table-column label="小计" width="120" align="center">
                    <template #default="{ row }">
                      <span class="subtotal">¥{{ subtotal(row).toFixed(2) }}</span>
                    </template>
                  </el-table-column>

                  <el-table-column label="操作" width="100" align="center">
                    <template #default="{ row }">
                      <el-button
                        type="danger"
                        :icon="Delete"
                        text
                        @click="handleRemove(row)"
                      >
                        删除
                      </el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </template>

            <!-- 非混合购物车，统一显示 -->
            <template v-else>
              <el-table :data="cartItems" style="width: 100%" row-key="id">
                <el-table-column width="60" align="center">
                  <template #header>
                    <el-checkbox
                      :model-value="allSelected"
                      :indeterminate="isIndeterminate"
                      @change="handleSelectAll"
                    />
                  </template>
                  <template #default="{ row }">
                    <el-checkbox
                      v-model="selectedItems"
                      :value="row.id"
                      :checked="selectedItems.includes(row.id)"
                    />
                  </template>
                </el-table-column>

                <el-table-column label="商品" min-width="300">
                  <template #default="{ row }">
                    <div class="product-cell">
                      <el-image
                        :src="row.productImage || 'https://placeholder.com/80x80'"
                        fit="cover"
                        class="product-image"
                      >
                        <template #error>
                          <div class="image-error">
                            <span>🐾</span>
                          </div>
                        </template>
                      </el-image>
                      <div class="product-info">
                        <div class="product-name-row">
                          <span class="product-name">{{ row.productName }}</span>
                          <ProductTypeTag :type="row.productType || 'pet_supplies'" />
                        </div>
                        <span class="product-merchant">{{ row.merchantName }}</span>
                        <div v-if="row.productType === 'live_pet'" class="pet-info">
                          <span v-if="row.petBreed" class="pet-breed">品种: {{ row.petBreed }}</span>
                          <span v-if="row.petGender" class="pet-gender">
                            性别: {{ row.petGender === 'male' ? '公' : '母' }}
                          </span>
                        </div>
                      </div>
                    </div>
                  </template>
                </el-table-column>

                <el-table-column prop="price" label="单价" width="120" align="center">
                  <template #default="{ row }">
                    <span class="price">¥{{ row.price.toFixed(2) }}</span>
                  </template>
                </el-table-column>

                <el-table-column label="数量" width="180" align="center">
                  <template #default="{ row }">
                    <el-input-number
                      :model-value="row.quantity"
                      :min="1"
                      :max="row.productType === 'live_pet' ? 1 : 99"
                      size="small"
                      @change="(val: number) => handleQuantityChange(row, val)"
                    />
                    <span v-if="row.productType === 'live_pet'" class="limit-note">限购1件</span>
                  </template>
                </el-table-column>

                <el-table-column label="小计" width="120" align="center">
                  <template #default="{ row }">
                    <span class="subtotal">¥{{ subtotal(row).toFixed(2) }}</span>
                  </template>
                </el-table-column>

                <el-table-column label="操作" width="100" align="center">
                  <template #default="{ row }">
                    <el-button
                      type="danger"
                      :icon="Delete"
                      text
                      @click="handleRemove(row)"
                    >
                      删除
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
            </template>
          </div>

          <div class="cart-sidebar">
            <el-card shadow="hover" class="settlement-card">
              <h3 class="settlement-title">结算信息</h3>

              <div class="settlement-row">
                <span class="settlement-label">已选商品</span>
                <span class="settlement-value">{{ selectedItems.length }} 种</span>
              </div>

              <div class="settlement-row">
                <span class="settlement-label">商品总数</span>
                <span class="settlement-value">{{ totalQuantity }} 件</span>
              </div>

              <!-- 混合购物车显示分组小计 -->
              <template v-if="hasMixedCart">
                <el-divider style="margin: 12px 0" />
                <div class="settlement-row">
                  <div class="type-label">
                    <ProductTypeTag type="live_pet" />
                    <span>活体宠物</span>
                  </div>
                  <span class="settlement-value">¥{{ livePetTotal.toFixed(2) }}</span>
                </div>
                <div class="settlement-row">
                  <div class="type-label">
                    <ProductTypeTag type="pet_supplies" />
                    <span>宠物周边</span>
                  </div>
                  <span class="settlement-value">¥{{ petSuppliesTotal.toFixed(2) }}</span>
                </div>
              </template>

              <el-divider style="margin: 16px 0" />

              <div class="settlement-row total-row">
                <span class="settlement-label">应付金额</span>
                <span class="settlement-amount">¥{{ totalAmount.toFixed(2) }}</span>
              </div>

              <el-button
                type="primary"
                class="settle-btn"
                :disabled="selectedItems.length === 0 || !canCheckout"
                @click="handleSettle"
              >
                去结算 ({{ selectedItems.length }})
              </el-button>
              
              <div v-if="selectedItems.length > 0 && !canCheckout" class="checkout-warning">
                <el-alert
                  title="部分商品不满足结算条件"
                  type="warning"
                  :closable="false"
                  show-icon
                  class="warning-alert"
                />
              </div>

              <div class="select-all-row">
                <el-checkbox
                  :model-value="allSelected"
                  :indeterminate="isIndeterminate"
                  @change="handleSelectAll"
                >
                  全选
                </el-checkbox>
              </div>
            </el-card>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.cart-page {
  max-width: 1200px;
  margin: 0 auto;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: bold;
  display: flex;
  align-items: center;
  gap: 8px;
}

.cart-count {
  font-size: 14px;
  font-weight: normal;
  color: #909399;
}

.cart-container {
  display: flex;
  gap: 20px;
}

.cart-main {
  flex: 1;
  min-width: 0;
}

.cart-sidebar {
  width: 280px;
  flex-shrink: 0;
}

.live-pet-warning {
  margin-bottom: 16px;
}

.cart-group {
  margin-bottom: 24px;
}

.group-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background-color: #f5f7fa;
  border-radius: 8px 8px 0 0;
  border: 1px solid #ebeef5;
  border-bottom: none;
}

.group-title {
  font-size: 14px;
  font-weight: bold;
  color: #303133;
}

.group-count {
  font-size: 12px;
  color: #909399;
}

.group-subtotal {
  margin-left: auto;
  font-size: 14px;
  color: #f56c6c;
  font-weight: bold;
}

.product-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.product-image {
  width: 80px;
  height: 80px;
  border-radius: 8px;
  flex-shrink: 0;
}

.image-error {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f5f7fa;
  font-size: 32px;
}

.product-info {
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

.product-merchant {
  font-size: 12px;
  color: #909399;
}

.pet-info {
  display: flex;
  gap: 12px;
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

.limit-note {
  font-size: 12px;
  color: #e6a23c;
  margin-left: 8px;
}

.category-row {
  margin: 4px 0;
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

.limit-info {
  margin: 4px 0;
}

.warning-info {
  margin: 6px 0;
  width: 100%;
}

.prescription-warning,
.custom-warning {
  padding: 8px 12px;
  font-size: 12px;
}

.price {
  color: #606266;
  font-weight: 500;
}

.subtotal {
  color: #f56c6c;
  font-weight: bold;
  font-size: 14px;
}

.settlement-card {
  position: sticky;
  top: 20px;
}

.settlement-title {
  margin: 0 0 16px 0;
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.settlement-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.settlement-label {
  color: #606266;
  font-size: 14px;
}

.settlement-value {
  color: #303133;
  font-size: 14px;
}

.type-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #606266;
}

.total-row {
  margin-bottom: 0;
}

.settlement-amount {
  color: #f56c6c;
  font-size: 24px;
  font-weight: bold;
}

.settle-btn {
  width: 100%;
  margin-top: 20px;
  height: 44px;
  font-size: 16px;
}

.select-all-row {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
  text-align: center;
}

.checkout-warning {
  margin-top: 12px;
}

.warning-alert {
  font-size: 12px;
  padding: 8px 12px;
}

@media (max-width: 768px) {
  .cart-container {
    flex-direction: column;
  }

  .cart-sidebar {
    width: 100%;
  }

  .settlement-card {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    border-radius: 16px 16px 0 0;
    z-index: 100;
    box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.1);
  }
}
</style>
