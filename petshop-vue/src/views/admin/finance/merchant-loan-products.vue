<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getMerchantLoanProducts,
  createMerchantLoanProduct,
  updateMerchantLoanProduct,
  updateMerchantLoanProductStatus,
  type MerchantLoanProduct
} from '@/api/finance'

const loading = ref(false)
const tableData = ref<MerchantLoanProduct[]>([])

const searchForm = reactive({
  status: ''
})

const dialogVisible = ref(false)
const dialogTitle = ref('新增贷款产品')
const formLoading = ref(false)

const productForm = reactive<Partial<MerchantLoanProduct>>({
  name: '',
  minAmount: 10000,
  maxAmount: 1000000,
  minPeriod: 3,
  maxPeriod: 36,
  minInterestRate: 0.05,
  maxInterestRate: 0.15,
  requirement: '',
  status: 'active'
})

const statusOptions = [
  { label: '启用', value: 'active' },
  { label: '禁用', value: 'inactive' }
]

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getMerchantLoanProducts()
    let data = res
    
    if (searchForm.status) {
      data = data.filter(item => item.status === searchForm.status)
    }
    
    tableData.value = data
  } catch (error) {
    ElMessage.error('获取贷款产品列表失败')
    console.error('Error fetching loan products:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  fetchData()
}

const handleReset = () => {
  searchForm.status = ''
  handleSearch()
}

const handleAdd = () => {
  dialogTitle.value = '新增贷款产品'
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (row: MerchantLoanProduct) => {
  dialogTitle.value = '编辑贷款产品'
  Object.assign(productForm, row)
  dialogVisible.value = true
}

const handleStatusChange = async (row: MerchantLoanProduct) => {
  try {
    const newStatus = row.status === 'active' ? 'inactive' : 'active'
    await updateMerchantLoanProductStatus(row.id, newStatus)
    ElMessage.success('状态更新成功')
    fetchData()
  } catch (error) {
    ElMessage.error('状态更新失败')
    console.error('Error updating status:', error)
  }
}

const handleDelete = async (row: MerchantLoanProduct) => {
  try {
    await ElMessageBox.confirm('确定要删除该贷款产品吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    ElMessage.success('删除成功')
    fetchData()
  } catch {
    // 用户取消
  }
}

const resetForm = () => {
  productForm.id = undefined
  productForm.name = ''
  productForm.minAmount = 10000
  productForm.maxAmount = 1000000
  productForm.minPeriod = 3
  productForm.maxPeriod = 36
  productForm.minInterestRate = 0.05
  productForm.maxInterestRate = 0.15
  productForm.requirement = ''
  productForm.status = 'active'
}

const handleSubmit = async () => {
  if (!productForm.name) {
    ElMessage.warning('请输入产品名称')
    return
  }
  
  formLoading.value = true
  try {
    if (productForm.id) {
      await updateMerchantLoanProduct(productForm.id, productForm)
      ElMessage.success('更新成功')
    } else {
      await createMerchantLoanProduct(productForm)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    ElMessage.error('操作失败')
    console.error('Error submitting form:', error)
  } finally {
    formLoading.value = false
  }
}

const formatAmount = (amount: number) => {
  return `¥${amount.toLocaleString()}`
}

const formatPercent = (rate: number) => {
  return `${(rate * 100).toFixed(2)}%`
}

onMounted(() => {
  fetchData()
})
</script>

<template>
  <div class="loan-products">
    <div class="page-header">
      <h1 class="page-title">贷款产品管理</h1>
    </div>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择" clearable>
            <el-option
              v-for="item in statusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-header">
          <span>产品列表</span>
          <el-button type="primary" @click="handleAdd">
            <i class="fa fa-plus"></i> 新增产品
          </el-button>
        </div>
      </template>

      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="产品名称" min-width="150" />
        <el-table-column label="贷款金额范围" width="200">
          <template #default="{ row }">
            {{ formatAmount(row.minAmount) }} - {{ formatAmount(row.maxAmount) }}
          </template>
        </el-table-column>
        <el-table-column label="贷款期限" width="120">
          <template #default="{ row }">
            {{ row.minPeriod }} - {{ row.maxPeriod }} 个月
          </template>
        </el-table-column>
        <el-table-column label="利率范围" width="150">
          <template #default="{ row }">
            {{ formatPercent(row.minInterestRate) }} - {{ formatPercent(row.maxInterestRate) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-switch
              :model-value="row.status === 'active'"
              @change="handleStatusChange(row)"
              active-text="启用"
              inactive-text="禁用"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="550px"
      :close-on-click-modal="false"
    >
      <el-form :model="productForm" label-width="100px">
        <el-form-item label="产品名称" required>
          <el-input v-model="productForm.name" placeholder="请输入产品名称" />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="最小金额">
              <el-input-number v-model="productForm.minAmount" :min="0" :step="10000" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="最大金额">
              <el-input-number v-model="productForm.maxAmount" :min="0" :step="10000" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="最短期限">
              <el-input-number v-model="productForm.minPeriod" :min="1" :max="60" style="width: 100%" />
              <span class="form-tip">月</span>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="最长期限">
              <el-input-number v-model="productForm.maxPeriod" :min="1" :max="60" style="width: 100%" />
              <span class="form-tip">月</span>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="最低利率">
              <el-input-number v-model="productForm.minInterestRate" :min="0" :max="1" :step="0.01" :precision="4" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="最高利率">
              <el-input-number v-model="productForm.maxInterestRate" :min="0" :max="1" :step="0.01" :precision="4" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="申请条件">
          <el-input v-model="productForm.requirement" type="textarea" :rows="3" placeholder="请输入申请条件" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="productForm.status">
            <el-radio label="active">启用</el-radio>
            <el-radio label="inactive">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="formLoading">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.loan-products {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.page-title {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin: 0;
}

.search-card {
  margin-bottom: 20px;
}

.table-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header .el-button i {
  margin-right: 8px;
}

.form-tip {
  margin-left: 8px;
  color: #909399;
  font-size: 12px;
}
</style>
