<template>
  <view class="container">
    <view class="form-section">
      <view class="form-item">
        <text class="label">盘点仓库 <text class="required">*</text></text>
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
        <text class="label">盘点日期 <text class="required">*</text></text>
        <picker 
          mode="date"
          :value="checkDate"
          @change="onDateChange"
        >
          <view class="picker">
            <text>{{ checkDate || '请选择日期' }}</text>
            <text class="arrow">›</text>
          </view>
        </picker>
      </view>

      <view class="form-item">
        <text class="label">盘点范围</text>
        <picker 
          :range="scopeOptions" 
          range-key="label"
          :value="scopeIndex"
          @change="onScopeChange"
        >
          <view class="picker">
            <text>{{ scopeOptions[scopeIndex].label }}</text>
            <text class="arrow">›</text>
          </view>
        </picker>
      </view>
    </view>

    <view class="products-section">
      <view class="section-header">
        <text class="section-title">盘点商品清单 ({{ productList.length }})</text>
      </view>

      <view v-if="productList.length === 0" class="empty-products">
        <text>暂无盘点商品</text>
      </view>

      <view v-else class="product-list">
        <view v-for="(item, index) in productList" :key="index" class="product-item">
          <view class="product-info">
            <text class="product-name">{{ item.productName }}</text>
            <view class="quantity-row">
              <view class="quantity-item">
                <text class="label">账面:</text>
                <text class="value">{{ item.systemQuantity }}</text>
              </view>
              <view class="quantity-item">
                <text class="label">实盘:</text>
                <input 
                  v-model.number="item.actualQuantity"
                  type="number"
                  class="quantity-input"
                  @blur="calculateDifference(item)"
                />
              </view>
            </view>
            <view v-if="item.difference !== 0" :class="['difference', item.difference > 0 ? 'surplus' : 'loss']">
              <text>{{ item.difference > 0 ? '+' : '' }}{{ item.difference }} ({{ item.differenceAmount > 0 ? '+' : '' }}¥{{ item.differenceAmount.toFixed(2) }})</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view class="submit-bar">
      <button class="submit-btn" @click="handleSubmit">提交盘点单</button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { createCheckRecord, getWarehouseList } from '@/api/merchant-inventory'
import type { Warehouse } from '@/api/merchant-inventory'

const selectedWarehouse = ref<Warehouse | null>(null)
const warehouseIndex = ref(-1)
const warehouses = ref<Warehouse[]>([])

const checkDate = ref(new Date().toISOString().split('T')[0])

const scopeOptions = ref([
  { value: 'all', label: '全部商品' },
  { value: 'category', label: '指定分类' },
  { value: 'product', label: '指定商品' }
])
const scopeIndex = ref(0)

const productList = ref<Array<{
  productId: number
  productName: string
  systemQuantity: number
  actualQuantity: number
  difference: number
  differenceAmount: number
  price: number
  unit: string
}>>([
  { productId: 1, productName: '猫粮 - 皇家成猫粮 2kg', systemQuantity: 100, actualQuantity: 98, difference: -2, differenceAmount: -300, price: 150, unit: '袋' },
  { productId: 2, productName: '狗粮 - 渴望鸡肉味 1kg', systemQuantity: 80, actualQuantity: 82, difference: 2, differenceAmount: 200, price: 100, unit: '袋' },
  { productId: 3, productName: '猫砂 - 豆腐猫砂 6L', systemQuantity: 200, actualQuantity: 200, difference: 0, differenceAmount: 0, price: 35, unit: '袋' }
])

const onWarehouseChange = (e: any) => {
  warehouseIndex.value = e.detail.value
  selectedWarehouse.value = warehouses.value[e.detail.value]
}

const onDateChange = (e: any) => {
  checkDate.value = e.detail.value
}

const onScopeChange = (e: any) => {
  scopeIndex.value = e.detail.value
}

const calculateDifference = (item: any) => {
  item.difference = item.actualQuantity - item.systemQuantity
  item.differenceAmount = item.difference * item.price
}

const handleSubmit = async () => {
  if (!selectedWarehouse.value) {
    uni.showToast({ title: '请选择仓库', icon: 'none' })
    return
  }

  try {
    await createCheckRecord({
      warehouseId: selectedWarehouse.value.id,
      checkScope: scopeOptions.value[scopeIndex.value].value as any,
      checkDate: checkDate.value,
      operatorIds: [1]
    })

    uni.showToast({ title: '盘点单创建成功', icon: 'success' })
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } catch (error) {
    console.error('创建盘点单失败:', error)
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
}

.label {
  font-size: 14px;
  color: #333;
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
  padding: 12px;
  background-color: #f9f9f9;
  border-radius: 5px;
  margin-bottom: 10px;
}

.product-info {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.product-name {
  font-size: 14px;
  font-weight: bold;
  color: #333;
}

.quantity-row {
  display: flex;
  gap: 20px;
}

.quantity-item {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 13px;
}

.quantity-item .label {
  color: #999;
}

.quantity-item .value {
  color: #333;
  font-weight: bold;
}

.quantity-input {
  width: 80px;
  height: 30px;
  border: 1px solid #ddd;
  border-radius: 3px;
  padding: 0 5px;
  font-size: 13px;
}

.difference {
  font-size: 13px;
  font-weight: bold;
  padding: 5px 10px;
  border-radius: 3px;
  display: inline-block;
}

.difference.surplus {
  color: #52c41a;
  background-color: #f6ffed;
}

.difference.loss {
  color: #ff4d4f;
  background-color: #fff1f0;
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
</style>
