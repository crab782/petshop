<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getInsuranceProducts,
  createInsuranceProduct,
  updateInsuranceProduct,
  updateInsuranceProductStatus,
  type InsuranceProduct
} from '@/api/finance'

const loading = ref(false)
const tableData = ref<InsuranceProduct[]>([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)

const searchForm = reactive({
  name: '',
  type: '',
  status: ''
})

const dialogVisible = ref(false)
const dialogTitle = ref('新增保险产品')
const formLoading = ref(false)

const productForm = reactive<Partial<InsuranceProduct>>({
  name: '',
  type: 'pet_medical',
  insuranceCompany: '',
  coverageAmount: 0,
  premiumRate: 0,
  minPremium: 0,
  coveragePeriod: 365,
  waitingPeriod: 30,
  description: '',
  terms: '',
  status: 'active'
})

const typeOptions = [
  { label: '宠物医疗险', value: 'pet_medical' },
  { label: '活体质保险', value: 'live_quality' },
  { label: '第三方责任险', value: 'third_party' },
  { label: '意外伤害险', value: 'accident' }
]

const statusOptions = [
  { label: '启用', value: 'active' },
  { label: '禁用', value: 'inactive' }
]

const fetchData = async () => {
  loading.value = true
  try {
    const res = await getInsuranceProducts({
      name: searchForm.name || undefined,
      type: searchForm.type || undefined,
      status: searchForm.status || undefined,
      page: currentPage.value - 1,
      size: pageSize.value
    })
    tableData.value = res.content
    total.value = res.totalElements
  } catch (error) {
    ElMessage.error('获取保险产品列表失败')
    console.error('Error fetching insurance products:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchData()
}

const handleReset = () => {
  searchForm.name = ''
  searchForm.type = ''
  searchForm.status = ''
  handleSearch()
}

const handleSizeChange = (val: number) => {
  pageSize.value = val
  fetchData()
}

const handleCurrentChange = (val: number) => {
  currentPage.value = val
  fetchData()
}

const handleAdd = () => {
  dialogTitle.value = '新增保险产品'
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (row: InsuranceProduct) => {
  dialogTitle.value = '编辑保险产品'
  Object.assign(productForm, row)
  dialogVisible.value = true
}

const handleStatusChange = async (row: InsuranceProduct) => {
  try {
    const newStatus = row.status === 'active' ? 'inactive' : 'active'
    await updateInsuranceProductStatus(row.id, newStatus)
    ElMessage.success('状态更新成功')
    fetchData()
  } catch (error) {
    ElMessage.error('状态更新失败')
    console.error('Error updating status:', error)
  }
}

const handleDelete = async (row: InsuranceProduct) => {
  try {
    await ElMessageBox.confirm('确定要删除该保险产品吗？', '提示', {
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
  productForm.type = 'pet_medical'
  productForm.insuranceCompany = ''
  productForm.coverageAmount = 0
  productForm.premiumRate = 0
  productForm.minPremium = 0
  productForm.coveragePeriod = 365
  productForm.waitingPeriod = 30
  productForm.description = ''
  productForm.terms = ''
  productForm.status = 'active'
}

const handleSubmit = async () => {
  if (!productForm.name) {
    ElMessage.warning('请输入产品名称')
    return
  }
  if (!productForm.insuranceCompany) {
    ElMessage.warning('请输入保险公司')
    return
  }
  
  formLoading.value = true
  try {
    if (productForm.id) {
      await updateInsuranceProduct(productForm.id, productForm)
      ElMessage.success('更新成功')
    } else {
      await createInsuranceProduct(productForm)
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

const getTypeLabel = (type: string) => {
  const option = typeOptions.find(o => o.value === type)
  return option ? option.label : type
}

const getStatusTag = (status: string) => {
  return status === 'active' ? 'success' : 'danger'
}

const getStatusLabel = (status: string) => {
  return status === 'active' ? '启用' : '禁用'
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
  <div class="insurance-products">
    <div class="page-header">
      <h1 class="page-title">保险产品管理</h1>
    </div>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="产品名称">
          <el-input v-model="searchForm.name" placeholder="请输入产品名称" clearable />
        </el-form-item>
        <el-form-item label="保险类型">
          <el-select v-model="searchForm.type" placeholder="请选择" clearable>
            <el-option
              v-for="item in typeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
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
        <el-table-column prop="type" label="保险类型" width="120">
          <template #default="{ row }">
            <el-tag>{{ getTypeLabel(row.type) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="insuranceCompany" label="保险公司" width="120" />
        <el-table-column prop="coverageAmount" label="保额" width="120">
          <template #default="{ row }">
            {{ formatAmount(row.coverageAmount) }}
          </template>
        </el-table-column>
        <el-table-column prop="premiumRate" label="费率" width="100">
          <template #default="{ row }">
            {{ formatPercent(row.premiumRate) }}
          </template>
        </el-table-column>
        <el-table-column prop="coveragePeriod" label="保障期限" width="100">
          <template #default="{ row }">
            {{ row.coveragePeriod }}天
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

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form :model="productForm" label-width="100px">
        <el-form-item label="产品名称" required>
          <el-input v-model="productForm.name" placeholder="请输入产品名称" />
        </el-form-item>
        <el-form-item label="保险类型" required>
          <el-select v-model="productForm.type" placeholder="请选择">
            <el-option
              v-for="item in typeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="保险公司" required>
          <el-input v-model="productForm.insuranceCompany" placeholder="请输入保险公司" />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="保额">
              <el-input-number v-model="productForm.coverageAmount" :min="0" :step="1000" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="费率">
              <el-input-number v-model="productForm.premiumRate" :min="0" :max="1" :step="0.001" :precision="4" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="最低保费">
              <el-input-number v-model="productForm.minPremium" :min="0" :step="10" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="保障期限">
              <el-input-number v-model="productForm.coveragePeriod" :min="1" style="width: 100%" />
              <span class="form-tip">天</span>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="等待期">
          <el-input-number v-model="productForm.waitingPeriod" :min="0" style="width: 200px" />
          <span class="form-tip">天</span>
        </el-form-item>
        <el-form-item label="产品描述">
          <el-input v-model="productForm.description" type="textarea" :rows="3" placeholder="请输入产品描述" />
        </el-form-item>
        <el-form-item label="保险条款">
          <el-input v-model="productForm.terms" type="textarea" :rows="3" placeholder="请输入保险条款" />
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
.insurance-products {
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

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.form-tip {
  margin-left: 8px;
  color: #909399;
  font-size: 12px;
}
</style>
