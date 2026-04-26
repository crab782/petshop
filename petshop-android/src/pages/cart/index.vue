<template>
  <PageContainer title="购物车">
    <van-checkbox-group v-model="selectedIds">
      <div class="cart-container" v-if="cartItems.length > 0">
        <div class="cart-header">
          <van-checkbox
            :model-value="isAllSelected"
            @click="toggleAll"
            shape="square"
            icon-size="18"
          >
            全选
          </van-checkbox>
          <van-button size="small" type="primary" text @click="handleEdit">
            {{ isEditing ? '完成' : '编辑' }}
          </van-button>
        </div>

        <van-swipe-cell v-for="item in cartItems" :key="item.id">
          <van-card
            class="cart-card"
            :price="item.price.toFixed(2)"
            :title="item.productName"
            :thumb="item.productImage || 'https://via.placeholder.com/100'"
            @click="goToProduct(item.productId)"
          >
            <template #tags>
              <span class="merchant-name">{{ item.merchantName }}</span>
            </template>
            <template #num>
              <van-stepper
                v-model="item.quantity"
                min="1"
                :max="99"
                @change="handleQuantityChange(item)"
                @click.stop
              />
            </template>
            <template #footer>
              <div class="card-footer">
                <van-checkbox
                  :model-value="selectedIds.includes(item.id)"
                  @click="toggleItem(item.id)"
                  shape="square"
                  icon-size="18"
                  @click.stop
                />
                <span class="subtotal">
                  小计: ¥{{ (item.price * item.quantity).toFixed(2) }}
                </span>
              </div>
            </template>
          </van-card>
          <template #right>
            <van-button
              square
              type="danger"
              text="删除"
              class="delete-btn"
              @click="handleDelete(item.id)"
            />
          </template>
        </van-swipe-cell>
      </div>

      <van-empty v-else description="购物车是空的" image="https://via.placeholder.com/200">
        <template #bottom>
          <van-button type="primary" round @click="goShopping">
            去逛逛
          </van-button>
        </template>
      </van-empty>
    </van-checkbox-group>

    <van-submit-bar
      v-if="cartItems.length > 0"
      class="submit-bar"
      :price="totalPrice * 100"
      button-text="结算"
      :disabled="selectedIds.length === 0"
      @submit="handleCheckout"
    >
      <van-checkbox
        v-model="allSelected"
        shape="square"
        icon-size="18"
        @click="toggleAll"
      >
        全选
      </van-checkbox>
    </van-submit-bar>
  </PageContainer>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast, showConfirmDialog } from 'vant'
import PageContainer from '@/components/PageContainer.vue'
import { getCart, updateCartItem, removeFromCart, batchRemoveFromCart } from '@/api/user'
import type { CartItem } from '@/types'

const router = useRouter()

const cartItems = ref<CartItem[]>([])
const selectedIds = ref<number[]>([])
const allSelected = ref(false)
const isEditing = ref(false)

const isAllSelected = computed(() => {
  return cartItems.value.length > 0 && selectedIds.value.length === cartItems.value.length
})

const totalPrice = computed(() => {
  return cartItems.value
    .filter((item) => selectedIds.value.includes(item.id))
    .reduce((sum, item) => sum + item.price * item.quantity, 0)
})

const fetchCartItems = async () => {
  try {
    const data = await getCart()
    cartItems.value = data || []
    selectedIds.value = data?.map((item: CartItem) => item.id) || []
  } catch (error: any) {
    showToast(error.message || '获取购物车失败')
  }
}

const handleQuantityChange = async (item: CartItem) => {
  try {
    await updateCartItem(item.id, item.quantity)
  } catch (error: any) {
    showToast(error.message || '更新数量失败')
    fetchCartItems()
  }
}

const handleDelete = async (id: number) => {
  try {
    await removeFromCart(id)
    showToast('删除成功')
    cartItems.value = cartItems.value.filter((item) => item.id !== id)
    selectedIds.value = selectedIds.value.filter((sid) => sid !== id)
  } catch (error: any) {
    showToast(error.message || '删除失败')
  }
}

const toggleItem = (id: number) => {
  const index = selectedIds.value.indexOf(id)
  if (index > -1) {
    selectedIds.value.splice(index, 1)
  } else {
    selectedIds.value.push(id)
  }
}

const toggleAll = () => {
  if (isAllSelected.value) {
    selectedIds.value = []
  } else {
    selectedIds.value = cartItems.value.map((item) => item.id)
  }
}

const handleEdit = () => {
  isEditing.value = !isEditing.value
}

const handleCheckout = () => {
  if (selectedIds.value.length === 0) {
    showToast('请选择商品')
    return
  }
  const selectedItems = cartItems.value.filter((item) => selectedIds.value.includes(item.id))
  router.push({
    path: '/order/confirm',
    query: { items: JSON.stringify(selectedItems) }
  })
}

const goShopping = () => {
  router.push('/home')
}

const goToProduct = (productId: number) => {
  router.push(`/product/${productId}`)
}

onMounted(() => {
  fetchCartItems()
})
</script>

<style scoped>
.cart-container {
  padding: 12px;
  padding-bottom: 100px;
}

.cart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  margin-bottom: 8px;
}

.cart-card {
  background: white;
  border-radius: 8px;
  margin-bottom: 12px;
}

.cart-card :deep(.van-card__title) {
  font-size: 14px;
  font-weight: bold;
  color: #333;
}

.cart-card :deep(.van-card__price) {
  color: #ee0a24;
  font-weight: bold;
}

.merchant-name {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8px;
}

.subtotal {
  font-size: 14px;
  color: #ee0a24;
  font-weight: bold;
}

.delete-btn {
  height: 100%;
  border-radius: 0 8px 8px 0;
}

.submit-bar {
  bottom: 60px;
}

.submit-bar :deep(.van-submit-bar__text) {
  text-align: left;
  padding-left: 12px;
}
</style>
