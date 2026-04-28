<template>
  <div class="loan-products">
    <el-card class="page-header">
      <template #header>
        <div class="header-content">
          <h2>贷款产品</h2>
          <p>选择适合您的贷款产品，助力业务发展</p>
        </div>
      </template>
    </el-card>

    <el-card class="filter-card">
      <el-form :inline="true" :model="filterForm" class="filter-form">
        <el-form-item label="申请金额">
          <el-input-number v-model="filterForm.amount" :min="1000" :max="10000000" :step="1000" />
        </el-form-item>
        <el-form-item label="申请期限（月）">
          <el-input-number v-model="filterForm.period" :min="1" :max="60" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchProducts">查询可用产品</el-button>
          <el-button @click="resetFilter">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <div class="products-grid" v-loading="loading">
      <el-card v-for="product in products" :key="product.id" class="product-card" shadow="hover">
        <div class="product-header">
          <h3>{{ product.name }}</h3>
          <el-tag :type="product.status === 'active' ? 'success' : 'info'">
            {{ product.status === 'active' ? '可申请' : '已下架' }}
          </el-tag>
        </div>
        <div class="product-info">
          <div class="info-item">
            <span class="label">贷款额度</span>
            <span class="value">{{ formatMoney(product.minAmount) }} - {{ formatMoney(product.maxAmount) }}</span>
          </div>
          <div class="info-item">
            <span class="label">贷款期限</span>
            <span class="value">{{ product.minPeriod }} - {{ product.maxPeriod }} 个月</span>
          </div>
          <div class="info-item">
            <span class="label">年化利率</span>
            <span class="value rate">{{ (product.minInterestRate * 100).toFixed(2) }}% - {{ (product.maxInterestRate * 100).toFixed(2) }}%</span>
          </div>
        </div>
        <div class="product-requirement" v-if="product.requirement">
          <el-divider />
          <p>{{ product.requirement }}</p>
        </div>
        <div class="product-actions">
          <el-button type="primary" @click="applyProduct(product)" :disabled="product.status !== 'active'">
            立即申请
          </el-button>
          <el-button @click="viewDetail(product)">查看详情</el-button>
        </div>
      </el-card>
    </div>

    <el-empty v-if="!loading && products.length === 0" description="暂无可用贷款产品" />

    <el-dialog v-model="detailDialogVisible" title="产品详情" width="500px">
      <el-descriptions :column="1" border v-if="selectedProduct">
        <el-descriptions-item label="产品名称">{{ selectedProduct.name }}</el-descriptions-item>
        <el-descriptions-item label="贷款额度">
          {{ formatMoney(selectedProduct.minAmount) }} - {{ formatMoney(selectedProduct.maxAmount) }}
        </el-descriptions-item>
        <el-descriptions-item label="贷款期限">
          {{ selectedProduct.minPeriod }} - {{ selectedProduct.maxPeriod }} 个月
        </el-descriptions-item>
        <el-descriptions-item label="年化利率">
          {{ (selectedProduct.minInterestRate * 100).toFixed(2) }}% - {{ (selectedProduct.maxInterestRate * 100).toFixed(2) }}%
        </el-descriptions-item>
        <el-descriptions-item label="申请条件" v-if="selectedProduct.requirement">
          {{ selectedProduct.requirement }}
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getLoanProducts, getAvailableProducts, type MerchantLoanProduct } from '@/api/merchant-loan'

const router = useRouter()

const loading = ref(false)
const products = ref<MerchantLoanProduct[]>([])
const selectedProduct = ref<MerchantLoanProduct | null>(null)
const detailDialogVisible = ref(false)

const filterForm = ref({
  amount: 100000,
  period: 12
})

const formatMoney = (amount: number) => {
  if (amount >= 10000) {
    return (amount / 10000).toFixed(0) + '万'
  }
  return amount.toLocaleString() + '元'
}

const loadProducts = async () => {
  loading.value = true
  try {
    const res = await getLoanProducts()
    products.value = res.data || []
  } catch (error) {
    ElMessage.error('加载贷款产品失败')
  } finally {
    loading.value = false
  }
}

const searchProducts = async () => {
  loading.value = true
  try {
    const res = await getAvailableProducts(filterForm.value.amount, filterForm.value.period)
    products.value = res.data || []
    if (products.value.length === 0) {
      ElMessage.info('没有符合条件的贷款产品')
    }
  } catch (error) {
    ElMessage.error('查询失败')
  } finally {
    loading.value = false
  }
}

const resetFilter = () => {
  filterForm.value = {
    amount: 100000,
    period: 12
  }
  loadProducts()
}

const applyProduct = (product: MerchantLoanProduct) => {
  router.push({
    path: '/finance/merchant-loan/apply',
    query: { productId: product.id }
  })
}

const viewDetail = (product: MerchantLoanProduct) => {
  selectedProduct.value = product
  detailDialogVisible.value = true
}

onMounted(() => {
  loadProducts()
})
</script>

<style scoped>
.loan-products {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.header-content h2 {
  margin: 0 0 8px 0;
  font-size: 24px;
}

.header-content p {
  margin: 0;
  color: #666;
}

.filter-card {
  margin-bottom: 20px;
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 20px;
}

.product-card {
  transition: transform 0.3s;
}

.product-card:hover {
  transform: translateY(-5px);
}

.product-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.product-header h3 {
  margin: 0;
  font-size: 18px;
}

.product-info {
  margin-bottom: 15px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px dashed #eee;
}

.info-item:last-child {
  border-bottom: none;
}

.info-item .label {
  color: #666;
}

.info-item .value {
  font-weight: 500;
}

.info-item .value.rate {
  color: #f56c6c;
}

.product-requirement p {
  margin: 0;
  color: #666;
  font-size: 14px;
}

.product-actions {
  margin-top: 15px;
  display: flex;
  gap: 10px;
}

.product-actions .el-button {
  flex: 1;
}
</style>
