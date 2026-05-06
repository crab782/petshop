<template>
  <view class="container">
    <!-- 表单 -->
    <view class="form-section">
      <view class="form-item">
        <text class="label">出库仓库 <text class="required">*</text></text>
        <picker 
          :range="warehouses" 
          range-key="name"
          :value="warehouseIndex"
          @change="onWarehouseChange"
        >
          <view class="picker">
            <text>{{ selectedWarehouse?.name || '请选择仓库' }}</text>
            <text class="arrow">›</text>
          </view>
        </picker>
      </view>

      <view class="form-item">
        <text class="label">出库类型 <text class="required">*</text></text>
        <picker 
          :range="outTypeOptions" 
          range-key="label"
          :value="outTypeIndex"
          @change="onOutTypeChange"
        >
          <view class="picker">
            <text>{{ selectedOutType?.label || '请选择出库类型' }}</text>
            <text class="arrow">›</text>
          </view>
        </picker>
      </view>

      <view class="form-item">
        <text class="label">备注</text>
        <textarea 
          v-model="remark"
          placeholder="请输入备注"
          class="textarea"
          maxlength="200"
        />
      </view>
    </view>

    <!-- 商品清单 -->
    <view class="products-section">
      <view class="section-header">
        <text class="section-title">出库商品清单</text>
        <button class="add-btn" @click="showAddProduct = true">
          <text>+</text> 添加商品
        </button>
      </view>

      <view v-if="productList.length === 0" class="empty-products">
        <text>暂无商品，请点击"添加商品"</text>
      </view>

      <view v-else class="product-list">
        <view v-for="(item, index) in productList" :key="index" class="product-item">
          <view class="product-info">
            <text class="product-name">{{ item.productName }}</text>
            <view class="product-detail">
              <text>数量：{{ item.quantity }} {{ item.unit }}</text>
              <text>单价：¥{{ item.price.toFixed(2) }}</text>
              <text class="total">小计：¥{{ (item.quantity * item.price).toFixed(2) }}</text>
            </view>
          </view>
          <button class="delete-btn" @click="removeProduct(index)">
            <text>🗑</text>
          </button>
        </view>
      </view>

      <view v-if="productList.length > 0" class="total-section">
        <text class="total-label">商品总数：</text>
        <text class="total-value">{{ totalCount }} 件</text>
      </view>
      <view class="total-section">
        <text class="total-label">出库总额：</text>
        <text class="total-value price">¥{{ totalAmount.toFixed(2) }}</text>
      </view>
    </view>

    <!-- 提交按钮 -->
    <view class="submit-bar">
      <button class="submit-btn" @click="handleSubmit">提交出库单</button>
    </view>

    <!-- 添加商品弹窗 -->
    <view v-if="showAddProduct" class="modal-mask" @click="showAddProduct = false">
      <view class="modal-content" @click.stop>
        <view class="modal-header">
          <text>添加商品</text>
          <text class="close" @click="showAddProduct = false">✕</text>
        </view>
        <view class="modal-body">
          <view class="form-item">
            <text class="label">商品</text>
            <picker 
              :range="availableProducts" 
              range-key="name"
              :value="productIndex"
              @change="onProductChange"
            >
              <view class="picker">
                <text>{{ selectedProduct?.name || '请选择商品' }}</text>
                <text class="arrow">›</text>
              </view>
            </picker>
          </view>
          <view class="form-item">
            <text class="label">数量</text>
            <input 
              v-model.number="newProduct.quantity"
              type="number"
              placeholder="请输入数量"
              class="input"
            />
          </view>
          <view class="form-item">
            <text class="label">单价</text>
            <input 
              v-model.number="newProduct.price"
              type="number"
              placeholder="请输入单价"
              class="input"
            />
          </view>
          <view class="form-item">
            <text class="label">单位</text>
            <input 
              v-model="newProduct.unit"
              placeholder="请输入单位"
              class="input"
            />
          </view>
        </view>
        <view class="modal-footer">
          <button class="cancel-btn" @click="showAddProduct = false">取消</button>
          <button class="confirm-btn" @click="confirmAddProduct">确定</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { createOutRecord, getWarehouseList } from '@/api/merchant-inventory'
import type { Warehouse } from '@/api/merchant-inventory'

const selectedWarehouse = ref<Warehouse | null>(null)
const warehouseIndex = ref(-1)
const warehouses = ref<Warehouse[]>([])

const outTypeOptions = ref([
  { value: 'sales', label: '销售出库' },
  { value: 'purchase_return', label: '采购退货' },
  { value: 'transfer_out', label: '调拨出库' },
  { value: 'other', label: '其他出库' }
])
const outTypeIndex = ref(0)

const remark = ref('')
const productList = ref<Array<{
  productId: number
  productName: string
  quantity: number
  price: number
  unit: string
}>>([])

const availableProducts = ref([
  { id: 1, name: '猫粮 - 皇家成猫粮 2kg', sku: 'CAT001' },
  { id: 2, name: '狗粮 - 渴望鸡肉味 1kg', sku: 'DOG001' },
  { id: 3, name: '猫砂 - 豆腐猫砂 6L', sku: 'CAT002' }
])

const showAddProduct = ref(false)
const productIndex = ref(-1)
const newProduct = ref({
  productId: 0,
  productName: '',
  quantity: 0,
  price: 0,
  unit: '件'
})

const onWarehouseChange = (e: any) => {
  warehouseIndex.value = e.detail.value
  selectedWarehouse.value = warehouses.value[e.detail.value]
}

const onOutTypeChange = (e: any) => {
  outTypeIndex.value = e.detail.value
}

const onProductChange = (e: any) => {
  productIndex.value = e.detail.value
  const product = availableProducts.value[e.detail.value]
  newProduct.value.productId = product.id
  newProduct.value.productName = product.name
}

const confirmAddProduct = () => {
  if (!newProduct.value.productId) {
    uni.showToast({ title: '请选择商品', icon: 'none' })
    return
  }
  if (newProduct.value.quantity <= 0) {
    uni.showToast({ title: '请输入数量', icon: 'none' })
    return
  }
  if (newProduct.value.price <= 0) {
    uni.showToast({ title: '请输入单价', icon: 'none' })
    return
  }

  productList.value.push({ ...newProduct.value })
  showAddProduct.value = false
  
  productIndex.value = -1
  newProduct.value = { productId: 0, productName: '', quantity: 0, price: 0, unit: '件' }
}

const removeProduct = (index: number) => {
  productList.value.splice(index, 1)
}

const totalCount = computed(() => {
  return productList.value.reduce((sum, item) => sum + item.quantity, 0)
})

const totalAmount = computed(() => {
  return productList.value.reduce((sum, item) => sum + item.quantity * item.price, 0)
})

const handleSubmit = async () => {
  if (!selectedWarehouse.value) {
    uni.showToast({ title: '请选择仓库', icon: 'none' })
    return
  }
  if (productList.value.length === 0) {
    uni.showToast({ title: '请添加商品', icon: 'none' })
    return
  }

  try {
    await createOutRecord({
      warehouseId: selectedWarehouse.value.id,
      outType: outTypeOptions.value[outTypeIndex.value].value as any,
      remark: remark.value,
      items: productList.value
    })

    uni.showToast({ title: '出库单创建成功', icon: 'success' })
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } catch (error) {
    console.error('创建出库单失败:', error)
    uni.showToast({ title: '创建失败', icon: 'none' })
  }
}

const loadWarehouses = async () => {
  try {
    const data = await getWarehouseList()
    warehouses.value = data
  } catch (error) {
    console.error('加载仓库失败:', error)
  }
}

onMounted(() => {
  loadWarehouses()
})
</script>

<style scoped>
.container {
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 80px;
}

.form-section {
  background-color: #fff;
  padding: 15px;
  margin-bottom: 10px;
}

.form-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}

.form-item:last-child {
  border-bottom: none;
  flex-direction: column;
  align-items: flex-start;
}

.label {
  font-size: 14px;
  color: #333;
  margin-bottom: 8px;
}

.required {
  color: #ff4d4f;
}

.picker {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 60%;
  font-size: 14px;
  color: #999;
}

.arrow {
  font-size: 18px;
  color: #ccc;
}

.textarea {
  width: 100%;
  height: 80px;
  font-size: 14px;
  padding: 10px;
  background-color: #f5f5f5;
  border-radius: 5px;
}

.products-section {
  background-color: #fff;
  padding: 15px;
  margin-bottom: 10px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.section-title {
  font-size: 16px;
  font-weight: bold;
}

.add-btn {
  background-color: #1989fa;
  color: #fff;
  border: none;
  border-radius: 5px;
  padding: 5px 12px;
  font-size: 13px;
}

.empty-products {
  text-align: center;
  padding: 30px;
  color: #999;
  font-size: 14px;
}

.product-list {
  margin-bottom: 15px;
}

.product-item {
  display: flex;
  justify-content: space-between;
  padding: 12px;
  background-color: #f9f9f9;
  border-radius: 5px;
  margin-bottom: 10px;
}

.product-info {
  flex: 1;
}

.product-name {
  font-size: 14px;
  font-weight: bold;
  color: #333;
  display: block;
  margin-bottom: 8px;
}

.product-detail {
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 12px;
  color: #666;
}

.product-detail .total {
  color: #ff4d4f;
  font-weight: bold;
}

.delete-btn {
  background: none;
  border: none;
  font-size: 20px;
  padding: 0 10px;
  margin-left: 10px;
}

.total-section {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-top: 1px solid #f0f0f0;
  margin-top: 10px;
}

.total-label {
  font-size: 14px;
  color: #999;
}

.total-value {
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

.total-value.price {
  color: #ff4d4f;
}

.submit-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 10px 15px;
  background-color: #fff;
  border-top: 1px solid #f0f0f0;
}

.submit-btn {
  background-color: #1989fa;
  color: #fff;
  border: none;
  border-radius: 5px;
  padding: 12px;
  font-size: 16px;
  font-weight: bold;
}

.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background-color: #fff;
  border-radius: 10px;
  width: 85%;
  max-height: 70%;
  overflow: hidden;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  border-bottom: 1px solid #f0f0f0;
  font-size: 16px;
  font-weight: bold;
}

.close {
  font-size: 20px;
  color: #999;
}

.modal-body {
  padding: 15px;
  max-height: 400px;
  overflow-y: auto;
}

.input {
  width: 100%;
  height: 40px;
  border: 1px solid #ddd;
  border-radius: 5px;
  padding: 0 10px;
  font-size: 14px;
}

.modal-footer {
  display: flex;
  padding: 15px;
  border-top: 1px solid #f0f0f0;
  gap: 10px;
}

.cancel-btn, .confirm-btn {
  flex: 1;
  padding: 10px;
  border-radius: 5px;
  font-size: 14px;
}

.cancel-btn {
  background-color: #f5f5f5;
  color: #666;
}

.confirm-btn {
  background-color: #1989fa;
  color: #fff;
}
</style>
