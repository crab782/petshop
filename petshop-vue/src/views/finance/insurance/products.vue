<template>
  <div class="insurance-products">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>保险产品列表</span>
          <el-button type="primary" @click="handleSearch">刷新</el-button>
        </div>
      </template>

      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="产品名称">
          <el-input v-model="searchForm.name" placeholder="请输入产品名称" clearable />
        </el-form-item>
        <el-form-item label="保险类型">
          <el-select v-model="searchForm.type" placeholder="请选择类型" clearable>
            <el-option label="宠物医疗" value="pet_medical" />
            <el-option label="活体质保" value="live_quality" />
          </el-select>
        </el-form-item>
        <el-form-item label="保险公司">
          <el-input v-model="searchForm.insuranceCompany" placeholder="请输入保险公司" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="products" v-loading="loading" stripe>
        <el-table-column prop="name" label="产品名称" min-width="150" />
        <el-table-column prop="type" label="保险类型" width="120">
          <template #default="{ row }">
            <el-tag v-if="row.type === 'pet_medical'" type="success">宠物医疗</el-tag>
            <el-tag v-else-if="row.type === 'live_quality'" type="warning">活体质保</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="insuranceCompany" label="保险公司" width="150" />
        <el-table-column prop="coverageAmount" label="保额" width="120">
          <template #default="{ row }">
            ¥{{ row.coverageAmount.toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column prop="premiumRate" label="费率" width="100">
          <template #default="{ row }">
            {{ (row.premiumRate * 100).toFixed(2) }}%
          </template>
        </el-table-column>
        <el-table-column prop="minPremium" label="最低保费" width="120">
          <template #default="{ row }">
            ¥{{ row.minPremium.toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column prop="coveragePeriod" label="保障期限" width="120">
          <template #default="{ row }">
            {{ row.coveragePeriod }}天
          </template>
        </el-table-column>
        <el-table-column prop="waitingPeriod" label="等待期" width="100">
          <template #default="{ row }">
            {{ row.waitingPeriod }}天
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.status === 'active'" type="success">启用</el-tag>
            <el-tag v-else type="info">禁用</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handlePurchase(row)">购买</el-button>
            <el-button type="info" link @click="handleViewDetail(row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.size"
        :page-sizes="[10, 20, 50, 100]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSearch"
        @current-change="handleSearch"
        class="pagination"
      />
    </el-card>

    <el-dialog v-model="detailDialogVisible" title="产品详情" width="600px">
      <el-descriptions :column="2" border v-if="currentProduct">
        <el-descriptions-item label="产品名称">{{ currentProduct.name }}</el-descriptions-item>
        <el-descriptions-item label="保险类型">
          <el-tag v-if="currentProduct.type === 'pet_medical'" type="success">宠物医疗</el-tag>
          <el-tag v-else-if="currentProduct.type === 'live_quality'" type="warning">活体质保</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="保险公司">{{ currentProduct.insuranceCompany }}</el-descriptions-item>
        <el-descriptions-item label="保额">¥{{ currentProduct.coverageAmount.toLocaleString() }}</el-descriptions-item>
        <el-descriptions-item label="费率">{{ (currentProduct.premiumRate * 100).toFixed(2) }}%</el-descriptions-item>
        <el-descriptions-item label="最低保费">¥{{ currentProduct.minPremium.toLocaleString() }}</el-descriptions-item>
        <el-descriptions-item label="保障期限">{{ currentProduct.coveragePeriod }}天</el-descriptions-item>
        <el-descriptions-item label="等待期">{{ currentProduct.waitingPeriod }}天</el-descriptions-item>
        <el-descriptions-item label="产品描述" :span="2">{{ currentProduct.description || '暂无' }}</el-descriptions-item>
        <el-descriptions-item label="保险条款" :span="2">{{ currentProduct.terms || '暂无' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getInsuranceProducts, type InsuranceProduct } from '@/api/insurance'

const router = useRouter()

const loading = ref(false)
const products = ref<InsuranceProduct[]>([])
const detailDialogVisible = ref(false)
const currentProduct = ref<InsuranceProduct | null>(null)

const searchForm = reactive({
  name: '',
  type: '',
  insuranceCompany: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const fetchProducts = async () => {
  loading.value = true
  try {
    const params = {
      ...searchForm,
      page: pagination.page - 1,
      size: pagination.size,
      status: 'active'
    }
    const data = await getInsuranceProducts(params)
    products.value = data.content || []
    pagination.total = data.totalElements || 0
  } catch (error) {
    ElMessage.error('获取保险产品列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchProducts()
}

const handleReset = () => {
  searchForm.name = ''
  searchForm.type = ''
  searchForm.insuranceCompany = ''
  handleSearch()
}

const handlePurchase = (product: InsuranceProduct) => {
  router.push({
    path: '/finance/insurance/purchase',
    query: { productId: product.id }
  })
}

const handleViewDetail = (product: InsuranceProduct) => {
  currentProduct.value = product
  detailDialogVisible.value = true
}

onMounted(() => {
  fetchProducts()
})
</script>

<style scoped>
.insurance-products {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}
</style>
